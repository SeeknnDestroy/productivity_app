"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePomodoroStore } from "@/stores/pomodoro-store";
import type { PomodoroPhase } from "@/types";

const phaseLabels: Record<PomodoroPhase, string> = {
  work: "Çalışma",
  shortBreak: "Kısa Mola",
  longBreak: "Uzun Mola",
};

const phaseVariants: Record<PomodoroPhase, "default" | "secondary" | "outline"> = {
  work: "default",
  shortBreak: "secondary",
  longBreak: "outline",
};

export function SessionHistory() {
  const sessions = usePomodoroStore((s) => s.sessions);
  const completedSessions = usePomodoroStore((s) => s.completedSessions);

  const today = new Date().toISOString().split("T")[0];
  const todaySessions = sessions.filter((s) =>
    s.completedAt.startsWith(today)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Oturum Geçmişi</span>
          <Badge variant="secondary">{completedSessions} toplam</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {todaySessions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Henüz bugün tamamlanan oturum yok.
            <br />
            Zamanlayıcıyı başlat!
          </p>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {todaySessions.map((session) => {
                const time = new Date(session.completedAt);
                return (
                  <div
                    key={session.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={phaseVariants[session.phase]}>
                        {phaseLabels[session.phase]}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {Math.round(session.duration / 60)} dk
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {time.toLocaleTimeString("tr-TR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
