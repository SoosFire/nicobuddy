const TZ = "Europe/Copenhagen";

/** YYYY-MM-DD string in Europe/Copenhagen, regardless of where this runs. */
export function ymdToday(): string {
  return ymdInTz(new Date());
}

export function ymdInTz(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function daysAgoYmd(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return ymdInTz(d);
}

export function formatDanishDate(
  dateStr: string,
  style: "full" | "short" | "weekday" = "full",
): string {
  const d = new Date(dateStr + "T12:00:00Z"); // noon UTC avoids TZ flips
  const base: Intl.DateTimeFormatOptions = { timeZone: TZ };
  switch (style) {
    case "full":
      return new Intl.DateTimeFormat("da-DK", {
        ...base,
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(d);
    case "short":
      return new Intl.DateTimeFormat("da-DK", {
        ...base,
        day: "numeric",
        month: "long",
      }).format(d);
    case "weekday":
      return new Intl.DateTimeFormat("da-DK", {
        ...base,
        weekday: "long",
      }).format(d);
  }
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

/** Parse HH:mm on a given YYYY-MM-DD into an ISO timestamp interpreted as Europe/Copenhagen local time. */
export function hhmmToIsoOnDate(ymd: string, hhmm: string): string {
  // Construct a date in "local" time using Europe/Copenhagen by offset approximation.
  // Since serverless environments are UTC, use the DateTimeFormat offset for TZ to compute.
  // Simpler: anchor to T00:00 in TZ then add HH:mm minutes.
  const [h, m] = hhmm.split(":").map(Number);
  const midnight = new Date(ymd + "T00:00:00Z");
  // Determine TZ offset at that moment, in minutes.
  const tzParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    timeZoneName: "shortOffset",
  }).formatToParts(midnight);
  const offsetPart = tzParts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+0";
  const match = offsetPart.match(/([+-]?\d+)(?::(\d+))?/);
  const offH = match ? Number(match[1]) : 0;
  const offM = match && match[2] ? Number(match[2]) : 0;
  const offsetMin = offH * 60 + (offH < 0 ? -offM : offM);
  // Minutes since UTC midnight that correspond to local (h:m) in TZ:
  const totalMin = (h ?? 0) * 60 + (m ?? 0) - offsetMin;
  const result = new Date(midnight.getTime() + totalMin * 60 * 1000);
  return result.toISOString();
}
