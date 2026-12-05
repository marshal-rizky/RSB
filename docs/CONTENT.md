# Konten statis

Teks dan konstanta yang tidak ada di API. Fakta wajib dipakai persis: nama, nomor telepon, alamat, link, visi misi, dan tingkat triase. Kalimat deskriptif boleh diringkas atau ditulis ulang asal maknanya sama. Bahasa: Indonesia.

Gambar ada di `frontend/public/assets/images/`, disajikan di `/assets/images/...`.

## Identitas

- Nama resmi: **RS Bhayangkara Tk. III Lemdiklat POLRI**. Nama panjang: Rumah Sakit Bhayangkara Tingkat III Lemdiklat POLRI. Nama pendek: RS Bhayangkara Lemdiklat Polri.
- Motto: **“Melayani dengan Peduli dan Sepenuh Hati”**
- Logo resmi (wajib tampil): `lambang_polri.png` (lambang Polri) dan `lemdiklat_polri.png` (Lemdiklat Polri, juga dipakai sebagai favicon).
- Foto gedung: `rsb-gedung.jpg` (cadangan `rsb_gedung.jpg`). Foto Karumkit: `evi.jpeg`. Foto fasilitas: `CT-Scan1.jpg`, `CT-Scan2.jpg`, `IGD.jpg`, `forensik.jpg`. Lencana: `badge_1.png`, `badge_2.png`.
- Foto dokter: `doctors/*.png` (dirujuk oleh field `image` di API).
- Akreditasi: **Paripurna** (KARS).
- Situs: `https://rsbhayangkaralemdiklatpolri.com`

## Kontak & lokasi

| | |
|---|---|
| Telepon informasi | (021) 723-3330, `tel:0217233330` |
| Hotline IGD | (021) 723-3333, `tel:0217233333` |
| Call Center POLRI | 110 (bebas pulsa), `tel:110` |
| Email | rs@rsbhayangkaralemdiklatpolri.com |
| Alamat pendek | Jl. Ciputat Raya No.40, Pondok Pinang, Kebayoran Lama, Jakarta Selatan |
| Alamat lengkap | Kawasan Lemdiklat POLRI, Jl. Ciputat Raya No.40, RT.5/RW.1, Pd. Pinang, Kec. Kebayoran Lama, Kota Jakarta Selatan, DKI Jakarta 12310 |
| Koordinat | -6.28662, 106.76845 |
| Google Maps (petunjuk arah) | https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7 |
| Jam layanan | IGD & rawat inap 24 jam non-stop. Dokter spesialis on-call 24/7 |

Embed peta (iframe `src`):

```
https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.825755483084!2d106.76845027402612!3d-6.286621061531915!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x329cb155bb8ffb8d%3A0xa22c77e62a35b3bc!2sRumah%20Sakit%20Bhayangkara%20Lemdiklat%20Polri!5e0!3m2!1sid!2sid!4v1791787114346!5m2!1sid!2sid
```

Panduan kedatangan:
- Akses gerbang utama: masuk melalui gerbang Komplek Lemdiklat Polri di Jl. Ciputat Raya. Pos keamanan 24 jam siap mengarahkan.
- Akses IGD: langsung di sayap kiri gedung utama (bebas hambatan).

## Penjamin & mitra

BPJS Kesehatan · Biddokkes Polri · ASABRI · Mandiri Inhealth · Jasa Raharja

## Panel IGD / gawat darurat

- Judul: Instalasi Gawat Darurat (IGD) 24 Jam, RS Bhayangkara Tk. III Lemdiklat POLRI.
- Tombol telepon: **Hotline langsung IGD (021) 723-3333** dan **Call Center POLRI 110 (bebas pulsa)**.
- Panduan tingkat kegawatan triase (ATS):

| Level | Arti | Contoh | Waktu respons |
|---|---|---|---|
| Level 1 (merah) | Resusitasi & kritis mengancam jiwa | Henti napas/jantung, trauma parah tidak sadar, stroke akut, serangan jantung | Segera (0 menit) |
| Level 2 (kuning) | Urgent / gawat tidak darurat segera | Nyeri dada sedang, patah tulang tertutup/terbuka terkontrol, demam tinggi anak kejang | Kurang dari 10 menit |
| Level 3 (hijau) | Non-urgent / tidak mengancam jiwa | Luka lecet ringan, batuk pilek ringan tanpa sesak, kontrol luka ringan | Sesuai urutan antrean |

- Catatan akses: IGD di sayap kiri gedung utama, ditambah link peta.
- Catatan kaki: Dokter spesialis on-call 24/7.

## Meta halaman

Kanonik = `https://rsbhayangkaralemdiklatpolri.com` + path.

| Path | Title | Description |
|---|---|---|
| `/` | RS Bhayangkara Tk. III Lemdiklat POLRI \| Rumah Sakit Jakarta Selatan | Rumah Sakit Bhayangkara Tk. III Lemdiklat POLRI di Jl. Ciputat Raya No.40, Kebayoran Lama, Jakarta Selatan. IGD 24 jam, rawat inap, poliklinik spesialis, melayani BPJS Kesehatan dan pasien umum. |
| `/layanan` | Pelayanan Medis \| RS Bhayangkara Lemdiklat POLRI | Layanan medis RS Bhayangkara Lemdiklat POLRI: IGD 24 jam, rawat jalan poli spesialis, rawat inap, medical check up, terapi, dan kedokteran kepolisian. |
| `/fasilitas` | Fasilitas Unggulan \| RS Bhayangkara Lemdiklat POLRI | Fasilitas RS Bhayangkara Lemdiklat POLRI: CT-Scan, laboratorium forensik, IGD, ruang rawat inap, dan penunjang medis lainnya. |
| `/jadwal-dokter` | Jadwal Dokter Spesialis \| RS Bhayangkara Lemdiklat POLRI | Jadwal praktik dokter spesialis dan subspesialis RS Bhayangkara Lemdiklat POLRI, Senin sampai Sabtu, lengkap dengan jam praktik dan poli. |
| `/berita` | Berita & Pengumuman \| RS Bhayangkara Lemdiklat POLRI | Berita, pengumuman, dan video kegiatan terbaru RS Bhayangkara Tk. III Lemdiklat POLRI, Jakarta Selatan. |
| `/tentang` | Tentang Kami \| RS Bhayangkara Lemdiklat POLRI | Profil, visi misi, alamat, dan kontak RS Bhayangkara Tk. III Lemdiklat POLRI, Pondok Pinang, Kebayoran Lama, Jakarta Selatan. |
| `/pendaftaran` | Pendaftaran Online \| RS Bhayangkara Lemdiklat POLRI | Daftar antrean online poliklinik RS Bhayangkara Lemdiklat POLRI untuk pasien BPJS Kesehatan dan pasien umum. |
| `/berita/<id>-<slug>` | `<judul berita> \| RS Bhayangkara Lemdiklat POLRI` | ringkasan berita |
| berita tidak ditemukan | Berita tidak ditemukan \| RS Bhayangkara Lemdiklat POLRI | (noindex) |

Head statis (HTML awal):
- `lang="id"`.
- `og:type` website, `og:locale` id_ID, `og:site_name` = nama resmi.
- `og:image` = `https://rsbhayangkaralemdiklatpolri.com/assets/images/rsb-gedung.jpg`.
- `twitter:card` summary_large_image.
- Favicon dan apple-touch-icon = `/assets/images/lemdiklat_polri.png`.

JSON-LD rumah sakit (taruh di HTML awal):

```json
{
  "@context": "https://schema.org",
  "@type": "Hospital",
  "@id": "https://rsbhayangkaralemdiklatpolri.com/#hospital",
  "name": "RS Bhayangkara Tk. III Lemdiklat POLRI",
  "alternateName": ["Rumah Sakit Bhayangkara Lemdiklat Polri", "RS Bhayangkara Lemdiklat"],
  "url": "https://rsbhayangkaralemdiklatpolri.com/",
  "logo": "https://rsbhayangkaralemdiklatpolri.com/assets/images/lemdiklat_polri.png",
  "image": "https://rsbhayangkaralemdiklatpolri.com/assets/images/rsb-gedung.jpg",
  "telephone": "+62-21-723-3330",
  "email": "rs@rsbhayangkaralemdiklatpolri.com",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Kawasan Lemdiklat POLRI, Jl. Ciputat Raya No.40, RT.5/RW.1, Pondok Pinang",
    "addressLocality": "Kebayoran Lama, Jakarta Selatan",
    "addressRegion": "DKI Jakarta",
    "postalCode": "12310",
    "addressCountry": "ID"
  },
  "geo": { "@type": "GeoCoordinates", "latitude": -6.28662, "longitude": 106.76845 },
  "hasMap": "https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7",
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "opens": "00:00",
    "closes": "23:59"
  },
  "department": { "@type": "EmergencyService", "name": "IGD RS Bhayangkara Lemdiklat POLRI", "telephone": "+62-21-723-3333" },
  "parentOrganization": { "@type": "GovernmentOrganization", "name": "Kepolisian Negara Republik Indonesia" }
}
```

## Pengantar halaman

- **Layanan**: Pelayanan Medis & Instalasi Terpadu. Menyediakan perawatan medis dari respons kegawatdaruratan 24 jam, poliklinik spesialis, dan rawat inap terpadu hingga kedokteran forensik kepolisian. Standar pelayanan kesehatan paripurna.
- **Fasilitas**: Teknologi medis modern & kedokteran kepolisian. Perangkat diagnostik terbaru dan infrastruktur yang dirancang untuk kenyamanan, akurasi, dan keselamatan pasien.
- **Jadwal Dokter**: Jadwal resmi praktik dokter spesialis. Didukung dokter spesialis dan konsultan berpengalaman, dengan layanan unggulan **One Stop Service** bagi pasien Penyakit Dalam dan Bedah Mulut tanpa antrean.
- **Berita**: Berita & Pengumuman. Informasi, pengumuman, dan video kegiatan RS Bhayangkara Tk. III Lemdiklat POLRI.

## Poster jadwal resmi (mode poster di halaman Jadwal Dokter)

Diperbarui 11 November 2026. File ada di `/assets/images/jadwal-dokter/`.

| Hari | File | Poli |
|---|---|---|
| Senin | `1.png` | Anak, Bedah Umum, Jantung, KFR, Kedokteran Jiwa, Kulit & Kelamin, Mata, Gigi & Mulut, Penyakit Dalam, Ortopedi, Neurologi, Paru, THT, Kandungan |
| Selasa | `2.png` | Anak, Bedah Umum, THT, Jantung, KFR, Kulit & Kelamin, Gigi & Mulut, Penyakit Dalam, Mata, Neurologi, Paru, Kandungan |
| Rabu | `3.png` | Anak, Kulit & Kelamin, Bedah Umum, Jantung, Urologi, Gigi & Mulut, Kandungan, THT, Kedokteran Jiwa, KFR, Mata, Neurologi, Penyakit Dalam |
| Kamis | `4.png` | Anak, Urologi, Bedah Umum, Gigi & Mulut, Jantung, Kandungan, KFR, Mata, Neurologi, Paru, Penyakit Dalam, THT |
| Jumat | `5.png` | Anak, Jantung, Bedah Umum, KFR, Kulit & Kelamin, Gigi & Mulut, Kandungan, Ortopedi, Mata, Neurologi, Paru, Urologi, Penyakit Dalam, THT |
| Sabtu | `6.png` | Anak, Bedah Umum, Kandungan, Neurologi, Paru, Penyakit Dalam & Psikologi Klinis |

Judul tiap poster: "Jadwal Praktik Dokter Hari <Hari>". Folder yang sama juga berisi poster tambahan (`poster-<hari>-1/2.jpeg`, `poster-spesialis-*.jpeg`) yang boleh dipakai.

## Pendaftaran online (Mobile JKN)

Pendaftaran berobat dilakukan lewat aplikasi resmi **Mobile JKN** (BPJS Kesehatan). Website tidak membuat antrean sendiri.

| | |
|---|---|
| Google Play | https://play.google.com/store/apps/details?id=app.bpjs.mobile |
| App Store | https://apps.apple.com/id/app/mobile-jkn/id1237601115 |
| Portal BPJS | https://bpjs-kesehatan.go.id/ |
| Deep link Android | `intent://#Intent;scheme=mobilejkn;package=app.bpjs.mobile;end` |
| Deep link iOS | `mobilejkn://` |

Catatan penting (wajib tampil di dekat tombol): tombol ini membuka atau mengarahkan ke aplikasi Mobile JKN, **bukan** melakukan reservasi otomatis. Pemilihan poli, jadwal, dan konfirmasi pendaftaran tetap dilakukan di aplikasi.

Alur pendaftaran (7 langkah):

| # | Langkah | Penjelasan | Detail |
|---|---|---|---|
| 1 | Buka aplikasi Mobile JKN | Buka aplikasi dan masuk dengan akun terdaftar | Gunakan nomor kartu JKN/NIK dan kata sandi akun Mobile JKN |
| 2 | Pilih menu Pendaftaran Pelayanan | Pilih menu pendaftaran pelayanan atau antrean | Pilih ikon "Pendaftaran Pelayanan (Antrean)" di beranda Mobile JKN |
| 3 | Pilih peserta dan fasilitas kesehatan | Pilih peserta yang berobat, lalu faskes dan poli tujuan | Faskes rujukan tingkat lanjut: RS Bhayangkara Lemdiklat Polri beserta poliklinik tujuan |
| 4 | Tentukan jadwal kunjungan | Pilih tanggal, dokter, atau jadwal yang tersedia | Sesuaikan dengan kuota dokter spesialis pada tanggal yang diinginkan |
| 5 | Konfirmasi pendaftaran | Periksa informasi kunjungan, selesaikan, simpan nomor antrean | Screenshot atau simpan nomor booking antrean sebagai bukti reservasi |
| 6 | Datang ke rumah sakit | Datang sesuai jadwal dengan identitas dan dokumen | Hadir 30–60 menit sebelum sesi praktik dengan KTP, kartu JKN, dan rujukan (bila ada) |
| 7 | Verifikasi dan pelayanan | Petugas memverifikasi kepesertaan, pasien menunggu antrean | Petugas loket memvalidasi antrean lalu mengarahkan ke poliklinik |

Hal yang perlu diperhatikan:
1. **Status kepesertaan JKN**: pastikan aktif dan tidak ada tunggakan iuran.
2. **Kesesuaian poli & jadwal**: faskes rujukan, poli, dan jadwal sesuai kebutuhan medis.
3. **Ketersediaan jadwal riil**: jadwal dan antrean mengikuti informasi di aplikasi Mobile JKN.
4. **Simpan bukti pendaftaran**: nomor antrean atau bukti digital untuk verifikasi petugas.
5. **Bantuan & kendala**: hubungi petugas informasi atau pendaftaran RS bila ada kendala teknis atau pertanyaan rujukan.

Bantuan: "Mengalami kendala saat mendaftar?" Hubungi petugas (021) 723-3330, atau hotline IGD (021) 723-3333.

## Tentang kami

**Pengantar**: Pusat pelayanan kesehatan terpercaya dan rujukan kedokteran kepolisian di wilayah Jakarta Selatan. Melayani dengan dedikasi tinggi bagi Pegawai Negeri pada Polri, keluarga, dan seluruh lapisan masyarakat.

**Motto**: “Melayani dengan Peduli dan Sepenuh Hati”, yaitu komitmen seluruh insan medis dan staf menghadirkan kehangatan, kepedulian, dan kesembuhan bagi setiap pasien.

**Pimpinan**: Ajun Komisaris Besar Polisi **dr. Evi Melva Frida Manurung, M.K.M** (AKBP), Kepala Rumah Sakit (Karumkit) Bhayangkara Tk. III Lemdiklat Polri. Foto: `evi.jpeg`.

**Sambutan Kepala Rumah Sakit**, dengan judul "Mewujudkan Pelayanan Kesehatan Kedokteran Kepolisian yang Presisi & Berempati":

> "Assalamu’alaikum Warahmatullahi Wabarakatuh, Salam Sejahtera bagi Kita Semua, Om Swastiastu, Namo Buddhaya, Salam Kebajikan."
>
> Selamat datang di portal informasi resmi **Rumah Sakit Bhayangkara Tingkat III Lemdiklat POLRI**. Sebagai institusi pelayanan kesehatan di lingkungan Kepolisian Negara Republik Indonesia, kami berdedikasi penuh menyelenggarakan dukungan kedokteran kepolisian yang andal serta pelayanan medis prima bagi Pegawai Negeri pada Polri, keluarga, dan seluruh masyarakat umum.
>
> Dengan berlandaskan motto **“Melayani dengan Peduli dan Sepenuh Hati”**, kami terus bertransformasi meningkatkan kualitas fasilitas penunjang, memperluas layanan poliklinik spesialis dengan sistem *One Stop Service*, serta mengedepankan keramahan dan keselamatan pasien sebagai prioritas tertinggi.
>
> AKBP dr. Evi Melva Frida Manurung, M.K.M, Kepala RS Bhayangkara Tk. III Lemdiklat Polri

Penanda: Dokkes Polri Presisi; Komitmen Integritas & Profesionalisme.

**Tentang kami**, dengan judul "Dedikasi Pelayanan Prima dan Dukungan Kesehatan Operasional Polri":

> Rumah Sakit Bhayangkara Lemdiklat POLRI mengemban amanah strategis dalam menyelenggarakan dukungan kesehatan optimal bagi tugas operasional kepolisian serta memberikan pelayanan medis paripurna kepada Pegawai Negeri pada Polri (anggota dan ASN), keluarga, serta masyarakat umum di wilayah Jakarta Selatan dan sekitarnya.
>
> Dengan komitmen berkelanjutan, rumah sakit terus meningkatkan fasilitas medis modern, menghadirkan layanan unggulan *One Stop Service* spesialis, dan memperkuat kompetensi sumber daya manusia yang profesional, modern, dan terpercaya.

Sorotan: **Akreditasi Paripurna** (standar KARS bintang lima); **One Stop Service** (Penyakit Dalam & Bedah Mulut).

**Visi**: “Menjadi Rumah Sakit pilihan bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum di wilayah Jakarta Selatan.”

**Misi**:
1. Melaksanakan dukungan kesehatan bagi operasional Polri secara optimal;
2. Memberikan pelayanan kesehatan secara prima bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum;
3. Memberikan pelayanan unggulan One Stop Service bagi Pasien Penyakit Dalam dan Bedah Mulut tanpa antrian;
4. Meningkatkan kemampuan Sumber Daya Manusia Rumah Sakit Bhayangkara Lemdiklat Polri yang profesional, modern dan terpercaya;
5. Meningkatkan kebersamaan dan kesejahteraan Sumber Daya Manusia Rumah Sakit Bhayangkara Lemdiklat Polri.

**Tata nilai pelayanan S.I.A.G.A**:
- **Santun**: ramah dan hormat kepada setiap insan.
- **Ikhlas**: mengabdi dengan ketulusan nurani.
- **Akuntabel**: dapat dipertanggungjawabkan secara medis.
- **Gesit**: cepat, tepat, dan tanggap dalam kedaruratan.
- **Amanah**: menjaga privasi dan kerahasiaan medis.

## Footer

- Identitas: kedua logo, nama, dan kalimat "Rumah Sakit pilihan bagi Pegawai Negeri pada Polri, keluarga, dan masyarakat umum di wilayah Jakarta Selatan. Melayani dengan peduli dan sepenuh hati." ditambah motto.
- **Poliklinik unggulan** (link):
  - Instalasi Gawat Darurat 24 Jam ke Layanan;
  - Poli Jantung & Pembuluh Darah ke Jadwal;
  - Poli Bedah & Rekonstruksi Trauma ke Jadwal;
  - Poli Penyakit Dalam & Hematologi ke Jadwal;
  - Pusat Medical Check Up (MCU) Polri ke Layanan;
  - CT-Scan 128 Slice & Radiologi Digital ke Fasilitas.
- **Akses pasien**:
  - Pendaftaran Berobat Online (Mobile JKN) ke Pendaftaran;
  - Jadwal Praktik Dokter Terkini ke Jadwal;
  - Informasi Ketersediaan Kamar Rawat Inap ke widget bed di Beranda;
  - Panduan Triase Pasien Gawat Darurat ke panel IGD.
- **Kontak & lokasi**: alamat lengkap dan link petunjuk arah, telepon informasi, hotline IGD (021) 723-3333 / 110, email, dan "Pelayanan IGD: 24 Jam Non-Stop".
- Baris bawah: "© <tahun berjalan> Rumah Sakit Bhayangkara Tk. III Lemdiklat POLRI. Hak Cipta Dilindungi Undang-Undang." serta tagline Rastra Sewakottama · Dokkes Presisi · Kemenkes RI.
