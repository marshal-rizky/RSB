// Static facts from CONTENT.md. Names, numbers, addresses, links and triage levels are used exactly.

export const NAME = 'RS Bhayangkara Tk. III Lemdiklat POLRI';
export const NAME_LONG = 'Rumah Sakit Bhayangkara Tingkat III Lemdiklat POLRI';
export const MOTTO = '“Melayani dengan Peduli dan Sepenuh Hati”';

export const PHONE_INFO = { label: '(021) 723-3330', href: 'tel:0217233330' };
export const PHONE_IGD = { label: '(021) 723-3333', href: 'tel:0217233333' };
export const PHONE_POLRI = { label: '110', href: 'tel:110' };
export const EMAIL = { label: 'rs@rsbhayangkaralemdiklatpolri.com', href: 'mailto:rs@rsbhayangkaralemdiklatpolri.com' };

export const ADDRESS_SHORT = 'Jl. Ciputat Raya No.40, Pondok Pinang, Kebayoran Lama, Jakarta Selatan';
export const ADDRESS_FULL =
  'Kawasan Lemdiklat POLRI, Jl. Ciputat Raya No.40, RT.5/RW.1, Pd. Pinang, Kec. Kebayoran Lama, Kota Jakarta Selatan, DKI Jakarta 12310';
export const MAPS_URL = 'https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7';
export const MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.825755483084!2d106.76845027402612!3d-6.286621061531915!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x329cb155bb8ffb8d%3A0xa22c77e62a35b3bc!2sRumah%20Sakit%20Bhayangkara%20Lemdiklat%20Polri!5e0!3m2!1sid!2sid!4v1791787114346!5m2!1sid!2sid';

export const ARRIVAL = {
  gate: 'Masuk melalui gerbang Komplek Lemdiklat Polri di Jl. Ciputat Raya. Pos keamanan 24 jam siap mengarahkan.',
  igd: 'IGD langsung di sayap kiri gedung utama (bebas hambatan).',
  hours: 'IGD & rawat inap 24 jam non-stop. Dokter spesialis on-call 24/7.',
};

export const PARTNERS = ['BPJS Kesehatan', 'Biddokkes Polri', 'ASABRI', 'Mandiri Inhealth', 'Jasa Raharja'];

export const LOGOS = {
  polri: { src: '/assets/images/lambang_polri.png', alt: 'Lambang Polri' },
  lemdiklat: { src: '/assets/images/lemdiklat_polri.png', alt: 'Lambang Lemdiklat Polri' },
};

export const TRIAGE = [
  {
    level: 'Level 1',
    colour: 'merah',
    meaning: 'Resusitasi & kritis mengancam jiwa',
    examples: 'Henti napas/jantung, trauma parah tidak sadar, stroke akut, serangan jantung',
    response: 'Segera (0 menit)',
  },
  {
    level: 'Level 2',
    colour: 'kuning',
    meaning: 'Urgent / gawat tidak darurat segera',
    examples: 'Nyeri dada sedang, patah tulang tertutup/terbuka terkontrol, demam tinggi anak kejang',
    response: 'Kurang dari 10 menit',
  },
  {
    level: 'Level 3',
    colour: 'hijau',
    meaning: 'Non-urgent / tidak mengancam jiwa',
    examples: 'Luka lecet ringan, batuk pilek ringan tanpa sesak, kontrol luka ringan',
    response: 'Sesuai urutan antrean',
  },
] as const;

export const NAV = [
  { to: '/', label: 'Beranda' },
  { to: '/layanan', label: 'Layanan' },
  { to: '/fasilitas', label: 'Fasilitas' },
  { to: '/jadwal-dokter', label: 'Jadwal Dokter' },
  { to: '/berita', label: 'Berita' },
  { to: '/tentang', label: 'Tentang' },
];

/** Anchor of the bed widget on the home page (linked from the footer). */
export const BEDS_ANCHOR = 'tempat-tidur';

/**
 * Wards grouped by what a patient needs. To be confirmed by the hospital; wards not listed here
 * (for example new ones sent by SIMRS) appear under "Ruang lain" until they are added.
 */
export const BED_GROUPS = [
  {
    key: 'umum',
    title: 'Rawat inap umum',
    text: 'Dewasa dan anak, kelas 1 sampai 3, VIP',
    wards: ['Lantai 4', 'Lantai 5', 'Flamboyan Depan', 'Flamboyan Belakang (Kelas 3)'],
  },
  { key: 'ibu', title: 'Ibu & bayi', text: 'Persalinan, perinatologi, NICU', wards: ['Kebidanan', 'Perina', 'NICU'] },
  { key: 'intensif', title: 'Intensif & isolasi', text: 'ICU, HCU, ruang isolasi', wards: ['ICU / HCU / Isolasi'] },
];
export const OTHER_BED_GROUP = { key: 'lain', title: 'Ruang lain', text: 'Ruang tambahan dari SIMRS' };

/** Room classes (rawat inap → lantai → kelas → nomor kamar), with the usual number of beds per room. */
export const BED_CLASSES = [
  { value: '1A', label: 'Kelas 1A', beds: 1 },
  { value: '1B', label: 'Kelas 1B', beds: 2 },
  { value: '2', label: 'Kelas 2', beds: 3 },
  { value: '3', label: 'Kelas 3', beds: 4 },
  { value: 'VIP', label: 'VIP', beds: 1 },
];

export const FOOTER_CLINICS = [
  { to: '/layanan', label: 'Instalasi Gawat Darurat 24 Jam' },
  { to: '/jadwal-dokter', label: 'Poli Jantung & Pembuluh Darah' },
  { to: '/jadwal-dokter', label: 'Poli Bedah & Rekonstruksi Trauma' },
  { to: '/jadwal-dokter', label: 'Poli Penyakit Dalam & Hematologi' },
  { to: '/layanan', label: 'Pusat Medical Check Up (MCU) Polri' },
  { to: '/fasilitas', label: 'CT-Scan 128 Slice & Radiologi Digital' },
];
