import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database functions
vi.mock("./db", () => ({
  createOtpCode: vi.fn().mockResolvedValue({ id: 1, email: "test@example.com", code: "123456" }),
  getValidOtpCode: vi.fn(),
  markOtpAsUsed: vi.fn().mockResolvedValue(undefined),
  getUserByEmail: vi.fn(),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  generateUniquePhoneNumber: vi.fn().mockResolvedValue("0512345678"),
  createVirtualNumber: vi.fn().mockResolvedValue({ id: 1, phoneNumber: "0512345678" }),
  createUserSettings: vi.fn().mockResolvedValue({ id: 1 }),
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

describe("auth.sendOtp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends OTP successfully for valid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.sendOtp({ email: "test@example.com" });

    expect(result.success).toBe(true);
    expect(result.message).toBe("تم إرسال رمز التحقق إلى بريدك الإلكتروني");
  });
});

describe("auth.verifyOtp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns error for invalid OTP", async () => {
    const db = await import("./db");
    vi.mocked(db.getValidOtpCode).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.verifyOtp({ 
      email: "test@example.com", 
      code: "000000" 
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe("رمز التحقق غير صحيح أو منتهي الصلاحية");
  });

  it("creates new user for valid OTP with new email", async () => {
    const db = await import("./db");
    vi.mocked(db.getValidOtpCode).mockResolvedValue({
      id: 1,
      email: "newuser@example.com",
      code: "123456",
      isUsed: false,
      expiresAt: new Date(Date.now() + 600000),
      createdAt: new Date(),
    });
    vi.mocked(db.getUserByEmail).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.verifyOtp({ 
      email: "newuser@example.com", 
      code: "123456" 
    });

    expect(result.success).toBe(true);
    expect(result.isNewUser).toBe(true);
    expect(result.message).toBe("تم إنشاء حسابك بنجاح");
  });

  it("logs in existing user for valid OTP", async () => {
    const db = await import("./db");
    vi.mocked(db.getValidOtpCode).mockResolvedValue({
      id: 1,
      email: "existing@example.com",
      code: "123456",
      isUsed: false,
      expiresAt: new Date(Date.now() + 600000),
      createdAt: new Date(),
    });
    vi.mocked(db.getUserByEmail).mockResolvedValue({
      id: 1,
      openId: "existing-open-id",
      email: "existing@example.com",
      name: "Existing User",
      loginMethod: "email",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.verifyOtp({ 
      email: "existing@example.com", 
      code: "123456" 
    });

    expect(result.success).toBe(true);
    expect(result.isNewUser).toBe(false);
    expect(result.message).toBe("تم تسجيل الدخول بنجاح");
  });
});
