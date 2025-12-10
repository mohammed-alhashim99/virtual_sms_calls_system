import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "wouter";
import {
  Phone,
  MessageSquare,
  Building2,
  Code2,
  FileCode,
  Layers,
  ArrowLeft,
  CheckCircle2,
  Users,
  Shield,
  Zap,
  Globe,
  Mail,
  Bell,
  Database,
  Server
} from "lucide-react";

// Use Cases Data
const useCases = [
  {
    id: 1,
    title: "تسجيل دخول المستخدم لأول مرة",
    description: "سيناريو تسجيل مستخدم جديد في النظام",
    steps: [
      "يفتح المستخدم تطبيق الأرقام الافتراضية",
      "يدخل بريده الإلكتروني في صفحة تسجيل الدخول",
      "يضغط على زر 'إرسال رمز التحقق'",
      "يستلم رمز OTP مكون من 6 أرقام على بريده",
      "يدخل الرمز في الحقول المخصصة",
      "يتم إنشاء حساب جديد تلقائياً",
      "يُولّد رقم افتراضي فريد للمستخدم",
      "يُحوّل المستخدم إلى لوحة التحكم الرئيسية"
    ],
    icon: Users,
    color: "text-blue-500"
  },
  {
    id: 2,
    title: "استقبال رسالة من جهة حكومية",
    description: "سيناريو استلام رسالة نصية من وزارة الصحة",
    steps: [
      "ترسل وزارة الصحة رسالة تذكيرية بموعد التطعيم",
      "تصل الرسالة إلى صندوق الرسائل الخاص بالمستخدم",
      "يظهر إشعار فوري للمستخدم",
      "تُرسل نسخة إلى البريد الإلكتروني (إذا كانت مهمة)",
      "يفتح المستخدم صندوق الرسائل",
      "يرى الرسالة مع شارة 'جهة حكومية'",
      "يضغط على الرسالة لقراءة التفاصيل",
      "تُحدّث حالة الرسالة إلى 'مقروءة'"
    ],
    icon: MessageSquare,
    color: "text-green-500"
  },
  {
    id: 3,
    title: "استقبال مكالمة لم يتم الرد عليها",
    description: "سيناريو مكالمة فائتة من البنك المركزي",
    steps: [
      "يتصل البنك المركزي بالرقم الافتراضي للمستخدم",
      "لا يستطيع المستخدم الرد على المكالمة",
      "تُسجّل المكالمة كـ 'مكالمة فائتة'",
      "يُرسل إشعار فوري للمستخدم",
      "يُرسل بريد إلكتروني تنبيهي",
      "يفتح المستخدم سجل المكالمات",
      "يرى تفاصيل المكالمة الفائتة",
      "يمكنه الاستماع للرسالة الصوتية إن وُجدت"
    ],
    icon: Phone,
    color: "text-red-500"
  },
  {
    id: 4,
    title: "التحقق من الرمز المرسل عبر البريد",
    description: "سيناريو التحقق من هوية المستخدم",
    steps: [
      "يطلب المستخدم تسجيل الدخول",
      "يُولّد النظام رمز OTP عشوائي من 6 أرقام",
      "يُخزّن الرمز في قاعدة البيانات مع وقت انتهاء الصلاحية",
      "يُرسل الرمز إلى البريد الإلكتروني المسجل",
      "يدخل المستخدم الرمز المستلم",
      "يتحقق النظام من صحة الرمز وصلاحيته",
      "يُحدّث حالة الرمز إلى 'مستخدم'",
      "يُسجّل دخول المستخدم بنجاح"
    ],
    icon: Mail,
    color: "text-purple-500"
  },
  {
    id: 5,
    title: "إرسال جهة حكومية لرسالة عبر البوابة التجريبية",
    description: "سيناريو استخدام بوابة الاختبار الحكومية",
    steps: [
      "تفتح الجهة الحكومية بوابة الاختبار",
      "تختار نوع الإرسال (رسالة نصية أو مكالمة)",
      "تدخل رقم الهاتف الافتراضي المستهدف",
      "تختار الجهة المرسلة من القائمة",
      "تكتب محتوى الرسالة",
      "تحدد إذا كانت الرسالة مهمة",
      "تضغط على زر الإرسال",
      "تُرسل الرسالة وتظهر في صندوق المستخدم"
    ],
    icon: Building2,
    color: "text-orange-500"
  }
];

// Code Structure
const codeStructure = [
  {
    category: "المكونات (Components)",
    items: [
      { name: "Login.tsx", description: "شاشة تسجيل الدخول بالبريد الإلكتروني" },
      { name: "Dashboard.tsx", description: "لوحة التحكم الرئيسية" },
      { name: "Messages.tsx", description: "صندوق الرسائل النصية" },
      { name: "Calls.tsx", description: "سجل المكالمات الهاتفية" },
      { name: "Settings.tsx", description: "إعدادات الحساب والإشعارات" },
      { name: "GovPortal.tsx", description: "بوابة اختبار الجهات الحكومية" },
      { name: "Notifications.tsx", description: "صفحة الإشعارات" }
    ]
  },
  {
    category: "قاعدة البيانات (Database)",
    items: [
      { name: "users", description: "جدول المستخدمين والمصادقة" },
      { name: "virtual_numbers", description: "الأرقام الافتراضية المخصصة" },
      { name: "otp_codes", description: "رموز التحقق المؤقتة" },
      { name: "messages", description: "الرسائل النصية الواردة" },
      { name: "calls", description: "سجل المكالمات الهاتفية" },
      { name: "government_entities", description: "الجهات الحكومية المسجلة" },
      { name: "notifications", description: "سجل الإشعارات المرسلة" },
      { name: "user_settings", description: "إعدادات المستخدمين" }
    ]
  },
  {
    category: "واجهات برمجية (APIs)",
    items: [
      { name: "auth.sendOtp", description: "إرسال رمز التحقق للبريد" },
      { name: "auth.verifyOtp", description: "التحقق من صحة الرمز" },
      { name: "virtualNumber.get", description: "جلب الرقم الافتراضي" },
      { name: "messages.list", description: "قائمة الرسائل الواردة" },
      { name: "calls.list", description: "قائمة المكالمات" },
      { name: "government.sendTestSms", description: "إرسال رسالة اختبارية" },
      { name: "government.sendTestCall", description: "تسجيل مكالمة اختبارية" }
    ]
  }
];

// Features
const features = [
  { icon: Shield, title: "أمان عالي", description: "تشفير البيانات ومصادقة آمنة" },
  { icon: Zap, title: "سرعة فائقة", description: "استجابة فورية وأداء محسّن" },
  { icon: Globe, title: "دعم RTL", description: "واجهة عربية كاملة" },
  { icon: Bell, title: "إشعارات فورية", description: "تنبيهات لحظية للرسائل والمكالمات" },
  { icon: Database, title: "تخزين سحابي", description: "حفظ التسجيلات على S3" },
  { icon: Server, title: "بنية قوية", description: "React + tRPC + MySQL" }
];

export default function Showcase() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      {/* Hero Section */}
      <div className="container py-12">
        <div className="text-center mb-12">
          <Badge className="mb-4">عرض تقديمي للهاكاثون</Badge>
          <h1 className="text-4xl font-bold mb-4">نظام الأرقام الافتراضية الرقمية</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            منصة متكاملة لاستقبال الرسائل النصية والمكالمات الهاتفية عبر رقم رقمي وهمي مخصص
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg">
                جرّب النظام
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Button>
            </Link>
            <Link href="/gov-portal">
              <Button variant="outline" size="lg">
                <Building2 className="h-4 w-4 ml-2" />
                بوابة الاختبار
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6 mb-12">
          {features.map((feature, index) => (
            <Card key={index} className="text-center p-4">
              <feature.icon className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
              <p className="text-xs text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="usecases" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="usecases" className="flex items-center gap-2">
              <Layers className="h-4 w-4" />
              سيناريوهات الاستخدام
            </TabsTrigger>
            <TabsTrigger value="code" className="flex items-center gap-2">
              <Code2 className="h-4 w-4" />
              هيكل الكود
            </TabsTrigger>
            <TabsTrigger value="wireframes" className="flex items-center gap-2">
              <FileCode className="h-4 w-4" />
              الشاشات الرئيسية
            </TabsTrigger>
          </TabsList>

          {/* Use Cases Tab */}
          <TabsContent value="usecases">
            <div className="grid gap-6">
              {useCases.map((useCase) => (
                <Card key={useCase.id} className="overflow-hidden">
                  <CardHeader className="bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 bg-background rounded-lg ${useCase.color}`}>
                        <useCase.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{useCase.title}</CardTitle>
                        <CardDescription>{useCase.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid gap-3">
                      {useCase.steps.map((step, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-bold shrink-0">
                            {index + 1}
                          </div>
                          <p className="text-sm">{step}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Code Structure Tab */}
          <TabsContent value="code">
            <div className="grid gap-6 md:grid-cols-3">
              {codeStructure.map((category, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Code2 className="h-5 w-5 text-primary" />
                      {category.category}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {category.items.map((item, itemIndex) => (
                          <div key={itemIndex} className="p-3 bg-muted rounded-lg">
                            <p className="font-mono text-sm font-medium text-primary mb-1">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Wireframes Tab */}
          <TabsContent value="wireframes">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "شاشة تسجيل الدخول", path: "/login", icon: Users, description: "إدخال البريد الإلكتروني ورمز التحقق" },
                { title: "لوحة التحكم", path: "/dashboard", icon: Layers, description: "ملخص النشاط والإحصائيات" },
                { title: "صندوق الرسائل", path: "/messages", icon: MessageSquare, description: "عرض الرسائل النصية الواردة" },
                { title: "سجل المكالمات", path: "/calls", icon: Phone, description: "تاريخ المكالمات والرسائل الصوتية" },
                { title: "الإعدادات", path: "/settings", icon: Shield, description: "إدارة الحساب والإشعارات" },
                { title: "بوابة الاختبار", path: "/gov-portal", icon: Building2, description: "إرسال رسائل ومكالمات تجريبية" }
              ].map((screen, index) => (
                <Link key={index} href={screen.path}>
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 text-center">
                      <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-4">
                        <screen.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="font-semibold mb-2">{screen.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{screen.description}</p>
                      <Button variant="outline" size="sm">
                        عرض الشاشة
                        <ArrowLeft className="h-3 w-3 mr-1" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Tech Stack */}
        <Card className="mt-12">
          <CardHeader className="text-center">
            <CardTitle>التقنيات المستخدمة</CardTitle>
            <CardDescription>بنية تقنية حديثة وقابلة للتوسع</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                "React 19",
                "TypeScript",
                "tRPC",
                "Tailwind CSS 4",
                "MySQL",
                "Drizzle ORM",
                "Amazon S3",
                "shadcn/ui"
              ].map((tech, index) => (
                <Badge key={index} variant="secondary" className="text-sm px-4 py-2">
                  <CheckCircle2 className="h-3 w-3 ml-1" />
                  {tech}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
