// ==================== Pomodoro ====================

export type PomodoroPhase = "work" | "shortBreak" | "longBreak";

export interface PomodoroSettings {
  workDuration: number; // dakika
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
}

export interface PomodoroSession {
  id: string;
  phase: PomodoroPhase;
  duration: number;
  completedAt: string; // ISO date
}

// ==================== Eisenhower Matrix ====================

export type MatrixQuadrant =
  | "urgentImportant"
  | "notUrgentImportant"
  | "urgentNotImportant"
  | "notUrgentNotImportant";

export interface MatrixTask {
  id: string;
  title: string;
  description: string;
  quadrant: MatrixQuadrant;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
}

// ==================== GTD ====================

export type GtdCategory =
  | "inbox"
  | "nextActions"
  | "projects"
  | "waitingFor"
  | "somedayMaybe";

export interface GtdItem {
  id: string;
  title: string;
  notes: string;
  category: GtdCategory;
  projectId?: string;
  completed: boolean;
  createdAt: string;
}

// ==================== Time Blocking ====================

export type TimeBlockCategory = "work" | "meeting" | "personal" | "break";

export interface TimeBlock {
  id: string;
  title: string;
  category: TimeBlockCategory;
  dayOfWeek: number; // 0 = Pazartesi, 6 = Pazar
  startHour: number; // 0-23
  startMinute: number; // 0 veya 30
  durationMinutes: number;
  color: string;
}

// ==================== Habit Tracker ====================

export type HabitFrequency = "daily" | "weekly";

export interface Habit {
  id: string;
  name: string;
  frequency: HabitFrequency;
  targetPerWeek: number;
  color: string;
  createdAt: string;
}

export interface HabitCompletion {
  habitId: string;
  date: string; // YYYY-MM-DD
}

// ==================== Navigation ====================

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  description: string;
}
