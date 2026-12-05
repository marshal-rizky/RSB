# Frontend: fitur wajib

Folder `frontend/` sengaja **kosong**. Isinya hanya aset gambar di `frontend/public/` dan tidak ada kode lama. Frontend dibangun dari nol dengan spesifikasi ini.

- **Desain bebas total.** Tidak ada patokan warna, font, layout, gaya, atau motion. Yang wajib hanya fitur, data, dan perilaku di dokumen ini.
- Dua aplikasi: **website publik** dan **CMS admin** di `/admin`.
- Data dinamis datang dari API (lihat `BACKEND.md`). Teks statis, nomor, dan link ada di `CONTENT.md`.

## Batasan teknis

- **Output statis** (SPA atau SSG) yang bisa di-deploy di Vercel bersama folder `api/` backend. Server rendering Node tidak boleh dipakai karena `api/` sudah berupa Vercel Functions. Stack frontend bebas selama hasil build-nya statis.
- Dev server di `http://127.0.0.1:5173`. Proxy `/api` dan `/uploads` ke `http://127.0.0.1:8080`, tempat backend berjalan (`cd backend && npm run dev:api`).
- **Setiap halaman punya URL sendiri** (History API atau halaman statis). Tombol back/forward berfungsi. Pindah halaman menggulir ke atas.
- Semua navigasi memakai `<a href>` asli, agar bisa di-crawl dan bisa dibuka di tab baru (ctrl/middle click). Klik biasa boleh ditangani di dalam aplikasi.
- **Zona waktu WIB (Asia/Jakarta)** untuk semua jam, tanggal, dan status jadwal, apa pun zona waktu perangkat pengunjung. Tanggal ditulis dalam format Indonesia, contoh `4 Desember 2026`.
- Bahasa Indonesia di seluruh UI.
- Standar kualitas minimal:
  - responsif mulai lebar 360 px, tanpa scroll horizontal;
  - semua fungsi bisa dipakai dengan keyboard dan fokus terlihat;
  - menghormati `prefers-reduced-motion`;
  - status tidak boleh dibedakan hanya dengan warna, harus ada teksnya;
  - kontras teks minimal WCAG AA;
  - gambar punya `alt` dan di-lazy-load bila di bawah layar;
  - konten yang berputar otomatis bisa dijeda;
  - dialog punya `aria-modal`, menahan fokus di dalamnya, bisa ditutup dengan Esc, dan mengembalikan fokus saat ditutup.
- Kegagalan API tidak boleh membuat halaman crash. Tampilkan keadaan kosong atau pesan singkat, jangan data palsu. Widget live (bed) disembunyikan bila datanya tidak ada.

## Routing & SEO

| Path | Halaman |
|---|---|
| `/` | Beranda |
| `/layanan` | Layanan |
| `/fasilitas` | Fasilitas |
| `/jadwal-dokter` | Jadwal Dokter |
| `/berita` | Daftar berita |
| `/berita/<id>-<slug>` | Detail berita. `id` berbentuk `news-<hex>`. Hanya id yang dipakai untuk mencari berita |
| `/tentang` | Tentang |
| `/pendaftaran` | Pendaftaran online |
| `/admin` | CMS (noindex) |

Aturan SEO:

- Setiap halaman memasang title, meta description, `link rel=canonical`, `og:url`, `og:title`, `og:description`, dan `robots`. Isinya ada di `CONTENT.md` → Meta halaman.
- Path yang tidak dikenal menampilkan Beranda dengan `robots: noindex`.
- HTML awal memuat meta statis dan JSON-LD `Hospital` dari `CONTENT.md`.
- Untuk detail berita:
  - title = `<judul> | RS Bhayangkara Lemdiklat POLRI`, description = ringkasan;
  - pasang JSON-LD `NewsArticle` dengan headline (maks 110 karakter), description, `datePublished` (`<date>T00:00:00+07:00`), image (sampul dan galeri, URL absolut), `mainEntityOfPage`, serta publisher yang merujuk ke `Hospital` (`@id` …`/#hospital`);
  - bila slug di URL berbeda dari slug judul saat ini, ganti URL dengan `history.replaceState` (link lama tetap jalan);
  - berita yang tidak ada atau belum terbit: tampilkan "Berita tidak ditemukan" dengan noindex dan link kembali ke daftar berita.
- Aturan slug sama dengan backend (lihat `BACKEND.md` → Sitemap).
- Sitemap disajikan backend, jadi frontend tidak perlu membuatnya.

## Pemuatan data

| Data | Kapan dimuat |
|---|---|
| `doctors`, `services`, `facilities` | saat halaman dibuka, dan dimuat ulang saat tab kembali aktif (visibilitychange/focus) |
| `beds` | polling tiap **30 detik** selama tab terlihat, dan langsung saat tab kembali terlihat. `null` sampai respons pertama berhasil |
| `news` | polling tiap 5 menit di halaman berita. Di Beranda dimuat seperti konten biasa |
| Jam WIB | status jadwal dihitung ulang tiap **60 detik** dan saat tab kembali aktif |

Semua request memakai `cache: 'no-store'`.

## Elemen global

### Header / navigasi
- Kedua logo resmi dan nama rumah sakit, yang juga menjadi link ke Beranda.
- Link ke 6 halaman: Beranda, Layanan, Fasilitas, Jadwal Dokter, Berita, Tentang. Halaman aktif ditandai dan diberi `aria-current="page"`.
- Tombol **IGD 24 jam** yang membuka panel IGD.
- Tombol **Daftar antrean** ke `/pendaftaran`.
- Di layar kecil, semua link tetap bisa dijangkau lewat menu.

### Navigasi bawah (layar kecil saja)
Lima tujuan: Beranda, Jadwal (`/jadwal-dokter`), **IGD 24 jam** (posisi tengah, paling menonjol, membuka panel IGD), Daftar JKN (`/pendaftaran`), dan Tentang. Halaman aktif ditandai. Konten halaman tidak boleh tertutup navigasi ini.

### Panel IGD (dialog global)
Bisa dibuka dari header, navigasi bawah, Beranda, halaman Layanan (layanan kategori Kegawatdaruratan), halaman Pendaftaran, dan footer. Isinya ada di `CONTENT.md` → Panel IGD:
- link telepon `tel:` ke hotline IGD dan 110;
- tabel triase 3 level;
- catatan akses IGD dan link peta;
- catatan dokter on-call;
- tombol tutup.

### Footer
Empat kelompok (identitas, poliklinik unggulan, akses pasien, kontak & lokasi) dan baris hak cipta dengan tahun berjalan. Lihat `CONTENT.md` → Footer. Telepon dan email dibuat sebagai link `tel:`/`mailto:`.

## Halaman

### Beranda `/`
1. **Pembuka**: nama rumah sakit, motto, aksi **Daftar antrean** (ke `/pendaftaran`) dan **IGD 24 jam** (panel IGD).
2. **Ringkasan**: IGD 24/7, Akreditasi Paripurna (KARS), dan jumlah dokter spesialis (dihitung dari data dokter).
3. **Akses cepat**:
   - Jadwal dokter ke `/jadwal-dokter`;
   - Antrean online ke `/pendaftaran`;
   - Medical check up ke `/layanan`;
   - Diagnostik ke `/fasilitas`;
   - IGD dengan nomor (021) 723-3333, membuka panel IGD.
4. **Ketersediaan tempat tidur** (lihat aturan di bawah). Bagian ini punya anchor agar link footer "Informasi Ketersediaan Kamar" bisa langsung menuju ke sana.
5. **Dokter praktik hari ini**:
   - dokter yang jadwalnya mencakup hari ini, yaitu semua state kecuali `off_today` (yang sudah selesai juga tetap tampil). Urutkan menurut peringkat status dan tampilkan maksimal 6;
   - per dokter: foto (dengan cadangan inisial), nama, spesialis, label status, jam praktik hari ini, dan aksi daftar ke `/pendaftaran`;
   - tampilkan jumlah total dokter praktik hari ini dan link "Semua jadwal";
   - bila kosong: "Tidak ada praktik dokter hari ini."
6. **Layanan**: 8 layanan pertama (nama) dengan link ke `/layanan`, plus link "Semua layanan".
7. **Berita terbaru**: 3 berita terbit terbaru (urut tanggal, terbaru dulu), link ke tiap berita dan ke `/berita`. Bagian ini disembunyikan bila belum ada berita.
8. **Lokasi**: alamat, tombol "Petunjuk arah" (link Google Maps, tab baru), dan embed peta.
9. **Penjamin & mitra**: daftar dari `CONTENT.md`.

### Widget ketersediaan tempat tidur
Data: `GET /api/content?type=beds`, satu item per kamar.

- **Kelompokkan per ruang** (`type`), urut sesuai urutan data. Per ruang hitung jumlah `available` dan `total`.
- Tampilkan total bed kosong dari seluruh total.
- Satuan: `inkubator` untuk ruang yang namanya mengandung NICU atau Perina, selain itu `bed`.
- Tingkat per ruang, **ditulis sebagai teks**:
  - **Penuh** bila kosong ≤ 0;
  - **Hampir penuh** bila kosong/total ≤ 15%;
  - selain itu **Tersedia**.
- Waktu pembaruan = `updatedAt` paling baru dari semua kamar (bandingkan sebagai waktu, bukan string), ditampilkan dalam WIB.
- Bila tidak ada `updatedAt`, atau yang terbaru lebih dari **2 jam** lalu, tampilkan penanda **"Data tertunda"** beserta tanggal dan jamnya. Selain itu tampilkan "Diperbarui <jam> WIB".
- Ruang bisa dibuka untuk melihat **daftar kamar**:
  - label kamar = `room` (atau `type` bila kosong);
  - per kamar tampilkan "<kosong> dari <total> kosong", atau "Penuh";
  - ada filter **"Hanya yang kosong"**, dengan pesan bila hasilnya nol;
  - elemen pembuka memakai `aria-expanded`/`aria-controls`.
- Seluruh widget disembunyikan bila data bed belum ada atau kosong.
- Ruang di luar daftar standar (dikirim SIMRS) tetap ditampilkan.

### Layanan `/layanan`
- Pengantar halaman (`CONTENT.md`).
- Filter kategori: Semua, Rawat Jalan, Rawat Inap, Kegawatdaruratan, Preventif, Terapis, Khusus. Tiap filter menampilkan jumlah item dan filter aktif ditandai.
- Per layanan: kategori, nama, deskripsi, dan poin keunggulan (`features`).
- Aksi per layanan:
  - kategori Kegawatdaruratan: "Hotline IGD (021) 723-3333" yang membuka panel IGD;
  - kategori lain: "Daftar layanan online" ke `/pendaftaran`.

### Fasilitas `/fasilitas`
- Pengantar halaman.
- **Data dari API** (`facilities`).
- Filter kategori: Semua, Diagnostik, Kegawatdaruratan, Rawat Inap, Penunjang Medis.
- Per fasilitas: kategori, label (`tag`), nama, deskripsi, spesifikasi (`specs`), dan aksi "Konsultasi / jadwalkan pemeriksaan" ke `/pendaftaran`.
- **Galeri foto** (`images`, atau `image` bila galeri kosong):
  - bila fotonya lebih dari satu, berganti otomatis tiap 4 detik dan berhenti saat di-hover/fokus atau bila reduced motion aktif;
  - ada tombol sebelumnya/berikutnya, penanda posisi yang bisa diklik, dan penghitung "n/total".

### Jadwal Dokter `/jadwal-dokter`
Pengantar halaman, lalu dua mode yang bisa dipilih: **Daftar dokter** (dengan jumlah dokter) dan **Poster resmi** (dengan jumlah poster).

**Mode daftar dokter**
- **Status hari ini**: nama hari dan tanggal (WIB), jam sekarang (WIB), jumlah dokter yang praktik hari ini, dan jumlah yang sedang praktik saat ini (bila > 0).
- Pintasan "Semua jadwal (N)" dan "Tersedia hari <Hari> (N)". Pintasan kedua menyaring dokter yang praktik hari ini.
- **Pencarian** teks pada nama, spesialis, sub-spesialis, dan ruang (tidak peka huruf besar), dengan tombol hapus.
- **Filter hari**: Semua hari, Senin sampai Sabtu.
- **Filter poli/spesialis**: daftarnya dibentuk dari nilai unik `specialty` di data, dengan opsi Semua.
- Filter yang aktif ditampilkan dan bisa dihapus satu per satu. Ada tombol **Reset filter**.
- Tampilkan jumlah hasil, contoh "Menampilkan 12 dokter · Hari Senin · Poli Anak".
- Hasil diurutkan menurut peringkat status (lihat Logika jadwal) dengan hari terpilih.
- Bila hasil kosong: pesan dan tombol reset semua filter.
- Per dokter:
  - foto, dengan cadangan **inisial** bila foto kosong atau gagal dimuat. Inisial = dua huruf awal dari nama tanpa gelar depan `dr.`/`drg.`/`psi.`;
  - nama, spesialis, dan sub-spesialis;
  - label status dan keterangan detail;
  - penanda **One Stop Service** bila `subSpecialty` mengandung teks itu;
  - hari praktik, dengan hari aktif (hari terpilih, atau hari ini) ditandai;
  - jam praktik: teks `time` utuh, ditambah jam khusus hari aktif bila berbeda;
  - ruang;
  - aksi **Daftar antrean** ke `/pendaftaran`.

**Mode poster resmi**
- Filter hari: Semua, Senin sampai Sabtu.
- Poster dari `CONTENT.md` → Poster jadwal resmi, ditampilkan dengan judul, keterangan poli, dan penanda hari, serta catatan tanggal pembaruan.
- Klik poster membuka **tampilan penuh** (dialog) dengan judul, keterangan, gambar ukuran penuh, link "Buka di tab baru / Unduh", dan tombol tutup.

### Berita `/berita`
- Judul dan pengantar.
- Filter: Semua, Berita, Pengumuman.
- Berita terbit diurutkan menurut tanggal (terbaru dulu).
- Keadaan "Memuat berita…" dan keadaan kosong ("Belum ada berita/pengumuman.").
- Per berita (link asli ke `/berita/<id>-<slug>`):
  - sampul;
  - penanda bila ada video;
  - kategori dan tanggal (format Indonesia, WIB);
  - judul dan ringkasan.
- **Sampul berita**: `image`, atau foto galeri pertama, atau thumbnail YouTube bila berita hanya punya video YouTube. Bila tidak ada sama sekali, tampilkan placeholder. Gambar yang gagal dimuat disembunyikan.

### Detail berita `/berita/<id>-<slug>`
- Breadcrumb: Beranda › Berita › judul.
- Kategori, judul, tanggal (elemen `<time datetime>`), dan ringkasan.
- Media utama: **video embed** bila `videoUrl` dikenali (rasio 9:16 untuk reel/shorts/TikTok, 16:9 untuk YouTube biasa) ditambah link "Buka di <platform>". Bila tidak ada video, tampilkan gambar sampul.
- Isi (`body`) berupa teks biasa dengan baris baru dipertahankan. Jangan render sebagai HTML.
- **Galeri foto** (`images`) dengan judul "Galeri foto (n)". Klik foto membuka **lightbox**:
  - tombol sebelumnya/berikutnya dan penghitung "n / total";
  - tombol panah kiri/kanan berpindah foto dan Esc menutup;
  - klik di luar foto menutup.
- Link kembali "Semua berita".
- **Berita lainnya**: 3 berita lain terbaru.

### Pendaftaran `/pendaftaran`
Pendaftaran berobat dilakukan lewat aplikasi **Mobile JKN**. Isi lengkapnya ada di `CONTENT.md` → Pendaftaran online.

- Aksi utama **"Reservasi melalui Mobile JKN"**:
  - **Android**: buka deep link intent. Bila setelah sekitar 1,8 detik halaman masih aktif, arahkan ke Google Play.
  - **iOS**: buka `mobilejkn://`. Bila setelah sekitar 1,8 detik halaman masih aktif, arahkan ke App Store.
  - **Desktop**: buka dialog "Akses Mobile JKN di smartphone" berisi **QR code asli** yang bisa dipindai (mengarah ke link toko aplikasi, atau halaman yang mendeteksi OS), link Google Play, link App Store, link portal BPJS, dan tombol "Saya mengerti".
- Catatan penting bahwa tombol hanya membuka aplikasi, bukan reservasi otomatis.
- Penjelasan alur: website ke tombol ke aplikasi. Bila aplikasi terpasang, aplikasi terbuka. Bila belum, pengguna diarahkan ke toko aplikasi. Setelah itu pasien menyelesaikan pendaftaran di aplikasi.
- **Alur 7 langkah**. Langkah bisa dipilih untuk melihat detailnya, dan ada tombol "Langkah selanjutnya" (setelah langkah 7 kembali ke langkah 1). Semua langkah juga terbaca tanpa interaksi, misalnya untuk pembaca layar atau saat dicetak.
- **Hal yang perlu diperhatikan** (5 poin).
- **Bantuan**: telepon petugas (`tel:`) dan hotline IGD (membuka panel IGD).

### Tentang `/tentang`
Semua isi ada di `CONTENT.md` → Tentang kami:
- pengantar;
- motto;
- profil dan sambutan Kepala Rumah Sakit (foto, pangkat, nama, jabatan, isi sambutan);
- tentang kami dan sorotan (Akreditasi Paripurna, One Stop Service);
- foto gedung;
- visi, misi (5 butir, berurutan);
- tata nilai S.I.A.G.A;
- lokasi: alamat lengkap, embed peta, panduan kedatangan (gerbang, telepon, email, jam operasional), serta link "Buka di Google Maps" dan "Mulai navigasi".

## Logika jadwal dokter (WIB)

Dipakai di Beranda, halaman Jadwal Dokter, dan CMS. Format teks `time` dijelaskan di `BACKEND.md` → doctors.

**Jam praktik untuk satu hari**: bila hari itu tidak ada di `days`, hasilnya tidak ada jam. Bila ada, cari segmen `time` yang awalan harinya mencakup hari itu dan ambil rentang jamnya. Bila tidak ada segmen yang cocok, baca seluruh teks. `Selesai` berarti 21:00.

**Status** (input: dokter, hari terpilih atau "Semua", waktu sekarang WIB). Diperiksa berurutan, aturan pertama yang cocok dipakai:

| # | Kondisi | state | Label | Keterangan detail |
|---|---|---|---|---|
| 1 | `status = "Penuh"` | `full` | Kuota Penuh | Kuota antrean hari ini penuh |
| 2 | Hari terpilih ≠ Semua dan ≠ hari ini, dan dokter praktik di hari itu | `scheduled_day` | Tersedia • Hari <Hari> | jam hari itu + " WIB" |
| 3 | Hari ini tidak ada di `days` | `off_today` | Tidak Praktik Hari Ini | "Praktik: <daftar hari>" |
| 4 | Praktik hari ini, tapi jamnya tidak terbaca | `upcoming_today` | Tersedia Hari Ini | teks `time` |
| 5 | Jam sekarang di dalam salah satu rentang (batas awal dan akhir ikut dihitung) | `practicing_now` | Tersedia • Sedang Praktik | "Hari <Hari>: <jam> WIB" |
| 6 | Masih ada rentang yang belum mulai | `upcoming_today` | Tersedia Hari Ini | "Mulai pukul <rentang berikutnya> WIB" |
| 7 | Semua rentang hari ini sudah lewat | `finished_today` | Selesai Praktik Hari Ini | "Sesi <jam> WIB telah selesai" |

- Bila hari terpilih ≠ hari ini tapi dokter tidak praktik di hari itu, status dihitung dari hari ini (aturan 3 dan seterusnya).
- Beberapa rentang dalam sehari ditulis digabung dengan " & ".
- "Praktik hari ini" berarti hari ini ada di `days` dan status bukan `full` atau `finished_today`. Definisi ini dipakai untuk penghitung "tersedia hari ini" dan pintasan filter.
- **Peringkat urutan**: `practicing_now` (0), `upcoming_today` (1), `scheduled_day` (2), `finished_today` (3), `off_today` (4), `full` (5).
- Contoh uji, Jumat 4 Des 2026 pukul 18:16 WIB:
  - `days: [Senin..Jumat], time: "06:30 - 08:30 WIB"` → Selesai Praktik Hari Ini;
  - `days: [Rabu, Jumat], time: "19:00 - 21:00 WIB"` → Tersedia Hari Ini, mulai pukul 19:00 - 21:00 WIB;
  - `days: [Senin, Jumat, Sabtu], time: "Sen & Jum: 13:00 - 15:00 | Sab: 08:30 - 10:30 WIB"` → Selesai;
  - dokter yang sama di hari Sabtu pukul 09:00 → Sedang Praktik.

## Embed video berita

Link diubah menjadi URL embed **yang dibangun ulang dari ID** (link tempelan tidak pernah dipakai langsung sebagai `src`). Link yang tidak dikenali berarti tidak ada video.

| Platform | Link yang diterima | Embed | Rasio |
|---|---|---|---|
| YouTube | `youtube.com/watch?v=ID`, `youtu.be/ID`, `/shorts/ID`, `/embed/ID`, `/live/ID` (ID 11 karakter `[A-Za-z0-9_-]`) | `https://www.youtube-nocookie.com/embed/ID`, thumbnail `https://i.ytimg.com/vi/ID/hqdefault.jpg` | 9:16 untuk shorts, selain itu 16:9 |
| Instagram | `instagram.com/(<user>/)?(p\|reel\|reels\|tv)/KODE` | `https://www.instagram.com/<p\|reel\|tv>/KODE/embed/` | 9:16 |
| TikTok | `tiktok.com/@user/(video\|photo)/ID`, `/embed/v2/ID`, `/player/v1/ID` | `https://www.tiktok.com/player/v1/ID` | 9:16 |

Host `www.` dan `m.` diabaikan. Iframe diberi `title`, `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"`, `allowFullScreen`, `loading="lazy"`, dan `referrerPolicy="strict-origin-when-cross-origin"`.

## CMS admin `/admin`

Untuk petugas rumah sakit. Prioritasnya cepat dipakai berulang kali (memperbarui puluhan kamar atau dokter per hari), jelas, dan aman. Tidak diindeks (`noindex`).

### Masuk & sesi
- Saat dibuka, cek sesi (`GET /api/auth`) dan tampilkan keadaan memuat. Tanpa sesi, tampilkan form login (username, password) dengan keadaan sibuk dan pesan error dari API, termasuk pesan 429.
- Setelah login, tampilkan "Masuk sebagai <username>" dan tombol keluar.
- Bila sebuah aksi dibalas 401, kembali ke form login.

### Struktur
Lima bagian:
- Dokter & Jadwal;
- Layanan Medis;
- Fasilitas;
- Berita & Pengumuman;
- Ketersediaan Bed.

Setiap bagian menampilkan jumlah data, keadaan memuat, dan pesan error yang bisa ditutup.

### Daftar umum (layanan, fasilitas, berita)
- Pencarian, tombol tambah, ubah (membuka form), dan hapus **dengan konfirmasi** ("Hapus "<judul>"?").
- **Ubah urutan** naik/turun, disimpan lewat `action=reorder`.
- Per baris tampilkan judul dan subjudul:
  - layanan: kategori;
  - fasilitas: kategori · label;
  - berita: kategori · tanggal · **Terbit/Draf**.
- Keadaan kosong: "Belum ada data." atau "Tidak ada yang cocok."
- CMS memuat berita dengan `&all=1` agar draf ikut tampil.

### Form per bagian
Form dipakai untuk tambah dan ubah. Judulnya "Tambah <X>" atau "Ubah <X>", dengan tombol Batal dan Simpan (keadaan "Menyimpan…"). Error validasi ditampilkan di form. Simpan selalu mengirim item lengkap (PUT mengganti seluruh item).

| Bagian | Field (wajib = *) |
|---|---|
| Dokter | Nama lengkap & gelar*, Spesialis*, Sub-spesialis/keterangan, Nomor SIP, **Jadwal praktik*** (editor mingguan), Ruang/poli, Kuota hari ini (Tersedia/Penuh), Sisa kuota (≥0), Pengalaman tahun (≥0), Rating (0–5, langkah 0,1), Foto |
| Layanan | Nama*, Kategori (6 pilihan), Deskripsi*, Poin keunggulan (satu per baris) |
| Fasilitas | Nama*, Kategori (4 pilihan), Label singkat, Deskripsi*, Spesifikasi (satu per baris), Foto utama, Galeri slider |
| Berita | Judul*, Kategori (Berita/Pengumuman), Tanggal* (default hari ini), Ringkasan*, Link video, Gambar sampul, Foto galeri, Isi lengkap*, **Terbitkan di website** (default tidak) |
| Kamar (bed) | Ruang* (pilihan ruang standar), Nomor/nama kamar* (contoh 401, VIP 1, 406 (Isolasi)), Jumlah bed/inkubator* (1–100), Bed kosong saat dicek* (0–100, dibatasi ≤ jumlah bed) |

Nilai default item baru:
- dokter: rating 5, status Tersedia;
- layanan: kategori Rawat Jalan;
- fasilitas: kategori Diagnostik;
- berita: kategori Berita, tanggal hari ini, belum terbit;
- kamar: ruang pertama, 1 bed, 0 kosong.

### Daftar dokter (±50 dokter)
- Pencarian nama atau spesialis, filter spesialis, dan filter hari.
- Per baris:
  - foto kecil, nama, dan spesialis;
  - **strip mingguan** Senin sampai Minggu dengan singkatan yang tidak ambigu (Sn, Sl, Rb, Km, Jm, Sb, Mg). Hari praktik ditandai, hari ini ditandai khusus, dan tooltip berisi jam hari itu atau "libur". Strip diberi `aria-label="Jadwal mingguan"`;
  - label status hari ini (logika jadwal);
  - aksi naik/turun, ubah, dan hapus.
- Bila tidak ada yang cocok, tampilkan pesan dan link "Hapus filter".

### Editor jadwal praktik
Menulis field `days` dan `time` sekaligus, dengan format dari `BACKEND.md`.
- Per hari (Senin sampai Minggu): sakelar praktik/libur, lalu jam mulai dan jam selesai (input waktu, langkah 5 menit).
- Validasi: jam selesai harus setelah jam mulai ("Jam selesai harus setelah mulai").
- Hari yang baru dinyalakan menyalin jam dari hari praktik terdekat sebelumnya (atau sesudahnya).
- Tombol **"Samakan jam semua hari"**.
- Teks hasil disusun otomatis dengan aturan penggabungan hari (lihat `BACKEND.md`) dan dipratinjau sebagai "Di website: <teks>".
- **Mode tulis manual** untuk jadwal yang tidak bisa dibuat dengan grid, misalnya `08:00 - Selesai` atau dua sesi sehari. Mode ini aktif otomatis bila teks lama tidak bisa dibaca grid.
- Validasi simpan: minimal satu hari praktik dengan jamnya ("Isi jadwal praktik: minimal satu hari dengan jamnya.").

### Field gambar, galeri, dan video
- **Gambar tunggal**: upload file atau tempel URL, dengan pratinjau dan tombol hapus.
- **Galeri**: pilih banyak file sekaligus, dengan progres per file dan pesan error per file. Bisa menambah foto lewat URL (tombol atau Enter) dan menghapus tiap foto (`aria-label="Hapus foto n"`).
- Semua upload **dikompres di browser** sebelum dikirim (lihat `BACKEND.md` → Upload gambar).
- Bila link video ditempel di field gambar atau galeri, link itu dipindahkan ke field video dan muncul pemberitahuan: "Itu link video, jadi dipindahkan ke kolom "Link video". Kolom gambar hanya untuk foto."
- **Field video**:
  - dicek saat diketik, lalu tampilkan "Video <platform> terdeteksi." dengan pratinjau embed;
  - untuk Instagram/TikTok tambahkan keterangan bahwa sampul diambil otomatis saat disimpan bila gambar sampul kosong;
  - link yang tidak dikenali menggagalkan simpan dengan pesan "Link video tidak dikenali. Pakai link lengkap post/reel Instagram, video YouTube, atau video TikTok."
- **Saat menyimpan berita**:
  - link video di field gambar dibuang dari daftar foto. Link pertama dipakai sebagai video bila field video kosong;
  - bila ada video Instagram/TikTok dan sampul kosong, ambil sampul lewat `/api/video-thumb`, kompres, lalu upload. Bila gagal, simpan tanpa sampul;
  - video YouTube tidak perlu sampul tersimpan karena thumbnail dimuat langsung.

### Papan ketersediaan bed (71 kamar, diperbarui berkali-kali per hari)
- **Tab per ruang**: ruang standar lebih dulu, lalu ruang tambahan dari SIMRS. Pencarian kamar (contoh "401").
- Per kamar:
  - nama kamar;
  - tombol **− / +** jumlah bed kosong (0 sampai total) yang **menyimpan sendiri tanpa membuka form**. Angka langsung berubah di layar. Request dikirim sekali setelah klik berhenti (sekitar 600 ms) dan hanya membawa nilai terakhir;
  - indikator menyimpan/tersimpan;
  - sumber data (SIMRS Khanza atau manual) dan waktu pembaruan (WIB);
  - aksi ubah dan hapus (dengan konfirmasi);
  - setelah tersimpan, ambil `updatedAt` dan `source` dari balasan server tanpa menimpa angka yang mungkin sudah diubah lagi.
- Tombol tambah kamar memakai form Kamar.
- Keadaan kosong: "Belum ada kamar di ruang ini." atau "Tidak ada kamar "<cari>"."
- Daftar ruang standar ada di `BACKEND.md` → beds.

## Perbaikan dari versi lama (wajib)

- Halaman Fasilitas **wajib membaca API**. Versi lama memakai data bawaan sehingga perubahan di CMS tidak tampil.
- QR code di dialog Mobile JKN versi desktop **wajib asli dan bisa dipindai**. Versi lama hanya ikon.
- Jangan membuat link ke konten yang tidak ada. Versi lama punya link "Hak & Kewajiban Pasien" tanpa isi.
- Semua angka (jumlah dokter, bed, praktik hari ini) dihitung dari data, tidak ditulis mati di kode.

## Checklist penerimaan

- [ ] `npm run build` (atau setara) lulus. Hasilnya statis dan bisa disajikan bersama `api/`.
- [ ] Semua 8 path publik bisa dibuka langsung (refresh di path itu), back/forward berfungsi, dan path asing memberi noindex.
- [ ] Title, description, dan canonical berubah per halaman dan per berita. JSON-LD Hospital ada di HTML awal. NewsArticle ada di detail berita.
- [ ] Beranda menampilkan bed per ruang dengan tingkat berbentuk teks, "Data tertunda" muncul setelah 2 jam, dan perubahan dari CMS tampil ≤ 30 detik tanpa reload.
- [ ] Status dokter benar untuk contoh uji di bagian Logika jadwal, dan berubah sendiri saat jam berganti.
- [ ] Filter jadwal (cari, hari, poli, tersedia hari ini, reset) dan mode poster dengan tampilan penuh berfungsi.
- [ ] Layanan dan fasilitas bisa difilter. Galeri fasilitas bisa dijeda dan dioperasikan dengan keyboard.
- [ ] Berita: filter, sampul cadangan, video embed 3 platform, galeri lightbox dengan keyboard, slug lama dialihkan, dan berita tidak ditemukan.
- [ ] Panel IGD bisa dibuka dari semua titik yang disebut, link `tel:` benar, dan Esc menutup.
- [ ] Tombol Mobile JKN berperilaku benar di Android, iOS, dan desktop (QR bisa dipindai).
- [ ] CMS:
  - [ ] login dan logout berjalan, pesan 401 dan 429 tampil;
  - [ ] CRUD dan ubah urutan di 5 bagian;
  - [ ] editor jadwal menghasilkan teks `time` yang terbaca logika jadwal;
  - [ ] upload terkompres ≤ 300 KB;
  - [ ] berita draf tidak tampil publik;
  - [ ] stepper bed tersimpan tanpa form.
- [ ] Lebar 360 px tanpa scroll horizontal. Keyboard penuh. Reduced motion dihormati. Tidak ada error di console.
