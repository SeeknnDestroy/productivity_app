import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MatrixTask, MatrixQuadrant } from "@/types";

interface MatrixState {
  tasks: MatrixTask[];

  addTask: (task: Omit<MatrixTask, "id" | "createdAt" | "completed">) => void;
  updateTask: (id: string, updates: Partial<MatrixTask>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, quadrant: MatrixQuadrant) => void;
  toggleComplete: (id: string) => void;
  getTasksByQuadrant: (quadrant: MatrixQuadrant) => MatrixTask[];
}

export const useMatrixStore = create<MatrixState>()(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...task,
              id: crypto.randomUUID(),
              completed: false,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      moveTask: (id, quadrant) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, quadrant } : t
          ),
        })),

      toggleComplete: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      getTasksByQuadrant: (quadrant) =>
        get().tasks.filter((t) => t.quadrant === quadrant),
    }),
    { name: "matrix-storage" }
  )
);
