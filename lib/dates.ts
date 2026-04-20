/** YYYY-MM-DD in the configured timezone (local). */
export function ymdToday(): string {
  return ymd(new Date());
}

export function ymd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysAgoYmd(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return ymd(d);
}

export function formatDanishDate(
  dateStr: string,
  style: "full" | "short" | "weekday" = "full",
): string {
  const d = new Date(dateStr + "T12:00:00");
  switch (style) {
    case "full":
      return new Intl.DateTimeFormat("da-DK", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(d);
    case "short":
      return new Intl.DateTimeFormat("da-DK", {
        day: "numeric",
        month: "short",
      }).format(d);
    case "weekday":
      return new Intl.DateTimeFormat("da-DK", {
        weekday: "long",
      }).format(d);
  }
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}
