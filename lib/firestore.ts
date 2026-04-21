import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "./firebase-admin";
import {
  DEFAULT_SETTINGS,
  emptyLog,
  type DailyLog,
  type NicotineEntry,
  type Settings,
} from "./types";
import { ymdToday } from "./dates";

const LOGS = "logs";
const CONFIG = "config";
const SETTINGS_DOC = "settings";

/** Strip undefined fields — Firestore rejects undefined values. */
function clean<T extends object>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as T;
}

export async function getLog(date: string): Promise<DailyLog> {
  const snap = await db().collection(LOGS).doc(date).get();
  if (!snap.exists) return emptyLog(date);
  const data = snap.data() as DailyLog;
  return { ...emptyLog(date), ...data };
}

export async function getTodayLog(): Promise<DailyLog> {
  return getLog(ymdToday());
}

export async function upsertLog(
  date: string,
  patch: Partial<DailyLog>,
): Promise<DailyLog> {
  const ref = db().collection(LOGS).doc(date);
  await ref.set(clean({ ...patch, date }), { merge: true });
  const snap = await ref.get();
  return { ...emptyLog(date), ...(snap.data() as DailyLog) };
}

export async function listRecentLogs(limit = 30): Promise<DailyLog[]> {
  const snap = await db()
    .collection(LOGS)
    .orderBy("date", "desc")
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({
    ...emptyLog(d.id),
    ...(d.data() as DailyLog),
  }));
}

export async function addNicotineEntry(
  date: string,
  entry: NicotineEntry,
): Promise<DailyLog> {
  const current = await getLog(date);
  // Idempotent insert on id collision (should never happen with UUIDs).
  const entries = current.nicotineEntries.filter((e) => e.id !== entry.id);
  entries.push(entry);
  return upsertLog(date, { nicotineEntries: entries });
}

export async function updateNicotineEntry(
  date: string,
  entryId: string,
  patch: Partial<NicotineEntry>,
): Promise<DailyLog> {
  const current = await getLog(date);
  const entries = current.nicotineEntries.map((e) =>
    e.id === entryId ? { ...e, ...patch, id: entryId } : e,
  );
  return upsertLog(date, { nicotineEntries: entries });
}

export async function deleteNicotineEntry(
  date: string,
  entryId: string,
): Promise<DailyLog> {
  const current = await getLog(date);
  const entries = current.nicotineEntries.filter((e) => e.id !== entryId);
  return upsertLog(date, { nicotineEntries: entries });
}

export async function getSettings(): Promise<Settings> {
  const snap = await db().collection(CONFIG).doc(SETTINGS_DOC).get();
  if (!snap.exists) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<Settings>) };
}

export async function upsertSettings(patch: Partial<Settings>): Promise<Settings> {
  const ref = db().collection(CONFIG).doc(SETTINGS_DOC);
  await ref.set(clean(patch), { merge: true });
  return getSettings();
}

export { FieldValue };
