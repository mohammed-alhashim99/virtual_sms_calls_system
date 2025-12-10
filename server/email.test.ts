import { describe, expect, it, vi, beforeEach } from "vitest";
import { sendOtpEmail, sendNotificationEmail } from "./_core/email";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe("sendOtpEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends OTP email successfully", async () => {
    const result = await sendOtpEmail("test@example.com", "123456");
    expect(result).toBe(true);
  });

  it("logs OTP code to console", async () => {
    const consoleSpy = vi.spyOn(console, "log");
    await sendOtpEmail("user@test.com", "654321");
    
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("654321"));
    consoleSpy.mockRestore();
  });
});

describe("sendNotificationEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends notification email successfully", async () => {
    const result = await sendNotificationEmail(
      "user@example.com",
      "رسالة مهمة",
      "محتوى الرسالة",
      "وزارة الصحة"
    );
    expect(result).toBe(true);
  });
});
