"use client";

import { StatsCards } from "@/components/dashboard/stats-cards";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { QuickActions } from "@/components/dashboard/quick-actions";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Hoş Geldin!
        </h2>
        <p className="text-muted-foreground">
          Bugünkü verimlilik özetin burada.
        </p>
      </div>

      <StatsCards />

      <div className="grid gap-6 lg:grid-cols-3">
        <ActivityChart />
        <QuickActions />
      </div>
    </div>
  );
}
