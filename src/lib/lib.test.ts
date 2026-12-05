import { describe, expect, it } from 'vitest';
import { bedLevel, bedUnit, groupByClass, groupByNeed, groupWards, isStale, latestUpdate } from './beds';
import { newsIdFromParam, newsPath, slugify } from './slug';
import { formatClock, formatDate, formatIsoDate, wib } from './time';
import type { Bed } from './types';
import { parseVideo } from './video';

const bed = (type: string, room: string, total: number, available: number, updatedAt = ''): Bed => ({
  id: `${type}-${room}`, code: '', type, room, kelas: '', total, available, percentage: '', source: 'cms', updatedAt,
});

describe('time (WIB)', () => {
  it('formats in Jakarta time from a UTC instant', () => {
    const at = new Date('2026-12-04T20:30:00Z'); // 03:30 WIB on Saturday 5 December
    expect(formatDate(at)).toBe('5 Desember 2026');
    expect(formatClock(at)).toBe('03.30');
    expect(wib(at).day).toBe(5);
  });

  it('formats a calendar date', () => {
    expect(formatIsoDate('2026-11-11')).toBe('11 November 2026');
  });
});

describe('beds', () => {
  it('levels', () => {
    expect(bedLevel(0, 10)).toBe('Penuh');
    expect(bedLevel(1, 10)).toBe('Hampir penuh');
    expect(bedLevel(3, 20)).toBe('Hampir penuh'); // exactly 15%
    expect(bedLevel(4, 20)).toBe('Tersedia');
  });

  it('units', () => {
    expect(bedUnit('NICU')).toBe('inkubator');
    expect(bedUnit('Perina')).toBe('inkubator');
    expect(bedUnit('Lantai 4')).toBe('bed');
  });

  it('groups by ward in data order, including wards outside the standard list', () => {
    const wards = groupWards([
      bed('Lantai 4', '401', 2, 1),
      bed('Ruang SIMRS', 'A', 4, 0),
      bed('Lantai 4', '402', 2, 2),
    ]);
    expect(wards.map((w) => [w.type, w.available, w.total, w.level])).toEqual([
      ['Lantai 4', 3, 4, 'Tersedia'],
      ['Ruang SIMRS', 0, 4, 'Penuh'],
    ]);
  });

  it('groups wards by patient need, unknown wards last', () => {
    const wards = groupWards([
      bed('Lantai 4', '401', 2, 1),
      bed('NICU', 'Inkubator', 4, 0),
      bed('Ruang Baru SIMRS', 'X1', 3, 3),
      bed('Lantai 5', '501', 2, 0),
    ]);
    const groups = groupByNeed(
      wards,
      [
        { key: 'umum', title: 'Umum', text: '', wards: ['Lantai 4', 'Lantai 5'] },
        { key: 'ibu', title: 'Ibu', text: '', wards: ['NICU'] },
        { key: 'intensif', title: 'Intensif', text: '', wards: ['ICU'] },
      ],
      { key: 'lain', title: 'Ruang lain', text: '' },
    );
    expect(groups.map((g) => [g.key, g.available, g.total, g.level, g.wards.map((w) => w.type)])).toEqual([
      ['umum', 1, 4, 'Tersedia', ['Lantai 4', 'Lantai 5']],
      ['ibu', 0, 4, 'Penuh', ['NICU']],
      ['lain', 3, 3, 'Tersedia', ['Ruang Baru SIMRS']],
    ]);
  });

  it('sums rooms per class, unknown classes last, nothing when no class is set', () => {
    const classes = [
      { value: '1A', label: 'Kelas 1A' },
      { value: '3', label: 'Kelas 3' },
      { value: 'VIP', label: 'VIP' },
    ];
    const room = (room: string, kelas: string, total: number, available: number) => ({ ...bed('Lantai 4', room, total, available), kelas });
    const rows = groupByClass([room('401', '3', 4, 1), room('402', '1A', 1, 0), room('403', '3', 4, 4), room('X', '', 2, 2)], classes);
    expect(rows.map((r) => [r.label, r.available, r.total, r.level, r.rooms.length])).toEqual([
      ['Kelas 1A', 0, 1, 'Penuh', 1],
      ['Kelas 3', 5, 8, 'Tersedia', 2],
      ['Lainnya', 2, 2, 'Tersedia', 1],
    ]);
    expect(groupByClass([room('401', '', 2, 1)], classes)).toEqual([]);
  });

  it('latest update compares times, not strings', () => {
    const latest = latestUpdate([
      bed('A', '1', 1, 1, '2026-12-04T10:00:00+07:00'),
      bed('A', '2', 1, 1, '2026-12-04T04:00:00Z'), // 11:00 WIB, later than the first
      bed('A', '3', 1, 1, ''),
    ]);
    expect(latest?.toISOString()).toBe('2026-12-04T04:00:00.000Z');
    expect(latestUpdate([bed('A', '1', 1, 1)])).toBeNull();
  });

  it('stale after more than 2 hours, or without a time', () => {
    const now = new Date('2026-12-04T12:00:00Z');
    expect(isStale(new Date('2026-12-04T10:00:00Z'), now)).toBe(false);
    expect(isStale(new Date('2026-12-04T09:59:00Z'), now)).toBe(true);
    expect(isStale(null, now)).toBe(true);
  });
});

describe('video links', () => {
  it('YouTube forms', () => {
    const id = 'dQw4w9WgXcQ';
    for (const link of [`https://www.youtube.com/watch?v=${id}`, `youtu.be/${id}`, `https://m.youtube.com/embed/${id}`, `https://youtube.com/live/${id}?si=x`]) {
      expect(parseVideo(link)).toMatchObject({ platform: 'YouTube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, ratio: '16:9' });
    }
    expect(parseVideo(`https://www.youtube.com/shorts/${id}`)).toMatchObject({ ratio: '9:16', thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` });
    expect(parseVideo('https://www.youtube.com/watch?v=short')).toBeNull();
  });

  it('Instagram forms', () => {
    expect(parseVideo('https://www.instagram.com/reel/C1a2B3c4D5e/?igsh=x')).toMatchObject({
      platform: 'Instagram', embedUrl: 'https://www.instagram.com/reel/C1a2B3c4D5e/embed/', ratio: '9:16',
    });
    expect(parseVideo('https://instagram.com/rsbhayangkara/reels/ABC_123')?.embedUrl).toBe('https://www.instagram.com/reel/ABC_123/embed/');
    expect(parseVideo('https://www.instagram.com/p/XYZ/')?.embedUrl).toBe('https://www.instagram.com/p/XYZ/embed/');
    expect(parseVideo('https://www.instagram.com/rsbhayangkara/')).toBeNull();
  });

  it('TikTok forms', () => {
    expect(parseVideo('https://www.tiktok.com/@rs.bhayangkara/video/7301234567890123456?lang=id')).toMatchObject({
      platform: 'TikTok', embedUrl: 'https://www.tiktok.com/player/v1/7301234567890123456', ratio: '9:16',
    });
    expect(parseVideo('https://www.tiktok.com/embed/v2/7301234567890123456')?.id).toBe('7301234567890123456');
    expect(parseVideo('https://www.tiktok.com/player/v1/7301234567890123456')?.id).toBe('7301234567890123456');
  });

  it('anything else is not a video', () => {
    for (const link of ['', 'not a url', 'https://vimeo.com/123', 'javascript:alert(1)', 'https://evil.com/watch?v=dQw4w9WgXcQ']) {
      expect(parseVideo(link)).toBeNull();
    }
  });
});

describe('news slugs', () => {
  it('matches the backend sitemap rules', () => {
    expect(slugify('Layanan Unggulan One Stop Service Poli Penyakit Dalam & Bedah Mulut')).toBe(
      'layanan-unggulan-one-stop-service-poli-penyakit-dalam-bedah-mulut',
    );
    expect(slugify('Pemeriksaan Gratis di Cipété!')).toBe('pemeriksaan-gratis-di-cipete');
    expect(slugify('a'.repeat(79) + ' b')).toBe('a'.repeat(79)); // cut at 80, trailing "-" removed
  });

  it('builds and reads news paths', () => {
    expect(newsPath({ id: 'news-1a2b3c4d', title: 'Judul Baru' })).toBe('/berita/news-1a2b3c4d-judul-baru');
    expect(newsIdFromParam('news-1a2b3c4d-judul-lama')).toBe('news-1a2b3c4d');
    expect(newsIdFromParam('news-1')).toBe('news-1');
    expect(newsIdFromParam('judul-saja')).toBeNull();
  });
});
