"use client";

import { Check, Trash2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useGtdStore } from "@/stores/gtd-store";
import type { GtdCategory } from "@/types";

const categoryLabels: Record<GtdCategory, string> = {
  inbox: "Gelen Kutusu",
  nextActions: "Sonraki Eylemler",
  projects: "Projeler",
  waitingFor: "Bekleyenler",
  somedayMaybe: "Bir Gün / Belki",
};

const categoryColors: Record<GtdCategory, string> = {
  inbox: "bg-blue-500",
  nextActions: "bg-green-500",
  projects: "bg-purple-500",
  waitingFor: "bg-amber-500",
  somedayMaybe: "bg-gray-500",
};

interface CategoryListProps {
  category: GtdCategory;
}

export function CategoryList({ category }: CategoryListProps) {
  const items = useGtdStore((s) => s.items);
  const toggleComplete = useGtdStore((s) => s.toggleComplete);
  const deleteItem = useGtdStore((s) => s.deleteItem);
  const moveItem = useGtdStore((s) => s.moveItem);

  const categoryItems = items.filter((i) => i.category === category);
  const activeItems = categoryItems.filter((i) => !i.completed);
  const completedItems = categoryItems.filter((i) => i.completed);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${categoryColors[category]}`} />
            {categoryLabels[category]}
          </div>
          <Badge variant="secondary">{activeItems.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[350px]">
          {categoryItems.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Bu kategoride öğe yok
            </p>
          ) : (
            <div className="space-y-2">
              {activeItems.map((item) => (
                <div
                  key={item.id}
                  className="group flex items-start gap-2 rounded-lg border p-3"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 mt-0.5 shrink-0"
                    onClick={() => toggleComplete(item.id)}
                  >
                    <Check className="h-3 w-3" />
                  </Button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.title}</p>
                    {item.notes && (
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Select
                      onValueChange={(v) =>
                        moveItem(item.id, v as GtdCategory)
                      }
                    >
                      <SelectTrigger className="h-6 w-6 border-0 p-0">
                        <ArrowRight className="h-3 w-3" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(categoryLabels)
                          .filter(([key]) => key !== category)
                          .map(([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive"
                      onClick={() => deleteItem(item.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {completedItems.length > 0 && (
                <>
                  <div className="text-xs text-muted-foreground pt-2 pb-1">
                    Tamamlanan ({completedItems.length})
                  </div>
                  {completedItems.map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-center gap-2 rounded-lg border p-3 opacity-50"
                    >
                      <Check className="h-3 w-3 text-green-500 shrink-0" />
                      <p className="text-sm line-through flex-1">
                        {item.title}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive opacity-0 group-hover:opacity-100"
                        onClick={() => deleteItem(item.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
