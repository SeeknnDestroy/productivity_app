"use client";

import { Timer, CheckCircle2, Target, CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePomodoroStore } from "@/stores/pomodoro-store";
import { useMatrixStore } from "@/stores/matrix-store";
import { useHabitStore } from "@/stores/habit-store";
import { useTimeBlockStore } from "@/stores/time-block-store";

export function StatsCards() {
  const sessions = usePomodoroStore((s) => s.sessions);
  const tasks = useMatrixStore((s) => s.tasks);
  const habits = useHabitStore((s) => s.habits);
  const getStreak = useHabitStore((s) => s.getStreak);
  const blocks = useTimeBlockStore((s) => s.blocks);

  const today = new Date().toISOString().split("T")[0];
  const todaySessions = sessions.filter(
    (s) => s.completedAt.startsWith(today) && s.phase === "work"
  );
  const completedTasks = tasks.filter((t) => t.completed).length;
  const activeTasks = tasks.filter((t) => !t.completed).length;

  const bestStreak = habits.reduce((max, h) => {
    const streak = getStreak(h.id);
    return streak > max ? streak : max;
  }, 0);

  const stats = [
    {
      title: "Bugünkü Pomodoro",
      value: todaySessions.length,
      description: `${todaySessions.length * 25} dakika odaklanma`,
      icon: Timer,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
    {
      title: "Tamamlanan Görevler",
      value: completedTasks,
      description: `${activeTasks} aktif görev`,
      icon: CheckCircle2,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "En İyi Seri",
      value: `${bestStreak} gün`,
      description: `${habits.length} alışkanlık takipte`,
      icon: Target,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      title: "Zaman Blokları",
      value: blocks.length,
      description: "Haftalık plan",
      icon: CalendarClock,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <div className={`rounded-lg p-2 ${stat.bg}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
