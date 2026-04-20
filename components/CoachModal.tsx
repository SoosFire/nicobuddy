"use client";

export function CoachModal({
  text,
  onClose,
}: {
  text: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 pb-safe"
        style={{ background: "var(--color-surface)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white"
            style={{
              background:
                "linear-gradient(135deg, var(--color-checkin), color-mix(in oklch, var(--color-checkin) 55%, black))",
            }}
          >
            ✨
          </div>
          <div className="ml-3">
            <div className="text-sm font-semibold">Coach</div>
            <div className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Dagens check-in
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto w-8 h-8 rounded-full"
            style={{ background: "var(--color-surface-3)" }}
            aria-label="Luk"
          >
            ×
          </button>
        </div>

        <div
          className="rounded-2xl p-4 text-[15px] leading-relaxed whitespace-pre-wrap"
          style={{ background: "var(--color-surface-2)" }}
        >
          {text}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full h-12 rounded-xl font-semibold text-white"
          style={{ background: "var(--color-checkin)" }}
        >
          Færdig
        </button>
      </div>
    </div>
  );
}
