import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database functions
vi.mock("./db", () => ({
  getVirtualNumberByPhone: vi.fn(),
  getGovernmentEntityByCode: vi.fn(),
  createMessage: vi.fn(),
  createCall: vi.fn(),
  getUserById: vi.fn(),
  createNotification: vi.fn(),
  getAllGovernmentEntities: vi.fn().mockResolvedValue([]),
  createGovernmentEntity: vi.fn(),
}));

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://s3.example.com/voicemail.txt" }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("government.sendTestSms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns error when virtual number not found", async () => {
    const db = await import("./db");
    vi.mocked(db.getVirtualNumberByPhone).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.government.sendTestSms({
      targetPhoneNumber: "0599999999",
      entityCode: "MOH",
      content: "رسالة اختبارية",
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe("الرقم الافتراضي غير موجود");
  });

  it("sends SMS successfully when virtual number exists", async () => {
    const db = await import("./db");
    vi.mocked(db.getVirtualNumberByPhone).mockResolvedValue({
      id: 1,
      userId: 1,
      phoneNumber: "0512345678",
      countryCode: "+966",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(db.getGovernmentEntityByCode).mockResolvedValue({
      id: 1,
      name: "Ministry of Health",
      nameAr: "وزارة الصحة",
      code: "MOH",
      apiKey: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(db.createMessage).mockResolvedValue({
      id: 1,
      virtualNumberId: 1,
      senderId: 1,
      senderName: "وزارة الصحة",
      senderNumber: "MOH",
      content: "رسالة اختبارية",
      isRead: false,
      isImportant: false,
      isFromGovernment: true,
      receivedAt: new Date(),
      createdAt: new Date(),
    });
    vi.mocked(db.getUserById).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.government.sendTestSms({
      targetPhoneNumber: "0512345678",
      entityCode: "MOH",
      content: "رسالة اختبارية",
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe("تم إرسال الرسالة بنجاح");
    expect(result.messageId).toBe(1);
  });
});

describe("government.sendTestCall", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns error when virtual number not found", async () => {
    const db = await import("./db");
    vi.mocked(db.getVirtualNumberByPhone).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.government.sendTestCall({
      targetPhoneNumber: "0599999999",
      entityCode: "MOI",
      callType: "missed",
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe("الرقم الافتراضي غير موجود");
  });

  it("registers call successfully when virtual number exists", async () => {
    const db = await import("./db");
    vi.mocked(db.getVirtualNumberByPhone).mockResolvedValue({
      id: 1,
      userId: 1,
      phoneNumber: "0512345678",
      countryCode: "+966",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(db.getGovernmentEntityByCode).mockResolvedValue({
      id: 2,
      name: "Ministry of Interior",
      nameAr: "وزارة الداخلية",
      code: "MOI",
      apiKey: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(db.createCall).mockResolvedValue({
      id: 1,
      virtualNumberId: 1,
      callerId: 2,
      callerName: "وزارة الداخلية",
      callerNumber: "MOI",
      callType: "missed",
      duration: 0,
      recordingUrl: null,
      voicemailUrl: null,
      isFromGovernment: true,
      callStartedAt: new Date(),
      callEndedAt: new Date(),
      createdAt: new Date(),
    });
    vi.mocked(db.getUserById).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.government.sendTestCall({
      targetPhoneNumber: "0512345678",
      entityCode: "MOI",
      callType: "missed",
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe("تم تسجيل المكالمة بنجاح");
    expect(result.callId).toBe(1);
  });
});
