import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TimeBlock, TimeBlockCategory } from "@/types";

const CATEGORY_COLORS: Record<TimeBlockCategory, string> = {
  work: "#3b82f6",
  meeting: "#f59e0b",
  personal: "#10b981",
  break: "#8b5cf6",
};

interface TimeBlockState {
  blocks: TimeBlock[];

  addBlock: (block: Omit<TimeBlock, "id" | "color">) => void;
  updateBlock: (id: string, updates: Partial<TimeBlock>) => void;
  deleteBlock: (id: string) => void;
  getBlocksByDay: (dayOfWeek: number) => TimeBlock[];
  getTotalMinutesByDay: (dayOfWeek: number) => number;
}

export const useTimeBlockStore = create<TimeBlockState>()(
  persist(
    (set, get) => ({
      blocks: [],

      addBlock: (block) =>
        set((state) => ({
          blocks: [
            ...state.blocks,
            {
              ...block,
              id: crypto.randomUUID(),
              color: CATEGORY_COLORS[block.category],
            },
          ],
        })),

      updateBlock: (id, updates) =>
        set((state) => ({
          blocks: state.blocks.map((b) => {
            if (b.id !== id) return b;
            const updated = { ...b, ...updates };
            if (updates.category) {
              updated.color = CATEGORY_COLORS[updates.category];
            }
            return updated;
          }),
        })),

      deleteBlock: (id) =>
        set((state) => ({
          blocks: state.blocks.filter((b) => b.id !== id),
        })),

      getBlocksByDay: (dayOfWeek) =>
        get().blocks.filter((b) => b.dayOfWeek === dayOfWeek),

      getTotalMinutesByDay: (dayOfWeek) =>
        get()
          .blocks.filter((b) => b.dayOfWeek === dayOfWeek)
          .reduce((sum, b) => sum + b.durationMinutes, 0),
    }),
    { name: "time-block-storage" }
  )
);
