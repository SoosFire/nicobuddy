import { CheckCircle2, Leaf, Sparkles } from "lucide-react";
import {
  NICOTINE_DISPLAY,
  WORKOUT_DISPLAY,
  entryMg,
  totalNicotineMg,
  type DailyLog,
  type WorkoutType,
} from "@/lib/types";
import { formatTime } from "@/lib/dates";
import { Card, MetricDot } from "./ui";

export function DayDetail({ log }: { log: DailyLog }) {
  const total = totalNicotineMg(log);
  const sorted = [...log.nicotineEntries].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );

  return (
    <div className="p-4 space-y-3 pb-10">
      {/* Summary */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
            Total nikotin
          </span>
          {log.checkedInAt && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-success)]">
              <CheckCircle2 size={13} /> Checked in
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="display num text-5xl">{total.toFixed(0)}</span>
          <span className="text-lg text-[var(--color-fg-muted)]">mg</span>
        </div>
      </Card>

      <Card title="Entries">
        {sorted.length === 0 ? (
          <p className="text-sm text-[var(--color-fg-dim)]">Ingen entries</p>
        ) : (
          <div>
            {sorted.map((e, i) => (
              <div
                key={e.id}
                className={`flex items-center gap-3 py-2.5 ${i < sorted.length - 1 ? "border-b border-[var(--color-border)]" : ""}`}
              >
                <Leaf size={14} className="text-[var(--color-fg-dim)]" />
                <span className="text-sm font-medium flex-1">
                  {NICOTINE_DISPLAY[e.type]}
                </span>
                <span className="text-xs num text-[var(--color-fg-dim)]">
                  {formatTime(e.timestamp)}
                </span>
                <span className="text-xs num text-[var(--color-fg-muted)] w-16 text-right">
                  {e.quantity} × {e.mgPerUnit.toFixed(1)}
                </span>
                <span className="text-sm font-semibold num w-14 text-right">
                  {entryMg(e).toFixed(0)}
                  <span className="text-[var(--color-fg-dim)] font-normal"> mg</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Søvn">
        <div className="grid grid-cols-3 gap-4">
          <MetricDot
            label="Timer"
            value={log.sleepHours != null ? log.sleepHours.toFixed(1) : "—"}
          />
          <MetricDot label="I seng" value={log.bedTime ? formatTime(log.bedTime) : "—"} />
          <MetricDot label="Vågnede" value={log.wakeTime ? formatTime(log.wakeTime) : "—"} />
        </div>
      </Card>

      <Card title="Mad & Træning">
        <div className="grid grid-cols-3 gap-4">
          <MetricDot
            label="Kcal"
            value={log.calories != null ? String(log.calories) : "—"}
          />
          <MetricDot
            label="Protein"
            value={log.protein != null ? `${log.protein}g` : "—"}
          />
          <MetricDot
            label="Træning"
            value={log.workoutType ? WORKOUT_DISPLAY[log.workoutType as WorkoutType] : "—"}
          />
        </div>
      </Card>

      <Card title="Energi">
        <div className="flex items-baseline gap-2">
          <span className="display num text-4xl">{log.energyLevel}</span>
          <span className="text-lg text-[var(--color-fg-muted)]">/10</span>
        </div>
      </Card>

      {log.claudeResponse && (
        <Card
          title="Coach"
          action={<Sparkles size={14} className="text-[var(--color-accent)]" />}
        >
          <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
            {log.claudeResponse}
          </div>
        </Card>
      )}
    </div>
  );
}
