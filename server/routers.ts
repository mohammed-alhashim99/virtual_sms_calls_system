import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import * as db from "./db";
import { storagePut } from "./storage";
import { sendOtpEmail, sendNotificationEmail } from "./_core/email";

// Helper to generate 6-digit OTP
function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),

    // Send OTP to email
    sendOtp: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        const code = generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        
        await db.createOtpCode({
          email: input.email,
          code,
          expiresAt,
        });
        
        const emailSent = await sendOtpEmail(input.email, code);
        console.log(`[OTP] Email sent to ${input.email}: ${emailSent}`);
        
        return { success: true, message: "تم إرسال رمز التحقق إلى بريدك الإلكتروني" };
      }),

    // Verify OTP code
    verifyOtp: publicProcedure
      .input(z.object({ 
        email: z.string().email(),
        code: z.string().length(6)
      }))
      .mutation(async ({ input }) => {
        const otpRecord = await db.getValidOtpCode(input.email, input.code);
        
        if (!otpRecord) {
          return { success: false, message: "رمز التحقق غير صحيح أو منتهي الصلاحية" };
        }
        
        await db.markOtpAsUsed(otpRecord.id);
        
        // Check if user exists
        let user = await db.getUserByEmail(input.email);
        let isNewUser = false;
        
        if (!user) {
          isNewUser = true;
          // Create new user
          const openId = nanoid();
          await db.upsertUser({
            openId,
            email: input.email,
            loginMethod: "email",
            role: "user",
          });
          user = await db.getUserByEmail(input.email);
          
          if (user) {
            // Generate virtual number for new user
            const phoneNumber = await db.generateUniquePhoneNumber();
            await db.createVirtualNumber({
              userId: user.id,
              phoneNumber,
              countryCode: "+966",
            });
            
            // Create default settings
            await db.createUserSettings({
              userId: user.id,
            });
          }
        }
        
        return { 
          success: true, 
          isNewUser,
          message: isNewUser ? "تم إنشاء حسابك بنجاح" : "تم تسجيل الدخول بنجاح"
        };
      }),
  }),

  // Virtual Number procedures
  virtualNumber: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const virtualNumber = await db.getVirtualNumberByUserId(ctx.user.id);
      return virtualNumber;
    }),
    
    regenerate: protectedProcedure.mutation(async ({ ctx }) => {
      const phoneNumber = await db.generateUniquePhoneNumber();
      const newNumber = await db.createVirtualNumber({
        userId: ctx.user.id,
        phoneNumber,
        countryCode: "+966",
      });
      return newNumber;
    }),
  }),

  // Messages procedures
  messages: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const virtualNumber = await db.getVirtualNumberByUserId(ctx.user.id);
      if (!virtualNumber) return [];
      return await db.getMessagesByVirtualNumber(virtualNumber.id);
    }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getMessageById(input.id);
      }),
    
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markMessageAsRead(input.id);
        return { success: true };
      }),
    
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      const virtualNumber = await db.getVirtualNumberByUserId(ctx.user.id);
      if (!virtualNumber) return 0;
      return await db.getUnreadMessageCount(virtualNumber.id);
    }),
  }),

  // Calls procedures
  calls: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const virtualNumber = await db.getVirtualNumberByUserId(ctx.user.id);
      if (!virtualNumber) return [];
      return await db.getCallsByVirtualNumber(virtualNumber.id);
    }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCallById(input.id);
      }),
    
    missedCount: protectedProcedure.query(async ({ ctx }) => {
      const virtualNumber = await db.getVirtualNumberByUserId(ctx.user.id);
      if (!virtualNumber) return 0;
      return await db.getMissedCallCount(virtualNumber.id);
    }),
  }),

  // User Settings procedures
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      let settings = await db.getUserSettings(ctx.user.id);
      if (!settings) {
        settings = await db.createUserSettings({ userId: ctx.user.id });
      }
      return settings;
    }),
    
    update: protectedProcedure
      .input(z.object({
        emailNotifications: z.boolean().optional(),
        smsNotifications: z.boolean().optional(),
        callNotifications: z.boolean().optional(),
        governmentAlerts: z.boolean().optional(),
        language: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserSettings(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Government Portal procedures
  government: router({
    entities: publicProcedure.query(async () => {
      return await db.getAllGovernmentEntities();
    }),
    
    sendTestSms: publicProcedure
      .input(z.object({
        targetPhoneNumber: z.string(),
        entityCode: z.string(),
        content: z.string(),
        isImportant: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const virtualNumber = await db.getVirtualNumberByPhone(input.targetPhoneNumber);
        if (!virtualNumber) {
          return { success: false, message: "الرقم الافتراضي غير موجود" };
        }
        
        const entity = await db.getGovernmentEntityByCode(input.entityCode);
        
        const message = await db.createMessage({
          virtualNumberId: virtualNumber.id,
          senderId: entity?.id,
          senderName: entity?.nameAr || "جهة حكومية",
          senderNumber: entity?.code,
          content: input.content,
          isImportant: input.isImportant || false,
          isFromGovernment: true,
        });
        
        // Get user for notification
        const user = await db.getUserById(virtualNumber.userId);
        if (user?.email && input.isImportant) {
          await sendNotificationEmail(
            user.email,
            `رسالة مهمة من ${entity?.nameAr || "جهة حكومية"}`,
            input.content,
            entity?.nameAr
          );
          
          // Create notification record
          await db.createNotification({
            userId: virtualNumber.userId,
            type: "email",
            title: `رسالة جديدة من ${entity?.nameAr || "جهة حكومية"}`,
            content: input.content,
            relatedMessageId: message?.id,
          });
        }
        
        return { success: true, message: "تم إرسال الرسالة بنجاح", messageId: message?.id };
      }),
    
    sendTestCall: publicProcedure
      .input(z.object({
        targetPhoneNumber: z.string(),
        entityCode: z.string(),
        callType: z.enum(["incoming", "missed", "voicemail"]),
        duration: z.number().optional(),
        voicemailContent: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const virtualNumber = await db.getVirtualNumberByPhone(input.targetPhoneNumber);
        if (!virtualNumber) {
          return { success: false, message: "الرقم الافتراضي غير موجود" };
        }
        
        const entity = await db.getGovernmentEntityByCode(input.entityCode);
        
        let voicemailUrl: string | undefined;
        
        // If voicemail, store audio on S3 (mock for prototype)
        if (input.callType === "voicemail" && input.voicemailContent) {
          const fileKey = `voicemails/${virtualNumber.id}/${Date.now()}.txt`;
          const result = await storagePut(fileKey, input.voicemailContent, "text/plain");
          voicemailUrl = result.url;
        }
        
        const call = await db.createCall({
          virtualNumberId: virtualNumber.id,
          callerId: entity?.id,
          callerName: entity?.nameAr || "جهة حكومية",
          callerNumber: entity?.code,
          callType: input.callType,
          duration: input.duration || 0,
          voicemailUrl,
          isFromGovernment: true,
          callEndedAt: new Date(),
        });
        
        // Get user for notification
        const user = await db.getUserById(virtualNumber.userId);
        if (user?.email && input.callType === "missed") {
          await sendNotificationEmail(
            user.email,
            `مكالمة فائتة من ${entity?.nameAr || "جهة حكومية"}`,
            `لديك مكالمة فائتة من ${entity?.nameAr || "جهة حكومية"}`,
            entity?.nameAr
          );
          
          await db.createNotification({
            userId: virtualNumber.userId,
            type: "email",
            title: `مكالمة فائتة من ${entity?.nameAr || "جهة حكومية"}`,
            content: `لديك مكالمة فائتة`,
            relatedCallId: call?.id,
          });
        }
        
        return { success: true, message: "تم تسجيل المكالمة بنجاح", callId: call?.id };
      }),
    
    // Seed initial government entities
    seedEntities: publicProcedure.mutation(async () => {
      const entities = [
        { name: "Ministry of Interior", nameAr: "وزارة الداخلية", code: "MOI" },
        { name: "Ministry of Health", nameAr: "وزارة الصحة", code: "MOH" },
        { name: "Ministry of Education", nameAr: "وزارة التعليم", code: "MOE" },
        { name: "General Authority for Statistics", nameAr: "الهيئة العامة للإحصاء", code: "GASTAT" },
        { name: "Saudi Central Bank", nameAr: "البنك المركزي السعودي", code: "SAMA" },
      ];
      
      for (const entity of entities) {
        const existing = await db.getGovernmentEntityByCode(entity.code);
        if (!existing) {
          await db.createGovernmentEntity(entity);
        }
      }
      
      return { success: true, message: "تم إضافة الجهات الحكومية بنجاح" };
    }),
  }),

  // Notifications procedures
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getNotificationsByUserId(ctx.user.id);
    }),
    
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),
    
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUnreadNotificationCount(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
