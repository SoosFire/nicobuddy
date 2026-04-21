"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-dvh flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--color-bg-3)] text-[var(--color-danger)] flex items-center justify-center">
          <AlertTriangle size={24} />
        </div>
        <h1 className="text-lg font-semibold">Noget gik galt</h1>
        <p className="text-sm text-[var(--color-fg-muted)] break-words">
          {error.message || "Ukendt fejl"}
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-[var(--color-fg-dim)] break-all">
            digest: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={reset}
          className="h-11 px-4 rounded-xl font-medium text-[var(--color-bg)] bg-[var(--color-fg)] inline-flex items-center gap-2"
        >
          <RefreshCw size={14} />
          Prøv igen
        </button>
      </div>
    </div>
  );
}
