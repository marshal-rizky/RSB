import { describe, expect, it } from 'vitest';
import { doctorStatus, hoursForDay, initials, parseDayPrefix, parseRanges, practicesToday, sortByStatus } from './schedule';
import type { Doctor } from './types';

const FRI_1816 = new Date('2026-12-04T18:16:00+07:00');
const SAT_0900 = new Date('2026-12-05T09:00:00+07:00');

const doctor = (days: string[], time: string, extra: Partial<Doctor> = {}): Doctor => ({
  id: 'd', name: 'dr. Test', specialty: '', subSpecialty: '', sipNumber: '', room: '',
  status: 'Tersedia', quotaLeft: 0, experienceYears: 0, rating: 5, image: '', days, time, ...extra,
});

describe('test examples from FRONTEND.md (Friday 4 Dec 2026, 18:16 WIB)', () => {
  it('morning session is finished', () => {
    const d = doctor(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], '06:30 - 08:30 WIB');
    expect(doctorStatus(d, null, FRI_1816)).toEqual({
      state: 'finished_today', label: 'Selesai Praktik Hari Ini', detail: 'Sesi 06:30 - 08:30 WIB telah selesai',
    });
  });

  it('evening session is upcoming', () => {
    const d = doctor(['Rabu', 'Jumat'], '19:00 - 21:00 WIB');
    expect(doctorStatus(d, null, FRI_1816)).toEqual({
      state: 'upcoming_today', label: 'Tersedia Hari Ini', detail: 'Mulai pukul 19:00 - 21:00 WIB',
    });
  });

  it('per-day segments: Friday session finished, Saturday 09:00 practising', () => {
    const d = doctor(['Senin', 'Jumat', 'Sabtu'], 'Sen & Jum: 13:00 - 15:00 | Sab: 08:30 - 10:30 WIB');
    expect(doctorStatus(d, null, FRI_1816).state).toBe('finished_today');
    expect(doctorStatus(d, null, SAT_0900)).toEqual({
      state: 'practicing_now', label: 'Tersedia • Sedang Praktik', detail: 'Hari Sabtu: 08:30 - 10:30 WIB',
    });
  });
});

describe('doctorStatus rules', () => {
  const evening = doctor(['Rabu', 'Jumat'], '19:00 - 21:00 WIB');

  it('rule 1: quota full wins over everything', () => {
    expect(doctorStatus({ ...evening, status: 'Penuh' }, 2, FRI_1816).state).toBe('full');
  });

  it('rule 2: another selected day the doctor practises on', () => {
    expect(doctorStatus(evening, 2, FRI_1816)).toEqual({
      state: 'scheduled_day', label: 'Tersedia • Hari Rabu', detail: '19:00 - 21:00 WIB',
    });
  });

  it('selected day without practice falls back to today', () => {
    expect(doctorStatus(evening, 0, FRI_1816).state).toBe('upcoming_today');
  });

  it('selected day equal to today uses today rules', () => {
    expect(doctorStatus(evening, 4, FRI_1816).state).toBe('upcoming_today');
  });

  it('rule 3: not practising today lists the days', () => {
    expect(doctorStatus(doctor(['Senin', 'Kamis'], '08:00 - 10:00 WIB'), null, FRI_1816)).toEqual({
      state: 'off_today', label: 'Tidak Praktik Hari Ini', detail: 'Praktik: Senin, Kamis',
    });
  });

  it('rule 4: unreadable hours today', () => {
    expect(doctorStatus(doctor(['Jumat'], 'Sesuai perjanjian'), null, FRI_1816)).toEqual({
      state: 'upcoming_today', label: 'Tersedia Hari Ini', detail: 'Sesuai perjanjian',
    });
  });

  it('rule 5: range edges count as practising', () => {
    const d = doctor(['Jumat'], '18:16 - 19:00 WIB');
    expect(doctorStatus(d, null, FRI_1816).state).toBe('practicing_now');
    expect(doctorStatus(doctor(['Jumat'], '17:00 - 18:16 WIB'), null, FRI_1816).state).toBe('practicing_now');
  });

  it('two sessions in a day: between them is upcoming with the next range', () => {
    const d = doctor(['Jumat'], '08:00 - 10:00 & 19:00 - 20:00 WIB');
    expect(doctorStatus(d, null, FRI_1816).detail).toBe('Mulai pukul 19:00 - 20:00 WIB');
  });

  it('"Selesai" ends at 21:00', () => {
    const d = doctor(['Jumat'], '17:00 - Selesai');
    expect(doctorStatus(d, null, FRI_1816)).toEqual({
      state: 'practicing_now', label: 'Tersedia • Sedang Praktik', detail: 'Hari Jumat: 17:00 - 21:00 WIB',
    });
  });

  it('uses WIB whatever the time zone of the Date', () => {
    // 11:16 UTC is 18:16 WIB
    expect(doctorStatus(evening, null, new Date('2026-12-04T11:16:00Z')).state).toBe('upcoming_today');
  });
});

describe('parsing', () => {
  it('day prefixes', () => {
    expect(parseDayPrefix('Sen, Rab & Kam')).toEqual([0, 2, 3]);
    expect(parseDayPrefix('Sen - Jum')).toEqual([0, 1, 2, 3, 4]);
    expect(parseDayPrefix('Sel s/d Kam')).toEqual([1, 2, 3]);
    expect(parseDayPrefix('Senin dan Sabtu')).toEqual([0, 5]);
    expect(parseDayPrefix('Pagi')).toBeNull();
  });

  it('time ranges with ":" or "." and without spaces', () => {
    expect(parseRanges('10:00-12:00 | 08.30 - 10.30 WIB')).toEqual([
      { start: 510, end: 630 },
      { start: 600, end: 720 },
    ]);
  });

  it('hours for a day: matching segment, otherwise the whole text', () => {
    const d = doctor(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], 'Sen - Jum: 15:00 - 17:00 | Sab: 08:00 - 10:00 WIB');
    expect(hoursForDay(d, 2)).toEqual([{ start: 900, end: 1020 }]);
    expect(hoursForDay(d, 5)).toEqual([{ start: 480, end: 600 }]);
    expect(hoursForDay(d, 6)).toBeNull();
    const loose = doctor(['Rabu'], 'Sen: 13:00 - 16:00 | Sel & Kam: 14:30 - 17:30 WIB');
    expect(hoursForDay(loose, 2)).toEqual([{ start: 780, end: 960 }, { start: 870, end: 1050 }]);
  });
});

describe('helpers', () => {
  it('practises today excludes finished and full', () => {
    expect(practicesToday(doctor(['Jumat'], '19:00 - 21:00 WIB'), FRI_1816)).toBe(true);
    expect(practicesToday(doctor(['Jumat'], '06:30 - 08:30 WIB'), FRI_1816)).toBe(false);
    expect(practicesToday(doctor(['Jumat'], '19:00 - 21:00 WIB', { status: 'Penuh' }), FRI_1816)).toBe(false);
    expect(practicesToday(doctor(['Senin'], '19:00 - 21:00 WIB'), FRI_1816)).toBe(false);
  });

  it('sorts by status rank, keeping data order for ties', () => {
    const items = [
      { id: 'a', status: { state: 'finished_today' as const, label: '', detail: '' } },
      { id: 'b', status: { state: 'practicing_now' as const, label: '', detail: '' } },
      { id: 'c', status: { state: 'finished_today' as const, label: '', detail: '' } },
    ];
    expect(sortByStatus(items).map((i) => i.id)).toEqual(['b', 'a', 'c']);
  });

  it('initials skip the leading title and the degrees', () => {
    expect(initials('dr. Budi Santoso, Sp.A')).toBe('BS');
    expect(initials('dr. PRIYO, Sp.JP')).toBe('PR');
    expect(initials('drg. Meity, Sp.Ort')).toBe('ME');
    expect(initials('psi. Diyana, M.Psi')).toBe('DI');
  });
});
