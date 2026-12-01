// Rosario está en UTC-3 todo el año (no hay horario de verano).
export const ROSARIO_UTC_OFFSET_HOURS = 3;
export const DAY_MS = 24 * 60 * 60 * 1000;
/**
 * El Ente anuncia los desvíos con poca anticipación: una fecha que, con el año del documento, cae más
 * de 60 días después de él es del año anterior (el documento junta desvíos de todo el año).
 */
const MAX_DAYS_ANNOUNCED_AHEAD = 60;

const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const MONTH_PATTERN = /enero|febrero|marzo|abril|mayo|junio|julio|agosto|sept?iembre|octubre|noviembre|diciembre/gi;

/** Un día del año sin el año, como lo escribe el Ente ("6 de noviembre"). month va de 1 a 12. */
export interface DayAndMonth {
  day: number;
  month: number;
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 0 h de ese día en Rosario. */
function startOfRosarioDay(year: number, { day, month }: DayAndMonth): Date {
  return new Date(Date.UTC(year, month - 1, day, ROSARIO_UTC_OFFSET_HOURS));
}

/** 23:59 de ese día en Rosario. */
function endOfRosarioDay(year: number, date: DayAndMonth): Date {
  return new Date(startOfRosarioDay(year, date).getTime() + DAY_MS - 60_000);
}

/** El año de una fecha sin año: el del documento, salvo que así quede demasiado en el futuro. */
function resolveYear(date: DayAndMonth, reference: Date): number {
  const year = reference.getUTCFullYear();
  const latestAllowed = reference.getTime() + MAX_DAYS_ANNOUNCED_AHEAD * DAY_MS;
  return startOfRosarioDay(year, date).getTime() > latestAllowed ? year - 1 : year;
}

/**
 * Inicio y fin de un desvío a partir de días y meses sueltos. `end` null: sin fecha de fin; `end.day`
 * null: hasta fin de ese mes ("del 22 de octubre al noviembre"). Si el fin queda antes del inicio, el
 * desvío cruza de año ("del 28 de diciembre al 5 de enero").
 */
export function resolveDateRange(
  start: DayAndMonth,
  end: { day: number | null; month: number } | null,
  reference: Date,
): { startsAt: Date; endsAt: Date | null } {
  const startYear = resolveYear(start, reference);
  const startsAt = startOfRosarioDay(startYear, start);
  if (!end) return { startsAt, endsAt: null };

  const endDay = end.day ?? lastDayOfMonth(startYear, end.month);
  let endsAt = endOfRosarioDay(startYear, { day: endDay, month: end.month });
  if (endsAt < startsAt) endsAt = endOfRosarioDay(startYear + 1, { day: endDay, month: end.month });
  return { startsAt, endsAt };
}

/**
 * El último mes que nombra un texto, como fecha (fin de ese mes), o null si no nombra ninguno. Sirve
 * para descartar desvíos viejos sin gastar una consulta al LLM.
 */
export function findLatestMonthEnd(text: string, reference: Date): Date | null {
  const months = [...text.toLowerCase().matchAll(MONTH_PATTERN)].map(
    ([name]) => MONTH_NAMES.indexOf(name === 'setiembre' ? 'septiembre' : name) + 1,
  );
  if (months.length === 0) return null;

  const ends = months.map((month) => {
    const year = resolveYear({ day: 1, month }, reference);
    return endOfRosarioDay(year, { day: lastDayOfMonth(year, month), month });
  });
  return new Date(Math.max(...ends.map((date) => date.getTime())));
}
