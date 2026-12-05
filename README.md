# RS Bhayangkara Tk. III Lemdiklat POLRI: website & CMS

Website rumah sakit (beranda, layanan, fasilitas, jadwal dokter, berita, pendaftaran Mobile JKN, tentang) dengan panel admin (CMS) di `/admin`. Satu project Vercel: hasil build statis Vite plus Vercel Functions di `api/`.

- **Frontend:** React 19, React Router 8, Vite 8, CSS Modules. Output statis (SPA) dengan halaman prerender per path untuk title/meta.
- **API:** Vercel Functions (TypeScript) di `api/`, kode bersama di `server/`.
- **Database:** Postgres (Neon). Saat development lokal: PGlite (Postgres di dalam Node, tanpa instalasi).
- **Gambar upload:** Vercel Blob. Saat lokal: `public/uploads/`.

Dokumen lengkap ada di `docs/`: fitur wajib (`FRONTEND.md`), API (`BACKEND.md`), teks dan konstanta (`CONTENT.md`), serta rencana dan keputusan desain (`PLAN.md`).

## Struktur

| Path | Isi |
|---|---|
| `index.html`, `src/site/` | Website publik |
| `admin/index.html`, `src/admin/` | CMS di `/admin` |
| `src/lib/` | Logika bersama dengan uji: jadwal dokter (WIB), bed, embed video, slug, kompres gambar |
| `src/content/` | Teks statis dan meta halaman (dari `docs/CONTENT.md`) |
| `scripts/prerender.ts` | Setelah `vite build`: tulis `dist/<halaman>.html` dengan title/description/canonical masing-masing |
| `api/content.ts` | CRUD konten: dokter, layanan, fasilitas, berita, bed |
| `api/auth.ts` | Login/logout CMS (sesi di database, cookie `HttpOnly; SameSite=Strict`) |
| `api/upload.ts` | Upload gambar JPG/PNG/WebP maks 300 KB (CMS mengompres di browser) |
| `api/video-thumb.ts` | Ambil sampul post Instagram/TikTok untuk berita |
| `api/beds-sync.ts` | Sinkron ketersediaan bed dari SIMRS Khanza (`X-API-Key`) |
| `api/sitemap.ts` | `/sitemap.xml` (halaman + semua berita terbit) |
| `server/` | Database, sesi, skema tabel, validasi gambar |
| `data/seed.json` | Data awal untuk `db:setup` |
| `scripts/db.ts` | Setup tabel, isi data awal, buat admin, buat API key |
| `scripts/dev-api.ts` | Server API lokal (port 8080) |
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

- PGlite hanya bisa dibuka satu proses: hentikan `dev:api` sebelum menjalankan `db:*`.
- API di port lain: `PORT=8090 npm run dev:api`, lalu `API_ORIGIN=http://127.0.0.1:8090 npm run dev`.
- `npm run build` menjalankan typecheck (frontend dan API), build Vite, lalu prerender. `npm test` menjalankan uji Vitest.

## Deploy ke Vercel

`vercel.json` mengatur build (`npm run build` ke `dist`), rewrite (`/sitemap.xml`, `/admin`, fallback SPA), header keamanan, dan region `sin1`. Env yang dibutuhkan: `DATABASE_URL` (Neon), `BLOB_READ_WRITE_TOKEN` (Vercel Blob), `SITE_URL` (opsional).

Isi database produksi dari komputer sendiri (connection string di `.env.production.local`, jangan di-commit):

```bash
npx tsx --env-file=.env.production.local scripts/db.ts setup
npx tsx --env-file=.env.production.local scripts/db.ts admin admin
```

`db:setup` tidak menimpa tabel yang sudah berisi.

## Ketersediaan bed

- Data disimpan **per kamar** dan dikelompokkan **per ruang**. Di Beranda ruang dikelompokkan lagi per jenis perawatan (Rawat inap umum, Ibu & bayi, Intensif & isolasi); pemetaannya ada di `BED_GROUPS` (`src/content/site.ts`). Ruang yang belum dipetakan tampil di "Ruang lain".
- Petugas mengubah lewat CMS → Ketersediaan Bed, atau otomatis dari SIMRS Khanza:
  ```bash
  npx tsx --env-file=.env.production.local scripts/db.ts key simrs-khanza   # key tampil sekali
  ```
  Isi key dan URL `https://<domain>/api/beds-sync` di `scripts/khanza-sync.config.php` (salin dari `.example`) di komputer RS, lalu jalankan `php scripts/khanza-beds-sync.php --dry-run` untuk cek.
- Website menandai "Data tertunda" bila tidak ada pembaruan lebih dari 2 jam.

## Keamanan

- Repo ini publik: **jangan commit** `.env*`, `scripts/khanza-sync.config.php`, password, atau API key. Semua rahasia ada di Environment Variables Vercel.
- Tidak ada password admin bawaan; admin dibuat lewat `scripts/db.ts admin`.
- Sinkron Khanza memakai user MySQL read-only dan hanya mengirim jumlah bed. Tidak ada data pasien yang dikirim.
