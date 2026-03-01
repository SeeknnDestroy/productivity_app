"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGtdStore } from "@/stores/gtd-store";

export function GtdInbox() {
  const [title, setTitle] = useState("");
  const addItem = useGtdStore((s) => s.addItem);

  function handleAdd() {
    if (!title.trim()) return;
    addItem({ title: title.trim(), notes: "", category: "inbox" });
    setTitle("");
  }

  return (
    <div className="flex gap-2">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Hızlıca bir fikir yakala..."
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        className="flex-1"
      />
      <Button onClick={handleAdd} disabled={!title.trim()}>
        <Plus className="h-4 w-4 mr-2" />
        Ekle
      </Button>
    </div>
  );
}
