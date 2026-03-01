"use client";

import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { usePomodoroStore } from "@/stores/pomodoro-store";

export function PomodoroSettings() {
  const settings = usePomodoroStore((s) => s.settings);
  const setSettings = usePomodoroStore((s) => s.setSettings);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Zamanlayıcı Ayarları</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="work">Çalışma Süresi (dk)</Label>
            <Input
              id="work"
              type="number"
              min={1}
              max={120}
              value={settings.workDuration}
              onChange={(e) =>
                setSettings({ workDuration: Number(e.target.value) })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="shortBreak">Kısa Mola (dk)</Label>
            <Input
              id="shortBreak"
              type="number"
              min={1}
              max={30}
              value={settings.shortBreakDuration}
              onChange={(e) =>
                setSettings({ shortBreakDuration: Number(e.target.value) })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="longBreak">Uzun Mola (dk)</Label>
            <Input
              id="longBreak"
              type="number"
              min={1}
              max={60}
              value={settings.longBreakDuration}
              onChange={(e) =>
                setSettings({ longBreakDuration: Number(e.target.value) })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sessions">
              Uzun Mola Öncesi Oturum Sayısı
            </Label>
            <Input
              id="sessions"
              type="number"
              min={1}
              max={10}
              value={settings.sessionsBeforeLongBreak}
              onChange={(e) =>
                setSettings({
                  sessionsBeforeLongBreak: Number(e.target.value),
                })
              }
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
