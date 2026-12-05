// Doctor schedule logic (FRONTEND.md, "Logika jadwal dokter"; `time` format in BACKEND.md).
// All times are WIB. Used by the home page, the schedule page and the CMS.
import { DAYS, hhmm, wib } from './time';
import type { Doctor } from './types';

export interface Range {
  /** Minutes since 00:00 WIB */
  start: number;
  end: number;
}

const DAY_KEYS = ['sen', 'sel', 'rab', 'kam', 'jum', 'sab', 'min'];
const SELESAI = 21 * 60; // "HH:MM - Selesai" ends at 21:00

const dayIndex = (word: string) => DAY_KEYS.indexOf(word.trim().toLowerCase().slice(0, 3));

/** "Sen, Rab & Kam" / "Sen - Jum" / "Sel s/d Kam" / "Senin dan Sabtu" -> day indexes, or null if unreadable. */
export function parseDayPrefix(prefix: string): number[] | null {
  const days = new Set<number>();
  const parts = prefix.split(/,|&|\bdan\b/i).map((p) => p.trim()).filter(Boolean);
  if (!parts.length) return null;
  for (const part of parts) {
    const ends = part.split(/\s*(?:-|–|s\/d|sampai)\s*/i);
    if (ends.length > 2) return null;
    const from = dayIndex(ends[0]);
    const to = dayIndex(ends[ends.length - 1]);
    if (from < 0 || to < 0) return null;
    for (let d = from; ; d = (d + 1) % 7) {
      days.add(d);
      if (d === to) break;
    }
  }
  return [...days];
}

/** Every "HH:MM - HH:MM" (or "HH.MM", or "- Selesai") in the text, in order of start. */
export function parseRanges(text: string): Range[] {
  const ranges: Range[] = [];
  const re = /(\d{1,2})[:.](\d{2})\s*(?:-|–|s\/d)\s*(?:(\d{1,2})[:.](\d{2})|(selesai))/gi;
  for (const m of text.matchAll(re)) {
    const start = Number(m[1]) * 60 + Number(m[2]);
    const end = m[5] ? SELESAI : Number(m[3]) * 60 + Number(m[4]);
    if (start < 24 * 60 && end <= 24 * 60) ranges.push({ start, end });
  }
  return ranges.sort((a, b) => a.start - b.start);
}

interface Segment {
  days: number[] | null;
  ranges: Range[];
}

function parseSegments(time: string): Segment[] {
  return time.split('|').map((segment) => {
    // A day prefix has no digits and ends at the first colon: "Sel & Kam: 14:30 - 17:30"
    const m = /^\s*([^\d:]+?)\s*:\s*(.*)$/.exec(segment);
    return m ? { days: parseDayPrefix(m[1]), ranges: parseRanges(m[2]) } : { days: null, ranges: parseRanges(segment) };
  });
}

/**
 * Practice hours on one day. null when the doctor does not practise that day; an empty array
 * when they do but the hours cannot be read.
 */
export function hoursForDay(doctor: Pick<Doctor, 'days' | 'time'>, day: number): Range[] | null {
  if (!doctor.days.includes(DAYS[day])) return null;
  const matching = parseSegments(doctor.time).filter((s) => s.days?.includes(day));
  return matching.length ? matching.flatMap((s) => s.ranges).sort((a, b) => a.start - b.start) : parseRanges(doctor.time);
}

/** "08:00 - 10:00 & 13:00 - 15:00" */
export const formatRanges = (ranges: Range[]) => ranges.map((r) => `${hhmm(r.start)} - ${hhmm(r.end)}`).join(' & ');

const withWib = (text: string) => (/\bWIB\s*$/i.test(text) ? text.trim() : `${text.trim()} WIB`);

export type ScheduleState = 'practicing_now' | 'upcoming_today' | 'scheduled_day' | 'finished_today' | 'off_today' | 'full';

export const STATE_RANK: Record<ScheduleState, number> = {
  practicing_now: 0,
  upcoming_today: 1,
  scheduled_day: 2,
  finished_today: 3,
  off_today: 4,
  full: 5,
};

export interface DoctorStatus {
  state: ScheduleState;
  label: string;
  detail: string;
}

/**
 * Status of a doctor for the selected day (0-6, or null for "Semua") at `now`.
 * The first matching rule wins, in the order of the table in FRONTEND.md.
 */
export function doctorStatus(doctor: Doctor, selectedDay: number | null, now: Date): DoctorStatus {
  const { day: today, minutes } = wib(now);

  if (doctor.status === 'Penuh') {
    return { state: 'full', label: 'Kuota Penuh', detail: 'Kuota antrean hari ini penuh' };
  }

  if (selectedDay !== null && selectedDay !== today) {
    const ranges = hoursForDay(doctor, selectedDay);
    if (ranges) {
      return {
        state: 'scheduled_day',
        label: `Tersedia • Hari ${DAYS[selectedDay]}`,
        detail: withWib(ranges.length ? formatRanges(ranges) : doctor.time),
      };
    }
    // Not practising on the selected day: fall through to today's status.
  }

  const ranges = hoursForDay(doctor, today);
  if (!ranges) {
    return { state: 'off_today', label: 'Tidak Praktik Hari Ini', detail: `Praktik: ${doctor.days.join(', ')}` };
  }
  if (!ranges.length) {
    return { state: 'upcoming_today', label: 'Tersedia Hari Ini', detail: doctor.time };
  }
  if (ranges.some((r) => minutes >= r.start && minutes <= r.end)) {
    return { state: 'practicing_now', label: 'Tersedia • Sedang Praktik', detail: `Hari ${DAYS[today]}: ${withWib(formatRanges(ranges))}` };
  }
  const next = ranges.find((r) => r.start > minutes);
  if (next) {
    return { state: 'upcoming_today', label: 'Tersedia Hari Ini', detail: `Mulai pukul ${withWib(formatRanges([next]))}` };
  }
  return { state: 'finished_today', label: 'Selesai Praktik Hari Ini', detail: `Sesi ${withWib(formatRanges(ranges))} telah selesai` };
}

/** Practises today and can still be seen: today is in `days` and the status is not full or finished. */
export function practicesToday(doctor: Doctor, now: Date): boolean {
  if (!doctor.days.includes(DAYS[wib(now).day])) return false;
  const { state } = doctorStatus(doctor, null, now);
  return state !== 'full' && state !== 'finished_today';
}

/** Sorts by status rank (stable, so equal ranks keep the API order). */
export function sortByStatus<T extends { status: DoctorStatus }>(items: T[]): T[] {
  return [...items].sort((a, b) => STATE_RANK[a.status.state] - STATE_RANK[b.status.state]);
}

/**
 * Two letters from the name without the leading title and the degrees after the comma:
 * "dr. Budi Santoso, Sp.A" -> "BS", and for a one-word name "dr. PRIYO, Sp.JP" -> "PR".
 */
export function initials(name: string): string {
  const words = name
    .replace(/^\s*(drg|dr|psi)\b\.?\s*/i, '')
    .split(',')[0]
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  const letters = words.length >= 2 ? words[0][0] + words[1][0] : (words[0] ?? '').slice(0, 2);
  return letters.toUpperCase();
}
