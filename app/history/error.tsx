"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function HistoryError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="p-6 text-center space-y-3">
      <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--color-bg-3)] text-[var(--color-danger)] flex items-center justify-center">
        <AlertTriangle size={20} />
      </div>
      <div className="text-sm text-[var(--color-fg-muted)]">
        Kunne ikke hente historik: {error.message}
      </div>
      <button
        type="button"
        onClick={reset}
        className="h-10 px-4 rounded-xl font-medium text-[var(--color-bg)] bg-[var(--color-fg)] inline-flex items-center gap-2"
      >
        <RefreshCw size={13} />
        Prøv igen
      </button>
    </div>
  );
}
