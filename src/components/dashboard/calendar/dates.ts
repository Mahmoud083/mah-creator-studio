export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Index 0 = Sunday.
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n: number) => String(n).padStart(2, "0");

export function parseIso(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function toIso(d: Date) {
  return d.toISOString().slice(0, 10);
}
export function addDays(iso: string, n: number) {
  const d = parseIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}
/** Returns the first day of the month, n months away. */
export function addMonths(iso: string, n: number) {
  const d = parseIso(iso);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  return toIso(d);
}
export function startOfWeek(iso: string, weekStartsOn: number) {
  const dow = parseIso(iso).getUTCDay();
  return addDays(iso, -((dow - weekStartsOn + 7) % 7));
}
/** The viewer's local date as YYYY-MM-DD. Only call this on the client. */
export function localToday() {
  const n = new Date();
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}
export function dayNumber(iso: string) {
  return Number(iso.slice(8, 10));
}
export function shortLabel(iso: string) {
  const d = parseIso(iso);
  return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
