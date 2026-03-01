"use client";

import { motion } from "framer-motion";
import { usePomodoroStore } from "@/stores/pomodoro-store";
import type { PomodoroPhase } from "@/types";

const phaseColors: Record<PomodoroPhase, string> = {
  work: "#ef4444",
  shortBreak: "#10b981",
  longBreak: "#3b82f6",
};

const phaseLabels: Record<PomodoroPhase, string> = {
  work: "Çalışma",
  shortBreak: "Kısa Mola",
  longBreak: "Uzun Mola",
};

export function TimerDisplay() {
  const phase = usePomodoroStore((s) => s.phase);
  const timeRemaining = usePomodoroStore((s) => s.timeRemaining);
  const settings = usePomodoroStore((s) => s.settings);
  const isRunning = usePomodoroStore((s) => s.isRunning);

  const totalSeconds =
    phase === "work"
      ? settings.workDuration * 60
      : phase === "shortBreak"
        ? settings.shortBreakDuration * 60
        : settings.longBreakDuration * 60;

  const progress = totalSeconds > 0 ? timeRemaining / totalSeconds : 0;
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const color = phaseColors[phase];

  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-4">
      <motion.div
        className="text-sm font-medium uppercase tracking-wider"
        style={{ color }}
        key={phase}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {phaseLabels[phase]}
      </motion.div>

      <div className="relative">
        <svg width="280" height="280" viewBox="0 0 280 280">
          <circle
            cx="140"
            cy="140"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted/30"
          />
          <motion.circle
            cx="140"
            cy="140"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 140 140)"
            initial={false}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-5xl font-bold tabular-nums"
            key={timeRemaining}
            initial={false}
            animate={isRunning ? { scale: [1, 1.02, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </motion.span>
        </div>
      </div>
    </div>
  );
}
