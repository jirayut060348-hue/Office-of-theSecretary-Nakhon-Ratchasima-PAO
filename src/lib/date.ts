export const TH_TZ = "Asia/Bangkok";

export const THAI_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

export function parseDateInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(`${value}T00:00:00+07:00`);
  if (isNaN(d.getTime())) return null;
  return toDateInput(d) === value ? d : null;
}

export function toDateInput(d: Date | null | undefined): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: TH_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
}

export function parseDateTimeInput(value: string): Date | null | undefined {
  const v = value.trim();
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return undefined;
  const d = new Date(`${v}:00+07:00`);
  return isNaN(d.getTime()) || toDateTimeInput(d) !== v ? undefined : d;
}

export function toDateTimeInput(d: Date | null | undefined): string {
  if (!d) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TH_TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(d));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export function thaiDateTime(d: Date | null | undefined): string {
  if (!d) return "";
  return `${new Intl.DateTimeFormat("th-TH", { timeZone: TH_TZ, dateStyle: "medium", timeStyle: "short" }).format(new Date(d))} น.`;
}

export function thaiDate(d: Date | null | undefined, style: "long" | "medium" = "long"): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("th-TH", { timeZone: TH_TZ, dateStyle: style }).format(new Date(d));
}

export function thaiDateRange(year: number, month?: number, day?: number): { gte: Date; lt: Date } {
  const pad = (n: number) => String(n).padStart(2, "0");
  const at = (y: number, m: number, dd: number) => new Date(`${y}-${pad(m)}-${pad(dd)}T00:00:00+07:00`);
  if (month && day) {
    const start = at(year, month, day);
    return { gte: start, lt: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
  }
  if (month) {
    return { gte: at(year, month, 1), lt: month === 12 ? at(year + 1, 1, 1) : at(year, month + 1, 1) };
  }
  return { gte: at(year, 1, 1), lt: at(year + 1, 1, 1) };
}

export function thaiYearOf(d: Date): number {
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone: TH_TZ, year: "numeric" }).format(d));
}
