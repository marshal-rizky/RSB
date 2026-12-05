import { describe, expect, it } from 'vitest';
import { doctorStatus } from './schedule';
import { composeSchedule, emptyWeek, parseSchedule, sameHoursForAll, toggleDay, validateWeek, type DaySlot } from './scheduleText';
import type { Doctor } from './types';

const week = (entries: Record<number, [string, string]>): DaySlot[] =>
  emptyWeek().map((s, d) => (entries[d] ? { on: true, start: entries[d][0], end: entries[d][1] } : s));

describe('composeSchedule', () => {
  it('one time for all days', () => {
    expect(composeSchedule(week({ 0: ['09:00', '11:00'], 2: ['09:00', '11:00'] }))).toEqual({
      days: ['Senin', 'Rabu'],
      time: '09:00 - 11:00 WIB',
    });
  });

  it('merges days with the same hours', () => {
    expect(composeSchedule(week({ 0: ['14:00', '16:00'], 3: ['14:00', '16:00'], 5: ['09:00', '11:00'] })).time).toBe(
      'Sen & Kam: 14:00 - 16:00 | Sab: 09:00 - 11:00 WIB',
    );
    expect(composeSchedule(week({ 0: ['08:00', '12:00'], 2: ['08:00', '12:00'], 3: ['08:00', '12:00'], 1: ['11:00', '14:00'] })).time).toBe(
      'Sen, Rab & Kam: 08:00 - 12:00 | Sel: 11:00 - 14:00 WIB',
    );
  });

  it('round-trips through the site schedule logic', () => {
    const { days, time } = composeSchedule(week({ 0: ['14:00', '16:00'], 4: ['14:00', '16:00'], 5: ['09:00', '11:00'] }));
    const doctor = { days, time, status: 'Tersedia' } as Doctor;
    expect(doctorStatus(doctor, null, new Date('2026-12-05T10:00:00+07:00')).detail).toBe('Hari Sabtu: 09:00 - 11:00 WIB');
    expect(doctorStatus(doctor, null, new Date('2026-12-04T15:00:00+07:00')).state).toBe('practicing_now');
    expect(parseSchedule(days, time)).toEqual(week({ 0: ['14:00', '16:00'], 4: ['14:00', '16:00'], 5: ['09:00', '11:00'] }));
  });
});

describe('parseSchedule', () => {
  it('reads the seed formats', () => {
    expect(parseSchedule(['Senin', 'Jumat', 'Sabtu'], 'Sen - Jum: 15:00 - 17:00 | Sab: 08:00 - 10:00 WIB')).toEqual(
      week({ 0: ['15:00', '17:00'], 4: ['15:00', '17:00'], 5: ['08:00', '10:00'] }),
    );
    expect(parseSchedule(['Rabu'], '10:00-12:00')).toEqual(week({ 2: ['10:00', '12:00'] }));
  });

  it('falls back to manual mode for what the grid cannot show', () => {
    expect(parseSchedule(['Senin'], '08:00 - Selesai')).toBeNull();
    expect(parseSchedule(['Senin'], '08:00 - 10:00 & 13:00 - 15:00 WIB')).toBeNull();
    expect(parseSchedule(['Senin'], 'Sesuai perjanjian')).toBeNull();
  });
});

describe('editing helpers', () => {
  it('a day turned on copies the nearest earlier practice day, else the next one', () => {
    const w = week({ 1: ['10:00', '12:00'], 4: ['15:00', '17:00'] });
    expect(toggleDay(w, 3)[3]).toEqual({ on: true, start: '10:00', end: '12:00' });
    expect(toggleDay(w, 0)[0]).toEqual({ on: true, start: '10:00', end: '12:00' });
    expect(toggleDay(w, 5)[5]).toEqual({ on: true, start: '15:00', end: '17:00' });
    expect(toggleDay(w, 1)[1].on).toBe(false);
  });

  it('same hours for all days', () => {
    const w = sameHoursForAll(week({ 1: ['10:00', '12:00'], 4: ['15:00', '17:00'] }));
    expect(w[4]).toEqual({ on: true, start: '10:00', end: '12:00' });
    expect(w[0].on).toBe(false);
  });

  it('validation', () => {
    expect(validateWeek(week({ 0: ['10:00', '09:00'] })).days).toEqual({ 0: 'Jam selesai harus setelah mulai' });
    expect(validateWeek(emptyWeek()).error).toBe('Isi jadwal praktik: minimal satu hari dengan jamnya.');
    expect(validateWeek(week({ 0: ['09:00', '10:00'] }))).toEqual({ days: {}, error: null });
  });
});
