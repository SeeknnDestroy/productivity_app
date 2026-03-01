"use client";

import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TimerDisplay } from "@/components/pomodoro/timer-display";
import { TimerControls } from "@/components/pomodoro/timer-controls";
import { SessionHistory } from "@/components/pomodoro/session-history";
import { PomodoroSettings } from "@/components/pomodoro/pomodoro-settings";
import { usePomodoroStore } from "@/stores/pomodoro-store";

export default function PomodoroPage() {
  const isRunning = usePomodoroStore((s) => s.isRunning);
  const tick = usePomodoroStore((s) => s.tick);
  const completedSessions = usePomodoroStore((s) => s.completedSessions);
  const settings = usePomodoroStore((s) => s.settings);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const currentRound =
    (completedSessions % settings.sessionsBeforeLongBreak) + 1;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="flex flex-col items-center justify-center gap-6 py-10">
            <div className="flex items-center gap-2">
              {Array.from({ length: settings.sessionsBeforeLongBreak }).map(
                (_, i) => (
                  <div
                    key={i}
                    className={`h-2 w-8 rounded-full transition-colors ${
                      i < currentRound
                        ? "bg-primary"
                        : "bg-muted"
                    }`}
                  />
                )
              )}
              <Badge variant="outline" className="ml-2">
                {currentRound}/{settings.sessionsBeforeLongBreak}
              </Badge>
            </div>

            <TimerDisplay />
            <TimerControls />

            <div className="flex items-center gap-2">
              <PomodoroSettings />
            </div>
          </CardContent>
        </Card>

        <SessionHistory />
      </div>
    </div>
  );
}
