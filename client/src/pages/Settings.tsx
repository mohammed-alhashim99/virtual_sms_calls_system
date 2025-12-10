import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { 
  Settings as SettingsIcon, 
  Bell, 
  Mail, 
  Phone, 
  Building2, 
  Copy, 
  User,
  Shield
} from "lucide-react";


export default function Settings() {
  const { user } = useAuth();
  const { data: virtualNumber, isLoading: numberLoading } = trpc.virtualNumber.get.useQuery();
  const { data: settings, isLoading: settingsLoading } = trpc.settings.get.useQuery();
  const updateSettings = trpc.settings.update.useMutation();
  
  const utils = trpc.useUtils();

  

  const handleSettingChange = async (key: string, value: boolean) => {
    await updateSettings.mutateAsync({ [key]: value });
    utils.settings.get.invalidate();
    toast.success("تم حفظ الإعدادات");
  };

  const handleCopyNumber = () => {
    if (virtualNumber?.phoneNumber) {
      navigator.clipboard.writeText(`${virtualNumber.countryCode}${virtualNumber.phoneNumber}`);
      toast.success("تم نسخ الرقم");
    }
  };

  

  if (settingsLoading || numberLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-primary/10 rounded-lg">
          <SettingsIcon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">الإعدادات</h1>
          <p className="text-muted-foreground text-sm">إدارة حسابك ورقمك الافتراضي</p>
        </div>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              معلومات الحساب
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                <p className="font-medium" dir="ltr">{user?.email || "غير محدد"}</p>
              </div>
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">الاسم</p>
                <p className="font-medium">{user?.name || "مستخدم"}</p>
              </div>
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        {/* Virtual Number Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              الرقم الافتراضي
            </CardTitle>
            <CardDescription>
              رقمك الرقمي الخاص لاستقبال الرسائل والمكالمات
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-6 bg-gradient-to-l from-primary/10 to-primary/5 rounded-xl text-center">
              <p className="text-sm text-muted-foreground mb-2">رقمك الافتراضي</p>
              <div className="virtual-number text-3xl font-bold text-primary mb-4">
                {virtualNumber ? `${virtualNumber.countryCode} ${virtualNumber.phoneNumber}` : "جاري التحميل..."}
              </div>
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" size="sm" onClick={handleCopyNumber}>
                  <Copy className="h-4 w-4 ml-2" />
                  نسخ الرقم
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              يمكنك استخدام هذا الرقم لاستقبال الرسائل والمكالمات من الجهات الحكومية
            </p>
          </CardContent>
        </Card>

        {/* Notifications Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              إعدادات الإشعارات
            </CardTitle>
            <CardDescription>
              تحكم في طريقة استلام الإشعارات
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="email-notif" className="font-medium">إشعارات البريد الإلكتروني</Label>
                  <p className="text-sm text-muted-foreground">استلام إشعارات عبر البريد</p>
                </div>
              </div>
              <Switch
                id="email-notif"
                checked={settings?.emailNotifications ?? true}
                onCheckedChange={(checked) => handleSettingChange("emailNotifications", checked)}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="sms-notif" className="font-medium">إشعارات الرسائل</Label>
                  <p className="text-sm text-muted-foreground">تنبيه عند استلام رسالة جديدة</p>
                </div>
              </div>
              <Switch
                id="sms-notif"
                checked={settings?.smsNotifications ?? true}
                onCheckedChange={(checked) => handleSettingChange("smsNotifications", checked)}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="call-notif" className="font-medium">إشعارات المكالمات</Label>
                  <p className="text-sm text-muted-foreground">تنبيه عند استلام مكالمة</p>
                </div>
              </div>
              <Switch
                id="call-notif"
                checked={settings?.callNotifications ?? true}
                onCheckedChange={(checked) => handleSettingChange("callNotifications", checked)}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="gov-notif" className="font-medium">تنبيهات الجهات الحكومية</Label>
                  <p className="text-sm text-muted-foreground">إشعارات خاصة للرسائل الحكومية المهمة</p>
                </div>
              </div>
              <Switch
                id="gov-notif"
                checked={settings?.governmentAlerts ?? true}
                onCheckedChange={(checked) => handleSettingChange("governmentAlerts", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              الأمان والخصوصية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="h-5 w-5 text-primary" />
                <span className="font-medium">حسابك محمي</span>
              </div>
              <p className="text-sm text-muted-foreground">
                جميع بياناتك مشفرة ومحمية. نحن نستخدم أحدث تقنيات الأمان لحماية معلوماتك.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
