// Page copy from CONTENT.md. Facts (names, links, vision and mission) are kept exactly.

export const INTRO = {
  layanan: {
    title: 'Pelayanan Medis & Instalasi Terpadu',
    text: 'Perawatan medis dari respons kegawatdaruratan 24 jam, poliklinik spesialis, dan rawat inap terpadu hingga kedokteran forensik kepolisian, dengan standar pelayanan kesehatan paripurna.',
  },
  fasilitas: {
    title: 'Teknologi medis modern & kedokteran kepolisian',
    text: 'Perangkat diagnostik terbaru dan infrastruktur yang dirancang untuk kenyamanan, akurasi, dan keselamatan pasien.',
  },
  jadwal: {
    title: 'Jadwal resmi praktik dokter spesialis',
    text: 'Didukung dokter spesialis dan konsultan berpengalaman, dengan layanan unggulan One Stop Service bagi pasien Penyakit Dalam dan Bedah Mulut tanpa antrean.',
  },
  berita: {
    title: 'Berita & Pengumuman',
    text: 'Informasi, pengumuman, dan video kegiatan RS Bhayangkara Tk. III Lemdiklat POLRI.',
  },
};

export const SERVICE_CATEGORIES = ['Rawat Jalan', 'Rawat Inap', 'Kegawatdaruratan', 'Preventif', 'Terapis', 'Khusus'];
/**
 * Facilities come in exactly two kinds, for good (decided by the hospital; replaces the four categories
 * in FRONTEND.md): "Penunjang" = medical equipment and services (CT-Scan, tensimeter, IGD...) and
 * "Umum" = comfort amenities (kantin, AC, TV, kamar VIP...). Anything not "Umum" counts as "Penunjang",
 * so older categories still show.
 */
export const isGeneralFacility = (category: string) => category === 'Umum';
export const NEWS_CATEGORIES = ['Berita', 'Pengumuman'];

export const POSTERS_UPDATED = '11 November 2026';
export const POSTERS = [
  { day: 'Senin', file: '1.png', poli: 'Anak, Bedah Umum, Jantung, KFR, Kedokteran Jiwa, Kulit & Kelamin, Mata, Gigi & Mulut, Penyakit Dalam, Ortopedi, Neurologi, Paru, THT, Kandungan' },
  { day: 'Selasa', file: '2.png', poli: 'Anak, Bedah Umum, THT, Jantung, KFR, Kulit & Kelamin, Gigi & Mulut, Penyakit Dalam, Mata, Neurologi, Paru, Kandungan' },
  { day: 'Rabu', file: '3.png', poli: 'Anak, Kulit & Kelamin, Bedah Umum, Jantung, Urologi, Gigi & Mulut, Kandungan, THT, Kedokteran Jiwa, KFR, Mata, Neurologi, Penyakit Dalam' },
  { day: 'Kamis', file: '4.png', poli: 'Anak, Urologi, Bedah Umum, Gigi & Mulut, Jantung, Kandungan, KFR, Mata, Neurologi, Paru, Penyakit Dalam, THT' },
  { day: 'Jumat', file: '5.png', poli: 'Anak, Jantung, Bedah Umum, KFR, Kulit & Kelamin, Gigi & Mulut, Kandungan, Ortopedi, Mata, Neurologi, Paru, Urologi, Penyakit Dalam, THT' },
  { day: 'Sabtu', file: '6.png', poli: 'Anak, Bedah Umum, Kandungan, Neurologi, Paru, Penyakit Dalam & Psikologi Klinis' },
].map((p) => ({ ...p, title: `Jadwal Praktik Dokter Hari ${p.day}`, src: `/assets/images/jadwal-dokter/${p.file}` }));

export const JKN = {
  play: 'https://play.google.com/store/apps/details?id=app.bpjs.mobile',
  appStore: 'https://apps.apple.com/id/app/mobile-jkn/id1237601115',
  portal: 'https://bpjs-kesehatan.go.id/',
  androidIntent: 'intent://#Intent;scheme=mobilejkn;package=app.bpjs.mobile;end',
  ios: 'mobilejkn://',
};

export const JKN_STEPS = [
  { title: 'Buka aplikasi Mobile JKN', text: 'Buka aplikasi dan masuk dengan akun terdaftar.', detail: 'Gunakan nomor kartu JKN/NIK dan kata sandi akun Mobile JKN.' },
  { title: 'Pilih menu Pendaftaran Pelayanan', text: 'Pilih menu pendaftaran pelayanan atau antrean.', detail: 'Pilih ikon "Pendaftaran Pelayanan (Antrean)" di beranda Mobile JKN.' },
  { title: 'Pilih peserta dan fasilitas kesehatan', text: 'Pilih peserta yang berobat, lalu faskes dan poli tujuan.', detail: 'Faskes rujukan tingkat lanjut: RS Bhayangkara Lemdiklat Polri beserta poliklinik tujuan.' },
  { title: 'Tentukan jadwal kunjungan', text: 'Pilih tanggal, dokter, atau jadwal yang tersedia.', detail: 'Sesuaikan dengan kuota dokter spesialis pada tanggal yang diinginkan.' },
  { title: 'Konfirmasi pendaftaran', text: 'Periksa informasi kunjungan, selesaikan, lalu simpan nomor antrean.', detail: 'Screenshot atau simpan nomor booking antrean sebagai bukti reservasi.' },
  { title: 'Datang ke rumah sakit', text: 'Datang sesuai jadwal dengan identitas dan dokumen.', detail: 'Hadir 30–60 menit sebelum sesi praktik dengan KTP, kartu JKN, dan rujukan (bila ada).' },
  { title: 'Verifikasi dan pelayanan', text: 'Petugas memverifikasi kepesertaan, pasien menunggu antrean.', detail: 'Petugas loket memvalidasi antrean lalu mengarahkan ke poliklinik.' },
];

export const JKN_NOTES = [
  { title: 'Status kepesertaan JKN', text: 'Pastikan aktif dan tidak ada tunggakan iuran.' },
  { title: 'Kesesuaian poli & jadwal', text: 'Faskes rujukan, poli, dan jadwal sesuai kebutuhan medis.' },
  { title: 'Ketersediaan jadwal riil', text: 'Jadwal dan antrean mengikuti informasi di aplikasi Mobile JKN.' },
  { title: 'Simpan bukti pendaftaran', text: 'Nomor antrean atau bukti digital untuk verifikasi petugas.' },
  { title: 'Bantuan & kendala', text: 'Hubungi petugas informasi atau pendaftaran RS bila ada kendala teknis atau pertanyaan rujukan.' },
];

export const ABOUT = {
  intro:
    'Pusat pelayanan kesehatan terpercaya dan rujukan kedokteran kepolisian di wilayah Jakarta Selatan. Melayani dengan dedikasi tinggi bagi Pegawai Negeri pada Polri, keluarga, dan seluruh lapisan masyarakat.',
  mottoText:
    'Komitmen seluruh insan medis dan staf menghadirkan kehangatan, kepedulian, dan kesembuhan bagi setiap pasien.',
  leader: {
    photo: '/assets/images/evi.jpeg',
    rank: 'Ajun Komisaris Besar Polisi (AKBP)',
    name: 'dr. Evi Melva Frida Manurung, M.K.M',
    role: 'Kepala Rumah Sakit (Karumkit) Bhayangkara Tk. III Lemdiklat Polri',
  },
  welcomeTitle: 'Mewujudkan Pelayanan Kesehatan Kedokteran Kepolisian yang Presisi & Berempati',
  welcome: [
    '“Assalamu’alaikum Warahmatullahi Wabarakatuh, Salam Sejahtera bagi Kita Semua, Om Swastiastu, Namo Buddhaya, Salam Kebajikan.”',
    'Selamat datang di portal informasi resmi Rumah Sakit Bhayangkara Tingkat III Lemdiklat POLRI. Sebagai institusi pelayanan kesehatan di lingkungan Kepolisian Negara Republik Indonesia, kami berdedikasi penuh menyelenggarakan dukungan kedokteran kepolisian yang andal serta pelayanan medis prima bagi Pegawai Negeri pada Polri, keluarga, dan seluruh masyarakat umum.',
    'Dengan berlandaskan motto “Melayani dengan Peduli dan Sepenuh Hati”, kami terus bertransformasi meningkatkan kualitas fasilitas penunjang, memperluas layanan poliklinik spesialis dengan sistem One Stop Service, serta mengedepankan keramahan dan keselamatan pasien sebagai prioritas tertinggi.',
  ],
  welcomeSign: 'AKBP dr. Evi Melva Frida Manurung, M.K.M, Kepala RS Bhayangkara Tk. III Lemdiklat Polri',
  badges: ['Dokkes Polri Presisi', 'Komitmen Integritas & Profesionalisme'],
  aboutTitle: 'Dedikasi Pelayanan Prima dan Dukungan Kesehatan Operasional Polri',
  about: [
    'Rumah Sakit Bhayangkara Lemdiklat POLRI mengemban amanah strategis dalam menyelenggarakan dukungan kesehatan optimal bagi tugas operasional kepolisian serta memberikan pelayanan medis paripurna kepada Pegawai Negeri pada Polri (anggota dan ASN), keluarga, serta masyarakat umum di wilayah Jakarta Selatan dan sekitarnya.',
    'Dengan komitmen berkelanjutan, rumah sakit terus meningkatkan fasilitas medis modern, menghadirkan layanan unggulan One Stop Service spesialis, dan memperkuat kompetensi sumber daya manusia yang profesional, modern, dan terpercaya.',
  ],
  highlights: [
    { title: 'Akreditasi Paripurna', text: 'Standar KARS bintang lima.' },
    { title: 'One Stop Service', text: 'Penyakit Dalam & Bedah Mulut.' },
  ],
  vision:
    '“Menjadi Rumah Sakit pilihan bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum di wilayah Jakarta Selatan.”',
  mission: [
    'Melaksanakan dukungan kesehatan bagi operasional Polri secara optimal;',
    'Memberikan pelayanan kesehatan secara prima bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum;',
    'Memberikan pelayanan unggulan One Stop Service bagi Pasien Penyakit Dalam dan Bedah Mulut tanpa antrian;',
    'Meningkatkan kemampuan Sumber Daya Manusia Rumah Sakit Bhayangkara Lemdiklat Polri yang profesional, modern dan terpercaya;',
    'Meningkatkan kebersamaan dan kesejahteraan Sumber Daya Manusia Rumah Sakit Bhayangkara Lemdiklat Polri.',
  ],
  values: [
    { word: 'Santun', text: 'Ramah dan hormat kepada setiap insan.' },
    { word: 'Ikhlas', text: 'Mengabdi dengan ketulusan nurani.' },
    { word: 'Akuntabel', text: 'Dapat dipertanggungjawabkan secara medis.' },
    { word: 'Gesit', text: 'Cepat, tepat, dan tanggap dalam kedaruratan.' },
    { word: 'Amanah', text: 'Menjaga privasi dan kerahasiaan medis.' },
  ],
};

/** Google Maps turn-by-turn directions to the hospital's coordinates. */
export const NAVIGATE_URL = 'https://www.google.com/maps/dir/?api=1&destination=-6.28662,106.76845';
