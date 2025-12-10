# نظام الأرقام الافتراضية الرقمية
## Virtual SMS & Calls System

منصة متكاملة لاستقبال الرسائل النصية والمكالمات الهاتفية عبر رقم رقمي وهمي مخصص.

---

## المتطلبات الأساسية

- **Node.js** v18 أو أحدث
- **pnpm** (مدير الحزم)
- **قاعدة بيانات MySQL/TiDB**

---

## التثبيت والتشغيل

### 1. تثبيت الاعتماديات

```bash
pnpm install
```

### 2. إعداد متغيرات البيئة

أنشئ ملف `.env` في جذر المشروع:

```env
# قاعدة البيانات
DATABASE_URL=mysql://user:password@host:port/database

# المصادقة
JWT_SECRET=your-secret-key-here

# Manus OAuth (اختياري للتطوير المحلي)
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/login

# معلومات المالك
OWNER_OPEN_ID=your-open-id
OWNER_NAME=Your Name

# Forge API (للإشعارات والـ LLM)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
```

### 3. إعداد قاعدة البيانات

```bash
pnpm db:push
```

### 4. تشغيل الخادم

```bash
# وضع التطوير
pnpm dev

# وضع الإنتاج
pnpm build
pnpm start
```

الخادم سيعمل على: `http://localhost:3000`

---

## هيكل المشروع

```
virtual_sms_calls_system/
├── client/                 # واجهة المستخدم (React)
│   ├── src/
│   │   ├── components/     # المكونات المشتركة
│   │   ├── pages/          # صفحات التطبيق
│   │   ├── contexts/       # سياقات React
│   │   ├── hooks/          # Hooks مخصصة
│   │   └── lib/            # مكتبات مساعدة
│   └── public/             # الملفات الثابتة
├── server/                 # الخادم (Express + tRPC)
│   ├── _core/              # البنية الأساسية
│   ├── routers.ts          # إجراءات tRPC
│   └── db.ts               # وظائف قاعدة البيانات
├── drizzle/                # مخططات قاعدة البيانات
│   └── schema.ts           # تعريف الجداول
└── shared/                 # الكود المشترك
```

---

## الميزات الرئيسية

### 1. نظام المصادقة
- تسجيل الدخول بالبريد الإلكتروني
- التحقق برمز OTP
- جلسات آمنة

### 2. الأرقام الافتراضية
- توليد رقم فريد لكل مستخدم
- صيغة سعودية (+966)
- رقم مميز لا يتغير

### 3. صندوق الرسائل
- استقبال الرسائل النصية
- تمييز رسائل الجهات الحكومية
- علامات القراءة

### 4. سجل المكالمات
- المكالمات الواردة والفائتة
- الرسائل الصوتية
- تخزين التسجيلات على S3

### 5. بوابة الجهات الحكومية
- إرسال رسائل اختبارية
- إجراء مكالمات تجريبية
- محاكاة الجهات الرسمية

### 6. الإشعارات
- إشعارات فورية
- تنبيهات البريد الإلكتروني
- إعدادات مخصصة

---

## الصفحات

| الصفحة | المسار | الوصف |
|--------|--------|-------|
| الرئيسية | `/` | صفحة الهبوط |
| تسجيل الدخول | `/login` | المصادقة بالبريد |
| الصفحة الرئيسية | `/dashboard` | لوحة التحكم |
| الرسائل | `/messages` | صندوق الوارد |
| المكالمات | `/calls` | سجل المكالمات |
| الإشعارات | `/notifications` | التنبيهات |
| الإعدادات | `/settings` | إدارة الحساب |
| بوابة الاختبار | `/gov-portal` | للجهات الحكومية |
| العرض التوضيحي | `/showcase` | عرض المشروع |

---

## تشغيل الاختبارات

```bash
pnpm test
```

---

## التقنيات المستخدمة

### الواجهة الأمامية
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- tRPC Client
- Wouter (التوجيه)

### الخادم
- Express.js
- tRPC
- Drizzle ORM
- MySQL/TiDB

### الأدوات
- Vite
- Vitest
- pnpm

---

## الدعم الفني

للأسئلة والاستفسارات، تواصل معنا عبر:
- البريد الإلكتروني: support@example.com

---

## الترخيص

MIT License
