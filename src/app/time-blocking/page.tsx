"use client";

import { WeekView } from "@/components/time-blocking/week-view";
import { BlockForm } from "@/components/time-blocking/block-form";
import { Badge } from "@/components/ui/badge";
import { useTimeBlockStore } from "@/stores/time-block-store";

export default function TimeBlockingPage() {
  const blocks = useTimeBlockStore((s) => s.blocks);
  const totalMinutes = blocks.reduce((sum, b) => sum + b.durationMinutes, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Zaman Blokları</h2>
          <p className="text-muted-foreground">
            Haftalık zaman planını oluştur ve yönet.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline">
            {Math.round((totalMinutes / 60) * 10) / 10} saat planlandı
          </Badge>
          <BlockForm />
        </div>
      </div>

      <WeekView />
    </div>
  );
}
