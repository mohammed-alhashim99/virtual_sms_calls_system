import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { toast } from "sonner";
import { Mail, Phone, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";

type Step = "email" | "otp" | "success";

export default function Login() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const sendOtp = trpc.auth.sendOtp.useMutation();
  const verifyOtp = trpc.auth.verifyOtp.useMutation();

  const handleSendOtp = async () => {
    if (!email || !email.includes("@")) {
      toast.error("يرجى إدخال بريد إلكتروني صحيح");
      return;
    }

    try {
      const result = await sendOtp.mutateAsync({ email });
      if (result.success) {
        toast.success(result.message);
        setStep("otp");
      }
    } catch {
      toast.error("حدث خطأ أثناء إرسال رمز التحقق");
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      toast.error("يرجى إدخال رمز التحقق كاملاً");
      return;
    }

    try {
      const result = await verifyOtp.mutateAsync({ email, code: otp });
      if (result.success) {
        toast.success(result.message);
        setStep("success");
        setTimeout(() => {
          setLocation("/dashboard");
        }, 1500);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("حدث خطأ أثناء التحقق من الرمز");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-4">
            <Phone className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-2">نظام الأرقام الافتراضية</h1>
          <p className="text-muted-foreground">
            استقبل رسائلك ومكالماتك عبر رقم رقمي خاص
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle>
              {step === "email" && "تسجيل الدخول"}
              {step === "otp" && "التحقق من الرمز"}
              {step === "success" && "تم بنجاح!"}
            </CardTitle>
            <CardDescription>
              {step === "email" && "أدخل بريدك الإلكتروني لتلقي رمز التحقق"}
              {step === "otp" && `تم إرسال رمز التحقق إلى ${email}`}
              {step === "success" && "جاري تحويلك إلى لوحة التحكم..."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === "email" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="example@email.com"
                      dir="ltr"
                      className="pr-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                    />
                  </div>
                </div>
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleSendOtp}
                  disabled={sendOtp.isPending}
                >
                  {sendOtp.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      إرسال رمز التحقق
                      <ArrowRight className="h-4 w-4 mr-2" />
                    </>
                  )}
                </Button>
              </div>
            )}

            {step === "otp" && (
              <div className="space-y-6">
                <div className="flex justify-center" dir="ltr">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleVerifyOtp}
                  disabled={verifyOtp.isPending || otp.length !== 6}
                >
                  {verifyOtp.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري التحقق...
                    </>
                  ) : (
                    "تأكيد الرمز"
                  )}
                </Button>
                <div className="text-center">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setStep("email");
                      setOtp("");
                    }}
                  >
                    تغيير البريد الإلكتروني
                  </Button>
                  <span className="mx-2 text-muted-foreground">|</span>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleSendOtp}
                    disabled={sendOtp.isPending}
                  >
                    إعادة إرسال الرمز
                  </Button>
                </div>
              </div>
            )}

            {step === "success" && (
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-4">
                  <CheckCircle2 className="h-12 w-12 text-primary" />
                </div>
                <p className="text-lg font-medium">تم تسجيل الدخول بنجاح</p>
                <Loader2 className="h-6 w-6 animate-spin mx-auto mt-4 text-primary" />
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          بتسجيل الدخول، أنت توافق على{" "}
          <a href="#" className="text-primary hover:underline">شروط الاستخدام</a>
          {" "}و{" "}
          <a href="#" className="text-primary hover:underline">سياسة الخصوصية</a>
        </p>
      </div>
    </div>
  );
}
