"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePomodoroStore } from "@/stores/pomodoro-store";

function getLast7Days() {
  const days = [];
  const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({
      date: date.toISOString().split("T")[0],
      label: dayNames[date.getDay()],
    });
  }
  return days;
}

export function ActivityChart() {
  const sessions = usePomodoroStore((s) => s.sessions);
  const days = getLast7Days();

  const data = days.map((day) => {
    const daySessions = sessions.filter(
      (s) => s.completedAt.startsWith(day.date) && s.phase === "work"
    );
    return {
      name: day.label,
      pomodoro: daySessions.length,
      dakika: daySessions.length * 25,
    };
  });

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-base">Haftalık Aktivite</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="name"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--card-foreground))",
                }}
                formatter={(value, name) => [
                  name === "pomodoro" ? `${value} oturum` : `${value} dk`,
                  name === "pomodoro" ? "Pomodoro" : "Süre",
                ]}
              />
              <Bar
                dataKey="pomodoro"
                fill="hsl(var(--chart-1))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
