import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { 
  Phone, 
  MessageSquare, 
  Bell, 
  Building2, 
  Copy,
  ArrowLeft,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { toast } from "sonner";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: virtualNumber, isLoading: numberLoading } = trpc.virtualNumber.get.useQuery();
  const { data: messages, isLoading: messagesLoading } = trpc.messages.list.useQuery();
  const { data: calls, isLoading: callsLoading } = trpc.calls.list.useQuery();
  const { data: unreadMessages } = trpc.messages.unreadCount.useQuery();
  const { data: missedCalls } = trpc.calls.missedCount.useQuery();
  const { data: unreadNotifications } = trpc.notifications.unreadCount.useQuery();

  const handleCopyNumber = () => {
    if (virtualNumber?.phoneNumber) {
      navigator.clipboard.writeText(`${virtualNumber.countryCode}${virtualNumber.phoneNumber}`);
      toast.success("تم نسخ الرقم");
    }
  };

  const recentMessages = messages?.slice(0, 3) || [];
  const recentCalls = calls?.slice(0, 3) || [];

  return (
    <div className="p-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">
          مرحباً، {user?.name || "مستخدم"}
        </h1>
        <p className="text-muted-foreground">
          إليك ملخص نشاطك اليوم
        </p>
      </div>

      {/* Virtual Number Card */}
      <Card className="mb-6 bg-gradient-to-l from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">رقمك الافتراضي</p>
              {numberLoading ? (
                <Skeleton className="h-8 w-48" />
              ) : (
                <div className="virtual-number text-2xl font-bold text-primary">
                  {virtualNumber ? `${virtualNumber.countryCode} ${virtualNumber.phoneNumber}` : "غير متوفر"}
                </div>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={handleCopyNumber}>
              <Copy className="h-4 w-4 ml-2" />
              نسخ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">رسائل جديدة</p>
                <p className="text-3xl font-bold">{unreadMessages || 0}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">مكالمات فائتة</p>
                <p className="text-3xl font-bold">{missedCalls || 0}</p>
              </div>
              <div className="p-3 bg-destructive/10 rounded-full">
                <Phone className="h-6 w-6 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إشعارات</p>
                <p className="text-3xl font-bold">{unreadNotifications || 0}</p>
              </div>
              <div className="p-3 bg-accent rounded-full">
                <Bell className="h-6 w-6 text-accent-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Messages */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">آخر الرسائل</CardTitle>
              <CardDescription>أحدث الرسائل الواردة</CardDescription>
            </div>
            <Link href="/messages">
              <Button variant="ghost" size="sm">
                عرض الكل
                <ArrowLeft className="h-4 w-4 mr-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {messagesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentMessages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>لا توجد رسائل بعد</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentMessages.map((message) => (
                  <div 
                    key={message.id} 
                    className={`p-3 rounded-lg border ${!message.isRead ? 'bg-accent/30' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {message.isFromGovernment ? (
                          <Building2 className="h-4 w-4 text-primary shrink-0" />
                        ) : (
                          <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{message.senderName}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {message.content}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Clock className="h-3 w-3" />
                        <span dir="ltr">
                          {format(new Date(message.receivedAt), "HH:mm", { locale: ar })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Calls */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">آخر المكالمات</CardTitle>
              <CardDescription>أحدث المكالمات الواردة</CardDescription>
            </div>
            <Link href="/calls">
              <Button variant="ghost" size="sm">
                عرض الكل
                <ArrowLeft className="h-4 w-4 mr-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {callsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentCalls.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>لا توجد مكالمات بعد</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCalls.map((call) => (
                  <div key={call.id} className="p-3 rounded-lg border">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {call.isFromGovernment ? (
                          <Building2 className="h-4 w-4 text-primary shrink-0" />
                        ) : (
                          <Phone className={`h-4 w-4 shrink-0 ${
                            call.callType === 'missed' ? 'text-destructive' : 'text-muted-foreground'
                          }`} />
                        )}
                        <div>
                          <p className="font-medium text-sm">{call.callerName}</p>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              call.callType === 'missed' ? 'text-destructive' : ''
                            }`}
                          >
                            {call.callType === 'incoming' && 'واردة'}
                            {call.callType === 'missed' && 'فائتة'}
                            {call.callType === 'voicemail' && 'رسالة صوتية'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Clock className="h-3 w-3" />
                        <span dir="ltr">
                          {format(new Date(call.callStartedAt), "HH:mm", { locale: ar })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
