import type { ReactNode } from "react";

export function Card({
  title,
  icon,
  tint,
  action,
  children,
  className = "",
}: {
  title: string;
  icon: string;
  tint: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      <header className="flex items-center gap-2 mb-3">
        <span className="text-lg" aria-hidden style={{ color: tint }}>
          {icon}
        </span>
        <h2
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--color-text-muted)" }}
        >
          {title}
        </h2>
        <span className="ml-auto">{action}</span>
      </header>
      {children}
    </section>
  );
}

export function Chip({
  label,
  icon,
  selected,
  tint = "var(--color-checkin)",
  onClick,
}: {
  label: string;
  icon?: string;
  selected: boolean;
  tint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors"
      style={{
        background: selected ? tint : "var(--color-surface-3)",
        color: selected ? "white" : "var(--color-text)",
      }}
    >
      {icon && <span aria-hidden>{icon}</span>}
      {label}
    </button>
  );
}

export function MetricBadge({
  icon,
  value,
  tint,
}: {
  icon: string;
  value: string;
  tint: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium num"
      style={{
        background: `color-mix(in oklch, ${tint} 18%, transparent)`,
        color: tint,
      }}
    >
      <span aria-hidden>{icon}</span>
      {value}
    </span>
  );
}

export function bigNumber(value: string) {
  return (
    <span className="rounded-display num" style={{ fontSize: "3rem" }}>
      {value}
    </span>
  );
}

export function IconBtn({
  icon,
  onClick,
  label,
  tint = "var(--color-text)",
}: {
  icon: string;
  onClick: () => void;
  label: string;
  tint?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
      style={{ color: tint }}
    >
      {icon}
    </button>
  );
}

export function energyColor(level: number): string {
  if (level <= 3) return "oklch(0.65 0.22 25)";
  if (level <= 6) return "oklch(0.75 0.18 55)";
  if (level <= 8) return "oklch(0.85 0.17 95)";
  return "oklch(0.78 0.2 150)";
}
