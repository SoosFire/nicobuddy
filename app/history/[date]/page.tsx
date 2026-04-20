import Link from "next/link";
import { DayDetail } from "@/components/DayDetail";
import { getLog } from "@/lib/firestore";
import { formatDanishDate } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function DayDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const log = await getLog(date);

  return (
    <div>
      <header className="px-4 pt-2 pb-2 flex items-center gap-3">
        <Link
          href="/history"
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: "var(--color-surface-3)" }}
          aria-label="Tilbage"
        >
          ‹
        </Link>
        <div>
          <div
            className="text-[10px] font-semibold uppercase tracking-[0.15em]"
            style={{ color: "var(--color-text-muted)" }}
          >
            {formatDanishDate(date, "weekday")}
          </div>
          <h1 className="text-base font-semibold">
            {formatDanishDate(date, "short")}
          </h1>
        </div>
      </header>
      <DayDetail log={log} />
    </div>
  );
}
