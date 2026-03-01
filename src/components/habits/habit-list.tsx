"use client";

import { useState } from "react";
import { Plus, Trash2, Flame } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
import { useHabitStore } from "@/stores/habit-store";
import type { HabitFrequency } from "@/types";

function formatToday(): string {
  return new Date().toISOString().split("T")[0];
}

export function HabitList() {
  const habits = useHabitStore((s) => s.habits);
  const addHabit = useHabitStore((s) => s.addHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const toggleCompletion = useHabitStore((s) => s.toggleCompletion);
  const isCompleted = useHabitStore((s) => s.isCompleted);
  const getStreak = useHabitStore((s) => s.getStreak);
  const getCompletionRate = useHabitStore((s) => s.getCompletionRate);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [targetPerWeek, setTargetPerWeek] = useState(7);

  const today = formatToday();

  function handleAdd() {
    if (!name.trim()) return;
    addHabit({ name: name.trim(), frequency, targetPerWeek });
    setName("");
    setOpen(false);
  }

  const completedToday = habits.filter((h) => isCompleted(h.id, today)).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Alışkanlıklar</span>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {completedToday}/{habits.length} bugün
            </Badge>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Ekle
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Yeni Alışkanlık</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>İsim</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alışkanlık adı..."
                      onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Sıklık</Label>
                    <Select
                      value={frequency}
                      onValueChange={(v) => setFrequency(v as HabitFrequency)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Günlük</SelectItem>
                        <SelectItem value="weekly">Haftalık</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Haftalık Hedef</Label>
                    <Input
                      type="number"
                      min={1}
                      max={7}
                      value={targetPerWeek}
                      onChange={(e) => setTargetPerWeek(Number(e.target.value))}
                    />
                  </div>
                  <Button onClick={handleAdd} disabled={!name.trim()}>
                    Ekle
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {habits.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Henüz alışkanlık eklenmemiş. İlk alışkanlığını ekle!
          </p>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => {
              const completed = isCompleted(habit.id, today);
              const streak = getStreak(habit.id);
              const rate = getCompletionRate(habit.id, 30);

              return (
                <div
                  key={habit.id}
                  className="group flex items-center gap-3 rounded-lg border p-3"
                >
                  <button
                    onClick={() => toggleCompletion(habit.id, today)}
                    className={`h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                      completed
                        ? "border-transparent text-white"
                        : "border-muted-foreground/30 hover:border-muted-foreground"
                    }`}
                    style={{
                      backgroundColor: completed ? habit.color : "transparent",
                    }}
                  >
                    {completed && <span className="text-sm">✓</span>}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{habit.name}</p>
                      {streak > 0 && (
                        <Badge
                          variant="outline"
                          className="gap-1 text-xs"
                        >
                          <Flame className="h-3 w-3 text-orange-500" />
                          {streak}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={rate} className="h-1.5 flex-1" />
                      <span className="text-xs text-muted-foreground">
                        {Math.round(rate)}%
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 text-destructive"
                    onClick={() => deleteHabit(habit.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
