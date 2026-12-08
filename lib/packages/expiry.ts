import { addDays, addMonths } from "date-fns";
import type { Package } from "@/lib/packages/features";

/** 23:59:59 MYT on the wedding date plus the package retention window. */
export function computeExpiresAt(pkg: Package, weddingDate: string): Date {
  const [y, m, d] = weddingDate.split("-").map(Number);
  // Local-calendar date used only for add* math; server TZ cancels out
  // because we read back the same local fields.
  const base = new Date(y, m - 1, d);
  const added =
    pkg === "basic" ? addDays(base, 30) : addMonths(base, pkg === "premium" ? 3 : 12);
  const pad = (n: number) => String(n).padStart(2, "0");
  const dateStr = `${added.getFullYear()}-${pad(added.getMonth() + 1)}-${pad(added.getDate())}`;
  return new Date(`${dateStr}T23:59:59+08:00`);
}
