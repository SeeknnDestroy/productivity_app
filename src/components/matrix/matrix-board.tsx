"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Quadrant } from "./quadrant";
import { useMatrixStore } from "@/stores/matrix-store";
import type { MatrixQuadrant } from "@/types";

const quadrantConfig: {
  id: MatrixQuadrant;
  title: string;
  description: string;
  colorClass: string;
}[] = [
  {
    id: "urgentImportant",
    title: "Acil & Önemli",
    description: "Hemen yap",
    colorClass: "bg-red-500",
  },
  {
    id: "notUrgentImportant",
    title: "Önemli & Acil Değil",
    description: "Planla",
    colorClass: "bg-blue-500",
  },
  {
    id: "urgentNotImportant",
    title: "Acil & Önemli Değil",
    description: "Devret",
    colorClass: "bg-amber-500",
  },
  {
    id: "notUrgentNotImportant",
    title: "Acil Değil & Önemli Değil",
    description: "Ele",
    colorClass: "bg-gray-500",
  },
];

export function MatrixBoard() {
  const tasks = useMatrixStore((s) => s.tasks);
  const addTask = useMatrixStore((s) => s.addTask);
  const moveTask = useMatrixStore((s) => s.moveTask);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [quadrant, setQuadrant] = useState<MatrixQuadrant>("urgentImportant");
  const [dueDate, setDueDate] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const overId = over.id as string;
    const isQuadrant = quadrantConfig.some((q) => q.id === overId);

    if (isQuadrant) {
      moveTask(active.id as string, overId as MatrixQuadrant);
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const overId = over.id as string;
    const isQuadrant = quadrantConfig.some((q) => q.id === overId);

    if (isQuadrant) {
      const activeTask = tasks.find((t) => t.id === active.id);
      if (activeTask && activeTask.quadrant !== overId) {
        moveTask(active.id as string, overId as MatrixQuadrant);
      }
    }
  }

  function handleAddTask() {
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      description: description.trim(),
      quadrant,
      dueDate: dueDate || undefined,
    });
    setTitle("");
    setDescription("");
    setDueDate("");
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Görev Ekle
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Görev</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Başlık</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Görev başlığı..."
                  onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                />
              </div>
              <div className="grid gap-2">
                <Label>Açıklama</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="İsteğe bağlı açıklama..."
                />
              </div>
              <div className="grid gap-2">
                <Label>Çeyrek</Label>
                <Select
                  value={quadrant}
                  onValueChange={(v) => setQuadrant(v as MatrixQuadrant)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {quadrantConfig.map((q) => (
                      <SelectItem key={q.id} value={q.id}>
                        {q.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Son Tarih</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <Button onClick={handleAddTask} disabled={!title.trim()}>
                Ekle
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {quadrantConfig.map((q) => (
            <Quadrant
              key={q.id}
              id={q.id}
              title={q.title}
              description={q.description}
              colorClass={q.colorClass}
              tasks={tasks.filter((t) => t.quadrant === q.id)}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
