"use client";

import { useState, useTransition, useEffect } from "react";
import { Card, Chip, energyColor } from "./ui";
import { NicotineModal } from "./NicotineModal";
import { CoachModal } from "./CoachModal";
import {
  addEntry,
  deleteEntry,
  runCheckIn,
  setLogField,
  updateEntry,
} from "@/app/actions";
import {
  entryMg,
  NICOTINE_DISPLAY,
  NICOTINE_ICON,
  totalNicotineMg,
  WORKOUT_DISPLAY,
  WORKOUT_TYPES,
  type DailyLog,
  type NicotineEntry,
  type Settings,
  type WorkoutType,
} from "@/lib/types";
import { formatTime } from "@/lib/dates";

export function Dashboard({
  initialLog,
  settings,
}: {
  initialLog: DailyLog;
  settings: Settings;
}) {
  const [log, setLog] = useState<DailyLog>(initialLog);
  const [pending, startTransition] = useTransition();
  const [checkingIn, setCheckingIn] = useState(false);
  const [modalEntry, setModalEntry] = useState<NicotineEntry | "new" | null>(null);
  const [coachOpen, setCoachOpen] = useState(false);
  const [coachText, setCoachText] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Local drafts for text inputs (debounced save)
  const [caloriesDraft, setCaloriesDraft] = useState(
    log.calories != null ? String(log.calories) : "",
  );
  const [proteinDraft, setProteinDraft] = useState(
    log.protein != null ? String(log.protein) : "",
  );

  useEffect(() => {
    const t = setTimeout(() => {
      const cal = caloriesDraft === "" ? null : Number(caloriesDraft);
      const pro = proteinDraft === "" ? null : Number(proteinDraft);
      if (cal !== log.calories || pro !== log.protein) {
        startTransition(() => {
          void setLogField(log.date, { calories: cal, protein: pro });
        });
        setLog((l) => ({ ...l, calories: cal, protein: pro }));
      }
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caloriesDraft, proteinDraft]);

  const total = totalNicotineMg(log);
  const isCheckedIn = !!log.checkedInAt;

  function quickAddNicotine(type: "snus" | "gum") {
    const mgPerUnit =
      type === "snus" ? settings.defaultSnusMg : settings.defaultGumMg;
    const optimistic: NicotineEntry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      type,
      mgPerUnit,
      quantity: 1,
    };
    setLog((l) => ({
      ...l,
      nicotineEntries: [...l.nicotineEntries, optimistic],
    }));
    if (navigator.vibrate) navigator.vibrate(10);
    startTransition(() => {
      void addEntry(log.date, { type, mgPerUnit, quantity: 1 });
    });
  }

  function handleDeleteEntry(entryId: string) {
    setLog((l) => ({
      ...l,
      nicotineEntries: l.nicotineEntries.filter((e) => e.id !== entryId),
    }));
    startTransition(() => {
      void deleteEntry(log.date, entryId);
    });
  }

  function setSleepNow(field: "bedTime" | "wakeTime") {
    const iso = new Date().toISOString();
    const next = { ...log, [field]: iso };
    next.sleepHours = computeHours(next.bedTime, next.wakeTime);
    setLog(next);
    startTransition(() => {
      void setLogField(log.date, {
        [field]: iso,
        sleepHours: next.sleepHours,
      });
    });
  }

  function setSleepTime(field: "bedTime" | "wakeTime", timeStr: string) {
    // timeStr is HH:mm — anchor to log's date (today)
    if (!timeStr) return;
    const [h, m] = timeStr.split(":").map(Number);
    const d = new Date(log.date + "T00:00:00");
    d.setHours(h ?? 0, m ?? 0, 0, 0);
    const iso = d.toISOString();
    const next = { ...log, [field]: iso };
    next.sleepHours = computeHours(next.bedTime, next.wakeTime);
    setLog(next);
    startTransition(() => {
      void setLogField(log.date, {
        [field]: iso,
        sleepHours: next.sleepHours,
      });
    });
  }

  function setWorkout(w: WorkoutType | null) {
    setLog((l) => ({ ...l, workoutType: w }));
    startTransition(() => {
      void setLogField(log.date, { workoutType: w });
    });
  }

  function setEnergy(v: number) {
    setLog((l) => ({ ...l, energyLevel: v }));
    startTransition(() => {
      void setLogField(log.date, { energyLevel: v });
    });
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
      setCoachText(res.response);
      setCoachOpen(true);
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="pb-40">
      {/* Hero */}
      <div
        className="mx-4 mt-4 p-5 rounded-3xl border relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, color-mix(in oklch, var(--color-nicotine) 28%, transparent), color-mix(in oklch, var(--color-nicotine) 8%, transparent))",
          borderColor: "color-mix(in oklch, var(--color-nicotine) 25%, transparent)",
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
            Nikotin i dag
          </span>
          {isCheckedIn && (
            <span className="text-xs font-semibold text-green-400 flex items-center gap-1">
              ✓ Checked in
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className="rounded-display num"
            style={{ fontSize: "3.5rem", lineHeight: 1 }}
          >
            {total.toFixed(0)}
          </span>
          <span className="text-xl font-semibold" style={{ color: "var(--color-text-muted)" }}>
            mg
          </span>
          <span className="ml-auto text-xs font-medium" style={{ color: "var(--color-text-muted)" }}>
            {log.nicotineEntries.length} entries
          </span>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Nicotine */}
        <Card
          title="Nikotin"
          icon="🍃"
          tint="var(--color-nicotine)"
          action={
            <button
              type="button"
              onClick={() => setModalEntry("new")}
              aria-label="Tilføj nikotin"
              className="w-8 h-8 rounded-full flex items-center justify-center text-xl"
              style={{ color: "var(--color-nicotine)" }}
            >
              +
            </button>
          }
        >
          <div className="grid grid-cols-3 gap-2">
            <QuickAddButton
              label="Snus"
              mg={settings.defaultSnusMg}
              onClick={() => quickAddNicotine("snus")}
            />
            <QuickAddButton
              label="Gum"
              mg={settings.defaultGumMg}
              onClick={() => quickAddNicotine("gum")}
            />
            <button
              type="button"
              onClick={() => setModalEntry("new")}
              className="tile h-11 text-sm font-semibold flex items-center justify-center gap-1"
            >
              ··· Andet
            </button>
          </div>

          {log.nicotineEntries.length > 0 && (
            <div
              className="mt-3 pt-3"
              style={{ borderTop: "1px solid var(--color-border)" }}
            >
              {[...log.nicotineEntries]
                .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
                .map((entry, i, arr) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 py-2"
                    style={{
                      borderBottom:
                        i < arr.length - 1 ? "1px solid var(--color-border)" : undefined,
                    }}
                  >
                    <span
                      className="w-6 text-center"
                      aria-hidden
                      style={{ color: "var(--color-nicotine)" }}
                    >
                      {NICOTINE_ICON[entry.type]}
                    </span>
                    <button
                      type="button"
                      className="flex-1 text-left"
                      onClick={() => setModalEntry(entry)}
                    >
                      <div className="text-sm font-medium">
                        {NICOTINE_DISPLAY[entry.type]}
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {formatTime(entry.timestamp)}
                      </div>
                    </button>
                    <div
                      className="text-xs num"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {entry.quantity} × {entry.mgPerUnit.toFixed(1)}
                    </div>
                    <div className="text-sm font-semibold num w-14 text-right">
                      {entryMg(entry).toFixed(0)} mg
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry.id)}
                      aria-label="Slet"
                      className="text-sm opacity-60 hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                ))}
            </div>
          )}
        </Card>

        {/* Sleep */}
        <Card title="Søvn" icon="🌙" tint="var(--color-sleep)">
          <div className="grid grid-cols-2 gap-2">
            <SleepTile
              icon="🌙"
              label="I seng"
              time={log.bedTime}
              tint="var(--color-sleep)"
              onNow={() => setSleepNow("bedTime")}
              onChange={(t) => setSleepTime("bedTime", t)}
            />
            <SleepTile
              icon="☀️"
              label="Vågnede"
              time={log.wakeTime}
              tint="var(--color-sleep)"
              onNow={() => setSleepNow("wakeTime")}
              onChange={(t) => setSleepTime("wakeTime", t)}
            />
          </div>
          {log.sleepHours != null && (
            <div className="mt-3 text-right num text-lg font-bold" style={{ color: "var(--color-sleep)" }}>
              {log.sleepHours.toFixed(1)} t
            </div>
          )}
        </Card>

        {/* Food */}
        <Card title="Mad" icon="🍴" tint="var(--color-food)">
          <div className="grid grid-cols-2 gap-2">
            <MacroField
              label="Kalorier"
              unit="kcal"
              value={caloriesDraft}
              onChange={setCaloriesDraft}
              tint="var(--color-food)"
            />
            <MacroField
              label="Protein"
              unit="g"
              value={proteinDraft}
              onChange={setProteinDraft}
              tint="var(--color-food)"
            />
          </div>
        </Card>

        {/* Workout */}
        <Card title="Træning" icon="🏋️" tint="var(--color-workout)">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {WORKOUT_TYPES.map((w) => (
              <Chip
                key={w}
                label={WORKOUT_DISPLAY[w]}
                selected={log.workoutType === w}
                tint="var(--color-workout)"
                onClick={() =>
                  setWorkout(log.workoutType === w ? null : w)
                }
              />
            ))}
          </div>
        </Card>

        {/* Energy */}
        <Card title="Energi" icon="⚡" tint="var(--color-energy)">
          <div className="text-center">
            <span
              className="rounded-display num"
              style={{ fontSize: "4rem", color: energyColor(log.energyLevel), lineHeight: 1 }}
            >
              {log.energyLevel}
            </span>
            <span className="text-xl font-semibold" style={{ color: "var(--color-text-muted)" }}>
              /10
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={log.energyLevel}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="w-full mt-3 accent-current"
            style={{ accentColor: energyColor(log.energyLevel) }}
          />
          <div className="flex justify-between text-xs font-medium mt-1" style={{ color: "var(--color-text-muted)" }}>
            <span>Flad</span>
            <span>Energisk</span>
          </div>
        </Card>
      </div>

      {/* Floating check-in bar */}
      <div
        className="fixed bottom-0 left-0 right-0 pb-safe pt-6 px-4"
        style={{
          background:
            "linear-gradient(to bottom, transparent, var(--color-surface) 45%)",
        }}
      >
        {log.claudeResponse && (
          <button
            type="button"
            onClick={() => {
              setCoachText(log.claudeResponse ?? "");
              setCoachOpen(true);
            }}
            className="block mx-auto text-xs font-semibold mb-2"
            style={{ color: "var(--color-text-muted)" }}
          >
            💬 Vis seneste svar
          </button>
        )}
        {error && (
          <div className="mb-2 text-xs text-red-400 text-center">{error}</div>
        )}
        <button
          type="button"
          onClick={handleCheckIn}
          disabled={checkingIn}
          className="w-full h-14 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 shadow-lg transition-opacity disabled:opacity-60"
          style={{
            background:
              "linear-gradient(135deg, var(--color-checkin), color-mix(in oklch, var(--color-checkin) 80%, black))",
          }}
        >
          {checkingIn ? (
            <span className="animate-pulse">Tænker…</span>
          ) : (
            <>
              <span aria-hidden>{isCheckedIn ? "↻" : "✈"}</span>
              {isCheckedIn ? "Check-in igen" : "Check-in"}
            </>
          )}
        </button>
      </div>

      {modalEntry && (
        <NicotineModal
          date={log.date}
          existing={modalEntry === "new" ? undefined : modalEntry}
          settings={settings}
          onClose={() => setModalEntry(null)}
          onSaved={(entry) => {
            setLog((l) => {
              const others = l.nicotineEntries.filter((e) => e.id !== entry.id);
              return { ...l, nicotineEntries: [...others, entry] };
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

      {coachOpen && (
        <CoachModal text={coachText} onClose={() => setCoachOpen(false)} />
      )}

      {pending && (
        <div
          className="fixed top-2 right-2 text-xs px-2 py-1 rounded-md"
          style={{ background: "var(--color-surface-3)", color: "var(--color-text-muted)" }}
        >
          Gemmer…
        </div>
      )}
    </div>
  );
}

function QuickAddButton({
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
      className="h-11 rounded-xl flex flex-col items-center justify-center"
      style={{
        background: "color-mix(in oklch, var(--color-nicotine) 18%, transparent)",
        color: "var(--color-nicotine)",
      }}
    >
      <span className="text-sm font-semibold leading-none">{label}</span>
      <span className="text-xs opacity-70 leading-none mt-1">+{mg} mg</span>
    </button>
  );
}

function SleepTile({
  icon,
  label,
  time,
  tint,
  onNow,
  onChange,
}: {
  icon: string;
  label: string;
  time: string | null | undefined;
  tint: string;
  onNow: () => void;
  onChange: (t: string) => void;
}) {
  const filled = !!time;
  const hhmm = filled ? formatTime(time!) : "";
  return (
    <div
      className="rounded-xl p-3 flex flex-col items-center gap-1"
      style={{
        background: filled
          ? `color-mix(in oklch, ${tint} 22%, transparent)`
          : "var(--color-surface-3)",
        color: filled ? tint : "var(--color-text)",
      }}
    >
      <div className="text-xl" aria-hidden>
        {icon}
      </div>
      <div className="text-xs font-semibold">{label}</div>
      {filled ? (
        <input
          type="time"
          value={hhmm}
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent text-center text-sm font-semibold num border-0 outline-none"
          style={{ color: "inherit" }}
        />
      ) : (
        <button
          type="button"
          onClick={onNow}
          className="text-xs font-semibold underline underline-offset-2"
        >
          Tap nu
        </button>
      )}
    </div>
  );
}

function MacroField({
  label,
  unit,
  value,
  onChange,
  tint,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  tint: string;
}) {
  return (
    <div className="tile p-3">
      <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
        {label}
      </div>
      <div className="flex items-baseline gap-1 mt-1">
        <input
          type="number"
          inputMode="numeric"
          pattern="\d*"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0"
          className="bg-transparent w-full rounded-display num outline-none"
          style={{ fontSize: "1.75rem", fontWeight: 700, color: tint }}
        />
        <span className="text-xs font-semibold" style={{ color: "var(--color-text-muted)" }}>
          {unit}
        </span>
      </div>
    </div>
  );
}

function computeHours(bed: string | null | undefined, wake: string | null | undefined): number | null {
  if (!bed || !wake) return null;
  const a = new Date(bed).getTime();
  const b = new Date(wake).getTime();
  if (b <= a) return null;
  return (b - a) / 3600000;
}
