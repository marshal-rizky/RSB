import type { Doctor, Facility, ServiceItem } from '../types';

export interface SchedulePoster {
  id: string;
  title: string;
  category: 'Harian' | 'Poliklinik';
  day?: string;
  image: string;
  description: string;
}

export const SCHEDULE_POSTERS: SchedulePoster[] = [
  {
    id: 'p-senin',
    title: 'Jadwal Praktik Dokter Hari Senin',
    category: 'Harian',
    day: 'Senin',
    image: '/assets/images/jadwal-dokter/1.png',
    description: 'Poli Anak, Bedah Umum, Jantung, KFR, Kedokteran Jiwa, Kulit & Kelamin, Mata, Gigi & Mulut, Penyakit Dalam, Ortopedi, Neurologi, Paru, THT, Kandungan'
  },
  {
    id: 'p-selasa',
    title: 'Jadwal Praktik Dokter Hari Selasa',
    category: 'Harian',
    day: 'Selasa',
    image: '/assets/images/jadwal-dokter/2.png',
    description: 'Poli Anak, Bedah Umum, THT, Jantung, KFR, Kulit & Kelamin, Gigi & Mulut, Penyakit Dalam, Mata, Neurologi, Paru, Kandungan'
  },
  {
    id: 'p-rabu',
    title: 'Jadwal Praktik Dokter Hari Rabu',
    category: 'Harian',
    day: 'Rabu',
    image: '/assets/images/jadwal-dokter/3.png',
    description: 'Poli Anak, Kulit & Kelamin, Bedah Umum, Jantung, Urologi, Gigi & Mulut, Kandungan, THT, Kedokteran Jiwa, KFR, Mata, Neurologi, Penyakit Dalam'
  },
  {
    id: 'p-kamis',
    title: 'Jadwal Praktik Dokter Hari Kamis',
    category: 'Harian',
    day: 'Kamis',
    image: '/assets/images/jadwal-dokter/4.png',
    description: 'Poli Anak, Urologi, Bedah Umum, Gigi & Mulut, Jantung, Kandungan, KFR, Mata, Neurologi, Paru, Penyakit Dalam, THT'
  },
  {
    id: 'p-jumat',
    title: 'Jadwal Praktik Dokter Hari Jumat',
    category: 'Harian',
    day: 'Jumat',
    image: '/assets/images/jadwal-dokter/5.png',
    description: 'Poli Anak, Jantung, Bedah Umum, KFR, Kulit & Kelamin, Gigi & Mulut, Kandungan, Ortopedi, Mata, Neurologi, Paru, Urologi, Penyakit Dalam, THT'
  },
  {
    id: 'p-sabtu',
    title: 'Jadwal Praktik Dokter Hari Sabtu',
    category: 'Harian',
    day: 'Sabtu',
    image: '/assets/images/jadwal-dokter/6.png',
    description: 'Poli Anak, Bedah Umum, Kandungan, Neurologi, Paru, Penyakit Dalam & Psikologi Klinis'
  }
];

export const DOCTORS: Doctor[] = [
  // --- JANTUNG & PEMBULUH DARAH ---
  {
    id: 'dr-priyo',
    name: 'dr. PRIYO, Sp.JP',
    specialty: 'Spesialis Jantung & Pembuluh Darah',
    subSpecialty: 'Kardiologi Klinis & Vaskular',
    rating: 5.0,
    experienceYears: 18,
    sipNumber: 'SIP.446.1/101/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    time: '06:30 - 08:30 WIB',
    room: 'Poli Jantung (Lt. 1)',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-priyo.png'
  },
  {
    id: 'dr-santy',
    name: 'dr. Santy, Sp.JP, FIHA',
    specialty: 'Spesialis Jantung & Pembuluh Darah',
    subSpecialty: 'Kardiologi Intervensi & Vaskular',
    rating: 4.9,
    experienceYears: 15,
    sipNumber: 'SIP.446.1/102/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Kamis'],
    time: 'Sen: 13:00 - 16:00 | Sel & Kam: 14:30 - 17:30 WIB',
    room: 'Poli Jantung (Lt. 1)',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-santy.png'
  },

  // --- PENYAKIT DALAM (ONE STOP SERVICE) ---
  {
    id: 'dr-agus',
    name: 'dr. Agus, Sp.PD',
    specialty: 'Spesialis Penyakit Dalam',
    subSpecialty: 'Layanan Unggulan One Stop Service Tanpa Antrian',
    rating: 4.9,
    experienceYears: 16,
    sipNumber: 'SIP.446.1/201/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Penyakit Dalam 1 (One Stop Service)',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-agus.png'
  },
  {
    id: 'dr-ridho',
    name: 'dr. Ridho, Sp.PD',
    specialty: 'Spesialis Penyakit Dalam',
    subSpecialty: 'Penyakit Dalam & Gastroenterologi',
    rating: 4.8,
    experienceYears: 12,
    sipNumber: 'SIP.446.1/202/DPMPTSP/POLRI',
    days: ['Rabu', 'Jumat'],
    time: '19:00 - 21:00 WIB',
    room: 'Poli Penyakit Dalam 2 (Sesi Malam)',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-ridho.png'
  },
  {
    id: 'dr-muhammad-kgh',
    name: 'dr. Muhammad, Sp.PD-KGH',
    specialty: 'Spesialis Penyakit Dalam',
    subSpecialty: 'Konsultan Ginjal & Hipertensi / Hemodialisis',
    rating: 5.0,
    experienceYears: 20,
    sipNumber: 'SIP.446.1/203/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu'],
    time: '21:00 - 22:00 WIB',
    room: 'Poli Penyakit Dalam Konsultan',
    quotaLeft: 4,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-muhammad-kgh.png'
  },
  {
    id: 'dr-rodry',
    name: 'dr. Rodry, Sp.PD',
    specialty: 'Spesialis Penyakit Dalam',
    subSpecialty: 'One Stop Service Penyakit Dalam',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/204/DPMPTSP/POLRI',
    days: ['Senin', 'Jumat', 'Sabtu'],
    time: 'Sen & Jum: 13:00 - 15:00 | Sab: 08:30 - 10:30 WIB',
    room: 'Poli Penyakit Dalam 1',
    quotaLeft: 9,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-rodry.png'
  },
  {
    id: 'dr-putri-arun',
    name: 'dr. Putri Arun, Sp.PD',
    specialty: 'Spesialis Penyakit Dalam',
    subSpecialty: 'One Stop Service & Endokrin-Metabolik',
    rating: 4.8,
    experienceYears: 11,
    sipNumber: 'SIP.446.1/205/DPMPTSP/POLRI',
    days: ['Selasa', 'Rabu', 'Kamis'],
    time: '16:00 - 18:00 WIB',
    room: 'Poli Penyakit Dalam 2',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-putri-arun.png'
  },
  {
    id: 'dr-silvikarina',
    name: 'dr. Silvikarina, Sp.PD',
    specialty: 'Spesialis Penyakit Dalam',
    subSpecialty: 'One Stop Service Penyakit Dalam',
    rating: 4.9,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/206/DPMPTSP/POLRI',
    days: ['Selasa', 'Kamis', 'Jumat'],
    time: 'Sel & Kam: 13:00 - 15:00 | Jum: 09:00 - 11:00 WIB',
    room: 'Poli Penyakit Dalam 1',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-silvikarina.png'
  },

  // --- BEDAH MULUT & SPESIALIS GIGI (ONE STOP SERVICE) ---
  {
    id: 'drg-reni',
    name: 'drg. Reni, Sp.BMM',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Bedah Mulut & Maksilofasial (One Stop Service)',
    rating: 5.0,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/301/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Bedah Mulut & Maksilofasial',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-reni.png'
  },
  {
    id: 'drg-arya',
    name: 'drg. Aryaditha, Sp.BMM',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Bedah Mulut & Maksilofasial (One Stop Service)',
    rating: 4.9,
    experienceYears: 12,
    sipNumber: 'SIP.446.1/302/DPMPTSP/POLRI',
    days: ['Selasa', 'Rabu', 'Kamis'],
    time: '08:00 - 10:00 WIB',
    room: 'Poli Bedah Mulut & Maksilofasial',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-arya.png'
  },
  {
    id: 'drg-meity',
    name: 'drg. Meity, Sp.Ort',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Spesialis Ortodonti (Perapian Gigi & Kawat Gigi)',
    rating: 4.9,
    experienceYears: 17,
    sipNumber: 'SIP.446.1/303/DPMPTSP/POLRI',
    days: ['Senin', 'Kamis', 'Jumat'],
    time: '09:00 - 11:00 WIB',
    room: 'Poli Gigi Spesialis',
    quotaLeft: 4,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-meity.png'
  },
  {
    id: 'drg-ratih',
    name: 'drg. Ratih, Sp.Pros',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Spesialis Prostodonsia (Gigi Tiruan & Rekonstruksi)',
    rating: 4.8,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/304/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    time: '08:00 - 12:00 WIB',
    room: 'Poli Gigi Spesialis',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-ratih.png'
  },
  {
    id: 'drg-mirela',
    name: 'drg. Mirela, Sp.KG',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Spesialis Konservasi Gigi & Perawatan Saluran Akar',
    rating: 4.9,
    experienceYears: 16,
    sipNumber: 'SIP.446.1/305/DPMPTSP/POLRI',
    days: ['Selasa', 'Kamis', 'Jumat'],
    time: '09:00 - 12:00 WIB',
    room: 'Poli Gigi Spesialis',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-mirela.png'
  },
  {
    id: 'drg-felisia',
    name: 'drg. Felisia, Sp.KG',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Spesialis Konservasi Gigi Estetik',
    rating: 4.8,
    experienceYears: 11,
    sipNumber: 'SIP.446.1/306/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    time: 'Sen, Rab & Kam: 08:00 - 12:00 | Sel & Jum: 11:00 - 14:00 WIB',
    room: 'Poli Gigi Spesialis',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-felisia.png'
  },
  {
    id: 'drg-indra',
    name: 'drg. Indra',
    specialty: 'Spesialis Gigi & Bedah Mulut',
    subSpecialty: 'Pelayanan Gigi Umum & Preventif',
    rating: 4.7,
    experienceYears: 10,
    sipNumber: 'SIP.446.1/307/DPMPTSP/POLRI',
    days: ['Rabu', 'Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Gigi Umum',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/drg-indra.png'
  },

  // --- SPESIALIS ANAK ---
  {
    id: 'dr-puti',
    name: 'dr. PUTI, Sp.A',
    specialty: 'Spesialis Anak',
    subSpecialty: 'Pediatri & Tumbuh Kembang Anak',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/401/DPMPTSP/POLRI',
    days: ['Senin', 'Rabu', 'Jumat'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Anak Ramah Anak (Lt. 1)',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-puti.png'
  },
  {
    id: 'dr-prima',
    name: 'dr. PRIMA, Sp.A',
    specialty: 'Spesialis Anak',
    subSpecialty: 'Pediatri Umum & Imunisasi Anak',
    rating: 4.9,
    experienceYears: 12,
    sipNumber: 'SIP.446.1/402/DPMPTSP/POLRI',
    days: ['Selasa', 'Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Anak (Lt. 1)',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-prima.png'
  },
  {
    id: 'dr-arifi',
    name: 'dr. ARIFI, Sp.A',
    specialty: 'Spesialis Anak',
    subSpecialty: 'Pediatri & Infeksi Tropik Anak',
    rating: 4.9,
    experienceYears: 15,
    sipNumber: 'SIP.446.1/403/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    time: 'Sen - Jum: 15:00 - 17:00 | Sab: 08:00 - 10:00 WIB',
    room: 'Poli Anak (Lt. 1)',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-arifi.png'
  },
  {
    id: 'dr-isnaini',
    name: 'dr. ISNAINI, Sp.A',
    specialty: 'Spesialis Anak',
    subSpecialty: 'Pediatri Umum & Nutrisi Anak',
    rating: 4.8,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/404/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    time: 'Sen - Jum: 07:30 - 09:30 | Sab: 12:30 - 14:30 WIB',
    room: 'Poli Anak (Lt. 1)',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-isnaini.png'
  },

  // --- BEDAH UMUM ---
  {
    id: 'dr-kezia',
    name: 'dr. KEZIA, Sp.B',
    specialty: 'Spesialis Bedah Umum',
    subSpecialty: 'Bedah Umum & Penanganan Trauma',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/501/DPMPTSP/POLRI',
    days: ['Senin', 'Kamis', 'Sabtu'],
    time: 'Sen & Kam: 14:00 - 16:00 | Sab: 09:00 - 11:00 WIB',
    room: 'Poli Bedah Umum',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-kezia.png'
  },
  {
    id: 'dr-nurmillah',
    name: 'dr. NURMILLAH, Sp.B',
    specialty: 'Spesialis Bedah Umum',
    subSpecialty: 'Bedah Umum & Bedah Digestif Dasar',
    rating: 4.9,
    experienceYears: 16,
    sipNumber: 'SIP.446.1/502/DPMPTSP/POLRI',
    days: ['Senin', 'Jumat', 'Sabtu'],
    time: 'Sen: 15:00 - 17:00 | Jum: 14:00 - 16:00 | Sab: 12:00 - 14:00 WIB',
    room: 'Poli Bedah Umum',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-nurmillah.png'
  },
  {
    id: 'dr-david',
    name: 'dr. DAVID, Sp.B',
    specialty: 'Spesialis Bedah Umum',
    subSpecialty: 'Bedah Umum & Onkologi Bedah',
    rating: 4.8,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/503/DPMPTSP/POLRI',
    days: ['Selasa', 'Rabu', 'Jumat'],
    time: 'Sel: 08:00 - 10:00 | Rab: 12:00 - 14:00 | Jum: 10:00 - 12:00 WIB',
    room: 'Poli Bedah Umum',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-david.png'
  },
  {
    id: 'dr-sumidi',
    name: 'dr. SUMIDI, Sp.B',
    specialty: 'Spesialis Bedah Umum',
    subSpecialty: 'Bedah Umum & Trauma Kedokteran Kepolisian',
    rating: 5.0,
    experienceYears: 20,
    sipNumber: 'SIP.446.1/504/DPMPTSP/POLRI',
    days: ['Rabu', 'Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Bedah Eksekutif',
    quotaLeft: 4,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-sumidi.png'
  },

  // --- KEBIDANAN & KANDUNGAN (Sp.OG) ---
  {
    id: 'dr-esa',
    name: 'dr. Esa, Sp.OG',
    specialty: 'Spesialis Kebidanan & Kandungan',
    subSpecialty: 'Obstetri Ginekologi & USG Fetomaternal 4D',
    rating: 4.9,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/601/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Jumat'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Kandungan & Kebidanan',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-esa.png'
  },
  {
    id: 'dr-satriyo',
    name: 'dr. Satriyo, Sp.OG',
    specialty: 'Spesialis Kebidanan & Kandungan',
    subSpecialty: 'Obstetri & Ginekologi Terpadu',
    rating: 4.8,
    experienceYears: 15,
    sipNumber: 'SIP.446.1/602/DPMPTSP/POLRI',
    days: ['Sabtu'],
    time: '13:00 - 16:00 WIB',
    room: 'Poli Kandungan & Kebidanan',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-satriyo.png'
  },
  {
    id: 'dr-yulfa',
    name: 'dr. Yulfa, Sp.OG',
    specialty: 'Spesialis Kebidanan & Kandungan',
    subSpecialty: 'Obstetri & Ginekologi Komprehensif',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/604/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    time: 'Sen - Rab: 08:00 - 10:00 | Kam: 13:00 - 15:00 | Jum: 16:00 - 18:00 WIB',
    room: 'Poli Kandungan',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-yulfa.png'
  },
  {
    id: 'dr-betari',
    name: 'dr. Betari, Sp.OG',
    specialty: 'Spesialis Kebidanan & Kandungan',
    subSpecialty: 'Ginekologi & Program Kehamilan',
    rating: 4.8,
    experienceYears: 11,
    sipNumber: 'SIP.446.1/605/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Jumat', 'Sabtu'],
    time: 'Sen & Sel: 15:00 - 17:00 | Jum: 13:00 - 15:00 | Sab: 10:00 - 12:00 WIB',
    room: 'Poli Kandungan',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-betari.png'
  },

  // --- SPESIALIS PARU ---
  {
    id: 'dr-desiyani',
    name: 'dr. Desiyani, Sp.P',
    specialty: 'Spesialis Paru (Pulmonologi)',
    subSpecialty: 'Pulmonologi & Penyakit Saluran Pernapasan',
    rating: 4.9,
    experienceYears: 15,
    sipNumber: 'SIP.446.1/701/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    time: 'Sen & Rab: 10:00-12:00 | Sel, Kam & Sab: 08:00-11:00 | Jum: 09:00-11:00 WIB',
    room: 'Poli Paru & Saluran Pernapasan',
    quotaLeft: 9,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-desiyani.png'
  },
  {
    id: 'dr-dharmaning',
    name: 'dr. Dharmaning, Sp.P',
    specialty: 'Spesialis Paru (Pulmonologi)',
    subSpecialty: 'Asma, PPOK & Infeksi Paru',
    rating: 4.8,
    experienceYears: 12,
    sipNumber: 'SIP.446.1/702/DPMPTSP/POLRI',
    days: ['Selasa', 'Rabu', 'Jumat'],
    time: '15:00 - 17:00 WIB',
    room: 'Poli Paru',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-dharmaning.png'
  },

  // --- SPESIALIS MATA ---
  {
    id: 'dr-rezaldi',
    name: 'dr. REZALDI, Sp.M',
    specialty: 'Spesialis Mata (Oftalmologi)',
    subSpecialty: 'Bedah Katarak & Kelainan Refraksi',
    rating: 4.9,
    experienceYears: 16,
    sipNumber: 'SIP.446.1/801/DPMPTSP/POLRI',
    days: ['Senin', 'Kamis'],
    time: '09:00 - 11:00 WIB',
    room: 'Poli Mata (Lt. 2)',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-rezaldi.png'
  },
  {
    id: 'dr-devi',
    name: 'dr. DEVI, Sp.M',
    specialty: 'Spesialis Mata (Oftalmologi)',
    subSpecialty: 'Oftalmologi Pediatrik & Strabismus',
    rating: 4.8,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/803/DPMPTSP/POLRI',
    days: ['Selasa', 'Rabu', 'Jumat'],
    time: 'Sel & Rab: 09:00 - 12:00 | Jum: 09:00 - 11:00 WIB',
    room: 'Poli Mata (Lt. 2)',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-devi.png'
  },

  // --- ORTOPEDI & TRAUMATOLOGI ---
  {
    id: 'dr-hendy',
    name: 'dr. Hendy, Sp.OT',
    specialty: 'Spesialis Ortopedi & Traumatologi',
    subSpecialty: 'Bedah Tulang, Sendi & Trauma',
    rating: 5.0,
    experienceYears: 15,
    sipNumber: 'SIP.446.1/901/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    time: 'Sen, Rab & Jum: 07:00 - 10:00 | Sel & Kam: 07:00 - 09:00 WIB',
    room: 'Poli Ortopedi & Trauma Center',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-hendy.png'
  },

  // --- NEUROLOGI / SARAF ---
  {
    id: 'dr-josep',
    name: 'dr. JOSEP, Sp.N',
    specialty: 'Spesialis Neurologi (Saraf)',
    subSpecialty: 'Stroke, Nyeri Kepala & Saraf Tepi',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/911/DPMPTSP/POLRI',
    days: ['Selasa', 'Jumat', 'Sabtu'],
    time: 'Sel: 08:00-10:00 | Jum: 15:00-17:00 | Sab: 08:30-10:30 WIB',
    room: 'Poli Neurologi / Saraf',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-josep.png'
  },
  {
    id: 'dr-hendrikus',
    name: 'dr. Hendrikus, Sp.N',
    specialty: 'Spesialis Neurologi (Saraf)',
    subSpecialty: 'Gangguan Saraf & Tulang Belakang',
    rating: 4.9,
    experienceYears: 16,
    sipNumber: 'SIP.446.1/912/DPMPTSP/POLRI',
    days: ['Senin', 'Rabu', 'Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Neurologi / Saraf',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-hendrikus.png'
  },
  {
    id: 'dr-mimin',
    name: 'dr. Mimin, Sp.N',
    specialty: 'Spesialis Neurologi (Saraf)',
    subSpecialty: 'Neurologi Komprehensif & EEG',
    rating: 4.8,
    experienceYears: 11,
    sipNumber: 'SIP.446.1/913/DPMPTSP/POLRI',
    days: ['Rabu', 'Jumat', 'Sabtu'],
    time: 'Rab & Jum: 18:00 - 19:30 | Sab: 15:00 - 17:00 WIB',
    room: 'Poli Neurologi / Saraf',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-mimin.png'
  },

  // --- KULIT & KELAMIN ---
  {
    id: 'dr-sandra',
    name: 'dr. SANDRA, Sp.KK',
    specialty: 'Spesialis Kulit & Kelamin',
    subSpecialty: 'Dermatologi Alergi & Infeksi Kulit',
    rating: 4.9,
    experienceYears: 15,
    sipNumber: 'SIP.446.1/921/DPMPTSP/POLRI',
    days: ['Senin'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Kulit & Kelamin',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-sandra.png'
  },
  {
    id: 'dr-yayas',
    name: 'dr. YAYAS, Sp.DV',
    specialty: 'Spesialis Kulit & Kelamin',
    subSpecialty: 'Dermatologi & Venereologi',
    rating: 4.8,
    experienceYears: 12,
    sipNumber: 'SIP.446.1/922/DPMPTSP/POLRI',
    days: ['Selasa'],
    time: '09:00 - 11:00 WIB',
    room: 'Poli Kulit & Kelamin',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-yayas.png'
  },
  {
    id: 'dr-yoana',
    name: 'dr. YOANA, Sp.DVE',
    specialty: 'Spesialis Kulit & Kelamin',
    subSpecialty: 'Dermatologi Estetika & Kosmetik Medik',
    rating: 4.9,
    experienceYears: 13,
    sipNumber: 'SIP.446.1/923/DPMPTSP/POLRI',
    days: ['Rabu', 'Jumat'],
    time: 'Rab: 14:00 - 16:00 | Jum: 16:00 - 18:00 WIB',
    room: 'Poli Kulit & Kelamin',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-yoana.png'
  },

  // --- THT (THT-BKL / THT-KL) ---
  {
    id: 'dr-habib',
    name: 'dr. Habib, Sp.THT-BKL',
    specialty: 'Spesialis THT-KL',
    subSpecialty: 'Telinga, Hidung, Tenggorok, Bedah Kepala Leher',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/931/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Jumat'],
    time: 'Sen & Rab: 09:00-11:00 | Sel: 07:30-09:30 | Jum: 13:30-15:30 WIB',
    room: 'Poli THT (Lt. 2)',
    quotaLeft: 8,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-habib.png'
  },
  {
    id: 'dr-yesi',
    name: 'dr. Yesi, Sp.THT-KL',
    specialty: 'Spesialis THT-KL',
    subSpecialty: 'THT & Audiologi Klinik',
    rating: 4.8,
    experienceYears: 11,
    sipNumber: 'SIP.446.1/932/DPMPTSP/POLRI',
    days: ['Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli THT (Lt. 2)',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-yesi.png'
  },

  // --- UROLOGI ---
  {
    id: 'dr-ben-julian',
    name: 'dr. Ben Julian M, Sp.U',
    specialty: 'Spesialis Urologi',
    subSpecialty: 'Bedah Saluran Kemih & Batu Ginjal',
    rating: 5.0,
    experienceYears: 17,
    sipNumber: 'SIP.446.1/941/DPMPTSP/POLRI',
    days: ['Senin', 'Rabu', 'Kamis', 'Jumat'],
    time: 'Sen & Rab: 17:30 - 19:30 | Kam & Jum: 08:30 - 10:30 WIB',
    room: 'Poli Urologi',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-ben-julian.png'
  },

  // --- KEDOKTERAN FISIK & REHABILITASI ---
  {
    id: 'dr-retno-kfr',
    name: 'dr. Retno, Sp.KFR',
    specialty: 'Spesialis Kedokteran Fisik & Rehabilitasi',
    subSpecialty: 'Fisioterapi & Pemulihan Pasca Trauma/Stroke',
    rating: 4.9,
    experienceYears: 14,
    sipNumber: 'SIP.446.1/951/DPMPTSP/POLRI',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    time: 'Sen: 10:00 - 12:00 | Sel - Jum: 09:00 - 11:00 WIB',
    room: 'Pusat Fisioterapi & Rehab Medis',
    quotaLeft: 7,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-retno-kfr.png'
  },

  // --- KEDOKTERAN JIWA (PSIKIATRI) ---
  {
    id: 'dr-witri',
    name: 'dr. WITRI, Sp.KJ',
    specialty: 'Spesialis Kedokteran Jiwa (Psikiatri)',
    subSpecialty: 'Kesehatan Jiwa & Konseling Kepolisian',
    rating: 4.9,
    experienceYears: 16,
    sipNumber: 'SIP.446.1/961/DPMPTSP/POLRI',
    days: ['Rabu', 'Kamis'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Psikiatri & Konseling',
    quotaLeft: 5,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-witri.png'
  },
  {
    id: 'dr-alfi',
    name: 'dr. ALFI, Sp.KJ',
    specialty: 'Spesialis Kedokteran Jiwa (Psikiatri)',
    subSpecialty: 'Kesehatan Jiwa Anak, Remaja & Dewasa',
    rating: 4.8,
    experienceYears: 12,
    sipNumber: 'SIP.446.1/962/DPMPTSP/POLRI',
    days: ['Senin', 'Rabu'],
    time: '10:00 - 12:00 WIB',
    room: 'Poli Psikiatri & Konseling',
    quotaLeft: 6,
    status: 'Tersedia',
    image: '/assets/images/doctors/dr-alfi.png'
  },

  // --- PSIKOLOGI KLINIS ---
  {
    id: 'psi-diyana',
    name: 'Diyana, S.Psi, M.Psi, Psikolog',
    specialty: 'Psikologi Klinis',
    subSpecialty: 'Konseling Psikologi Klinis & Asesmen Anggota',
    rating: 4.9,
    experienceYears: 11,
    sipNumber: 'SIPP.446.1/971/HIMPSI/POLRI',
    days: ['Sabtu'],
    time: '08:00 - 13:00 WIB',
    room: 'Ruang Konseling Psikologi',
    quotaLeft: 4,
    status: 'Tersedia',
    image: '/assets/images/doctors/psi-diyana.png'
  }
];

export const FACILITIES: Facility[] = [
  {
    id: 'fac-1',
    name: 'CT-Scan 128 Slice Dual Source Ultra-Fast',
    category: 'Diagnostik',
    description: 'Pemindaian resolusi ultra tinggi dengan dosis radiasi minimal, sanggup merekonstruksi pembuluh darah koroner jantung dan perfusi otak dalam hitungan detik.',
    specs: ['Dosis Radiasi Rendah (Safe Dose)', 'Waktu Pindai Kurang dari 5 Detik', 'Rekonstruksi 3D Interaktif Jantung & Saraf'],
    image: '/assets/images/CT-Scan1.jpg',
    images: [
      '/assets/images/CT-Scan1.jpg',
      '/assets/images/CT-Scan2.jpg'
    ],
    tag: 'Teknologi Unggulan 2026'
  },
  {
    id: 'fac-2',
    name: 'Laboratorium Forensik DNA & Toksikologi Klinik',
    category: 'Penunjang Medis',
    description: 'Fasilitas penunjang Kedokteran Kepolisian berstandar ISO 15189 untuk pengujian patologi molekuler, identifikasi biomolekuler, dan analisis laboratorium mediko-legal.',
    specs: ['Terakreditasi Standar Forensik Internasional', 'Uji DNA Cepat 24 Jam', 'Analisis Toksikologi Akut Darurat'],
    image: '/assets/images/forensik.jpg',
    tag: 'DVI & Kedokteran Kepolisian'
  },
  {
    id: 'fac-3',
    name: 'Instalasi Gawat Darurat (IGD) Triage Siaga 24 Jam',
    category: 'Kegawatdaruratan',
    description: 'Sistem triase berstandar Australian Triage Scale (ATS) dengan tim dokter spesialis trauma, ruang resusitasi bertekanan positif, dan akses helipad.',
    specs: ['Waktu Respons Triase < 3 Menit', 'Zona Resusitasi Kritis Bertekanan Positif', 'Armada Ambulans ICU Advance 110'],
    image: '/assets/images/IGD.jpg',
    tag: 'Respon Cepat 24 Jam'
  },
  {
    id: 'fac-4',
    name: 'Ruang Rawat Inap VVIP Bhayangkara Presisi',
    category: 'Rawat Inap',
    description: 'Fasilitas rawat inap berdesain modern klinis dengan smart patient room monitoring, ruang tunggu keluarga privat, sofa bed ergonomis, dan layanan nutrisi higienis terkurasi.',
    specs: ['Smart Patient Calling & Vital Signs', 'Kamar Mandi Khusus Ramah Pasien', 'Lounge Tamu Privat & Dining Room'],
    image: 'https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=800&q=80',
    tag: 'Kenyamanan Paripurna'
  }
];

export const SERVICES: ServiceItem[] = [
  // --- UNGGULAN & KEGAWATDARURATAN (Tampil di Beranda 6 Teratas) ---
  {
    id: 'srv-1',
    name: 'Instalasi Gawat Darurat (IGD) & Trauma Center 24 Jam',
    category: 'Kegawatdaruratan',
    description: 'Penanganan kegawatdaruratan medis, trauma kecelakaan, serangan jantung akut, stroke, dan PONEK 24/7 dengan sistem Australian Triage Scale (ATS).',
    icon: 'Ambulance',
    features: ['Hotline Darurat (021) 723-3333 / 110', 'Kamar Operasi Darurat (Cito) & Resusitasi', 'Armada Ambulans Mobile ICU Siaga 24 Jam']
  },
  {
    id: 'srv-2',
    name: 'Poli Penyakit Dalam (One Stop Service)',
    category: 'Rawat Jalan',
    description: 'Layanan unggulan One Stop Service tanpa antrean panjang bersama 6 dokter spesialis penyakit dalam dan konsultan ginjal-hipertensi (Sp.PD & Sp.PD-KGH).',
    icon: 'Stethoscope',
    features: ['One Stop Service Tanpa Antrean (Pagi - Malam)', 'Subspesialis Ginjal-Hipertensi, Endokrin & Gastro', 'Didukung 6 Dokter Spesialis Penyakit Dalam']
  },
  {
    id: 'srv-3',
    name: 'Poli Gigi Spesialis & Bedah Mulut (One Stop Service)',
    category: 'Rawat Jalan',
    description: 'Pelayanan kesehatan gigi dan mulut terpadu mencakup Bedah Mulut & Maksilofasial (Sp.BMM), Konservasi Gigi (Sp.KG), Prostodonsia (Sp.Pros), Ortodonti (Sp.Ort), dan Gigi Umum.',
    icon: 'Stethoscope',
    features: ['Bedah Mulut & Maksilofasial (One Stop Service)', 'Konservasi Saluran Akar, Kawat Gigi & Gigi Tiruan', 'Didukung 7 Dokter Gigi Spesialis & Umum']
  },
  {
    id: 'srv-4',
    name: 'Instalasi Rawat Inap Terpadu (VVIP, VIP, Kelas I, II, III)',
    category: 'Rawat Inap',
    description: 'Fasilitas rawat inap komprehensif untuk pasien dewasa, anak, bedah, dan kebidanan mulai dari Kelas III BPJS Kesehatan hingga VVIP Bhayangkara Presisi.',
    icon: 'BedDouble',
    features: ['Visite Rutin Dokter Spesialis & Subspesialis', 'Ruang Rawat VVIP, VIP, Kelas 1, 2 & 3 BPJS', 'Asuhan Keperawatan 24 Jam & Gizi Klinik']
  },
  {
    id: 'srv-5',
    name: 'Pusat Medical Check Up (MCU) & Rikkes Polri',
    category: 'Preventif',
    description: 'Pemeriksaan kesehatan berkala (Rikkesla), seleksi pendidikan/karier Polri & ASN Lemdiklat Polri, sertifikasi kesehatan kerja, dan paket MCU umum.',
    icon: 'ClipboardCheck',
    features: ['Rikkes Berkala Anggota & Casis Lemdiklat Polri', 'Paket MCU Eksekutif, Jantung & Pra-Kerja', 'Integrasi Laboratorium, Radiologi & Treadmill']
  },
  {
    id: 'srv-6',
    name: 'Instalasi Hemodialisis (Cuci Darah) & Nefrologi',
    category: 'Terapis',
    description: 'Pelayanan terapi pengganti ginjal (cuci darah) berstandar tinggi di bawah supervisi langsung Dokter Spesialis Penyakit Dalam Konsultan Ginjal & Hipertensi (Sp.PD-KGH).',
    icon: 'Activity',
    features: ['Supervisi Konsultan Ginjal & Hipertensi (Sp.PD-KGH)', 'Mesin Hemodialisis Modern & Single Use Dialyzer', 'Melayani Pasien BPJS Kesehatan, Polri & Umum']
  },

  // --- POLIKLINIK SPESIALIS RAWAT JALAN ---
  {
    id: 'srv-7',
    name: 'Poli Spesialis Jantung & Pembuluh Darah (Kardiologi)',
    category: 'Rawat Jalan',
    description: 'Pemeriksaan, pencegahan, dan tata laksana penyakit jantung koroner, gagal jantung, hipertensi, serta gangguan irama jantung oleh dokter Sp.JP, FIHA.',
    icon: 'Activity',
    features: ['Ekokardiografi (USG Jantung) & EKG 12 Lead', 'Uji Latih Jantung Berbeban (Treadmill Test)', 'Kardiologi Klinis, Vaskular & Intervensi']
  },
  {
    id: 'srv-8',
    name: 'Poli Spesialis Anak & Tumbuh Kembang (Pediatri)',
    category: 'Rawat Jalan',
    description: 'Pelayanan kesehatan anak menyeluruh sejak bayi baru lahir hingga remaja, mencakup imunisasi dasar/lanjutan, skrining tumbuh kembang, gizi, dan infeksi anak.',
    icon: 'Stethoscope',
    features: ['Klinik Ramah Anak & Konsultasi Laktasi/Nutrisi', 'Imunisasi Lengkap & Skrining Tumbuh Kembang', 'Didukung 4 Dokter Spesialis Anak (Sp.A) Pagi & Sore']
  },
  {
    id: 'srv-9',
    name: 'Poli Spesialis Kebidanan & Kandungan (Obstetri & Ginekologi)',
    category: 'Rawat Jalan',
    description: 'Pemeriksaan kehamilan terpadu (ANC), USG Fetomaternal 2D/4D, program kehamilan, keluarga berencana (KB), serta penanganan gangguan kesehatan reproduksi wanita.',
    icon: 'Stethoscope',
    features: ['Pemeriksaan Kehamilan & USG 4D Fetomaternal', 'Deteksi Dini Kanker Serviks & Kesehatan Reproduksi', 'Didukung 5 Dokter Spesialis Obgyn (Sp.OG)']
  },
  {
    id: 'srv-10',
    name: 'Poli Spesialis Bedah Umum & Trauma',
    category: 'Rawat Jalan',
    description: 'Konsultasi, tindakan bedah minor/mayor, perawatan luka pasca operasi, bedah digestif dasar, bedah tumor/onkologi jaringan lunak, dan penanganan kasus trauma.',
    icon: 'Stethoscope',
    features: ['Tindakan Bedah Umum, Laparoskopi & Onkologi Dasar', 'Perawatan Luka Modern & Evaluasi Pasca Operasi', 'Didukung 4 Dokter Spesialis Bedah (Sp.B)']
  },
  {
    id: 'srv-11',
    name: 'Poli Spesialis Paru & Saluran Pernapasan (Pulmonologi)',
    category: 'Rawat Jalan',
    description: 'Diagnosis dan pengobatan komprehensif penyakit saluran pernapasan seperti asma bronkial, PPOK, tuberkulosis (TB DOTS), pneumonia, dan evaluasi fungsi paru.',
    icon: 'Activity',
    features: ['Pemeriksaan Spirometri & Terapi Inhalasi/Nebulisasi', 'Klinik DOTS TB & Penanganan Infeksi Paru', 'Praktik Senin s/d Sabtu oleh Dokter Sp.P']
  },
  {
    id: 'srv-12',
    name: 'Poli Spesialis Neurologi (Saraf)',
    category: 'Rawat Jalan',
    description: 'Penanganan kasus neurologi seperti pemulihan pasca stroke, nyeri kepala/migrain, vertigo, epilepsi, saraf kejepit (HNP), serta gangguan saraf tepi.',
    icon: 'Activity',
    features: ['Pemeriksaan Elektroensefalografi (EEG) & Saraf Tepi', 'Manajemen Nyeri Saraf, Tulang Belakang & Stroke', 'Didukung 3 Dokter Spesialis Neurologi (Sp.N)']
  },
  {
    id: 'srv-13',
    name: 'Poli Spesialis Ortopedi & Traumatologi',
    category: 'Rawat Jalan',
    description: 'Pelayanan medis spesialistik untuk kelainan tulang, sendi, otot, ligamen, cedera olahraga/latihan fisik kepolisian, serta penanganan patah tulang (fraktur).',
    icon: 'Activity',
    features: ['Penanganan Patah Tulang, Dislokasi & Cedera Sendi', 'Terapi Osteoartritis & Rekonstruksi Ortopedi', 'Terintegrasi dengan Radiologi Digital & Fisioterapi']
  },
  {
    id: 'srv-14',
    name: 'Poli Spesialis Mata (Oftalmologi)',
    category: 'Rawat Jalan',
    description: 'Pemeriksaan kesehatan mata lengkap, koreksi kelainan refraksi, skrining glaukoma dan retinopati diabetik, oftalmologi anak, serta operasi katarak modern.',
    icon: 'Stethoscope',
    features: ['Operasi Katarak Phacoemulsifikasi (Tanpa Jahitan)', 'Pemeriksaan Visus, Tonometri & Funduskopi', 'Didukung 3 Dokter Spesialis Mata (Sp.M)']
  },
  {
    id: 'srv-15',
    name: 'Poli Spesialis THT-KL (Telinga, Hidung, Tenggorok, Kepala-Leher)',
    category: 'Rawat Jalan',
    description: 'Pelayanan diagnostik dan terapi endoskopi THT, gangguan pendengaran, sinusitis, alergi hidung, radang amandel/tonsil, serta bedah kepala-leher.',
    icon: 'Stethoscope',
    features: ['Endoskopi THT-KL & Irigasi/Ekstraksi Serumen', 'Pemeriksaan Audiometri & Fungsi Pendengaran', 'Didukung Dokter Spesialis THT-BKL / THT-KL']
  },
  {
    id: 'srv-16',
    name: 'Poli Spesialis Kulit, Kelamin & Estetika (Sp.KK / Sp.DVE)',
    category: 'Rawat Jalan',
    description: 'Penanganan penyakit kulit alergi, infeksi jamur/bakteri/virus, jerawat klinis, penyakit menular seksual (venereologi), serta dermatologi kosmetik medik.',
    icon: 'Stethoscope',
    features: ['Dermatologi Klinis, Alergi & Venereologi', 'Tindakan Kauterisasi, Bedah Kulit & Estetika Medik', 'Didukung 3 Dokter Spesialis Sp.KK / Sp.DV / Sp.DVE']
  },
  {
    id: 'srv-17',
    name: 'Poli Spesialis Urologi (Saluran Kemih)',
    category: 'Rawat Jalan',
    description: 'Diagnosis dan tindakan medis/bedah untuk penyakit batu ginjal, batu saluran kemih, pembesaran prostat (BPH), infeksi saluran kemih, dan gangguan urologi.',
    icon: 'Activity',
    features: ['Penanganan Batu Ginjal, Ureter & Kandung Kemih', 'Tata Laksana Pembesaran Prostat (TURP) & Uroflowmetri', 'Ditangani Dokter Spesialis Urologi (Sp.U)']
  },
  {
    id: 'srv-18',
    name: 'Poli Kedokteran Fisik & Rehabilitasi Medik (Sp.KFR)',
    category: 'Terapis',
    description: 'Program pemulihan fungsi gerak dan fisik pasca stroke, pasca operasi ortopedi/trauma, cedera fisik kedinasan, serta terapi nyeri muskuloskeletal.',
    icon: 'Activity',
    features: ['Supervisi Dokter Spesialis Rehabilitasi Medik (Sp.KFR)', 'Fisioterapi Modalitas Modern (MWD, TENS, Ultrasound)', 'Rehabilitasi Pasca Stroke & Pasca Operasi Tulang']
  },
  {
    id: 'srv-19',
    name: 'Poli Spesialis Kedokteran Jiwa (Psikiatri) & Psikologi Klinis',
    category: 'Rawat Jalan',
    description: 'Layanan kesehatan mental terpadu meliputi psikiatri medis, manajemen stres/kecemasan, psikosomatik, asesmen psikologi anggota Polri/ASN, dan konseling keluarga.',
    icon: 'ClipboardCheck',
    features: ['Konsultasi Psikiater (Sp.KJ) & Psikolog Klinis (M.Psi)', 'Pemeriksaan Kesehatan Jiwa & Asesmen Psikologi Polri', 'Konseling Klinis Dewasa, Remaja & Keluarga']
  },

  // --- INSTALASI RAWAT INAP SPESIALISTIK & INTENSIF ---
  {
    id: 'srv-20',
    name: 'Instalasi Care Unit (ICU / ICCU / HCU)',
    category: 'Rawat Inap',
    description: 'Unit perawatan intensif untuk pasien kondisi kritis, gagal napas, sindrom koroner akut (ICCU), dan pemantauan ketat pasca operasi besar 24 jam.',
    icon: 'BedDouble',
    features: ['Monitor Hemodinamik Sentral & Ventilator Mekanik', 'Kolaborasi Multidisiplin Anestesi, Jantung & Interna', 'Rasio Perawat Intensif Terlatih 1:1 / 1:2']
  },
  {
    id: 'srv-21',
    name: 'Rawat Inap Kebidanan, Kamar Bersalin (VK) & Perinatologi',
    category: 'Rawat Inap',
    description: 'Layanan persalinan normal maupun operasi sectio caesarea (SC), perawatan masa nifas ibu, serta perawatan bayi baru lahir dan neonatus risiko tinggi.',
    icon: 'BedDouble',
    features: ['Kamar Bersalin (VK) Siaga 24 Jam & Tindakan SC ERACS', 'Ruang Perinatologi / Inkubator & Fototerapi Bayi', 'Kamar Rawat Gabung Ibu & Bayi Ramah ASI']
  },
  {
    id: 'srv-22',
    name: 'Rawat Inap Bedah & Instalasi Kamar Operasi (OK) Sentral',
    category: 'Rawat Inap',
    description: 'Pelayanan rawat inap perioperatif (pra dan pasca pembedahan) untuk tindakan Bedah Umum, Ortopedi, Urologi, Obgyn, Mata, THT-KL, dan Bedah Mulut.',
    icon: 'BedDouble',
    features: ['Kamar Operasi (OK) Steril Berstandar HEPA Filter', 'Ruang Pemulihan (Recovery Room) Terpantau Ketat', 'Manajemen Nyeri Pasca Operasi Terpadu']
  },
  {
    id: 'srv-23',
    name: 'Rawat Inap Anak (Pediatri) & Ruang Isolasi Tekanan Negatif',
    category: 'Rawat Inap',
    description: 'Bangsal perawatan khusus pasien anak yang nyaman dan ramah anak, dilengkapi ruang isolasi bertekanan negatif untuk kasus infeksi pernapasan/menular.',
    icon: 'BedDouble',
    features: ['Bangsal Rawat Inap Anak di Bawah Pengawasan Sp.A', 'Ruang Isolasi Tekanan Negatif (Airborne Infection)', 'Pemantauan Cairan, Nutrisi & Terapi Inhalasi Terjadwal']
  },

  // --- LAYANAN KHUSUS KEDOKTERAN KEPOLISIAN ---
  {
    id: 'srv-24',
    name: 'Pusat Kedokteran Kepolisian (Dokpol), Forensik & DVI',
    category: 'Khusus',
    description: 'Layanan unggulan kedokteran kepolisian mencakup Disaster Victim Identification (DVI), visum et repertum, toksikologi klinik, odontologi forensik, dan kesehatan tahanan.',
    icon: 'ShieldCheck',
    features: ['Tim DVI & Odontologi Forensik Bersertifikasi', 'Pelayanan Mediko-Legal & Visum et Repertum', 'Pengujian Narkoba & Toksikologi Akut Terakreditasi']
  }
];

export const BED_STATUS = [
  { type: 'VVIP Bhayangkara', total: 12, available: 3, percentage: '75%' },
  { type: 'VIP', total: 24, available: 6, percentage: '75%' },
  { type: 'Kelas 1', total: 40, available: 11, percentage: '72%' },
  { type: 'Kelas 2', total: 60, available: 18, percentage: '70%' },
  { type: 'Kelas 3 (BPJS)', total: 90, available: 26, percentage: '71%' },
  { type: 'ICU / ICCU', total: 16, available: 4, percentage: '75%' }
];
