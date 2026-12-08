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

/** "2027-03-20" → { weekday: "Sabtu", day: 20, month: "Mac", year: 2027 }, for a set-piece date. */
export function tarikhParts(date: string): { weekday: string; day: number; month: string; year: number } {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { weekday: DAYS[weekday], day: d, month: MONTHS[m - 1], year: y };
}

export function weddingDateOf(content: InvitationContent): string {
  return content.events.map((e) => e.date).reduce((a, b) => (b < a ? b : a));
}

/** "16:00" → "4.00 petang": the 12-hour clock with the BM part of day, as printed on kad kahwin. */
export function formatMasaBM(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const part = h < 12 ? "pagi" : h < 14 ? "tengah hari" : h < 19 ? "petang" : "malam";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}.${String(m).padStart(2, "0")} ${part}`;
}
