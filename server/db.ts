import { eq, desc, and, gt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  virtualNumbers, InsertVirtualNumber, VirtualNumber,
  otpCodes, InsertOtpCode, OtpCode,
  governmentEntities, InsertGovernmentEntity, GovernmentEntity,
  messages, InsertMessage, Message,
  calls, InsertCall, Call,
  userSettings, InsertUserSettings, UserSettings,
  notifications, InsertNotification, Notification
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER FUNCTIONS ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ OTP FUNCTIONS ============

export async function createOtpCode(data: InsertOtpCode): Promise<OtpCode | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.insert(otpCodes).values(data);
  const result = await db.select().from(otpCodes)
    .where(and(eq(otpCodes.email, data.email), eq(otpCodes.code, data.code)))
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);
  return result[0];
}

export async function getValidOtpCode(email: string, code: string): Promise<OtpCode | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(otpCodes)
    .where(and(
      eq(otpCodes.email, email),
      eq(otpCodes.code, code),
      eq(otpCodes.isUsed, false),
      gt(otpCodes.expiresAt, new Date())
    ))
    .limit(1);
  return result[0];
}

export async function markOtpAsUsed(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(otpCodes).set({ isUsed: true }).where(eq(otpCodes.id, id));
}

// ============ VIRTUAL NUMBER FUNCTIONS ============

export async function createVirtualNumber(data: InsertVirtualNumber): Promise<VirtualNumber | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.insert(virtualNumbers).values(data);
  const result = await db.select().from(virtualNumbers)
    .where(eq(virtualNumbers.userId, data.userId))
    .orderBy(desc(virtualNumbers.createdAt))
    .limit(1);
  return result[0];
}

export async function getVirtualNumberByUserId(userId: number): Promise<VirtualNumber | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(virtualNumbers)
    .where(and(eq(virtualNumbers.userId, userId), eq(virtualNumbers.isActive, true)))
    .limit(1);
  return result[0];
}

export async function getVirtualNumberByPhone(phoneNumber: string): Promise<VirtualNumber | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(virtualNumbers)
    .where(eq(virtualNumbers.phoneNumber, phoneNumber))
    .limit(1);
  return result[0];
}

export async function generateUniquePhoneNumber(): Promise<string> {
  const db = await getDb();
  let phoneNumber: string;
  let exists = true;
  
  while (exists) {
    // Generate Saudi-style virtual number: 05XXXXXXXX
    const randomDigits = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    phoneNumber = `05${randomDigits}`;
    
    if (db) {
      const existing = await db.select().from(virtualNumbers)
        .where(eq(virtualNumbers.phoneNumber, phoneNumber))
        .limit(1);
      exists = existing.length > 0;
    } else {
      exists = false;
    }
  }
  
  return phoneNumber!;
}

// ============ MESSAGE FUNCTIONS ============

export async function createMessage(data: InsertMessage): Promise<Message | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(messages).values(data);
  const insertId = result[0].insertId;
  const created = await db.select().from(messages).where(eq(messages.id, insertId)).limit(1);
  return created[0];
}

export async function getMessagesByVirtualNumber(virtualNumberId: number, limit = 50): Promise<Message[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(messages)
    .where(eq(messages.virtualNumberId, virtualNumberId))
    .orderBy(desc(messages.receivedAt))
    .limit(limit);
}

export async function getMessageById(id: number): Promise<Message | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
  return result[0];
}

export async function markMessageAsRead(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(messages).set({ isRead: true }).where(eq(messages.id, id));
}

export async function getUnreadMessageCount(virtualNumberId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` }).from(messages)
    .where(and(eq(messages.virtualNumberId, virtualNumberId), eq(messages.isRead, false)));
  return result[0]?.count ?? 0;
}

// ============ CALL FUNCTIONS ============

export async function createCall(data: InsertCall): Promise<Call | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(calls).values(data);
  const insertId = result[0].insertId;
  const created = await db.select().from(calls).where(eq(calls.id, insertId)).limit(1);
  return created[0];
}

export async function getCallsByVirtualNumber(virtualNumberId: number, limit = 50): Promise<Call[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(calls)
    .where(eq(calls.virtualNumberId, virtualNumberId))
    .orderBy(desc(calls.callStartedAt))
    .limit(limit);
}

export async function getCallById(id: number): Promise<Call | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(calls).where(eq(calls.id, id)).limit(1);
  return result[0];
}

export async function getMissedCallCount(virtualNumberId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` }).from(calls)
    .where(and(eq(calls.virtualNumberId, virtualNumberId), eq(calls.callType, "missed")));
  return result[0]?.count ?? 0;
}

// ============ GOVERNMENT ENTITY FUNCTIONS ============

export async function createGovernmentEntity(data: InsertGovernmentEntity): Promise<GovernmentEntity | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.insert(governmentEntities).values(data);
  const result = await db.select().from(governmentEntities)
    .where(eq(governmentEntities.code, data.code))
    .limit(1);
  return result[0];
}

export async function getGovernmentEntityByCode(code: string): Promise<GovernmentEntity | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(governmentEntities)
    .where(eq(governmentEntities.code, code))
    .limit(1);
  return result[0];
}

export async function getAllGovernmentEntities(): Promise<GovernmentEntity[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(governmentEntities)
    .where(eq(governmentEntities.isActive, true))
    .orderBy(governmentEntities.nameAr);
}

// ============ USER SETTINGS FUNCTIONS ============

export async function createUserSettings(data: InsertUserSettings): Promise<UserSettings | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.insert(userSettings).values(data);
  const result = await db.select().from(userSettings)
    .where(eq(userSettings.userId, data.userId))
    .limit(1);
  return result[0];
}

export async function getUserSettings(userId: number): Promise<UserSettings | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);
  return result[0];
}

export async function updateUserSettings(userId: number, data: Partial<InsertUserSettings>): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.update(userSettings).set(data).where(eq(userSettings.userId, userId));
}

// ============ NOTIFICATION FUNCTIONS ============

export async function createNotification(data: InsertNotification): Promise<Notification | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(notifications).values(data);
  const insertId = result[0].insertId;
  const created = await db.select().from(notifications).where(eq(notifications.id, insertId)).limit(1);
  return created[0];
}

export async function getNotificationsByUserId(userId: number, limit = 20): Promise<Notification[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.sentAt))
    .limit(limit);
}

export async function markNotificationAsRead(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
}

export async function getUnreadNotificationCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` }).from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  return result[0]?.count ?? 0;
}
