"use client";

import Link from "next/link";
import {
  Timer,
  Grid2x2,
  Inbox,
  CalendarClock,
  Target,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const modules = [
  {
    title: "Pomodoro Başlat",
    description: "25 dakika odaklanmış çalışma",
    href: "/pomodoro",
    icon: Timer,
    color: "text-red-500",
    bg: "bg-red-500/10 hover:bg-red-500/20",
  },
  {
    title: "Görev Ekle",
    description: "Eisenhower Matrisine görev ekle",
    href: "/matrix",
    icon: Grid2x2,
    color: "text-amber-500",
    bg: "bg-amber-500/10 hover:bg-amber-500/20",
  },
  {
    title: "GTD Inbox",
    description: "Hızlıca bir fikir yakala",
    href: "/gtd",
    icon: Inbox,
    color: "text-blue-500",
    bg: "bg-blue-500/10 hover:bg-blue-500/20",
  },
  {
    title: "Zaman Planla",
    description: "Haftalık zaman blokları",
    href: "/time-blocking",
    icon: CalendarClock,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10 hover:bg-emerald-500/20",
  },
  {
    title: "Alışkanlık Takibi",
    description: "Günlük alışkanlıklarını işaretle",
    href: "/habits",
    icon: Target,
    color: "text-purple-500",
    bg: "bg-purple-500/10 hover:bg-purple-500/20",
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Hızlı Erişim</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2">
        {modules.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className={`flex items-center gap-3 rounded-lg p-3 transition-colors ${mod.bg}`}
          >
            <mod.icon className={`h-5 w-5 ${mod.color}`} />
            <div className="flex-1">
              <p className="text-sm font-medium">{mod.title}</p>
              <p className="text-xs text-muted-foreground">
                {mod.description}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
