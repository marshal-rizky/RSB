# Rencana frontend RSB

Arah yang dipilih: **editorial yang hangat** (pelajaran dari Mayo Clinic dan One Medical), ditambah **pola NHS untuk kegawatdaruratan**, dengan identitas Polri yang terkendali.

## 1. Pijakan desain

Warna dan bentuk diambil dari dunia RS ini sendiri, bukan dari template:

- **Fasad gedung**: panel komposit warna pasir dan dinding batu.
- **Kanopi IGD**: rangka merah dan papan LED "IGD 24 JAM MELAYANI BPJS DAN UMUM". Di gedung, merah hanya menandai pintu IGD. Di website, aturannya sama: **merah hanya untuk darurat**.
- **Lambang Lemdiklat**: maroon, coklat tua, dan pinggiran emas.

Revisi dari rekomendasi awal: "latar putih gading + serif" itu ciri umum desain buatan AI. Karena itu latar halaman diganti **putih**, dan warna pasir dipakai sebagai **blok padat** seperti panel fasad, bukan sebagai warna latar.

## 2. Token

### Warna

| Nama | Hex | Peran |
|---|---|---|
| Putih | `#FFFFFF` | Latar halaman |
| Pasir | `#E8DCC4` | Blok struktural: papan "Hari ini", footer, pita kategori |
| Tinta | `#2A211E` | Teks utama (coklat tua dari lambang, bukan hitam kebiruan) |
| Maroon | `#8A1C22` | Warna merek: tombol utama, link, nav aktif |
| Merah IGD | `#C8131B` | **Hanya** untuk IGD, darurat, dan triase level 1 |
| Emas | `#D9A62E` | Aksen kecil di atas latar gelap: ring fokus, garis lambang. Tidak pernah untuk teks di atas putih |

Warna status selalu ditemani teks: Tersedia `#1E6B45`, Hampir penuh `#8A5300`, Penuh memakai maroon. Teks sekunder memakai `#5E5550`.

Kontras (WCAG):
- Tinta di atas putih 15,7, tinta di atas pasir 11,6.
- Maroon di atas putih 9,3, di atas pasir 6,8.
- Putih di atas merah IGD 5,9.
- Hijau di atas pasir 4,8, amber di atas pasir 4,7.
- Teks sekunder di atas putih 7,3, di atas pasir 5,4.

Semua pasangan teks lolos AA.

### Tipografi

- **Literata** (serif, variable): judul dan angka besar di papan live. Dirancang untuk bacaan panjang, kokoh, dan tidak bergaya "tren". Judul memakai weight 600 dengan tracking sedikit rapat.
- **Public Sans** (sans, variable): semua teks isi, UI, dan seluruh CMS. Huruf ini lahir dari desain sistem pemerintah, jadi cocok untuk institusi publik. Angka memakai `tabular-nums` untuk jam dan jumlah, tanpa font monospace.
- Skala tipe (rasio 1,25, dasar 17 px): 17 / 21 / 27 / 33 / 42 / 52.
- Isi teks maksimal 68 karakter per baris. Line-height 1,6 untuk sans dan 1,65 untuk serif.
- Huruf dipasang lokal lewat `@fontsource-variable`, tanpa memanggil Google Fonts.

### Bentuk

- Radius mengikuti hierarki:
  - 0 untuk pita struktural (seperti panel fasad);
  - 6 px untuk tombol dan input;
  - 12 px hanya untuk foto dan dialog.
- Tidak ada bayangan dekoratif. Kedalaman cukup dari blok warna dan garis 1 px.

### Aturan yang dihindari

- Label huruf kapital di atas setiap judul.
- String meta yang dipisah titik tengah (kecuali contoh teks yang memang diminta spec).
- Panah `→` di setiap link.
- Satu kata diberi warna atau miring di dalam judul.
- Kartu seragam di semua bagian.
- Gradasi.
- Animasi muncul di setiap section.

## 3. Elemen pembeda: papan "Hari ini di RSB"

Satu tempat untuk keberanian visual. Papan ini berupa blok pasir di Beranda yang **menulis keadaan live sebagai kalimat**, bukan deretan angka statistik:

> Jumat, 4 Desember 2026, pukul 18.16 WIB.
> **3 dokter** sedang praktik, **9** lagi mulai nanti.
> **34 bed kosong** dari 112, di 8 ruang. Diperbarui 18.10 WIB.
> **IGD buka 24 jam.** (021) 723-3333

- Angka ditulis dengan Literata besar dan dihitung dari data.
- Isi papan diperbarui saat polling (bed tiap 30 detik, status jadwal tiap 60 detik).
- Ini satu-satunya animasi otomatis: angka yang berubah di-highlight singkat. Animasi ini mati bila reduced motion aktif.
- Bila data bed tidak ada, baris bed tidak muncul. Bila data tertunda, kalimatnya berubah menjadi "Data tertunda, terakhir 4 Desember 2026 pukul 09.00 WIB".

## 4. Struktur Beranda

Desktop:

```
┌─ pita IGD (merah) ── IGD 24 jam   Telepon (021) 723-3333   110 ───────────────┐
├─ [lambang][lemdiklat] RS Bhayangkara Tk. III     Layanan Fasilitas Jadwal      │
│                       Lemdiklat POLRI            Berita Tentang [Daftar antrean]│
├────────────────────────────────────────────────────────────────────────────────┤
│ RS Bhayangkara Tk. III            ┌──────── papan pasir ─────────────────────┐ │
│ Lemdiklat POLRI  (H1 serif)       │ Jumat, 4 Desember 2026, 18.16 WIB.       │ │
│ "Melayani dengan Peduli dan       │ 3 dokter sedang praktik, 9 mulai nanti.  │ │
│  Sepenuh Hati"                    │ 34 bed kosong dari 112, di 8 ruang.      │ │
│ [Daftar antrean]  [IGD 24 jam]    │ IGD buka 24 jam.                         │ │
│ [Cari dokter atau spesialis    ]  └──────────────────────────────────────────┘ │
├─ foto gedung lebar (crop kanopi merah dan papan LED IGD) ──────────────────────┤
│ Akses cepat: Jadwal dokter / Antrean online / Medical check up / Diagnostik / IGD│
│ Ringkasan: IGD 24/7, Akreditasi Paripurna (KARS), N dokter spesialis (dari data)│
│ Dokter praktik hari ini (maks 6, urut status)                [Semua jadwal (N)] │
│ Ketersediaan tempat tidur #bed (per ruang, bisa dibuka)                         │
│ Layanan (8 nama)                       Berita terbaru (3)                       │
│ Lokasi + peta                          Penjamin & mitra                         │
└─ footer pasir: 4 kelompok + hak cipta ─────────────────────────────────────────┘
```

Mobile (360 px): pita IGD menyusut menjadi satu tombol telepon. Papan "Hari ini" langsung di bawah judul. Navigasi bawah berisi 5 tujuan dengan IGD di tengah berwarna merah. Konten diberi padding bawah agar tidak tertutup navigasi.

- **Perataan**: semua konten rata kiri dalam grid 12 kolom (maks 1200 px). Tidak ada judul yang dibuat rata tengah.
- **Halaman lain**: memakai pola yang sama. Judul serif rata kiri, pengantar maksimal 2 kalimat, filter berupa chip dengan jumlah item, lalu isi.
- **Panel IGD**: memakai pola *care card* NHS. Tiap level triase punya judul berisi aksi dan teks level, jadi tidak bergantung pada warna.
- **CMS**: Public Sans saja, padat, tabel dan baris. Warna merek dipakai sedikit. Prioritasnya kecepatan dan keyboard.

## 5. Stack

| Bagian | Pilihan | Alasan |
|---|---|---|
| Build | Vite (Rolldown) multi-page: `index.html` (website) + `admin/index.html` (CMS) | Output statis. Dua entry agar bundle CMS tidak terbawa ke website publik |
| UI | React 19 + TypeScript | Ekosistem untuk dialog, form, dan state yang cukup kompleks di CMS |
| Routing | React Router, mode data (`createBrowserRouter`) | `<ScrollRestoration>` untuk gulir ke atas, `NavLink` otomatis memberi `aria-current="page"` |
| Gaya | CSS biasa: token di custom properties + CSS Modules | Tokennya kecil. Tidak perlu Tailwind |
| QR | `qrcode.react` (`QRCodeSVG`, `level="M"`, `marginSize={4}`) | QR asli dan bisa dipindai, sesuai spec |
| Ikon | `lucide-react` | Memetakan field `icon` layanan |
| Font | `@fontsource-variable/literata`, `@fontsource-variable/public-sans` | Dipasang lokal |
| Kompres gambar | Canvas bawaan browser (`createImageBitmap` + `toBlob`) | Tanpa library tambahan |
| Uji | Vitest untuk logika murni, Playwright MCP untuk cek visual 360 px dan desktop | |

**SEO tanpa server**: skrip setelah build menyalin `dist/index.html` ke `dist/<path>/index.html` untuk 7 halaman, masing-masing dengan title, description, canonical, og, dan robots yang sudah benar. Crawler langsung mendapat meta yang tepat tanpa menjalankan JS. Detail berita dan path asing tetap diatur lewat JS saat runtime.

## 6. Struktur folder

```
frontend/
  index.html            entry website (meta statis + JSON-LD Hospital)
  admin/index.html      entry CMS (noindex)
  scripts/prerender.ts  salin index.html per halaman dengan meta masing-masing
  src/
    lib/        api.ts, schedule.ts, beds.ts, video.ts, slug.ts, time.ts (WIB), image.ts
    content/    konstanta dari CONTENT.md (kontak, triase, langkah JKN, meta, poster)
    site/       layout, halaman, komponen website
    admin/      layout, bagian CMS, editor jadwal, papan bed, field gambar/video
    styles/     tokens.css, base.css
  vercel.json   rewrite + header keamanan
```

## 7. Urutan kerja

1. **Fondasi**: scaffold Vite, token, font, router, proxy, `vercel.json`, prerender meta.
2. **Logika + uji**:
   - `schedule.ts` (status 7 aturan, peringkat, parser `time`);
   - `beds.ts`, `video.ts`, `slug.ts`, `time.ts`.
   Uji memakai contoh dari spec (Jumat 4 Des 2026, 18.16 WIB).
3. **Kerangka website**: header, pita IGD, navigasi bawah, footer, panel IGD (dialog yang dapat diakses).
4. **Beranda**, termasuk papan "Hari ini" dan widget bed.
5. **Halaman**: Jadwal Dokter (daftar + poster), Layanan, Fasilitas (galeri), Berita + detail (embed, lightbox, JSON-LD), Pendaftaran (Mobile JKN + QR), Tentang.
6. **CMS**:
   - login dan sesi;
   - daftar umum, form, dan reorder;
   - daftar dokter dengan editor jadwal;
   - field gambar, galeri, video, dan kompres;
   - papan bed dengan stepper.
7. **Verifikasi**: `npm run build`, uji Vitest, cek checklist penerimaan satu per satu, screenshot 360 px dan desktop, keyboard, reduced motion, console bersih.

Backend tidak perlu diubah, karena path halaman sama dengan `PAGES` di `backend/api/sitemap.ts`.

## 8. Status (5 Desember 2026)

Tahap 1 sampai 7 selesai. Hasil verifikasi pada build produksi (`vite preview`):

- `npm run build` lulus (typecheck, 2 entry, 6 halaman prerender). `npx vitest run`: 40 uji lulus, termasuk contoh uji jadwal dari FRONTEND.md.
- Sepuluh path (8 path publik, `/admin`, dan path asing) terbuka langsung dengan head yang benar. Path asing mendapat `noindex`. Back/forward memulihkan posisi gulir.
- axe-core (WCAG 2.2 AA): 0 pelanggaran di 8 halaman publik, panel IGD, dialog QR, login CMS, daftar dokter, form dokter, form berita, dan papan bed.
- Lebar 360 px tanpa scroll horizontal di semua halaman publik dan CMS. Tidak ada error console dari kode situs.
- Keyboard: link "Langsung ke konten", indikator fokus di setiap elemen, fokus tertahan di dalam dialog, Esc menutup, dan fokus kembali ke pemicu.
- Reduced motion: galeri tidak berputar, tombol Jeda tidak tampil, dan sorotan angka live mati.
- CMS: CRUD dan reorder di 5 bagian, editor jadwal, kompresi upload (20,6 MB menjadi 278 KB), draf tidak publik, stepper bed (satu PUT per rentetan klik), dan perubahan tampil di Beranda dalam 30 detik.

Belum teruji di lingkungan ini:

- Tombol Mobile JKN di ponsel Android dan iOS sungguhan (membuka aplikasi lalu jatuh ke toko aplikasi).
- Pengambilan sampul Instagram/TikTok yang berhasil (butuh link post publik asli). Jalur gagalnya sudah teruji: berita tersimpan tanpa sampul.
- Deploy Vercel. `frontend/vercel.json` sudah berisi rewrite dan header, tapi penggabungan dengan `api/` backend dilakukan saat deploy (BACKEND.md, "Deploy ke Vercel").


### Perubahan dari spec atas keputusan pemilik

- **Kategori fasilitas** (5 Des 2026): 4 kategori FRONTEND.md diganti tepat 2 jenis yang tidak akan bertambah: **Penunjang** (alat dan layanan medis) dan **Umum** (kenyamanan seperti kantin, AC, TV, kamar VIP). Keduanya memakai kartu yang sama (galeri, label, spesifikasi); tombol "Konsultasi / jadwalkan pemeriksaan" hanya di Penunjang. Pemilihnya dirancang khusus untuk dua pilihan: sakelar dua sisi di website (tanpa "Semua") dan dua pilihan radio di CMS. Kategori lain yang tersisa dianggap Penunjang. Data lama: CT-Scan, Lab Forensik, IGD menjadi Penunjang; Ruang Rawat Inap VVIP menjadi Umum. `backend/data/seed.json` ikut diubah (hanya blok `facilities`).
- **Widget ketersediaan tempat tidur** (6 Des 2026, dipilih dari lab desain varian A + B): Beranda menampilkan satu kartu per jenis perawatan (Rawat inap umum, Ibu & bayi, Intensif & isolasi, lalu "Ruang lain" untuk ruang yang belum dipetakan) dengan status, jumlah kosong, dan daftar ruang. Tombol "Lihat ruang & kamar" membuka dialog berisi ubin ruang berwarna mencolok sesuai tingkat (tetap dengan teks dan bentuk) dan daftar kamar ruang yang dipilih. Filter "Hanya yang kosong" aktif secara default. Tidak ada progress bar. Pemetaan ruang ke jenis perawatan ada di `BED_GROUPS` (`frontend/src/content/site.ts`) dan perlu dikonfirmasi RS.
- **Kelas kamar** (6 Des 2026): hierarki rawat inap → lantai (ruang) → kelas → nomor kamar. Kelas 1A (1 bed per kamar), 1B (2), Kelas 2 (3), Kelas 3 (4), VIP (1). Disimpan di kolom baru `beds.kelas` (backend berubah: kolom, normalisasi, dan sinkron SIMRS mempertahankan kelas). Kartu Beranda menampilkan kosong per kelas bila kelas sudah diisi (selain itu per ruang); detail menampilkan kamar per kelas. Di CMS, memilih kelas mengisi jumlah bed sesuai kelasnya. Database production perlu migrasi `ALTER TABLE` sebelum kode ini dipakai untuk menyimpan bed.
