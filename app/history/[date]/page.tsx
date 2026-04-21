import Link from "next/link";
import { ChevronLeft } from "lucide-react";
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
      <header className="px-4 pt-3 pb-1 flex items-center gap-3">
        <Link
          href="/history"
          className="w-8 h-8 rounded-full bg-[var(--color-bg-3)] flex items-center justify-center text-[var(--color-fg-muted)]"
          aria-label="Tilbage"
        >
          <ChevronLeft size={18} />
        </Link>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--color-fg-dim)]">
            {formatDanishDate(date, "weekday")}
          </div>
          <h1 className="text-lg font-semibold">
            {formatDanishDate(date, "short")}
          </h1>
        </div>
      </header>
      <DayDetail log={log} />
    </div>
  );
}
