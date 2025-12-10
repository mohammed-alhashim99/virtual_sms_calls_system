import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  Phone,
  MessageSquare,
  Building2,
  Shield,
  Zap,
  Globe,
  Bell,
  ArrowLeft,
  CheckCircle2,
  Users,
  Lock,
  Smartphone
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent" />
        <div className="container relative py-20 lg:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-6" variant="secondary">
              <Zap className="h-3 w-3 ml-1" />
              منصة رقمية متكاملة
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              رقمك الافتراضي
              <span className="text-primary"> لعالم رقمي</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              استقبل رسائلك النصية ومكالماتك الهاتفية من الجهات الحكومية والخاصة 
              عبر رقم رقمي وهمي مخصص لك، بأمان وخصوصية تامة
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login">
                <Button size="lg" className="text-lg px-8">
                  ابدأ الآن مجاناً
                  <ArrowLeft className="h-5 w-5 mr-2" />
                </Button>
              </Link>
              <Link href="/showcase">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  شاهد العرض التوضيحي
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">لماذا تختار منصتنا؟</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              نقدم لك حلاً متكاملاً لإدارة اتصالاتك الرقمية بكل سهولة وأمان
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <Smartphone className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">رقم افتراضي فريد</h3>
                <p className="text-muted-foreground">
                  احصل على رقم هاتف رقمي خاص بك لاستقبال جميع الرسائل والمكالمات
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <MessageSquare className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">صندوق رسائل ذكي</h3>
                <p className="text-muted-foreground">
                  استعرض جميع رسائلك النصية مع تصنيف تلقائي للرسائل الحكومية المهمة
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <Phone className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">سجل مكالمات شامل</h3>
                <p className="text-muted-foreground">
                  تتبع جميع المكالمات الواردة والفائتة مع إمكانية الاستماع للرسائل الصوتية
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">تكامل حكومي</h3>
                <p className="text-muted-foreground">
                  استقبل الإشعارات والتنبيهات من الجهات الحكومية مباشرة على رقمك الافتراضي
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <Bell className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">إشعارات فورية</h3>
                <p className="text-muted-foreground">
                  تلقَّ تنبيهات لحظية عند استلام رسائل أو مكالمات جديدة على بريدك الإلكتروني
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <Lock className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">أمان وخصوصية</h3>
                <p className="text-muted-foreground">
                  بياناتك مشفرة ومحمية بأحدث تقنيات الأمان مع مصادقة ثنائية
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">كيف يعمل النظام؟</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              ثلاث خطوات بسيطة للبدء في استخدام رقمك الافتراضي
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                ١
              </div>
              <h3 className="text-xl font-semibold mb-2">سجّل حسابك</h3>
              <p className="text-muted-foreground">
                أدخل بريدك الإلكتروني وأكد هويتك برمز التحقق
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                ٢
              </div>
              <h3 className="text-xl font-semibold mb-2">احصل على رقمك</h3>
              <p className="text-muted-foreground">
                يُولّد لك رقم افتراضي فريد تلقائياً عند التسجيل
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                ٣
              </div>
              <h3 className="text-xl font-semibold mb-2">استقبل رسائلك</h3>
              <p className="text-muted-foreground">
                ابدأ باستقبال الرسائل والمكالمات على رقمك الجديد
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">+١٠٠٠</div>
              <div className="text-primary-foreground/80">مستخدم نشط</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">+٥٠٠٠</div>
              <div className="text-primary-foreground/80">رسالة مستلمة</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">+٢٠</div>
              <div className="text-primary-foreground/80">جهة حكومية</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">٩٩.٩٪</div>
              <div className="text-primary-foreground/80">وقت التشغيل</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <Card className="bg-gradient-to-l from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold mb-4">جاهز للبدء؟</h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                انضم إلى آلاف المستخدمين الذين يستخدمون منصتنا لإدارة اتصالاتهم الرقمية
              </p>
              <Link href="/login">
                <Button size="lg" className="text-lg px-8">
                  أنشئ حسابك المجاني
                  <ArrowLeft className="h-5 w-5 mr-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Phone className="h-6 w-6 text-primary" />
              <span className="font-bold">نظام الأرقام الافتراضية</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/showcase">
                <span className="hover:text-foreground cursor-pointer">العرض التوضيحي</span>
              </Link>
              <Link href="/gov-portal">
                <span className="hover:text-foreground cursor-pointer">بوابة الاختبار</span>
              </Link>
              <span>© ٢٠٢٥ جميع الحقوق محفوظة</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
