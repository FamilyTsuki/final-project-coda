/** Date locale du jour au format YYYY-MM-DD. */
export function todayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Formate une colonne @db.Date Prisma (UTC minuit) en YYYY-MM-DD. */
export function formatIsoDate(date: Date | null | undefined): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}

/** Parse et valide une chaîne YYYY-MM-DD (rejette ex. 2026-02-31). */
export function parseIsoDate(raw: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const parsed = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw) {
    return null;
  }
  return parsed;
}

/** Renvoie true si la date d'expiration est strictement antérieure à aujourd'hui. */
export function isPromoExpired(dateExpiration: Date | null | undefined): boolean {
  const iso = formatIsoDate(dateExpiration);
  return iso !== null && iso < todayIsoDate();
}
