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

export async function getLog(date: string): Promise<DailyLog> {
  const snap = await db().collection(LOGS).doc(date).get();
  if (!snap.exists) return emptyLog(date);
  return snap.data() as DailyLog;
}

export async function getTodayLog(): Promise<DailyLog> {
  return getLog(ymdToday());
}

export async function upsertLog(
  date: string,
  patch: Partial<DailyLog>,
): Promise<DailyLog> {
  const ref = db().collection(LOGS).doc(date);
  const snap = await ref.get();
  const current: DailyLog = snap.exists
    ? (snap.data() as DailyLog)
    : emptyLog(date);
  const merged: DailyLog = { ...current, ...patch, date };
  await ref.set(merged, { merge: false });
  return merged;
}

export async function listRecentLogs(limit = 30): Promise<DailyLog[]> {
  const snap = await db()
    .collection(LOGS)
    .orderBy("date", "desc")
    .limit(limit)
    .get();
  return snap.docs.map((d) => d.data() as DailyLog);
}

export async function addNicotineEntry(
  date: string,
  entry: NicotineEntry,
): Promise<DailyLog> {
  const current = await getLog(date);
  const entries = [...current.nicotineEntries, entry];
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
  await ref.set(patch, { merge: true });
  return getSettings();
}

// FieldValue export for server actions that need atomic updates (not used here but handy).
export { FieldValue };
