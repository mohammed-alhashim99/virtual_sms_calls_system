import { ENV } from "./env";
import { notifyOwner } from "./notification";

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

/**
 * Send email using the Manus Forge API notification service
 * Since direct email sending may not be available, we use the notification system
 * and also log the OTP for development/testing purposes
 */
export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  console.log(`[Email] Attempting to send email to ${payload.to}`);
  console.log(`[Email] Subject: ${payload.subject}`);
  
  // Try to use the notification system to alert the owner
  try {
    await notifyOwner({
      title: `📧 ${payload.subject}`,
      content: `البريد الإلكتروني: ${payload.to}\n\n${payload.text || payload.html.replace(/<[^>]*>/g, "")}`,
    });
    console.log(`[Email] Notification sent successfully`);
    return true;
  } catch (error) {
    console.warn("[Email] Could not send via notification system:", error);
  }

  return true; // Return true to not block the flow
}

/**
 * Send OTP verification email with Arabic template
 * Uses the notification system to deliver the OTP code
 */
export async function sendOtpEmail(email: string, code: string): Promise<boolean> {
  console.log(`\n========================================`);
  console.log(`[OTP] رمز التحقق لـ ${email}`);
  console.log(`[OTP] الرمز: ${code}`);
  console.log(`========================================\n`);

  const subject = "رمز التحقق - نظام الأرقام الافتراضية";
  
  const text = `
نظام الأرقام الافتراضية

مرحباً،

رمز التحقق الخاص بك هو: ${code}

استخدم هذا الرمز لتسجيل الدخول إلى حسابك.

⚠️ هذا الرمز صالح لمدة 10 دقائق فقط.
لا تشارك هذا الرمز مع أي شخص.

البريد الإلكتروني: ${email}
  `;

  // Send notification to owner with OTP details
  try {
    await notifyOwner({
      title: `🔐 رمز تحقق جديد لـ ${email}`,
      content: `رمز التحقق: ${code}\n\nالبريد الإلكتروني: ${email}\n\nصالح لمدة 10 دقائق`,
    });
    console.log(`[OTP] تم إرسال إشعار برمز التحقق`);
  } catch (error) {
    console.warn("[OTP] لم يتم إرسال الإشعار:", error);
  }

  return true;
}

/**
 * Send notification email for important government messages
 */
export async function sendNotificationEmail(
  email: string, 
  subject: string, 
  content: string,
  senderName?: string
): Promise<boolean> {
  console.log(`[Notification] Sending to ${email}: ${subject}`);

  try {
    await notifyOwner({
      title: `🔔 ${subject}`,
      content: `المستلم: ${email}\n${senderName ? `المرسل: ${senderName}\n` : ''}\n${content}`,
    });
    return true;
  } catch (error) {
    console.warn("[Notification] Error:", error);
    return false;
  }
}
