import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { 
  Phone, 
  PhoneIncoming, 
  PhoneMissed, 
  Voicemail, 
  Building2, 
  Clock,
  Play,
  Pause
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CallType = "incoming" | "missed" | "voicemail";

const callTypeConfig: Record<CallType, { icon: typeof Phone; label: string; className: string }> = {
  incoming: { icon: PhoneIncoming, label: "مكالمة واردة", className: "call-incoming" },
  missed: { icon: PhoneMissed, label: "مكالمة فائتة", className: "call-missed" },
  voicemail: { icon: Voicemail, label: "رسالة صوتية", className: "call-voicemail" },
};

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function Calls() {
  const { data: calls, isLoading } = trpc.calls.list.useQuery();
  const { data: missedCount } = trpc.calls.missedCount.useQuery();
  
  const [selectedCall, setSelectedCall] = useState<NonNullable<typeof calls>[number] | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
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
            <Phone className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">سجل المكالمات</h1>
            <p className="text-muted-foreground text-sm">جميع المكالمات الواردة والفائتة</p>
          </div>
        </div>
        {missedCount && missedCount > 0 && (
          <Badge variant="destructive" className="text-sm px-3 py-1">
            {missedCount} مكالمة فائتة
          </Badge>
        )}
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        {!calls || calls.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Phone className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-lg">لا توجد مكالمات بعد</p>
              <p className="text-muted-foreground text-sm">ستظهر المكالمات الواردة هنا</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {calls.map((call) => {
              const config = callTypeConfig[call.callType as CallType];
              const CallIcon = config.icon;
              
              return (
                <Card
                  key={call.id}
                  className="message-card cursor-pointer"
                  onClick={() => setSelectedCall(call)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`p-2 rounded-full ${call.isFromGovernment ? 'bg-primary/10' : 'bg-muted'}`}>
                          <CallIcon className={`h-5 w-5 ${config.className}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{call.callerName}</span>
                            {call.isFromGovernment && (
                              <span className="gov-badge">جهة حكومية</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <Badge variant="outline" className={config.className}>
                              {config.label}
                            </Badge>
                            {call.duration > 0 && (
                              <span>{formatDuration(call.duration)}</span>
                            )}
                            {call.voicemailUrl && (
                              <Badge variant="secondary">
                                <Voicemail className="h-3 w-3 ml-1" />
                                رسالة صوتية
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span dir="ltr">
                            {format(new Date(call.callStartedAt), "HH:mm", { locale: ar })}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(call.callStartedAt), "dd MMM", { locale: ar })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <Dialog open={!!selectedCall} onOpenChange={() => {
        setSelectedCall(null);
        setIsPlaying(false);
        if (audioRef.current) {
          audioRef.current.pause();
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedCall?.isFromGovernment && (
                <Building2 className="h-5 w-5 text-primary" />
              )}
              {selectedCall?.callerName}
              {selectedCall?.isFromGovernment && (
                <span className="gov-badge">جهة حكومية</span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>
                  {selectedCall && format(new Date(selectedCall.callStartedAt), "dd MMMM yyyy - HH:mm", { locale: ar })}
                </span>
              </div>
            </div>
            
            <div className="p-4 bg-muted rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">نوع المكالمة</span>
                {selectedCall && (
                  <Badge variant="outline" className={callTypeConfig[selectedCall.callType as CallType].className}>
                    {callTypeConfig[selectedCall.callType as CallType].label}
                  </Badge>
                )}
              </div>
              {selectedCall && selectedCall.duration > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">مدة المكالمة</span>
                  <span dir="ltr">{formatDuration(selectedCall.duration)}</span>
                </div>
              )}
              {selectedCall?.callerNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">رقم المتصل</span>
                  <span dir="ltr" className="font-mono">{selectedCall.callerNumber}</span>
                </div>
              )}
            </div>

            {selectedCall?.voicemailUrl && (
              <div className="p-4 bg-accent/50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <Voicemail className="h-4 w-4" />
                    رسالة صوتية
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handlePlayPause}
                    className="shrink-0"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-0 transition-all duration-200" />
                  </div>
                  <audio
                    ref={audioRef}
                    src={selectedCall.voicemailUrl}
                    onEnded={() => setIsPlaying(false)}
                  />
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
