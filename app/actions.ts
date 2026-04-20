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

// ---------- log patches ----------

export async function setLogField(date: string, patch: {
  calories?: number | null;
  protein?: number | null;
  workoutType?: WorkoutType | null;
  energyLevel?: number;
  sleepHours?: number | null;
  bedTime?: string | null;
  wakeTime?: string | null;
}) {
  await upsertLog(date, patch);
  revalidatePath("/");
  revalidatePath("/history");
}

// ---------- nicotine entries ----------

export async function addEntry(
  date: string,
  args: { type: NicotineType; mgPerUnit: number; quantity: number },
) {
  const entry: NicotineEntry = {
    id: randomUUID(),
    timestamp: new Date().toISOString(),
    type: args.type,
    mgPerUnit: args.mgPerUnit,
    quantity: args.quantity,
  };
  await addNicotineEntry(date, entry);
  revalidatePath("/");
  revalidatePath("/history");
}

export async function updateEntry(
  date: string,
  entryId: string,
  patch: Partial<Pick<NicotineEntry, "type" | "mgPerUnit" | "quantity">>,
) {
  await updateNicotineEntry(date, entryId, patch);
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
  await upsertSettings(patch);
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

// ---------- data fetchers exposed for client components ----------

export async function fetchSettings(): Promise<Settings> {
  return getSettings();
}

export async function fetchLog(date: string) {
  return getLog(date);
}
