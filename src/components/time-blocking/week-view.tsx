"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTimeBlockStore } from "@/stores/time-block-store";
import type { TimeBlockCategory } from "@/types";

const dayLabels = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const hours = Array.from({ length: 16 }, (_, i) => i + 6);

const categoryLabels: Record<TimeBlockCategory, string> = {
  work: "Çalışma",
  meeting: "Toplantı",
  personal: "Kişisel",
  break: "Mola",
};

export function WeekView() {
  const blocks = useTimeBlockStore((s) => s.blocks);
  const deleteBlock = useTimeBlockStore((s) => s.deleteBlock);
  const getTotalMinutesByDay = useTimeBlockStore((s) => s.getTotalMinutesByDay);

  const pixelsPerHour = 60;

  return (
    <Card className="overflow-hidden">
      <ScrollArea className="h-[calc(100vh-280px)]">
        <div className="min-w-[800px]">
          {/* Day headers */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b sticky top-0 bg-background z-10">
            <div className="p-2 text-xs text-muted-foreground" />
            {dayLabels.map((day, i) => (
              <div key={day} className="p-2 text-center border-l">
                <div className="text-sm font-medium">{day}</div>
                <div className="text-xs text-muted-foreground">
                  {Math.round(getTotalMinutesByDay(i) / 60 * 10) / 10}s
                </div>
              </div>
            ))}
          </div>

          {/* Time grid */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] relative">
            {/* Hour labels */}
            <div>
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="border-b text-xs text-muted-foreground px-2 flex items-start pt-1"
                  style={{ height: pixelsPerHour }}
                >
                  {String(hour).padStart(2, "0")}:00
                </div>
              ))}
            </div>

            {/* Day columns */}
            {Array.from({ length: 7 }).map((_, dayIndex) => (
              <div key={dayIndex} className="relative border-l">
                {/* Hour grid lines */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="border-b"
                    style={{ height: pixelsPerHour }}
                  />
                ))}

                {/* Blocks */}
                {blocks
                  .filter((b) => b.dayOfWeek === dayIndex)
                  .map((block) => {
                    const top =
                      (block.startHour - 6) * pixelsPerHour +
                      (block.startMinute / 60) * pixelsPerHour;
                    const height =
                      (block.durationMinutes / 60) * pixelsPerHour;

                    return (
                      <div
                        key={block.id}
                        className="absolute left-1 right-1 rounded-md px-2 py-1 text-white text-xs overflow-hidden group cursor-default"
                        style={{
                          top,
                          height: Math.max(height, 20),
                          backgroundColor: block.color,
                          opacity: 0.9,
                        }}
                      >
                        <div className="font-medium truncate">
                          {block.title}
                        </div>
                        {height > 30 && (
                          <div className="text-white/80 truncate">
                            {categoryLabels[block.category]}
                          </div>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-0.5 right-0.5 h-5 w-5 opacity-0 group-hover:opacity-100 text-white hover:text-white hover:bg-white/20"
                          onClick={() => deleteBlock(block.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
}
