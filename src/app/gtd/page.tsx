"use client";

import { GtdInbox } from "@/components/gtd/inbox";
import { ItemForm } from "@/components/gtd/item-form";
import { CategoryList } from "@/components/gtd/category-list";
import type { GtdCategory } from "@/types";

const categories: GtdCategory[] = [
  "inbox",
  "nextActions",
  "projects",
  "waitingFor",
  "somedayMaybe",
];

export default function GtdPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">GTD Sistemi</h2>
        <p className="text-muted-foreground">
          Getting Things Done metodolojisi ile zihnini boşalt ve görevlerini organize et.
        </p>
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <GtdInbox />
        </div>
        <ItemForm />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {categories.map((cat) => (
          <CategoryList key={cat} category={cat} />
        ))}
      </div>
    </div>
  );
}
