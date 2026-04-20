import { HistoryList } from "@/components/HistoryList";
import { listRecentLogs } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const logs = await listRecentLogs(30);

  return (
    <div className="pb-6">
      <header className="px-4 pt-2 pb-4 text-center">
        <h1 className="text-lg font-semibold">Historik</h1>
        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          Sidste 30 dage
        </p>
      </header>
      <div className="px-4">
        <HistoryList logs={logs} />
      </div>
    </div>
  );
}
