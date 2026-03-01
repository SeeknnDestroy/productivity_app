"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskCard } from "./task-card";
import type { MatrixTask, MatrixQuadrant as QuadrantType } from "@/types";

interface QuadrantProps {
  id: QuadrantType;
  title: string;
  description: string;
  tasks: MatrixTask[];
  colorClass: string;
}

export function Quadrant({
  id,
  title,
  description,
  tasks,
  colorClass,
}: QuadrantProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl border-2 transition-colors ${
        isOver ? "border-primary bg-primary/5" : "border-border"
      }`}
    >
      <div className={`rounded-t-[10px] px-4 py-3 ${colorClass}`}>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="text-xs text-white/80">{description}</p>
      </div>

      <ScrollArea className="flex-1 p-3">
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2 min-h-[100px]">
            {tasks.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                Görev eklemek için sürükle veya + kullan
              </p>
            ) : (
              tasks.map((task) => <TaskCard key={task.id} task={task} />)
            )}
          </div>
        </SortableContext>
      </ScrollArea>
    </div>
  );
}
