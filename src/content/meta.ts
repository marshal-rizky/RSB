// Page titles and descriptions (CONTENT.md, "Meta halaman").
// Used at runtime and by scripts/prerender.ts, so keep this file free of imports.

export const SITE_URL = 'https://rsbhayangkaralemdiklatpolri.com';
export const SITE_NAME = 'RS Bhayangkara Tk. III Lemdiklat POLRI';
export const TITLE_SUFFIX = ' | RS Bhayangkara Lemdiklat POLRI';

export interface PageMeta {
  title: string;
  description: string;
}

export const PAGE_META = {
  '/': {
    title: 'RS Bhayangkara Tk. III Lemdiklat POLRI | Rumah Sakit Jakarta Selatan',
    description:
      'Rumah Sakit Bhayangkara Tk. III Lemdiklat POLRI di Jl. Ciputat Raya No.40, Kebayoran Lama, Jakarta Selatan. IGD 24 jam, rawat inap, poliklinik spesialis, melayani BPJS Kesehatan dan pasien umum.',
  },
  '/layanan': {
    title: 'Pelayanan Medis | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Layanan medis RS Bhayangkara Lemdiklat POLRI: IGD 24 jam, rawat jalan poli spesialis, rawat inap, medical check up, terapi, dan kedokteran kepolisian.',
  },
  '/fasilitas': {
    title: 'Fasilitas Unggulan | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Fasilitas RS Bhayangkara Lemdiklat POLRI: CT-Scan, laboratorium forensik, IGD, ruang rawat inap, dan penunjang medis lainnya.',
  },
  '/jadwal-dokter': {
    title: 'Jadwal Dokter Spesialis | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Jadwal praktik dokter spesialis dan subspesialis RS Bhayangkara Lemdiklat POLRI, Senin sampai Sabtu, lengkap dengan jam praktik dan poli.',
  },
  '/berita': {
    title: 'Berita & Pengumuman | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Berita, pengumuman, dan video kegiatan terbaru RS Bhayangkara Tk. III Lemdiklat POLRI, Jakarta Selatan.',
  },
  '/tentang': {
    title: 'Tentang Kami | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Profil, visi misi, alamat, dan kontak RS Bhayangkara Tk. III Lemdiklat POLRI, Pondok Pinang, Kebayoran Lama, Jakarta Selatan.',
  },
  '/pendaftaran': {
    title: 'Pendaftaran Online | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Daftar antrean online poliklinik RS Bhayangkara Lemdiklat POLRI untuk pasien BPJS Kesehatan dan pasien umum.',
  },
} satisfies Record<string, PageMeta>;

export type PagePath = keyof typeof PAGE_META;

export const NEWS_NOT_FOUND: PageMeta = {
  title: `Berita tidak ditemukan${TITLE_SUFFIX}`,
  description: '',
};
