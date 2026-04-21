import type { ReactNode } from "react";

export function Card({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-[var(--color-bg-elev)] border border-[var(--color-border)] rounded-2xl p-4 ${className}`}
    >
      {(title || action) && (
        <header className="flex items-center mb-3">
          {title && (
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
              {title}
            </h2>
          )}
          <span className="ml-auto">{action}</span>
        </header>
      )}
      {children}
    </section>
  );
}

export function Tile({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-[var(--color-bg-3)] rounded-xl ${className}`}
    >
      {children}
    </div>
  );
}

export function Chip({
  label,
  selected,
  onClick,
  icon,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
        selected
          ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
          : "bg-[var(--color-bg-3)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`h-12 px-4 rounded-xl font-medium text-[var(--color-bg)] bg-[var(--color-fg)] disabled:opacity-40 disabled:cursor-not-allowed transition-opacity ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 px-3 rounded-lg text-sm font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg-3)] transition-colors ${className}`}
    >
      {children}
    </button>
  );
}

export function MetricDot({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-[0.08em] text-[var(--color-fg-dim)] font-semibold">
        {label}
      </span>
      <span className="text-sm font-medium num mt-0.5">{value}</span>
    </div>
  );
}
