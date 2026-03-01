"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useHabitStore } from "@/stores/habit-store";

function generateLast12Weeks(): string[][] {
  const weeks: string[][] = [];
  const today = new Date();

  const dayOfWeek = today.getDay();
  const startOfThisWeek = new Date(today);
  startOfThisWeek.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

  for (let w = 11; w >= 0; w--) {
    const weekStart = new Date(startOfThisWeek);
    weekStart.setDate(weekStart.getDate() - w * 7);

    const week: string[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(weekStart);
      day.setDate(day.getDate() + d);
      if (day <= today) {
        week.push(day.toISOString().split("T")[0]);
      }
    }
    weeks.push(week);
  }

  return weeks;
}

export function Heatmap() {
  const habits = useHabitStore((s) => s.habits);
  const completions = useHabitStore((s) => s.completions);

  const weeks = generateLast12Weeks();
  const dayLabels = ["Pzt", "", "Çar", "", "Cum", "", ""];

  function getCompletionCount(date: string): number {
    return completions.filter((c) => c.date === date).length;
  }

  function getColorIntensity(count: number): string {
    if (habits.length === 0) return "bg-muted";
    const ratio = count / Math.max(habits.length, 1);
    if (count === 0) return "bg-muted";
    if (ratio < 0.25) return "bg-green-200 dark:bg-green-900";
    if (ratio < 0.5) return "bg-green-300 dark:bg-green-700";
    if (ratio < 0.75) return "bg-green-400 dark:bg-green-600";
    return "bg-green-500 dark:bg-green-500";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Aktivite Haritası</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-1">
          {/* Day labels */}
          <div className="flex flex-col gap-1 mr-1">
            {dayLabels.map((label, i) => (
              <div
                key={i}
                className="h-4 w-6 text-[10px] text-muted-foreground flex items-center"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Weeks */}
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {Array.from({ length: 7 }).map((_, dayIndex) => {
                const date = week[dayIndex];
                if (!date) {
                  return (
                    <div key={dayIndex} className="h-4 w-4" />
                  );
                }

                const count = getCompletionCount(date);

                return (
                  <Tooltip key={dayIndex}>
                    <TooltipTrigger asChild>
                      <div
                        className={`h-4 w-4 rounded-sm transition-colors cursor-default ${getColorIntensity(count)}`}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">
                        {new Date(date).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "long",
                        })}
                        : {count}/{habits.length} alışkanlık
                      </p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
          <span>Az</span>
          <div className="h-3 w-3 rounded-sm bg-muted" />
          <div className="h-3 w-3 rounded-sm bg-green-200 dark:bg-green-900" />
          <div className="h-3 w-3 rounded-sm bg-green-300 dark:bg-green-700" />
          <div className="h-3 w-3 rounded-sm bg-green-400 dark:bg-green-600" />
          <div className="h-3 w-3 rounded-sm bg-green-500" />
          <span>Çok</span>
        </div>
      </CardContent>
    </Card>
  );
}
