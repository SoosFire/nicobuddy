import { Dashboard } from "@/components/Dashboard";
import { getSettings, getTodayLog } from "@/lib/firestore";
import { formatDanishDate, ymdToday } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const [log, settings] = await Promise.all([getTodayLog(), getSettings()]);
  const today = ymdToday();

  return (
    <>
      <header className="px-4 pt-3 pb-1">
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--color-fg-dim)]">
          {formatDanishDate(today, "weekday")}
        </div>
        <h1 className="text-lg font-semibold">{formatDanishDate(today, "short")}</h1>
      </header>
      <Dashboard initialLog={log} settings={settings} />
    </>
  );
}
