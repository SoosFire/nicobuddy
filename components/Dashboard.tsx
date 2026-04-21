"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bed,
  Check,
  CheckCircle2,
  Dumbbell,
  Heart,
  Leaf,
  Loader2,
  MessageSquareText,
  MoonStar,
  Plus,
  Send,
  Sun,
  Trash2,
  Utensils,
  Zap,
} from "lucide-react";
import { Card, Chip, PrimaryButton, Tile } from "./ui";
import { NicotineModal } from "./NicotineModal";
import { CoachModal } from "./CoachModal";
import { TimePicker } from "./TimePicker";
import {
  addEntry,
  deleteEntry,
  runCheckIn,
  setLogField,
} from "@/app/actions";
import {
  NICOTINE_DISPLAY,
  WORKOUT_DISPLAY,
  WORKOUT_TYPES,
  entryMg,
  totalNicotineMg,
  type DailyLog,
  type NicotineEntry,
  type Settings,
  type WorkoutType,
} from "@/lib/types";
import { formatTime } from "@/lib/dates";

type Saving = "idle" | "saving" | "saved";

export function Dashboard({
  initialLog,
  settings,
}: {
  initialLog: DailyLog;
  settings: Settings;
}) {
  const [log, setLog] = useState<DailyLog>(initialLog);
  const [saving, setSaving] = useState<Saving>("idle");
  const [checkingIn, setCheckingIn] = useState(false);
  const [modalEntry, setModalEntry] = useState<NicotineEntry | "new" | null>(null);
  const [coach, setCoach] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [caloriesDraft, setCaloriesDraft] = useState(
    log.calories != null ? String(log.calories) : "",
  );
  const [proteinDraft, setProteinDraft] = useState(
    log.protein != null ? String(log.protein) : "",
  );

  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function flashSaved() {
    setSaving("saved");
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaving("idle"), 1200);
  }

  async function save(
    patch: Parameters<typeof setLogField>[1],
    optimistic?: () => void,
  ) {
    setError(null);
    optimistic?.();
    setSaving("saving");
    try {
      await setLogField(log.date, patch);
      flashSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke gemme");
      setSaving("idle");
    }
  }

  // Debounced save for text fields
  useEffect(() => {
    const cal = parseIntOrNull(caloriesDraft);
    const pro = parseIntOrNull(proteinDraft);
    if (cal === log.calories && pro === log.protein) return;
    const t = setTimeout(() => {
      save(
        { calories: cal, protein: pro },
        () => setLog((l) => ({ ...l, calories: cal, protein: pro })),
      );
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caloriesDraft, proteinDraft]);

  const total = totalNicotineMg(log);
  const isCheckedIn = !!log.checkedInAt;

  async function quickAdd(type: "snus" | "gum") {
    const mgPerUnit =
      type === "snus" ? settings.defaultSnusMg : settings.defaultGumMg;
    const id = crypto.randomUUID();
    const entry: NicotineEntry = {
      id,
      timestamp: new Date().toISOString(),
      type,
      mgPerUnit,
      quantity: 1,
    };
    setLog((l) => ({ ...l, nicotineEntries: [...l.nicotineEntries, entry] }));
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(8);
    }
    setSaving("saving");
    try {
      await addEntry(log.date, entry);
      flashSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke tilføje");
      setLog((l) => ({
        ...l,
        nicotineEntries: l.nicotineEntries.filter((e) => e.id !== id),
      }));
      setSaving("idle");
    }
  }

  async function handleDelete(entryId: string) {
    const prev = log.nicotineEntries;
    setLog((l) => ({
      ...l,
      nicotineEntries: l.nicotineEntries.filter((e) => e.id !== entryId),
    }));
    setSaving("saving");
    try {
      await deleteEntry(log.date, entryId);
      flashSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke slette");
      setLog((l) => ({ ...l, nicotineEntries: prev }));
      setSaving("idle");
    }
  }

  function setSleepNow(field: "bedTime" | "wakeTime") {
    const iso = new Date().toISOString();
    const next = { ...log, [field]: iso } as DailyLog;
    next.sleepHours = computeHours(next.bedTime, next.wakeTime);
    save(
      { [field]: iso, sleepHours: next.sleepHours },
      () => setLog(next),
    );
  }

  function setSleepIso(field: "bedTime" | "wakeTime", iso: string) {
    const next = { ...log, [field]: iso } as DailyLog;
    next.sleepHours = computeHours(next.bedTime, next.wakeTime);
    save(
      { [field]: iso, sleepHours: next.sleepHours },
      () => setLog(next),
    );
  }

  function setWorkout(w: WorkoutType | null) {
    save({ workoutType: w }, () => setLog((l) => ({ ...l, workoutType: w })));
  }

  function setEnergy(v: number) {
    save({ energyLevel: v }, () => setLog((l) => ({ ...l, energyLevel: v })));
  }

  async function handleCheckIn() {
    setCheckingIn(true);
    setError(null);
    const res = await runCheckIn();
    setCheckingIn(false);
    if (res.ok) {
      setLog((l) => ({
        ...l,
        claudeResponse: res.response,
        checkedInAt: new Date().toISOString(),
      }));
      setCoach(res.response);
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="pb-48">
      <div className="mx-4 mt-2 p-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-elev)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
            Nikotin i dag
          </span>
          {isCheckedIn && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-success)]">
              <CheckCircle2 size={13} /> Checked in
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="display num text-5xl">{total.toFixed(0)}</span>
          <span className="text-lg text-[var(--color-fg-muted)]">mg</span>
          <span className="ml-auto text-xs font-medium text-[var(--color-fg-dim)]">
            {log.nicotineEntries.length}{" "}
            {log.nicotineEntries.length === 1 ? "entry" : "entries"}
          </span>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-3">
        <Card
          title="Nikotin"
          action={
            <button
              type="button"
              onClick={() => setModalEntry("new")}
              className="h-7 w-7 rounded-full bg-[var(--color-bg-3)] hover:bg-[var(--color-border-strong)] flex items-center justify-center text-[var(--color-fg-muted)]"
              aria-label="Tilføj"
            >
              <Plus size={15} />
            </button>
          }
        >
          <div className="grid grid-cols-3 gap-2">
            <QuickAdd label="Snus" mg={settings.defaultSnusMg} onClick={() => quickAdd("snus")} />
            <QuickAdd label="Gum" mg={settings.defaultGumMg} onClick={() => quickAdd("gum")} />
            <button
              type="button"
              onClick={() => setModalEntry("new")}
              className="h-11 rounded-xl bg-[var(--color-bg-3)] text-sm font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] flex items-center justify-center gap-1"
            >
              <Plus size={14} /> Andet
            </button>
          </div>

          {log.nicotineEntries.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
              {[...log.nicotineEntries]
                .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
                .map((entry, i, arr) => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? "border-b border-[var(--color-border)]" : ""}`}
                  >
                    <Leaf size={16} className="text-[var(--color-fg-dim)]" />
                    <button
                      type="button"
                      onClick={() => setModalEntry(entry)}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="text-sm font-medium truncate">
                        {NICOTINE_DISPLAY[entry.type]}
                      </div>
                      <div className="text-xs text-[var(--color-fg-dim)] num">
                        {formatTime(entry.timestamp)} · {entry.quantity} × {entry.mgPerUnit.toFixed(1)} mg
                      </div>
                    </button>
                    <div className="text-sm font-semibold num">
                      {entryMg(entry).toFixed(0)}
                      <span className="text-[var(--color-fg-dim)] font-normal ml-0.5">mg</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label="Slet"
                      className="text-[var(--color-fg-dim)] hover:text-[var(--color-danger)] p-1"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </Card>

        <Card title="Søvn">
          <div className="grid grid-cols-2 gap-2">
            <SleepTile
              icon={<MoonStar size={16} />}
              label="I seng"
              iso={log.bedTime}
              date={log.date}
              onNow={() => setSleepNow("bedTime")}
              onSetIso={(iso) => setSleepIso("bedTime", iso)}
            />
            <SleepTile
              icon={<Sun size={16} />}
              label="Vågnede"
              iso={log.wakeTime}
              date={log.date}
              onNow={() => setSleepNow("wakeTime")}
              onSetIso={(iso) => setSleepIso("wakeTime", iso)}
            />
          </div>
          {log.sleepHours != null && (
            <div className="mt-3 flex items-center gap-2 text-[var(--color-fg-muted)]">
              <Bed size={14} />
              <span className="text-sm">Varighed</span>
              <span className="ml-auto text-base font-semibold text-[var(--color-fg)] num">
                {log.sleepHours.toFixed(1)} t
              </span>
            </div>
          )}
        </Card>

        <Card title="Mad">
          <div className="grid grid-cols-2 gap-2">
            <Macro
              icon={<Utensils size={14} />}
              label="Kalorier"
              unit="kcal"
              value={caloriesDraft}
              onChange={setCaloriesDraft}
            />
            <Macro
              icon={<Heart size={14} />}
              label="Protein"
              unit="g"
              value={proteinDraft}
              onChange={setProteinDraft}
            />
          </div>
        </Card>

        <Card title="Træning">
          <div className="flex gap-2 overflow-x-auto pb-0.5 -mx-1 px-1">
            {WORKOUT_TYPES.map((w) => (
              <Chip
                key={w}
                label={WORKOUT_DISPLAY[w]}
                selected={log.workoutType === w}
                icon={<Dumbbell size={12} />}
                onClick={() => setWorkout(log.workoutType === w ? null : w)}
              />
            ))}
          </div>
        </Card>

        <Card title="Energi">
          <div className="flex items-baseline gap-2">
            <span className="display num text-5xl">{log.energyLevel}</span>
            <span className="text-lg text-[var(--color-fg-muted)]">/10</span>
            <Zap size={16} className="ml-auto text-[var(--color-fg-dim)]" />
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={log.energyLevel}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="w-full mt-3 accent-[var(--color-fg)]"
          />
          <div className="flex justify-between text-[11px] text-[var(--color-fg-dim)] font-medium mt-1">
            <span>Flad</span>
            <span>Energisk</span>
          </div>
        </Card>
      </div>

      {/* Floating bar */}
      <div
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+64px)] left-0 right-0 px-4 pt-6 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, transparent, var(--color-bg) 65%)",
        }}
      >
        {log.claudeResponse && (
          <button
            type="button"
            onClick={() => setCoach(log.claudeResponse ?? "")}
            className="mx-auto mb-2 pointer-events-auto flex items-center gap-1.5 text-xs font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            <MessageSquareText size={13} /> Seneste svar
          </button>
        )}
        {error && (
          <div className="mb-2 text-xs text-center text-[var(--color-danger)] pointer-events-auto">
            {error}
          </div>
        )}
        <PrimaryButton
          onClick={handleCheckIn}
          disabled={checkingIn}
          className="w-full pointer-events-auto flex items-center justify-center gap-2 bg-[var(--color-accent)] text-white hover:opacity-90"
        >
          {checkingIn ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Tænker…
            </>
          ) : isCheckedIn ? (
            <>
              <Check size={16} />
              Check-in igen
            </>
          ) : (
            <>
              <Send size={16} />
              Check-in
            </>
          )}
        </PrimaryButton>
      </div>

      {modalEntry && (
        <NicotineModal
          date={log.date}
          existing={modalEntry === "new" ? undefined : modalEntry}
          settings={settings}
          onClose={() => setModalEntry(null)}
          onSaved={(entry, isNew) => {
            setLog((l) => {
              if (isNew) {
                return { ...l, nicotineEntries: [...l.nicotineEntries, entry] };
              }
              return {
                ...l,
                nicotineEntries: l.nicotineEntries.map((e) =>
                  e.id === entry.id ? entry : e,
                ),
              };
            });
          }}
          onDeleted={(id) => {
            setLog((l) => ({
              ...l,
              nicotineEntries: l.nicotineEntries.filter((e) => e.id !== id),
            }));
          }}
        />
      )}

      {coach !== null && (
        <CoachModal text={coach} onClose={() => setCoach(null)} />
      )}

      <SaveIndicator state={saving} />
    </div>
  );
}

function QuickAdd({
  label,
  mg,
  onClick,
}: {
  label: string;
  mg: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-11 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex flex-col items-center justify-center active:scale-[0.98] transition-transform"
    >
      <span className="text-sm font-semibold leading-none">{label}</span>
      <span className="text-[10px] opacity-80 leading-none mt-1 num">+{mg} mg</span>
    </button>
  );
}

function SleepTile({
  icon,
  label,
  iso,
  date,
  onNow,
  onSetIso,
}: {
  icon: React.ReactNode;
  label: string;
  iso?: string | null;
  date: string;
  onNow: () => void;
  onSetIso: (iso: string) => void;
}) {
  const [picker, setPicker] = useState(false);
  const filled = !!iso;
  return (
    <Tile className="p-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-fg-muted)]">
        {icon}
        {label}
      </div>
      {filled ? (
        <button
          type="button"
          onClick={() => setPicker(true)}
          className="display text-left w-full mt-1 active:opacity-70"
          style={{ fontSize: "1.5rem" }}
        >
          {formatTime(iso!)}
        </button>
      ) : (
        <div className="flex items-baseline gap-3 mt-1">
          <button
            type="button"
            onClick={onNow}
            className="display text-[var(--color-accent)] active:opacity-70"
            style={{ fontSize: "1.5rem" }}
          >
            Nu
          </button>
          <button
            type="button"
            onClick={() => setPicker(true)}
            className="ml-auto text-[11px] font-semibold text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            Vælg…
          </button>
        </div>
      )}
      {picker && (
        <TimePicker
          title={`${label} — vælg tid`}
          value={iso}
          dateYmd={date}
          onCancel={() => setPicker(false)}
          onSave={(newIso) => {
            onSetIso(newIso);
            setPicker(false);
          }}
        />
      )}
    </Tile>
  );
}

function Macro({
  icon,
  label,
  unit,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Tile className="p-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-fg-muted)]">
        {icon}
        {label}
      </div>
      <div className="flex items-baseline gap-1 mt-1">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder="0"
          className="bg-transparent w-full display num outline-none"
          style={{ fontSize: "1.5rem" }}
        />
        <span className="text-xs font-medium text-[var(--color-fg-dim)]">{unit}</span>
      </div>
    </Tile>
  );
}

function SaveIndicator({ state }: { state: Saving }) {
  if (state === "idle") return null;
  return (
    <div className="fixed top-[calc(env(safe-area-inset-top)+0.5rem)] left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--color-bg-3)] text-[var(--color-fg-muted)] border border-[var(--color-border)] flex items-center gap-1 z-50">
      {state === "saving" ? (
        <>
          <Loader2 size={10} className="animate-spin" /> Gemmer
        </>
      ) : (
        <>
          <Check size={10} className="text-[var(--color-success)]" /> Gemt
        </>
      )}
    </div>
  );
}

function parseIntOrNull(s: string): number | null {
  if (!s || s.trim() === "") return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return Math.round(n);
}

function computeHours(
  bed: string | null | undefined,
  wake: string | null | undefined,
): number | null {
  if (!bed || !wake) return null;
  const a = new Date(bed).getTime();
  const b = new Date(wake).getTime();
  if (b <= a) return null;
  return (b - a) / 3600000;
}

