/**
 * Digits for a https://wa.me/<digits> link: Malaysian numbers normalised to
 * start with the 60 country code (0123456789 → 60123456789). Returns null when
 * the result is not a plausible 10–12 digit Malaysian number.
 */
export function toWaMeNumber(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `6${digits}`;
  else if (!digits.startsWith("60")) digits = `60${digits}`;
  return /^60\d{8,10}$/.test(digits) ? digits : null;
}
