import { HistoryList } from "@/components/HistoryList";
import { listRecentLogs } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const logs = await listRecentLogs(30);

  return (
    <div className="pb-6">
      <header className="px-4 pt-3 pb-3">
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--color-fg-dim)]">
          Sidste 30 dage
        </div>
        <h1 className="text-lg font-semibold">Historik</h1>
      </header>
      <div className="px-4">
        <HistoryList logs={logs} />
      </div>
    </div>
  );
}
