"use client";

import { HabitList } from "@/components/habits/habit-list";
import { Heatmap } from "@/components/habits/heatmap";
import { StreakOverview } from "@/components/habits/streak-badge";

export default function HabitsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Alışkanlık Takibi
        </h2>
        <p className="text-muted-foreground">
          Günlük alışkanlıklarını izle, serilerini koru ve ilerlemenizi gör.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <HabitList />
          <Heatmap />
        </div>
        <StreakOverview />
      </div>
    </div>
  );
}
