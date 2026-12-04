import { useEffect, useState } from 'react';
import type { Doctor } from '../types';

const DAY_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const;

const DAY_ABBR_MAP: Record<string, string> = {
  sen: 'Senin',
  senin: 'Senin',
  sel: 'Selasa',
  selasa: 'Selasa',
  rab: 'Rabu',
  rabu: 'Rabu',
  kam: 'Kamis',
  kamis: 'Kamis',
  jum: 'Jumat',
  jumat: 'Jumat',
  sab: 'Sabtu',
  sabtu: 'Sabtu',
  min: 'Minggu',
  minggu: 'Minggu',
};

export interface TimeSlot {
  startMin: number;
  endMin: number;
  raw: string;
}

export interface DoctorAvailability {
  /** Short badge text shown on the card header (e.g. "Tersedia • Sedang Praktik", "Tersedia Hari Ini", "Tidak Praktik Hari Ini") */
  label: string;
  /** Detailed subtitle for today's/selected day's hours (e.g. "16:00 - 18:00 WIB") */
  detailLabel: string;
  badgeClass: string;
  dotClass?: string;
  dayTimeText: string | null;
  todayName: string;
  activeDayName: string;
  isAvailableToday: boolean;
  isScheduledOnActiveDay: boolean;
  state: 'practicing_now' | 'upcoming_today' | 'finished_today' | 'off_today' | 'scheduled_day' | 'full';
}

/**
 * React hook that ticks every 60 seconds and on tab focus so schedule badges
 * automatically update every day and at every shift transition without manual refresh.
 */
export function useWibClock(intervalMs = 60000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, intervalMs);
    const onVisible = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [intervalMs]);

  return now;
}

/**
 * Returns current WIB (Asia/Jakarta) day name, formatted date,time string, and minutes since 00:00.
 */
export function getWibNow(now: Date = new Date()): {
  dayName: string;
  dateFormatted: string;
  timeFormatted: string;
  minutes: number;
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = parseInt(parts.find((p) => p.type === 'hour')?.value ?? '0', 10);
  const minute = parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10);

  const map: Record<string, string> = {
    Mon: 'Senin',
    Tue: 'Selasa',
    Wed: 'Rabu',
    Thu: 'Kamis',
    Fri: 'Jumat',
    Sat: 'Sabtu',
    Sun: 'Minggu',
  };

  const dateFormatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const pad = (n: number) => n.toString().padStart(2, '0');

  return {
    dayName: map[weekday] ?? 'Senin',
    dateFormatted,
    timeFormatted: `${pad(hour % 24)}:${pad(minute)} WIB`,
    minutes: (hour % 24) * 60 + minute,
  };
}

function expandDaySpec(spec: string): string[] {
  const cleaned = spec
    .toLowerCase()
    .replace(/jum'at/g, 'jumat')
    .replace(/\bs\/d\b|\bsd\b/g, '-')
    .replace(/\bdan\b/g, ',')
    .replace(/\./g, '')
    .trim();
  const result = new Set<string>();

  // Split by comma or '&'
  const parts = cleaned.split(/[,&]+/).map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    // Check if range like "sen - jum" or "sel-rab"
    const rangeMatch = part.match(/^([a-z]+)\s*-\s*([a-z]+)$/);
    if (rangeMatch) {
      const startDay = DAY_ABBR_MAP[rangeMatch[1]];
      const endDay = DAY_ABBR_MAP[rangeMatch[2]];
      if (startDay && endDay) {
        const sIdx = DAY_ORDER.indexOf(startDay as (typeof DAY_ORDER)[number]);
        const eIdx = DAY_ORDER.indexOf(endDay as (typeof DAY_ORDER)[number]);
        if (sIdx !== -1 && eIdx !== -1 && sIdx <= eIdx) {
          for (let i = sIdx; i <= eIdx; i++) {
            result.add(DAY_ORDER[i]);
          }
        }
      }
    } else if (DAY_ABBR_MAP[part]) {
      result.add(DAY_ABBR_MAP[part]);
    }
  }

  return Array.from(result);
}

function parseTimeRanges(timePart: string): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const normalized = timePart.replace(/\bs\/d\b|\bsd\b/gi, '-');
  const regex = /(\d{1,2})[:.](\d{2})\s*-\s*(?:(\d{1,2})[:.](\d{2})|(selesai))/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(normalized)) !== null) {
    const sh = parseInt(match[1], 10);
    const sm = parseInt(match[2], 10);
    const isSelesai = Boolean(match[5]);
    const eh = isSelesai ? 21 : parseInt(match[3], 10);
    const em = isSelesai ? 0 : parseInt(match[4], 10);
    const pad = (n: number) => n.toString().padStart(2, '0');
    slots.push({
      startMin: sh * 60 + sm,
      endMin: eh * 60 + em,
      raw: isSelesai ? `${pad(sh)}:${pad(sm)} - Selesai` : `${pad(sh)}:${pad(sm)} - ${pad(eh)}:${pad(em)}`,
    });
  }
  return slots;
}

/**
 * Extracts the practice time slots for a specific day (e.g. 'Senin') from a doctor's schedule.
 */
export function getDoctorSlotsForDay(doc: Doctor, dayName: string): TimeSlot[] {
  const days = Array.isArray(doc.days) ? doc.days : [];
  if (!days.includes(dayName)) {
    return [];
  }

  const rawTime = doc.time || '';
  const segments = rawTime.split('|').map((s) => s.trim()).filter(Boolean);

  for (const seg of segments) {
    const colonIdx = seg.indexOf(':');
    const prefix = colonIdx !== -1 ? seg.slice(0, colonIdx).trim() : '';
    if (prefix && !/^\d+$/.test(prefix)) {
      const matchedDays = expandDaySpec(prefix);
      if (matchedDays.includes(dayName)) {
        const rest = seg.slice(colonIdx + 1).trim();
        return parseTimeRanges(rest);
      }
    }
  }

  return parseTimeRanges(rawTime);
}

/**
 * Computes real-time availability status badge for a doctor based on their actual schedule (days + time).
 * Automatically adapts whenever a doctor's days or time are updated in the Admin Dashboard.
 */
export function getDoctorAvailability(
  doc: Doctor,
  selectedDay: string = 'Semua',
  now: Date = new Date()
): DoctorAvailability {
  const { dayName: todayName, minutes: currentMinutes } = getWibNow(now);
  const days = Array.isArray(doc.days) ? doc.days : [];
  const activeDayName = selectedDay !== 'Semua' ? selectedDay : todayName;

  if (doc.status === 'Penuh') {
    return {
      label: 'Kuota Penuh',
      detailLabel: 'Kuota antrean hari ini penuh',
      badgeClass: 'bg-rose-100 text-rose-800 border border-rose-200',
      dayTimeText: null,
      todayName,
      activeDayName,
      isAvailableToday: false,
      isScheduledOnActiveDay: false,
      state: 'full',
    };
  }

  // If the user explicitly selected a day filter other than today, show schedule for that selected day
  if (selectedDay !== 'Semua' && selectedDay !== todayName) {
    const slots = getDoctorSlotsForDay(doc, selectedDay);
    const timeLabel = slots.map((s) => s.raw).join(' & ');
    if (days.includes(selectedDay)) {
      return {
        label: `Tersedia • Hari ${selectedDay}`,
        detailLabel: timeLabel ? `${timeLabel} WIB` : doc.time,
        badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
        dotClass: 'bg-emerald-500',
        dayTimeText: timeLabel ? `${timeLabel} WIB` : doc.time,
        todayName,
        activeDayName,
        isAvailableToday: days.includes(todayName),
        isScheduledOnActiveDay: true,
        state: 'scheduled_day',
      };
    }
  }

  // Evaluate against TODAY (WIB)
  if (!days.includes(todayName)) {
    return {
      label: 'Tidak Praktik Hari Ini',
      detailLabel: `Praktik: ${days.join(', ') || '-'}`,
      badgeClass: 'bg-slate-100 text-slate-600 border border-slate-200',
      dayTimeText: null,
      todayName,
      activeDayName,
      isAvailableToday: false,
      isScheduledOnActiveDay: false,
      state: 'off_today',
    };
  }

  const todaySlots = getDoctorSlotsForDay(doc, todayName);
  const timeText = todaySlots.map((s) => s.raw).join(' & ');

  if (todaySlots.length === 0) {
    return {
      label: 'Tersedia Hari Ini',
      detailLabel: doc.time,
      badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      dotClass: 'bg-emerald-500',
      dayTimeText: doc.time,
      todayName,
      activeDayName,
      isAvailableToday: true,
      isScheduledOnActiveDay: true,
      state: 'upcoming_today',
    };
  }

  const isPracticingNow = todaySlots.some(
    (s) => currentMinutes >= s.startMin && currentMinutes <= s.endMin
  );
  if (isPracticingNow) {
    return {
      label: 'Tersedia • Sedang Praktik',
      detailLabel: `Hari ${todayName}: ${timeText} WIB`,
      badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
      dotClass: 'bg-emerald-500 animate-ping',
      dayTimeText: `${timeText} WIB`,
      todayName,
      activeDayName,
      isAvailableToday: true,
      isScheduledOnActiveDay: true,
      state: 'practicing_now',
    };
  }

  const upcomingSlot = todaySlots.find((s) => currentMinutes < s.startMin);
  if (upcomingSlot) {
    return {
      label: 'Tersedia Hari Ini',
      detailLabel: `Mulai pukul ${upcomingSlot.raw} WIB`,
      badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      dotClass: 'bg-emerald-500',
      dayTimeText: `${timeText} WIB`,
      todayName,
      activeDayName,
      isAvailableToday: true,
      isScheduledOnActiveDay: true,
      state: 'upcoming_today',
    };
  }

  return {
    label: 'Selesai Praktik Hari Ini',
    detailLabel: `Sesi ${timeText} WIB telah selesai`,
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
    dayTimeText: `${timeText} WIB`,
    todayName,
    activeDayName,
    isAvailableToday: false,
    isScheduledOnActiveDay: true,
    state: 'finished_today',
  };
}
