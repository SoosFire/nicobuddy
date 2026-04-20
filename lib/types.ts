export type NicotineType =
  | "snus"
  | "gum"
  | "patch"
  | "cigarette"
  | "vape"
  | "other";

export const NICOTINE_TYPES: NicotineType[] = [
  "snus",
  "gum",
  "patch",
  "cigarette",
  "vape",
  "other",
];

export const NICOTINE_DISPLAY: Record<NicotineType, string> = {
  snus: "Snus",
  gum: "Tyggegummi",
  patch: "Plaster",
  cigarette: "Cigaret",
  vape: "Vape",
  other: "Andet",
};

export const NICOTINE_ICON: Record<NicotineType, string> = {
  snus: "●",
  gum: "■",
  patch: "▬",
  cigarette: "🚬",
  vape: "💨",
  other: "?",
};

export type WorkoutType =
  | "push"
  | "pull"
  | "legs"
  | "upper"
  | "cardio"
  | "rest";

export const WORKOUT_TYPES: WorkoutType[] = [
  "push",
  "pull",
  "legs",
  "upper",
  "cardio",
  "rest",
];

export const WORKOUT_DISPLAY: Record<WorkoutType, string> = {
  push: "Push",
  pull: "Pull",
  legs: "Legs",
  upper: "Upper",
  cardio: "Cardio",
  rest: "Rest",
};

export interface NicotineEntry {
  id: string;
  /** ISO timestamp. */
  timestamp: string;
  type: NicotineType;
  mgPerUnit: number;
  quantity: number;
}

export interface DailyLog {
  /** Date in YYYY-MM-DD format (also the Firestore doc id). */
  date: string;
  calories?: number | null;
  protein?: number | null;
  workoutType?: WorkoutType | null;
  energyLevel: number; // 1-10
  sleepHours?: number | null;
  bedTime?: string | null; // ISO
  wakeTime?: string | null; // ISO
  nicotineEntries: NicotineEntry[];
  claudeResponse?: string | null;
  checkedInAt?: string | null; // ISO
}

export interface Settings {
  userName: string;
  defaultSnusMg: number;
  defaultGumMg: number;
  notificationHour: number;
  notificationMinute: number;
  baselineNicotineMg?: number | null;
}

export const DEFAULT_SETTINGS: Settings = {
  userName: "Jonas",
  defaultSnusMg: 8,
  defaultGumMg: 4,
  notificationHour: 21,
  notificationMinute: 0,
  baselineNicotineMg: null,
};

export function totalNicotineMg(log: Pick<DailyLog, "nicotineEntries">): number {
  return log.nicotineEntries.reduce(
    (sum, entry) => sum + entry.mgPerUnit * entry.quantity,
    0,
  );
}

export function entryMg(entry: NicotineEntry): number {
  return entry.mgPerUnit * entry.quantity;
}

export function emptyLog(date: string): DailyLog {
  return {
    date,
    energyLevel: 5,
    nicotineEntries: [],
  };
}
