# RS Bhayangkara Tk. III Lemdiklat POLRI — Website & CMS

Website rumah sakit (beranda, layanan, fasilitas, jadwal dokter, berita, pendaftaran) dengan panel admin (CMS) di `/admin`.

- **Frontend:** React 19 + Vite 6 + Tailwind CSS 4 (SPA, URL per halaman lewat History API).
- **API:** Vercel Functions (TypeScript) di `api/`, kode bersama di `server/`.
- **Database:** Postgres (Neon, lewat Vercel Marketplace). Saat development lokal: PGlite (Postgres di dalam Node, tanpa instalasi).
- **Gambar upload:** Vercel Blob. Saat lokal: `public/uploads/`.

Status: **pre-production / live demo** di domain `*.vercel.app` (diberi `X-Robots-Tag: noindex` agar tidak diindeks Google).

## Struktur

| Path | Isi |
|---|---|
| `src/` | Aplikasi React (website + `src/admin` untuk CMS) |
| `api/content.ts` | CRUD konten: dokter, layanan, fasilitas, berita, bed |
| `api/auth.ts` | Login/logout CMS (sesi di database, cookie `HttpOnly; SameSite=Strict`) |
| `api/upload.ts` | Upload gambar JPG/PNG/WebP maks 300 KB (CMS mengompres otomatis) |
| `api/video-thumb.ts` | Ambil sampul post Instagram/TikTok untuk berita |
| `api/beds-sync.ts` | Endpoint sinkron ketersediaan bed dari SIMRS Khanza (`X-API-Key`) |
| `api/sitemap.ts` | `/sitemap.xml` (halaman + semua berita terbit) |
| `server/` | Database, sesi, skema tabel, validasi gambar |
| `data/seed.json` | Data awal: konten dari CMS website lama + jadwal dari PDF RS + data kamar hasil pendataan 4 Des 2026 |
| `scripts/db.ts` | Setup tabel, isi data awal, buat admin, buat API key |
| `scripts/khanza-beds-sync.php` | Dijalankan di jaringan RS: baca DB Khanza (read-only), kirim ringkasan bed ke `/api/beds-sync` |

## Development lokal

```bash
npm install
cp .env.example .env.local        # DATABASE_URL=pglite:./.data/pg
npm run db:setup                  # buat tabel + isi data awal
npm run db:admin -- admin         # buat admin (password ditanyakan, min 12 karakter)
npm run dev:api                   # API lokal di :8080 (terminal 1)
npm run dev                       # website di http://127.0.0.1:5173 (terminal 2), CMS di /admin
```

PGlite hanya bisa dibuka satu proses: hentikan `dev:api` sebelum menjalankan `db:*`.

## Deploy ke Vercel

1. Import repo ini di Vercel (framework: Vite; `vercel.json` sudah mengatur build, rewrite, dan header).
2. **Storage → Neon (Postgres)**: hubungkan ke project. Vercel menambahkan `DATABASE_URL`.
3. **Storage → Blob**: buat store, hubungkan ke project. Vercel menambahkan `BLOB_READ_WRITE_TOKEN`.
4. Dari komputer sendiri, isi database produksi (connection string Neon di `.env.production.local`, jangan di-commit):
   ```bash
   npx tsx --env-file=.env.production.local scripts/db.ts setup
   npx tsx --env-file=.env.production.local scripts/db.ts admin admin
   ```
5. Redeploy.

`db:setup` tidak menimpa tabel yang sudah berisi, jadi aman dijalankan ulang.

## Ketersediaan bed

- Data disimpan **per kamar** dan ditampilkan **per ruang** (Lantai 4, Lantai 5, Kebidanan, Flamboyan Depan, Flamboyan Belakang (Kelas 3), ICU / HCU / Isolasi, NICU, Perina). Daftar ruang ada di `BED_WARDS` (`src/admin/schemas.ts`).
- Petugas mengubah lewat CMS → Ketersediaan Bed, atau otomatis dari SIMRS Khanza:
  ```bash
  npx tsx --env-file=.env.production.local scripts/db.ts key simrs-khanza   # key tampil sekali
  ```
  Isi key dan URL `https://<project>.vercel.app/api/beds-sync` di `scripts/khanza-sync.config.php` (salin dari `.example`) di komputer RS, lalu jalankan `php scripts/khanza-beds-sync.php --dry-run` untuk cek.
- Payload: `{"rooms":[{"code":"FLB-203","ward":"Flamboyan Belakang (Kelas 3)","name":"203","total":1,"available":0}]}`. Kamar dicocokkan lewat `code`.
- Website menandai "Data tertunda" bila tidak ada pembaruan lebih dari 2 jam.

## Keamanan

- Repo ini publik: **jangan commit** `.env*`, `scripts/khanza-sync.config.php`, password, atau API key. Semua rahasia ada di Environment Variables Vercel.
- Tidak ada password admin bawaan; admin dibuat lewat `scripts/db.ts admin`.
- Sinkron Khanza memakai user MySQL read-only dan hanya mengirim jumlah bed. Port MySQL Khanza tidak perlu dibuka ke internet. Tidak ada data pasien yang dikirim.
