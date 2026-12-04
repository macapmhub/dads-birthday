// Formats an ISO date as "D de MES de AAAA" in Spanish (Req 7.8).
// Parses the calendar date directly (no Date/timezone conversion) to avoid
// off-by-one errors for date-only strings like "2026-12-03".

export const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

/** Returns e.g. "3 de diciembre de 2026", or "" if the input is not a valid ISO date. */
export function formatFecha(iso: string | null | undefined): string {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return "";
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) return "";
  return `${day} de ${MESES[month - 1]} de ${year}`;
}
