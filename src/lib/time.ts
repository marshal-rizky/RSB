// Jakarta time (WIB, UTC+7, no daylight saving) regardless of the visitor's time zone.

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const;
export type DayName = (typeof DAYS)[number];

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const WIB_OFFSET_MS = 7 * 3600 * 1000;

export interface WibTime {
  /** 0 = Senin ... 6 = Minggu */
  day: number;
  /** Minutes since 00:00 WIB. */
  minutes: number;
  year: number;
  /** 1-12 */
  month: number;
  date: number;
  hour: number;
  minute: number;
}

export function wib(at: Date): WibTime {
  const shifted = new Date(at.getTime() + WIB_OFFSET_MS);
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  return {
    day: (shifted.getUTCDay() + 6) % 7,
    minutes: hour * 60 + minute,
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    date: shifted.getUTCDate(),
    hour,
    minute,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "4 Desember 2026" */
export function formatDate(at: Date): string {
  const t = wib(at);
  return `${t.date} ${MONTHS[t.month - 1]} ${t.year}`;
}

/** "18.16" (Indonesian style), WIB. */
export function formatClock(at: Date): string {
  const t = wib(at);
  return `${pad(t.hour)}.${pad(t.minute)}`;
}

/** A calendar date "YYYY-MM-DD" (no time zone involved) as "11 November 2026". */
export function formatIsoDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

/** Today's date in WIB as "YYYY-MM-DD", the default for new news items. */
export function todayIso(at: Date = new Date()): string {
  const t = wib(at);
  return `${t.year}-${pad(t.month)}-${pad(t.date)}`;
}

/** "HH:MM" for a minute count. */
export function hhmm(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}
