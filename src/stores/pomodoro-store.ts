import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PomodoroPhase, PomodoroSession, PomodoroSettings } from "@/types";

interface PomodoroState {
  settings: PomodoroSettings;
  phase: PomodoroPhase;
  timeRemaining: number; // saniye
  isRunning: boolean;
  completedSessions: number;
  sessions: PomodoroSession[];

  setSettings: (settings: Partial<PomodoroSettings>) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  tick: () => void;
  completePhase: () => void;
  skipPhase: () => void;
}

const DEFAULT_SETTINGS: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
};

function getPhaseSeconds(phase: PomodoroPhase, settings: PomodoroSettings): number {
  switch (phase) {
    case "work":
      return settings.workDuration * 60;
    case "shortBreak":
      return settings.shortBreakDuration * 60;
    case "longBreak":
      return settings.longBreakDuration * 60;
  }
}

function getNextPhase(
  currentPhase: PomodoroPhase,
  completedSessions: number,
  sessionsBeforeLongBreak: number
): PomodoroPhase {
  if (currentPhase === "work") {
    return (completedSessions + 1) % sessionsBeforeLongBreak === 0
      ? "longBreak"
      : "shortBreak";
  }
  return "work";
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      phase: "work",
      timeRemaining: DEFAULT_SETTINGS.workDuration * 60,
      isRunning: false,
      completedSessions: 0,
      sessions: [],

      setSettings: (newSettings) =>
        set((state) => {
          const settings = { ...state.settings, ...newSettings };
          return {
            settings,
            timeRemaining: state.isRunning
              ? state.timeRemaining
              : getPhaseSeconds(state.phase, settings),
          };
        }),

      startTimer: () => set({ isRunning: true }),
      pauseTimer: () => set({ isRunning: false }),

      resetTimer: () =>
        set((state) => ({
          isRunning: false,
          timeRemaining: getPhaseSeconds(state.phase, state.settings),
        })),

      tick: () =>
        set((state) => {
          if (!state.isRunning || state.timeRemaining <= 0) return state;
          const newTime = state.timeRemaining - 1;
          if (newTime <= 0) {
            get().completePhase();
            return {};
          }
          return { timeRemaining: newTime };
        }),

      completePhase: () =>
        set((state) => {
          const session: PomodoroSession = {
            id: crypto.randomUUID(),
            phase: state.phase,
            duration:
              getPhaseSeconds(state.phase, state.settings) - state.timeRemaining,
            completedAt: new Date().toISOString(),
          };

          const newCompleted =
            state.phase === "work"
              ? state.completedSessions + 1
              : state.completedSessions;

          const nextPhase = getNextPhase(
            state.phase,
            state.completedSessions,
            state.settings.sessionsBeforeLongBreak
          );

          return {
            sessions: [session, ...state.sessions].slice(0, 100),
            completedSessions: newCompleted,
            phase: nextPhase,
            timeRemaining: getPhaseSeconds(nextPhase, state.settings),
            isRunning: false,
          };
        }),

      skipPhase: () =>
        set((state) => {
          const nextPhase = getNextPhase(
            state.phase,
            state.completedSessions,
            state.settings.sessionsBeforeLongBreak
          );
          return {
            phase: nextPhase,
            timeRemaining: getPhaseSeconds(nextPhase, state.settings),
            isRunning: false,
          };
        }),
    }),
    {
      name: "pomodoro-storage",
      partialize: (state) => ({
        settings: state.settings,
        sessions: state.sessions,
        completedSessions: state.completedSessions,
      }),
    }
  )
);
