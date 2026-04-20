"use client";

import Link from "next/link";
import { MetricBadge, energyColor } from "./ui";
import {
  totalNicotineMg,
  type DailyLog,
} from "@/lib/types";

export function HistoryList({ logs }: { logs: DailyLog[] }) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-20" style={{ color: "var(--color-text-muted)" }}>
        <div className="text-4xl mb-3">📅</div>
        <div className="font-semibold">Ingen logs endnu</div>
        <div className="text-sm mt-1">Dine check-ins vises her.</div>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-2.5">
      {logs.map((log) => {
        const isToday = log.date === today;
        const total = totalNicotineMg(log);
        return (
          <Link
            key={log.date}
            href={`/history/${log.date}`}
            className="card flex items-center gap-3"
            style={{ textDecoration: "none" }}
          >
            <DateTile date={log.date} highlighted={isToday} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold mb-1.5">
                {log.checkedInAt ? (
                  <>
                    <span className="text-green-400">✓</span>
                    <span className="text-green-400">Checked in</span>
                  </>
                ) : (
                  <>
                    <span style={{ color: "var(--color-text-dim)" }}>○</span>
                    <span style={{ color: "var(--color-text-muted)" }}>Ingen check-in</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <MetricBadge
                  icon="🍃"
                  value={`${total.toFixed(0)} mg`}
                  tint="var(--color-nicotine)"
                />
                <MetricBadge
                  icon="🌙"
                  value={log.sleepHours != null ? `${log.sleepHours.toFixed(1)}t` : "—"}
                  tint="var(--color-sleep)"
                />
                <MetricBadge
                  icon="🍴"
                  value={log.calories != null ? `${log.calories}` : "—"}
                  tint="var(--color-food)"
                />
                <MetricBadge
                  icon="⚡"
                  value={`${log.energyLevel}`}
                  tint={energyColor(log.energyLevel)}
                />
              </div>
            </div>
            <span style={{ color: "var(--color-text-dim)" }}>›</span>
          </Link>
        );
      })}
    </div>
  );
}

function DateTile({
  date,
  highlighted,
}: {
  date: string;
  highlighted: boolean;
}) {
  const d = new Date(date + "T12:00:00");
  const day = d.getDate();
  const month = new Intl.DateTimeFormat("da-DK", { month: "short" })
    .format(d)
    .toUpperCase();
  const weekday = new Intl.DateTimeFormat("da-DK", { weekday: "short" })
    .format(d);

  return (
    <div
      className="w-14 h-16 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
      style={{
        background: highlighted
          ? "var(--color-checkin)"
          : "var(--color-surface-3)",
        color: highlighted ? "white" : "var(--color-text)",
      }}
    >
      <span className="text-[10px] font-semibold opacity-80">{month}</span>
      <span
        className="rounded-display num leading-none"
        style={{ fontSize: "1.25rem", fontWeight: 700 }}
      >
        {day}
      </span>
      <span className="text-[10px] font-medium opacity-80 capitalize">
        {weekday}
      </span>
    </div>
  );
}
