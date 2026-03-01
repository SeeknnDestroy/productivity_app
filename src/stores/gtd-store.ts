import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GtdItem, GtdCategory } from "@/types";

interface GtdState {
  items: GtdItem[];

  addItem: (item: Omit<GtdItem, "id" | "createdAt" | "completed">) => void;
  updateItem: (id: string, updates: Partial<GtdItem>) => void;
  deleteItem: (id: string) => void;
  moveItem: (id: string, category: GtdCategory) => void;
  toggleComplete: (id: string) => void;
  getItemsByCategory: (category: GtdCategory) => GtdItem[];
  getProjectItems: (projectId: string) => GtdItem[];
}

export const useGtdStore = create<GtdState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => ({
          items: [
            ...state.items,
            {
              ...item,
              id: crypto.randomUUID(),
              completed: false,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          ),
        })),

      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      moveItem: (id, category) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, category } : item
          ),
        })),

      toggleComplete: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, completed: !item.completed } : item
          ),
        })),

      getItemsByCategory: (category) =>
        get().items.filter((item) => item.category === category),

      getProjectItems: (projectId) =>
        get().items.filter((item) => item.projectId === projectId),
    }),
    { name: "gtd-storage" }
  )
);
