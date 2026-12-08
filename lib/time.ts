import type { InvitationContent } from "@/lib/content/schema";

const DAYS = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const MONTHS = [
  "Januari", "Februari", "Mac", "April", "Mei", "Jun",
  "Julai", "Ogos", "September", "Oktober", "November", "Disember",
];

/** Malaysia has no DST: MYT is always UTC+8. */
export function toMyt(date: string, time: string): Date {
  return new Date(`${date}T${time}:00+08:00`);
}

export function formatTarikhBM(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  // Weekday from the calendar date itself, independent of server timezone.
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[weekday]}, ${d} ${MONTHS[m - 1]} ${y}`;
}

export function weddingDateOf(content: InvitationContent): string {
  return content.events.map((e) => e.date).reduce((a, b) => (b < a ? b : a));
}
