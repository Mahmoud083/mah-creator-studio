const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-17T10:00:00Z" -> "Dec 17, 2026". Plain text, so it renders the same on server and client. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${MONTHS[m - 1] ?? ""} ${d}, ${y}`;
}
