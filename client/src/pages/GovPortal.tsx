import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Building2, MessageSquare, Phone, Send, Loader2, CheckCircle2 } from "lucide-react";

export default function GovPortal() {
  const { data: entities, isLoading: entitiesLoading } = trpc.government.entities.useQuery();
  const seedEntities = trpc.government.seedEntities.useMutation();
  const sendSms = trpc.government.sendTestSms.useMutation();
  const sendCall = trpc.government.sendTestCall.useMutation();

  const [smsForm, setSmsForm] = useState({
    targetPhoneNumber: "",
    entityCode: "",
    content: "",
    isImportant: false,
  });

  const [callForm, setCallForm] = useState({
    targetPhoneNumber: "",
    entityCode: "",
    callType: "incoming" as "incoming" | "missed" | "voicemail",
    duration: 0,
    voicemailContent: "",
  });

  useEffect(() => {
    if (!entitiesLoading && (!entities || entities.length === 0)) {
      seedEntities.mutate(undefined, {
        onSuccess: () => {
          toast.success("تم إضافة الجهات الحكومية التجريبية");
        },
      });
    }
  }, [entities, entitiesLoading]);

  const handleSendSms = () => {
    if (!smsForm.targetPhoneNumber || !smsForm.entityCode || !smsForm.content) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    sendSms.mutate(smsForm, {
      onSuccess: (result) => {
        if (result.success) {
          toast.success("تم إرسال الرسالة بنجاح");
          setSmsForm({ targetPhoneNumber: "", entityCode: "", content: "", isImportant: false });
        } else {
          toast.error(result.message);
        }
      },
      onError: () => {
        toast.error("حدث خطأ أثناء إرسال الرسالة");
      },
    });
  };

  const handleSendCall = () => {
    if (!callForm.targetPhoneNumber || !callForm.entityCode) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    sendCall.mutate(callForm, {
      onSuccess: (result) => {
        if (result.success) {
          toast.success("تم تسجيل المكالمة بنجاح");
          setCallForm({ 
            targetPhoneNumber: "", 
            entityCode: "", 
            callType: "incoming", 
            duration: 0,
            voicemailContent: ""
          });
        } else {
          toast.error(result.message);
        }
      },
      onError: () => {
        toast.error("حدث خطأ أثناء تسجيل المكالمة");
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">بوابة اختبار الجهات الحكومية</h1>
          <p className="text-muted-foreground">
            منصة تجريبية لإرسال رسائل ومكالمات اختبارية للأرقام الافتراضية
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>إرسال اختبار</CardTitle>
            <CardDescription>
              اختر نوع الاختبار وأدخل البيانات المطلوبة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="sms" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="sms" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  رسالة نصية
                </TabsTrigger>
                <TabsTrigger value="call" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  مكالمة هاتفية
                </TabsTrigger>
              </TabsList>

              <TabsContent value="sms" className="space-y-4">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="sms-phone">رقم الهاتف الافتراضي المستهدف</Label>
                    <Input
                      id="sms-phone"
                      placeholder="مثال: 0512345678"
                      dir="ltr"
                      value={smsForm.targetPhoneNumber}
                      onChange={(e) => setSmsForm({ ...smsForm, targetPhoneNumber: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="sms-entity">الجهة الحكومية المرسلة</Label>
                    <Select
                      value={smsForm.entityCode}
                      onValueChange={(value) => setSmsForm({ ...smsForm, entityCode: value })}
                    >
                      <SelectTrigger id="sms-entity">
                        <SelectValue placeholder="اختر الجهة الحكومية" />
                      </SelectTrigger>
                      <SelectContent>
                        {entities?.map((entity) => (
                          <SelectItem key={entity.code} value={entity.code}>
                            {entity.nameAr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="sms-content">محتوى الرسالة</Label>
                    <Textarea
                      id="sms-content"
                      placeholder="اكتب نص الرسالة هنا..."
                      rows={4}
                      value={smsForm.content}
                      onChange={(e) => setSmsForm({ ...smsForm, content: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <Label htmlFor="sms-important" className="font-medium">رسالة مهمة</Label>
                      <p className="text-sm text-muted-foreground">
                        سيتم إرسال إشعار بريد إلكتروني للمستخدم
                      </p>
                    </div>
                    <Switch
                      id="sms-important"
                      checked={smsForm.isImportant}
                      onCheckedChange={(checked) => setSmsForm({ ...smsForm, isImportant: checked })}
                    />
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleSendSms}
                    disabled={sendSms.isPending}
                  >
                    {sendSms.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin ml-2" />
                        جاري الإرسال...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 ml-2" />
                        إرسال الرسالة
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="call" className="space-y-4">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="call-phone">رقم الهاتف الافتراضي المستهدف</Label>
                    <Input
                      id="call-phone"
                      placeholder="مثال: 0512345678"
                      dir="ltr"
                      value={callForm.targetPhoneNumber}
                      onChange={(e) => setCallForm({ ...callForm, targetPhoneNumber: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="call-entity">الجهة الحكومية المتصلة</Label>
                    <Select
                      value={callForm.entityCode}
                      onValueChange={(value) => setCallForm({ ...callForm, entityCode: value })}
                    >
                      <SelectTrigger id="call-entity">
                        <SelectValue placeholder="اختر الجهة الحكومية" />
                      </SelectTrigger>
                      <SelectContent>
                        {entities?.map((entity) => (
                          <SelectItem key={entity.code} value={entity.code}>
                            {entity.nameAr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="call-type">نوع المكالمة</Label>
                    <Select
                      value={callForm.callType}
                      onValueChange={(value: "incoming" | "missed" | "voicemail") => 
                        setCallForm({ ...callForm, callType: value })
                      }
                    >
                      <SelectTrigger id="call-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="incoming">مكالمة واردة</SelectItem>
                        <SelectItem value="missed">مكالمة فائتة</SelectItem>
                        <SelectItem value="voicemail">رسالة صوتية</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {callForm.callType === "incoming" && (
                    <div className="grid gap-2">
                      <Label htmlFor="call-duration">مدة المكالمة (بالثواني)</Label>
                      <Input
                        id="call-duration"
                        type="number"
                        min="0"
                        dir="ltr"
                        value={callForm.duration}
                        onChange={(e) => setCallForm({ ...callForm, duration: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  )}

                  {callForm.callType === "voicemail" && (
                    <div className="grid gap-2">
                      <Label htmlFor="voicemail-content">محتوى الرسالة الصوتية (نص)</Label>
                      <Textarea
                        id="voicemail-content"
                        placeholder="اكتب نص الرسالة الصوتية..."
                        rows={3}
                        value={callForm.voicemailContent}
                        onChange={(e) => setCallForm({ ...callForm, voicemailContent: e.target.value })}
                      />
                      <p className="text-xs text-muted-foreground">
                        سيتم تخزين هذا النص كملف صوتي تجريبي
                      </p>
                    </div>
                  )}

                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleSendCall}
                    disabled={sendCall.isPending}
                  >
                    {sendCall.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin ml-2" />
                        جاري التسجيل...
                      </>
                    ) : (
                      <>
                        <Phone className="h-4 w-4 ml-2" />
                        تسجيل المكالمة
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Card className="text-center p-6">
            <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-1">آمن ومحمي</h3>
            <p className="text-sm text-muted-foreground">
              جميع البيانات مشفرة ومحمية
            </p>
          </Card>
          <Card className="text-center p-6">
            <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-1">إشعارات فورية</h3>
            <p className="text-sm text-muted-foreground">
              إرسال إشعارات للمستخدمين
            </p>
          </Card>
          <Card className="text-center p-6">
            <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-1">تكامل سهل</h3>
            <p className="text-sm text-muted-foreground">
              واجهة برمجية بسيطة
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
