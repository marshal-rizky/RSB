// The CMS weekly schedule editor: a grid of 7 days <-> the doctor's `days` + `time` fields
// (format in BACKEND.md, "Format time"). The text it writes is read back by schedule.ts.
import { hoursForDay } from './schedule';
import { DAYS, hhmm } from './time';

export interface DaySlot {
  on: boolean;
  /** "HH:MM" */
  start: string;
  end: string;
}

export const DAY_ABBR = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export const emptyWeek = (): DaySlot[] => DAYS.map(() => ({ on: false, start: '08:00', end: '10:00' }));

/** "Sen", "Sen & Kam", "Sen, Rab & Kam" */
function joinDays(days: number[]): string {
  const names = days.map((d) => DAY_ABBR[d]);
  return names.length <= 2 ? names.join(' & ') : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

/** Days with the same hours are merged; when every day has the same hours only the hours are written. */
export function composeSchedule(week: DaySlot[]): { days: string[]; time: string } {
  const on = week.map((slot, day) => ({ ...slot, day })).filter((s) => s.on);
  const groups = new Map<string, number[]>();
  for (const s of on) {
    const hours = `${s.start} - ${s.end}`;
    groups.set(hours, [...(groups.get(hours) ?? []), s.day]);
  }
  const days = on.map((s) => DAYS[s.day]);
  if (groups.size === 0) return { days, time: '' };
  if (groups.size === 1) return { days, time: `${[...groups.keys()][0]} WIB` };
  const segments = [...groups.entries()].map(([hours, ds]) => `${joinDays(ds)}: ${hours}`);
  return { days, time: `${segments.join(' | ')} WIB` };
}

/**
 * Reads existing `days` + `time` into the grid. null when the text cannot be represented by it
 * (two sessions in a day, "Selesai", unreadable hours...), so the editor opens in manual mode.
 */
export function parseSchedule(days: string[], time: string): DaySlot[] | null {
  if (!time.trim()) return days.length ? null : emptyWeek();
  if (/selesai/i.test(time) || days.some((d) => !(DAYS as readonly string[]).includes(d))) return null;
  const week = emptyWeek();
  for (const name of days) {
    const day = DAYS.indexOf(name as (typeof DAYS)[number]);
    const ranges = hoursForDay({ days, time }, day);
    if (!ranges || ranges.length !== 1 || ranges[0].end <= ranges[0].start) return null;
    week[day] = { on: true, start: hhmm(ranges[0].start), end: hhmm(ranges[0].end) };
  }
  return week;
}

/** Turning a day on copies the hours of the nearest practice day before it (or else after it). */
export function toggleDay(week: DaySlot[], day: number): DaySlot[] {
  const next = week.map((s) => ({ ...s }));
  if (next[day].on) {
    next[day].on = false;
    return next;
  }
  const before = [...next.keys()].slice(0, day).reverse().find((d) => next[d].on);
  const after = [...next.keys()].slice(day + 1).find((d) => next[d].on);
  const source = before ?? after;
  next[day] = source === undefined ? { ...next[day], on: true } : { on: true, start: next[source].start, end: next[source].end };
  return next;
}

/** "Samakan jam semua hari": every practice day gets the hours of the first one. */
export function sameHoursForAll(week: DaySlot[]): DaySlot[] {
  const first = week.find((s) => s.on);
  return first ? week.map((s) => (s.on ? { ...s, start: first.start, end: first.end } : s)) : week;
}

/** Validation messages per day (index) and for the whole schedule. */
export function validateWeek(week: DaySlot[]): { days: Record<number, string>; error: string | null } {
  const days: Record<number, string> = {};
  week.forEach((s, i) => {
    if (s.on && (!s.start || !s.end || s.end <= s.start)) days[i] = 'Jam selesai harus setelah mulai';
  });
  const error = week.some((s) => s.on && s.start && s.end) ? null : 'Isi jadwal praktik: minimal satu hari dengan jamnya.';
  return { days, error };
}
