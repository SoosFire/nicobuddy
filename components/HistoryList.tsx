import Link from "next/link";
import { Bed, Check, ChevronRight, Leaf, Utensils, Zap } from "lucide-react";
import { totalNicotineMg, type DailyLog } from "@/lib/types";
import { ymdToday } from "@/lib/dates";

export function HistoryList({ logs }: { logs: DailyLog[] }) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-20 text-[var(--color-fg-muted)]">
        <div className="text-2xl font-semibold mb-1">Ingen logs endnu</div>
        <div className="text-sm text-[var(--color-fg-dim)]">
          Dine check-ins vises her.
        </div>
      </div>
    );
  }

  const today = ymdToday();

  return (
    <div className="space-y-2">
      {logs.map((log) => {
        const isToday = log.date === today;
        const total = totalNicotineMg(log);
        return (
          <Link
            key={log.date}
            href={`/history/${log.date}`}
            className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--color-bg-elev)] border border-[var(--color-border)] hover:bg-[var(--color-bg-3)] transition-colors"
            style={{ textDecoration: "none" }}
          >
            <DateTile date={log.date} highlighted={isToday} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs mb-1.5">
                {log.checkedInAt ? (
                  <>
                    <Check size={12} className="text-[var(--color-success)]" />
                    <span className="text-[var(--color-success)] font-medium">
                      Checked in
                    </span>
                  </>
                ) : (
                  <span className="text-[var(--color-fg-dim)]">Ingen check-in</span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-fg-muted)] num">
                <span className="inline-flex items-center gap-1">
                  <Leaf size={11} />
                  {total.toFixed(0)} mg
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bed size={11} />
                  {log.sleepHours != null ? `${log.sleepHours.toFixed(1)} t` : "—"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Utensils size={11} />
                  {log.calories != null ? log.calories : "—"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Zap size={11} />
                  {log.energyLevel}/10
                </span>
              </div>
            </div>
            <ChevronRight size={16} className="text-[var(--color-fg-dim)]" />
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
  const d = new Date(date + "T12:00:00Z");
  const day = new Intl.DateTimeFormat("da-DK", {
    timeZone: "Europe/Copenhagen",
    day: "numeric",
  }).format(d);
  const month = new Intl.DateTimeFormat("da-DK", {
    timeZone: "Europe/Copenhagen",
    month: "short",
  })
    .format(d)
    .toUpperCase()
    .replace(".", "");
  const weekday = new Intl.DateTimeFormat("da-DK", {
    timeZone: "Europe/Copenhagen",
    weekday: "short",
  })
    .format(d)
    .replace(".", "");

  return (
    <div
      className={`w-12 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${
        highlighted
          ? "bg-[var(--color-accent)] text-white"
          : "bg-[var(--color-bg-3)] text-[var(--color-fg)]"
      }`}
    >
      <span className="text-[9px] font-semibold opacity-80 tracking-wide">
        {month}
      </span>
      <span className="display num text-lg leading-none">{day}</span>
      <span className="text-[9px] font-medium opacity-80 capitalize">
        {weekday}
      </span>
    </div>
  );
}
