"use client";

import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePomodoroStore } from "@/stores/pomodoro-store";

export function TimerControls() {
  const isRunning = usePomodoroStore((s) => s.isRunning);
  const startTimer = usePomodoroStore((s) => s.startTimer);
  const pauseTimer = usePomodoroStore((s) => s.pauseTimer);
  const resetTimer = usePomodoroStore((s) => s.resetTimer);
  const skipPhase = usePomodoroStore((s) => s.skipPhase);

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="icon" onClick={resetTimer}>
        <RotateCcw className="h-4 w-4" />
      </Button>

      <Button
        size="lg"
        className="h-14 w-14 rounded-full"
        onClick={isRunning ? pauseTimer : startTimer}
      >
        {isRunning ? (
          <Pause className="h-6 w-6" />
        ) : (
          <Play className="h-6 w-6 ml-0.5" />
        )}
      </Button>

      <Button variant="outline" size="icon" onClick={skipPhase}>
        <SkipForward className="h-4 w-4" />
      </Button>
    </div>
  );
}
