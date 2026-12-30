type DateLike = Date | string;

export interface MonthlyPoint {
  /** Chave no formato YYYY-MM. */
  key: string;
  /** Ano com 4 dígitos. */
  year: number;
  /** Mês com base 1 (janeiro = 1). */
  month: number;
  count: number;
}

function toDate(value: DateLike): Date {
  return value instanceof Date ? value : new Date(value);
}

function monthKey(year: number, monthIndex: number): string {
  return `${year.toString().padStart(4, "0")}-${(monthIndex + 1).toString().padStart(2, "0")}`;
}

/**
 * Agrupa datas de criação em uma série mensal contínua dos últimos `months`
 * meses (incluindo meses sem registros), em ordem cronológica.
 */
export function buildMonthlyOrganizationSeries(
  dates: DateLike[],
  now: Date = new Date(),
  months = 6,
): MonthlyPoint[] {
  const total = Math.max(1, Math.floor(months));
  const endYear = now.getUTCFullYear();
  const endMonthIndex = now.getUTCMonth();

  const slots: MonthlyPoint[] = [];
  const indexByKey = new Map<string, number>();

  for (let offset = total - 1; offset >= 0; offset -= 1) {
    const cursor = new Date(Date.UTC(endYear, endMonthIndex - offset, 1));
    const year = cursor.getUTCFullYear();
    const monthIndex = cursor.getUTCMonth();
    const key = monthKey(year, monthIndex);
    indexByKey.set(key, slots.length);
    slots.push({ key, year, month: monthIndex + 1, count: 0 });
  }

  for (const value of dates) {
    const date = toDate(value);
    if (Number.isNaN(date.getTime())) continue;
    const key = monthKey(date.getUTCFullYear(), date.getUTCMonth());
    const index = indexByKey.get(key);
    if (index === undefined) continue;
    slots[index].count += 1;
  }

  return slots;
}

/** Participação percentual arredondada; 0 para total inválido ou parte negativa. */
export function percentShare(part: number, total: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0 || part <= 0) return 0;
  return Math.round((part / total) * 100);
}
