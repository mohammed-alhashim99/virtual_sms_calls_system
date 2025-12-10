import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Building2, Clock, CheckCheck, Circle } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Messages() {
  const { data: messages, isLoading } = trpc.messages.list.useQuery();
  const { data: unreadCount } = trpc.messages.unreadCount.useQuery();
  const markAsRead = trpc.messages.markAsRead.useMutation();
  const utils = trpc.useUtils();
  
  const [selectedMessage, setSelectedMessage] = useState<NonNullable<typeof messages>[number] | null>(null);

  const handleMessageClick = async (message: NonNullable<typeof messages>[number]) => {
    setSelectedMessage(message);
    if (!message.isRead) {
      await markAsRead.mutateAsync({ id: message.id });
      utils.messages.list.invalidate();
      utils.messages.unreadCount.invalidate();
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
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <MessageSquare className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">صندوق الرسائل</h1>
            <p className="text-muted-foreground text-sm">جميع الرسائل النصية الواردة</p>
          </div>
        </div>
        {unreadCount && unreadCount > 0 && (
          <Badge variant="destructive" className="text-sm px-3 py-1">
            {unreadCount} رسالة جديدة
          </Badge>
        )}
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        {!messages || messages.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-lg">لا توجد رسائل بعد</p>
              <p className="text-muted-foreground text-sm">ستظهر الرسائل الواردة هنا</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <Card
                key={message.id}
                className={`message-card cursor-pointer ${!message.isRead ? 'unread' : ''}`}
                onClick={() => handleMessageClick(message)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-full ${message.isFromGovernment ? 'bg-primary/10' : 'bg-muted'}`}>
                        {message.isFromGovernment ? (
                          <Building2 className="h-5 w-5 text-primary" />
                        ) : (
                          <MessageSquare className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{message.senderName}</span>
                          {message.isFromGovernment && (
                            <span className="gov-badge">جهة حكومية</span>
                          )}
                          {message.isImportant && (
                            <Badge variant="destructive" className="text-xs">مهم</Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {message.content}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span dir="ltr">
                          {format(new Date(message.receivedAt), "HH:mm", { locale: ar })}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(message.receivedAt), "dd MMM", { locale: ar })}
                      </span>
                      {message.isRead ? (
                        <CheckCheck className="h-4 w-4 text-primary" />
                      ) : (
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

      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedMessage?.isFromGovernment && (
                <Building2 className="h-5 w-5 text-primary" />
              )}
              {selectedMessage?.senderName}
              {selectedMessage?.isFromGovernment && (
                <span className="gov-badge">جهة حكومية</span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {selectedMessage && format(new Date(selectedMessage.receivedAt), "dd MMMM yyyy - HH:mm", { locale: ar })}
              </span>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="whitespace-pre-wrap">{selectedMessage?.content}</p>
            </div>
            {selectedMessage?.senderNumber && (
              <div className="text-sm text-muted-foreground">
                <span>رقم المرسل: </span>
                <span dir="ltr" className="font-mono">{selectedMessage.senderNumber}</span>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
