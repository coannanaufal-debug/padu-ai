/**
 * Validasi tanggal ISO `YYYY-MM-DD` yang benar-benar ada di kalender.
 *
 * Regex saja tidak cukup: `2026-13-99` lolos pola `\d{4}-\d{2}-\d{2}` tetapi
 * bukan tanggal. Kalau nilai seperti itu dibandingkan sebagai string, hasilnya
 * "belum lewat" dan sebuah program yang tidak punya tanggal sah akan tampil
 * sebagai sedang dibuka — klaim palsu yang justru ingin dicegah.
 */
export function isValidIsoDay(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}
