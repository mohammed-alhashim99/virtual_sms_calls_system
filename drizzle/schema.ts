import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "government"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Virtual phone numbers assigned to users
 */
export const virtualNumbers = mysqlTable("virtual_numbers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull().unique(),
  countryCode: varchar("countryCode", { length: 5 }).default("+966").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VirtualNumber = typeof virtualNumbers.$inferSelect;
export type InsertVirtualNumber = typeof virtualNumbers.$inferInsert;

/**
 * OTP codes for email verification
 */
export const otpCodes = mysqlTable("otp_codes", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  isUsed: boolean("isUsed").default(false).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OtpCode = typeof otpCodes.$inferSelect;
export type InsertOtpCode = typeof otpCodes.$inferInsert;

/**
 * Government entities that can send messages/calls
 */
export const governmentEntities = mysqlTable("government_entities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  apiKey: varchar("apiKey", { length: 128 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GovernmentEntity = typeof governmentEntities.$inferSelect;
export type InsertGovernmentEntity = typeof governmentEntities.$inferInsert;

/**
 * SMS messages received by users
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  virtualNumberId: int("virtualNumberId").notNull(),
  senderId: int("senderId"), // government entity ID if from government
  senderName: varchar("senderName", { length: 255 }).notNull(),
  senderNumber: varchar("senderNumber", { length: 20 }),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  isImportant: boolean("isImportant").default(false).notNull(),
  isFromGovernment: boolean("isFromGovernment").default(false).notNull(),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Phone calls received by users
 */
export const calls = mysqlTable("calls", {
  id: int("id").autoincrement().primaryKey(),
  virtualNumberId: int("virtualNumberId").notNull(),
  callerId: int("callerId"), // government entity ID if from government
  callerName: varchar("callerName", { length: 255 }).notNull(),
  callerNumber: varchar("callerNumber", { length: 20 }),
  callType: mysqlEnum("callType", ["incoming", "missed", "voicemail"]).default("incoming").notNull(),
  duration: int("duration").default(0).notNull(), // in seconds
  recordingUrl: text("recordingUrl"), // S3 URL for voice recording
  voicemailUrl: text("voicemailUrl"), // S3 URL for voicemail
  isFromGovernment: boolean("isFromGovernment").default(false).notNull(),
  callStartedAt: timestamp("callStartedAt").defaultNow().notNull(),
  callEndedAt: timestamp("callEndedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Call = typeof calls.$inferSelect;
export type InsertCall = typeof calls.$inferInsert;

/**
 * User notification preferences
 */
export const userSettings = mysqlTable("user_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  emailNotifications: boolean("emailNotifications").default(true).notNull(),
  smsNotifications: boolean("smsNotifications").default(true).notNull(),
  callNotifications: boolean("callNotifications").default(true).notNull(),
  governmentAlerts: boolean("governmentAlerts").default(true).notNull(),
  language: varchar("language", { length: 10 }).default("ar").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = typeof userSettings.$inferInsert;

/**
 * Notification logs for tracking sent notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["email", "push", "sms"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  relatedMessageId: int("relatedMessageId"),
  relatedCallId: int("relatedCallId"),
  sentAt: timestamp("sentAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
