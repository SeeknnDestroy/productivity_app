"use client";

import { Flame, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useHabitStore } from "@/stores/habit-store";

export function StreakOverview() {
  const habits = useHabitStore((s) => s.habits);
  const getStreak = useHabitStore((s) => s.getStreak);

  const streaks = habits
    .map((h) => ({ name: h.name, color: h.color, streak: getStreak(h.id) }))
    .sort((a, b) => b.streak - a.streak);

  const totalStreak = streaks.reduce((sum, s) => sum + s.streak, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-4 w-4 text-amber-500" />
          Seri Takibi
        </CardTitle>
      </CardHeader>
      <CardContent>
        {streaks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Alışkanlık ekleyerek seri başlat!
          </p>
        ) : (
          <div className="space-y-3">
            {streaks.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-sm">{s.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  {s.streak > 0 && (
                    <Flame className="h-3.5 w-3.5 text-orange-500" />
                  )}
                  <span className="text-sm font-medium tabular-nums">
                    {s.streak} gün
                  </span>
                </div>
              </div>
            ))}
            <div className="border-t pt-2 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Toplam
              </span>
              <span className="text-sm font-bold">
                {totalStreak} gün
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
