const tz = { timeZone: "Asia/Kolkata" } as const;
const istTime = new Intl.DateTimeFormat("en-IN", { ...tz, day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const istDay = new Intl.DateTimeFormat("en-IN", { ...tz, day: "numeric", month: "short", year: "numeric" });
/** "10 Dec 2026, 12:00 pm" in IST */
export const fmtDate = (d: Date) => istTime.format(d);
/** "10 Dec 2026" in IST */
export const fmtDay = (d: Date) => istDay.format(d);
export const label = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const grouped = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const short = (n: number) => String(Number(n.toFixed(2)));
/** ₹ amounts the way Indian listings show them: ₹1.25 Cr, ₹38.5 L, ₹95,000. */
export function inr(n: number) {
  if (n >= 1e7) return `₹${short(n / 1e7)} Cr`;
  if (n >= 1e5) return `₹${short(n / 1e5)} L`;
  return `₹${grouped.format(n)}`;
}
export const inrFull = (n: number) => `₹${grouped.format(n)}`;
