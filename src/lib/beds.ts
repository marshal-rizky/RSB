// Bed availability widget logic (FRONTEND.md, "Widget ketersediaan tempat tidur").
import type { Bed } from './types';

export type BedLevel = 'Tersedia' | 'Hampir penuh' | 'Penuh';

export interface Ward {
  type: string;
  available: number;
  total: number;
  unit: 'bed' | 'inkubator';
  level: BedLevel;
  rooms: Bed[];
}

export const STALE_AFTER_MS = 2 * 3600 * 1000;

export function bedLevel(available: number, total: number): BedLevel {
  if (available <= 0) return 'Penuh';
  if (total > 0 && available / total <= 0.15) return 'Hampir penuh';
  return 'Tersedia';
}

export const bedUnit = (type: string): Ward['unit'] => (/NICU|Perina/i.test(type) ? 'inkubator' : 'bed');

export const roomLabel = (bed: Bed) => bed.room.trim() || bed.type;

/** One entry per ward (`type`), in the order the wards first appear in the data. */
export function groupWards(beds: Bed[]): Ward[] {
  const wards = new Map<string, Ward>();
  for (const bed of beds) {
    let ward = wards.get(bed.type);
    if (!ward) {
      ward = { type: bed.type, available: 0, total: 0, unit: bedUnit(bed.type), level: 'Tersedia', rooms: [] };
      wards.set(bed.type, ward);
    }
    ward.available += bed.available;
    ward.total += bed.total;
    ward.rooms.push(bed);
  }
  for (const ward of wards.values()) ward.level = bedLevel(ward.available, ward.total);
  return [...wards.values()];
}

export interface NeedGroup {
  key: string;
  title: string;
  text: string;
  wards: Ward[];
  available: number;
  total: number;
  level: BedLevel;
}

/**
 * Wards grouped by patient need, in the order of `groups`. Wards in no group go to `other`
 * (shown last, only when there are any). Groups without wards are left out.
 */
export function groupByNeed(
  wards: Ward[],
  groups: { key: string; title: string; text: string; wards: string[] }[],
  other: { key: string; title: string; text: string },
): NeedGroup[] {
  const known = new Set(groups.flatMap((g) => g.wards));
  const make = (g: { key: string; title: string; text: string }, list: Ward[]): NeedGroup => {
    const available = list.reduce((n, w) => n + w.available, 0);
    const total = list.reduce((n, w) => n + w.total, 0);
    return { key: g.key, title: g.title, text: g.text, wards: list, available, total, level: bedLevel(available, total) };
  };
  const result = groups.map((g) => make(g, wards.filter((w) => g.wards.includes(w.type)))).filter((g) => g.wards.length);
  const rest = wards.filter((w) => !known.has(w.type));
  return rest.length ? [...result, make(other, rest)] : result;
}

export interface ClassRow {
  /** "1A", "1B", "2", "3", "VIP", or "" for rooms without a class */
  kelas: string;
  label: string;
  available: number;
  total: number;
  level: BedLevel;
  rooms: Bed[];
}

/**
 * Rooms summed per class, in the order of `classes`; rooms without a (known) class come last as
 * "Lainnya". Empty when no room has a class yet, so callers can fall back to the ward list.
 */
export function groupByClass(rooms: Bed[], classes: { value: string; label: string }[]): ClassRow[] {
  const known = new Set(classes.map((c) => c.value));
  if (!rooms.some((r) => known.has(r.kelas))) return [];
  const make = (kelas: string, label: string, list: Bed[]): ClassRow => {
    const available = list.reduce((n, r) => n + r.available, 0);
    const total = list.reduce((n, r) => n + r.total, 0);
    return { kelas, label, available, total, level: bedLevel(available, total), rooms: list };
  };
  const rows = classes.map((c) => make(c.value, c.label, rooms.filter((r) => r.kelas === c.value))).filter((row) => row.rooms.length);
  const rest = rooms.filter((r) => !known.has(r.kelas));
  return rest.length ? [...rows, make('', 'Lainnya', rest)] : rows;
}

/** The most recent `updatedAt`, compared as time (not as text). null when none can be read. */
export function latestUpdate(beds: Bed[]): Date | null {
  let latest = NaN;
  for (const bed of beds) {
    const t = Date.parse(bed.updatedAt);
    if (!Number.isNaN(t) && !(t <= latest)) latest = t;
  }
  return Number.isNaN(latest) ? null : new Date(latest);
}

/** "Data tertunda": no update time, or the latest is more than 2 hours old. */
export const isStale = (latest: Date | null, now: Date) => !latest || now.getTime() - latest.getTime() > STALE_AFTER_MS;
