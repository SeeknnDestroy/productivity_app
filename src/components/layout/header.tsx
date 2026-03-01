"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const pageTitles: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Panel",
    description: "Verimlilik özeti ve hızlı erişim",
  },
  "/pomodoro": {
    title: "Pomodoro Zamanlayıcı",
    description: "Odaklanmış çalışma oturumları",
  },
  "/matrix": {
    title: "Eisenhower Matrisi",
    description: "Görevleri önceliklendir",
  },
  "/gtd": {
    title: "GTD Sistemi",
    description: "İşleri halletme metodolojisi",
  },
  "/time-blocking": {
    title: "Zaman Blokları",
    description: "Haftalık zaman planlaması",
  },
  "/habits": {
    title: "Alışkanlık Takibi",
    description: "Günlük alışkanlıklarını izle",
  },
};

export function Header() {
  const pathname = usePathname();
  const pageInfo = pageTitles[pathname] || pageTitles["/"];

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <div>
        <h1 className="text-sm font-semibold">{pageInfo.title}</h1>
        <p className="text-xs text-muted-foreground">{pageInfo.description}</p>
      </div>
    </header>
  );
}
