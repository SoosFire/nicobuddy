"use client";

import { Sparkles, X } from "lucide-react";

export function CoachModal({
  text,
  onClose,
}: {
  text: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[var(--color-bg-elev)] rounded-t-2xl sm:rounded-2xl p-5 pb-safe border-t sm:border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-4">
          <div className="w-8 h-8 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
            <Sparkles size={16} />
          </div>
          <div className="ml-3">
            <div className="text-sm font-semibold">Coach</div>
            <div className="text-xs text-[var(--color-fg-muted)]">Dagens check-in</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto w-8 h-8 rounded-full bg-[var(--color-bg-3)] flex items-center justify-center text-[var(--color-fg-muted)]"
            aria-label="Luk"
          >
            <X size={16} />
          </button>
        </div>

        <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl p-4 text-[15px] leading-relaxed whitespace-pre-wrap">
          {text}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full h-12 rounded-xl font-medium text-[var(--color-bg)] bg-[var(--color-fg)]"
        >
          Færdig
        </button>
      </div>
    </div>
  );
}
