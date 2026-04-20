import { Dashboard } from "@/components/Dashboard";
import { getSettings, getTodayLog } from "@/lib/firestore";
import { formatDanishDate, ymdToday } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const [log, settings] = await Promise.all([getTodayLog(), getSettings()]);
  const today = ymdToday();
  const weekday = formatDanishDate(today, "weekday");
  const shortDate = formatDanishDate(today, "short");

  return (
    <>
      <header className="px-4 pt-2 text-center">
        <div
          className="text-[10px] font-semibold uppercase tracking-[0.15em]"
          style={{ color: "var(--color-text-muted)" }}
        >
          {weekday}
        </div>
        <h1 className="text-base font-semibold">{shortDate}</h1>
      </header>
      <Dashboard initialLog={log} settings={settings} />
    </>
  );
}
