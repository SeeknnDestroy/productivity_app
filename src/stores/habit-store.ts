import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Habit, HabitCompletion } from "@/types";

const HABIT_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#f97316",
];

interface HabitState {
  habits: Habit[];
  completions: HabitCompletion[];

  addHabit: (habit: Omit<Habit, "id" | "createdAt" | "color">) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleCompletion: (habitId: string, date: string) => void;
  isCompleted: (habitId: string, date: string) => boolean;
  getStreak: (habitId: string) => number;
  getCompletionsForDate: (date: string) => HabitCompletion[];
  getCompletionRate: (habitId: string, days: number) => number;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      completions: [],

      addHabit: (habit) =>
        set((state) => ({
          habits: [
            ...state.habits,
            {
              ...habit,
              id: crypto.randomUUID(),
              color: HABIT_COLORS[state.habits.length % HABIT_COLORS.length],
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateHabit: (id, updates) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          ),
        })),

      deleteHabit: (id) =>
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
          completions: state.completions.filter((c) => c.habitId !== id),
        })),

      toggleCompletion: (habitId, date) =>
        set((state) => {
          const exists = state.completions.some(
            (c) => c.habitId === habitId && c.date === date
          );
          return {
            completions: exists
              ? state.completions.filter(
                  (c) => !(c.habitId === habitId && c.date === date)
                )
              : [...state.completions, { habitId, date }],
          };
        }),

      isCompleted: (habitId, date) =>
        get().completions.some(
          (c) => c.habitId === habitId && c.date === date
        ),

      getStreak: (habitId) => {
        const completions = get()
          .completions.filter((c) => c.habitId === habitId)
          .map((c) => c.date)
          .sort()
          .reverse();

        if (completions.length === 0) return 0;

        let streak = 0;
        const today = new Date();

        for (let i = 0; i < 365; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(checkDate.getDate() - i);
          const dateStr = formatDate(checkDate);

          if (completions.includes(dateStr)) {
            streak++;
          } else if (i > 0) {
            break;
          }
        }

        return streak;
      },

      getCompletionsForDate: (date) =>
        get().completions.filter((c) => c.date === date),

      getCompletionRate: (habitId, days) => {
        const today = new Date();
        let completed = 0;

        for (let i = 0; i < days; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(checkDate.getDate() - i);
          const dateStr = formatDate(checkDate);

          if (get().isCompleted(habitId, dateStr)) {
            completed++;
          }
        }

        return days > 0 ? (completed / days) * 100 : 0;
      },
    }),
    { name: "habit-storage" }
  )
);
