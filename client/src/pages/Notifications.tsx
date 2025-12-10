import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Mail, MessageSquare, Phone, Clock, Circle } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function Notifications() {
  const { data: notifications, isLoading } = trpc.notifications.list.useQuery();
  const { data: unreadCount } = trpc.notifications.unreadCount.useQuery();
  const markAsRead = trpc.notifications.markAsRead.useMutation();
  const utils = trpc.useUtils();

  const handleNotificationClick = async (id: number, isRead: boolean) => {
    if (!isRead) {
      await markAsRead.mutateAsync({ id });
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "email":
        return <Mail className="h-5 w-5" />;
      case "sms":
        return <MessageSquare className="h-5 w-5" />;
      case "push":
        return <Bell className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-24" />
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">الإشعارات</h1>
            <p className="text-muted-foreground text-sm">جميع التنبيهات والإشعارات</p>
          </div>
        </div>
        {unreadCount && unreadCount > 0 && (
          <Badge variant="destructive" className="text-sm px-3 py-1">
            {unreadCount} إشعار جديد
          </Badge>
        )}
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        {!notifications || notifications.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-lg">لا توجد إشعارات</p>
              <p className="text-muted-foreground text-sm">ستظهر الإشعارات الجديدة هنا</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <Card
                key={notification.id}
                className={`message-card cursor-pointer ${!notification.isRead ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification.id, notification.isRead)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-full ${!notification.isRead ? 'bg-primary/10' : 'bg-muted'}`}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{notification.title}</span>
                          <Badge variant="outline" className="text-xs">
                            {notification.type === "email" && "بريد"}
                            {notification.type === "push" && "تنبيه"}
                            {notification.type === "sms" && "رسالة"}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {notification.content}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span dir="ltr">
                          {format(new Date(notification.sentAt), "HH:mm", { locale: ar })}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(notification.sentAt), "dd MMM", { locale: ar })}
                      </span>
                      {!notification.isRead && (
                        <Circle className="h-3 w-3 fill-primary text-primary" />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
