import type { ContentType } from '../utils/content';
import { api, type Item } from './api';
import { getVideoEmbed } from '../utils/videoEmbed';

export type Field =
  | { key: string; label: string; kind: 'text' | 'textarea' | 'date' | 'image' | 'checkbox'; required?: boolean }
  | { key: string; label: string; kind: 'number'; min?: number; max?: number; step?: number; required?: boolean }
  | { key: string; label: string; kind: 'select'; options: string[]; required?: boolean }
  // One value per line, stored as string[]
  | { key: string; label: string; kind: 'list' | 'images' }
  | { key: string; label: string; kind: 'days' }
  // Instagram/YouTube/TikTok link, checked and previewed while typing
  | { key: string; label: string; kind: 'video' };

export interface Section {
  type: ContentType;
  label: string;
  singular: string;
  fields: Field[];
  title: (item: Item) => string;
  subtitle: (item: Item) => string;
  defaults: () => Record<string, unknown>;
  // Derived values computed before saving
  prepare?: (item: Record<string, unknown>) => Record<string, unknown> | Promise<Record<string, unknown>>;
}

// Bed classes; the website lists rooms under their class.
// Same values as the `kelas` column of SIMRS Khanza's `kamar` table, so synced and manual rooms group together.
// Rawat inap wards from the 2026-12-04 room survey; the website groups rooms under these.
export const BED_WARDS = [
  'Lantai 4',
  'Lantai 5',
  'Kebidanan',
  'Flamboyan Depan',
  'Flamboyan Belakang (Kelas 3)',
  'ICU / HCU / Isolasi',
  'NICU',
  'Perina',
];

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export const SECTIONS: Section[] = [
  {
    type: 'doctors',
    label: 'Dokter & Jadwal',
    singular: 'Dokter',
    title: (d) => String(d.name ?? ''),
    subtitle: (d) => `${d.specialty ?? ''} · ${((d.days as string[]) ?? []).join(', ')} · ${d.time ?? ''}`,
    defaults: () => ({ rating: 5, experienceYears: 0, quotaLeft: 0, status: 'Tersedia', days: [], image: '' }),
    fields: [
      { key: 'name', label: 'Nama lengkap & gelar', kind: 'text', required: true },
      { key: 'specialty', label: 'Spesialis', kind: 'text', required: true },
      { key: 'subSpecialty', label: 'Sub-spesialis / keterangan', kind: 'text' },
      { key: 'sipNumber', label: 'Nomor SIP', kind: 'text' },
      { key: 'days', label: 'Hari praktik', kind: 'days' },
      { key: 'time', label: 'Jam praktik (mis. 08:00 - 12:00 WIB)', kind: 'text', required: true },
      { key: 'room', label: 'Ruang / poli', kind: 'text' },
      { key: 'status', label: 'Status Kuota (Ketersediaan harian otomatis mengikuti Hari & Jam Praktik)', kind: 'select', options: ['Tersedia', 'Penuh'] },
      { key: 'quotaLeft', label: 'Sisa kuota', kind: 'number', min: 0 },
      { key: 'experienceYears', label: 'Pengalaman (tahun)', kind: 'number', min: 0 },
      { key: 'rating', label: 'Rating', kind: 'number', min: 0, max: 5, step: 0.1 },
      { key: 'image', label: 'Foto', kind: 'image' },
    ],
  },
  {
    type: 'services',
    label: 'Layanan Medis',
    singular: 'Layanan',
    title: (s) => String(s.name ?? ''),
    subtitle: (s) => String(s.category ?? ''),
    defaults: () => ({ category: 'Rawat Jalan', features: [], icon: 'Activity' }),
    fields: [
      { key: 'name', label: 'Nama layanan', kind: 'text', required: true },
      { key: 'category', label: 'Kategori', kind: 'select', options: ['Kegawatdaruratan', 'Rawat Jalan', 'Preventif', 'Rawat Inap', 'Khusus', 'Terapis'] },
      { key: 'description', label: 'Deskripsi', kind: 'textarea', required: true },
      { key: 'features', label: 'Poin keunggulan (satu per baris)', kind: 'list' },
    ],
  },
  {
    type: 'facilities',
    label: 'Fasilitas',
    singular: 'Fasilitas',
    title: (f) => String(f.name ?? ''),
    subtitle: (f) => `${f.category ?? ''} · ${f.tag ?? ''}`,
    defaults: () => ({ category: 'Diagnostik', specs: [], image: '', images: [] }),
    fields: [
      { key: 'name', label: 'Nama fasilitas', kind: 'text', required: true },
      { key: 'category', label: 'Kategori', kind: 'select', options: ['Diagnostik', 'Rawat Inap', 'Kegawatdaruratan', 'Penunjang Medis'] },
      { key: 'tag', label: 'Label singkat', kind: 'text' },
      { key: 'description', label: 'Deskripsi', kind: 'textarea', required: true },
      { key: 'specs', label: 'Spesifikasi (satu per baris)', kind: 'list' },
      { key: 'image', label: 'Foto utama', kind: 'image' },
      { key: 'images', label: 'Galeri slider (opsional)', kind: 'images' },
    ],
  },
  {
    type: 'news',
    label: 'Berita & Pengumuman',
    singular: 'Berita',
    title: (n) => String(n.title ?? ''),
    subtitle: (n) => `${n.category ?? ''} · ${n.date ?? ''} · ${n.published ? 'Terbit' : 'Draf'}`,
    defaults: () => ({ category: 'Berita', date: new Date().toISOString().slice(0, 10), published: false, image: '', images: [] }),
    fields: [
      { key: 'title', label: 'Judul', kind: 'text', required: true },
      { key: 'category', label: 'Kategori', kind: 'select', options: ['Berita', 'Pengumuman'] },
      { key: 'date', label: 'Tanggal', kind: 'date', required: true },
      { key: 'summary', label: 'Ringkasan', kind: 'textarea', required: true },
      { key: 'videoUrl', label: 'Link video (opsional)', kind: 'video' },
      { key: 'image', label: 'Gambar sampul (opsional)', kind: 'image' },
      { key: 'images', label: 'Foto galeri (opsional)', kind: 'images' },
      { key: 'body', label: 'Isi lengkap', kind: 'textarea', required: true },
      { key: 'published', label: 'Terbitkan di website', kind: 'checkbox' },
    ],
    prepare: async (n) => {
      // Video links found in the image fields are not images: drop them, and use the first one as the
      // post's video when the video field is empty.
      const photos = [n.image, ...((n.images as unknown[]) ?? [])].map((v) => String(v ?? '').trim());
      const strayVideo = photos.find((p) => getVideoEmbed(p)) ?? '';
      const videoUrl = String(n.videoUrl ?? '').trim() || strayVideo;
      const video = videoUrl ? getVideoEmbed(videoUrl) : null;
      if (videoUrl && !video) {
        throw new Error('Link video tidak dikenali. Pakai link lengkap post/reel Instagram, video YouTube, atau video TikTok.');
      }
      let image = getVideoEmbed(photos[0]) ? '' : photos[0];
      const images = photos.slice(1).filter((p) => p && !getVideoEmbed(p));
      // Instagram/TikTok have no public thumbnail, so store the post's cover when no image was given.
      // YouTube thumbnails load directly from i.ytimg.com. On failure the card shows a placeholder.
      if (video && video.platform !== 'YouTube' && !image) {
        image = await api.saveVideoCover(videoUrl).then((r) => r.url).catch(() => '');
      }
      return { ...n, videoUrl, image, images };
    },
  },
  {
    type: 'beds',
    label: 'Ketersediaan Bed',
    singular: 'Kamar',
    title: (b) => String(b.room || b.type || ''),
    subtitle: (b) => {
      const updated = b.updatedAt
        ? new Date(String(b.updatedAt)).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) + ' WIB'
        : '-';
      const source = b.source === 'simrs' ? 'SIMRS Khanza' : 'manual';
      return `${b.type ?? ''} · ${b.available ?? 0} kosong dari ${b.total ?? 0} bed · ${source} · diperbarui ${updated}`;
    },
    defaults: () => ({ type: BED_WARDS[0], total: 1, available: 0 }),
    fields: [
      { key: 'type', label: 'Ruang', kind: 'select', options: BED_WARDS, required: true },
      { key: 'room', label: 'Nomor / nama kamar (mis. 401, VIP 1, 406 (Isolasi))', kind: 'text', required: true },
      { key: 'total', label: 'Jumlah bed (inkubator untuk NICU/Perina) di kamar ini', kind: 'number', min: 1, max: 100, required: true },
      { key: 'available', label: 'Bed kosong saat dicek', kind: 'number', min: 0, max: 100, required: true },
    ],
    prepare: (b) => {
      const total = Number(b.total) || 0;
      const available = Math.min(Number(b.available) || 0, total);
      return { ...b, total, available, percentage: total ? `${Math.round((available / total) * 100)}%` : '0%' };
    },
  },
];
