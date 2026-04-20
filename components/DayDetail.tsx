import {
  entryMg,
  NICOTINE_DISPLAY,
  NICOTINE_ICON,
  totalNicotineMg,
  WORKOUT_DISPLAY,
  type DailyLog,
  type WorkoutType,
} from "@/lib/types";
import { formatTime } from "@/lib/dates";
import { Card, energyColor } from "./ui";

export function DayDetail({ log }: { log: DailyLog }) {
  const total = totalNicotineMg(log);
  const sortedEntries = [...log.nicotineEntries].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );

  return (
    <div className="p-4 space-y-4 pb-10">
      {/* Summary */}
      <div
        className="p-5 rounded-3xl"
        style={{
          background:
            "linear-gradient(135deg, color-mix(in oklch, var(--color-nicotine) 22%, transparent), color-mix(in oklch, var(--color-nicotine) 5%, transparent))",
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            Total nikotin
          </span>
          {log.checkedInAt && (
            <span className="text-xs font-semibold text-green-400">
              ✓ Checked in
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <span
            className="rounded-display num"
            style={{ fontSize: "3rem", lineHeight: 1 }}
          >
            {total.toFixed(0)}
          </span>
          <span
            className="text-xl font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            mg
          </span>
        </div>
      </div>

      {/* Nicotine entries */}
      <Card title="Entries" icon="🍃" tint="var(--color-nicotine)">
        {sortedEntries.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
            Ingen entries
          </p>
        ) : (
          sortedEntries.map((e, i) => (
            <div
              key={e.id}
              className="flex items-center gap-3 py-2"
              style={{
                borderBottom:
                  i < sortedEntries.length - 1
                    ? "1px solid var(--color-border)"
                    : undefined,
              }}
            >
              <span
                className="w-6 text-center"
                aria-hidden
                style={{ color: "var(--color-nicotine)" }}
              >
                {NICOTINE_ICON[e.type]}
              </span>
              <span className="text-sm font-medium flex-1">
                {NICOTINE_DISPLAY[e.type]}
              </span>
              <span
                className="text-xs num"
                style={{ color: "var(--color-text-muted)" }}
              >
                {formatTime(e.timestamp)}
              </span>
              <span
                className="text-xs num w-16 text-right"
                style={{ color: "var(--color-text-muted)" }}
              >
                {e.quantity} × {e.mgPerUnit.toFixed(1)}
              </span>
              <span className="text-sm font-semibold num w-14 text-right">
                {entryMg(e).toFixed(0)} mg
              </span>
            </div>
          ))
        )}
      </Card>

      <Card title="Søvn" icon="🌙" tint="var(--color-sleep)">
        <div className="grid grid-cols-3 gap-3">
          <Metric label="Timer" value={log.sleepHours != null ? log.sleepHours.toFixed(1) : null} />
          <Metric label="I seng" value={log.bedTime ? formatTime(log.bedTime) : null} />
          <Metric label="Vågnede" value={log.wakeTime ? formatTime(log.wakeTime) : null} />
        </div>
      </Card>

      <Card title="Mad & Træning" icon="🍴" tint="var(--color-food)">
        <div className="grid grid-cols-3 gap-3">
          <Metric label="Kcal" value={log.calories != null ? String(log.calories) : null} />
          <Metric label="Protein" value={log.protein != null ? `${log.protein}g` : null} />
          <Metric label="Træning" value={log.workoutType ? WORKOUT_DISPLAY[log.workoutType as WorkoutType] : null} />
        </div>
      </Card>

      <Card title="Energi" icon="⚡" tint="var(--color-energy)">
        <div className="flex items-baseline gap-1">
          <span
            className="rounded-display num"
            style={{ fontSize: "2.5rem", color: energyColor(log.energyLevel), lineHeight: 1 }}
          >
            {log.energyLevel}
          </span>
          <span className="text-lg font-semibold" style={{ color: "var(--color-text-muted)" }}>
            /10
          </span>
        </div>
      </Card>

      {log.claudeResponse && (
        <Card title="Coach" icon="✨" tint="var(--color-checkin)">
          <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
            {log.claudeResponse}
          </div>
        </Card>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <div
        className="text-[10px] uppercase tracking-wider font-semibold"
        style={{ color: "var(--color-text-muted)" }}
      >
        {label}
      </div>
      <div
        className="rounded-display num mt-0.5"
        style={{
          fontSize: "1.25rem",
          color: value ? "var(--color-text)" : "var(--color-text-dim)",
        }}
      >
        {value ?? "—"}
      </div>
    </div>
  );
}
