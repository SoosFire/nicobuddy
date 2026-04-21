"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import {
  addNicotineEntry,
  deleteNicotineEntry,
  getLog,
  getSettings,
  listRecentLogs,
  updateNicotineEntry,
  upsertLog,
  upsertSettings,
} from "@/lib/firestore";
import { runCoachCheckIn } from "@/lib/anthropic";
import { formatDanishDate, ymdToday } from "@/lib/dates";
import type {
  NicotineEntry,
  NicotineType,
  Settings,
  WorkoutType,
} from "@/lib/types";

function sanitizeNumber(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return null;
  return n;
}

// ---------- log patches ----------

export type LogPatch = {
  calories?: number | null | string;
  protein?: number | null | string;
  workoutType?: WorkoutType | null;
  energyLevel?: number;
  sleepHours?: number | null;
  bedTime?: string | null;
  wakeTime?: string | null;
};

export async function setLogField(date: string, patch: LogPatch) {
  const clean: Record<string, unknown> = {};
  if ("calories" in patch) clean.calories = sanitizeNumber(patch.calories);
  if ("protein" in patch) clean.protein = sanitizeNumber(patch.protein);
  if ("workoutType" in patch) clean.workoutType = patch.workoutType ?? null;
  if ("energyLevel" in patch && patch.energyLevel != null) {
    clean.energyLevel = Math.max(1, Math.min(10, Math.round(patch.energyLevel)));
  }
  if ("sleepHours" in patch) {
    clean.sleepHours =
      patch.sleepHours == null ? null : sanitizeNumber(patch.sleepHours);
  }
  if ("bedTime" in patch) clean.bedTime = patch.bedTime ?? null;
  if ("wakeTime" in patch) clean.wakeTime = patch.wakeTime ?? null;

  await upsertLog(date, clean);
  revalidatePath("/");
  revalidatePath("/history");
}

// ---------- nicotine entries ----------

export async function addEntry(
  date: string,
  args: {
    id?: string;
    type: NicotineType;
    mgPerUnit: number;
    quantity: number;
    timestamp?: string;
  },
): Promise<NicotineEntry> {
  const entry: NicotineEntry = {
    id: args.id ?? randomUUID(),
    timestamp: args.timestamp ?? new Date().toISOString(),
    type: args.type,
    mgPerUnit: sanitizeNumber(args.mgPerUnit) ?? 0,
    quantity: Math.max(1, Math.round(args.quantity)),
  };
  await addNicotineEntry(date, entry);
  revalidatePath("/");
  revalidatePath("/history");
  return entry;
}

export async function updateEntry(
  date: string,
  entryId: string,
  patch: Partial<Pick<NicotineEntry, "type" | "mgPerUnit" | "quantity">>,
) {
  const clean: Partial<NicotineEntry> = { ...patch };
  if (patch.mgPerUnit != null) clean.mgPerUnit = sanitizeNumber(patch.mgPerUnit) ?? 0;
  if (patch.quantity != null) clean.quantity = Math.max(1, Math.round(patch.quantity));
  await updateNicotineEntry(date, entryId, clean);
  revalidatePath("/");
  revalidatePath("/history");
}

export async function deleteEntry(date: string, entryId: string) {
  await deleteNicotineEntry(date, entryId);
  revalidatePath("/");
  revalidatePath("/history");
}

// ---------- settings ----------

export async function saveSettings(patch: Partial<Settings>) {
  const clean: Partial<Settings> = {};
  if (patch.userName !== undefined) clean.userName = patch.userName;
  if (patch.defaultSnusMg !== undefined)
    clean.defaultSnusMg = sanitizeNumber(patch.defaultSnusMg) ?? 8;
  if (patch.defaultGumMg !== undefined)
    clean.defaultGumMg = sanitizeNumber(patch.defaultGumMg) ?? 4;
  if (patch.notificationHour !== undefined)
    clean.notificationHour = patch.notificationHour;
  if (patch.notificationMinute !== undefined)
    clean.notificationMinute = patch.notificationMinute;
  await upsertSettings(clean);
  revalidatePath("/settings");
  revalidatePath("/");
}

// ---------- check-in ----------

export async function runCheckIn(): Promise<
  | { ok: true; response: string }
  | { ok: false; error: string }
> {
  try {
    const date = ymdToday();
    const recent = await listRecentLogs(14);
    const todayHuman = formatDanishDate(date, "full");
    const response = await runCoachCheckIn(recent, todayHuman);
    await upsertLog(date, {
      claudeResponse: response,
      checkedInAt: new Date().toISOString(),
    });
    revalidatePath("/");
    revalidatePath("/history");
    return { ok: true, response };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Ukendt fejl";
    return { ok: false, error: msg };
  }
}

export async function fetchSettings(): Promise<Settings> {
  return getSettings();
}

export async function fetchLog(date: string) {
  return getLog(date);
}
