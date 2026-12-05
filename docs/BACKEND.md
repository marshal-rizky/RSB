# Backend: API & data

Backend **sudah jadi dan berjalan** di folder `backend/`. Frontend cukup memakai API di bawah ini. Kode backend hanya diubah kalau ada fitur yang benar-benar butuh perubahan (misalnya rute halaman berubah, lihat bagian sitemap).

- Runtime: Vercel Functions (TypeScript, Web `Request`/`Response`) di `backend/api/*.ts`. Kode bersama ada di `backend/server/`.
- Database: Postgres. Di lokal memakai PGlite (Postgres di dalam Node, tanpa instalasi), di produksi memakai Neon.
- Gambar upload: Vercel Blob di produksi, `backend/public/uploads/` di lokal.

## Menjalankan di lokal

```bash
cd backend
npm install                 # sudah dijalankan
npm run dev:api             # API di http://127.0.0.1:8080 (PORT=8090 npm run dev:api untuk port lain)
```

- Database lokal sudah diisi dari `data/seed.json`: 45 dokter, 24 layanan, 4 fasilitas, 2 berita, dan 71 kamar.
- Admin CMS lokal: username `admin`. Password diatur pemilik proyek.
- PGlite hanya bisa dibuka satu proses. Hentikan `dev:api` sebelum menjalankan perintah `db:*`.
- `npm run db:setup` membuat tabel dan mengisi data awal. Tabel yang sudah berisi tidak ditimpa.
- `npm run db:admin -- <username>` membuat admin atau mengganti passwordnya. Password ditanyakan, minimal 12 karakter. Semua sesi user itu ikut keluar.
- `npm run db:key -- <label>` membuat API key untuk sinkron SIMRS. Key hanya tampil sekali. `npm run db:key -- --revoke <label>` mencabutnya.
- `npm run typecheck` menjalankan pengecekan TypeScript.

## Aturan untuk frontend

- **Same-origin.** API tidak mengirim header CORS. Saat development, dev server frontend harus mem-proxy `/api` dan `/uploads` ke `http://127.0.0.1:8080`. Di produksi frontend dan API berada di satu domain.
- Semua respons berupa JSON dengan `Cache-Control: no-store`, kecuali `/api/video-thumb` (gambar) dan sitemap (XML).
- Error selalu berbentuk `{ "error": "<pesan bahasa Indonesia>", "details"?: [...] }`. Pesannya bisa langsung ditampilkan ke pengguna.
- Request yang mengubah data butuh sesi admin, yaitu cookie `rsb_cms` (`HttpOnly; SameSite=Strict`, berlaku 8 jam). Kirim request dengan `credentials: 'same-origin'`.
- **Setiap request selain GET ke `/api/content` dan `/api/auth` wajib membawa `Content-Type: application/json` dan body objek JSON**, termasuk DELETE (kirim `{}`). Tanpa itu server membalas 415. Aturan ini sengaja dibuat untuk memblokir form lintas situs.
- Respons 401 berarti belum login atau sesi habis. Arahkan admin ke layar login.

## Endpoint

| Method & path | Akses | Fungsi |
|---|---|---|
| `GET /api/auth` | publik | `{ user: {id, username} \| null }`, untuk cek sesi |
| `POST /api/auth` `{action:"login", username, password}` | publik | `{ user }` + cookie sesi |
| `POST /api/auth` `{action:"logout"}` | publik | `{ ok: true }`, sesi dihapus |
| `GET /api/content?type=<type>` | publik | daftar item, urut sesuai `sort_order` |
| `GET /api/content?type=news&all=1` | admin | berita termasuk draf (tanpa sesi admin: hanya yang terbit) |
| `POST /api/content?type=<type>` | admin | buat item, balas item baru (201) |
| `PUT /api/content?type=<type>&id=<id>` | admin | ganti item, balas item hasil simpan (404 bila tidak ada) |
| `DELETE /api/content?type=<type>&id=<id>` body `{}` | admin | `{ ok: true }` |
| `POST /api/content?type=<type>&action=reorder` `{ids:[...]}` | admin | simpan urutan: posisi ke-i mendapat `sort_order = i` |
| `POST /api/upload` multipart `file` | admin | `{ url }` (201) |
| `POST /api/video-thumb` `{url}` | admin | byte gambar sampul post Instagram/TikTok |
| `POST /api/beds-sync` header `X-API-Key` | SIMRS | sinkron bed dari SIMRS Khanza (bukan untuk frontend) |
| `GET /api/sitemap` | publik | sitemap XML (di produksi: `/sitemap.xml`) |

`<type>` adalah salah satu dari `doctors`, `services`, `facilities`, `news`, `beds`. Tipe lain dibalas 400.

### Login

- Username atau password salah: 401 `Username atau password salah`. Server sengaja menunda balasan sekitar 1 detik.
- Setelah 8 kali gagal dari IP yang sama dalam 15 menit: 429 `Terlalu banyak percobaan login. Coba lagi dalam 15 menit.` dengan header `Retry-After`.
- Tidak ada password bawaan. Admin dibuat lewat `npm run db:admin`.

### Membuat dan mengubah konten

- POST: id dibuat server dengan bentuk `<type>-<8 hex>`, contohnya `news-1a2b3c4d`. Item baru diletakkan di urutan terakhir.
- **PUT mengganti seluruh item.** Field yang tidak dikirim kembali ke nilai default, jadi selalu kirim item lengkap (ambil dari GET, ubah, lalu kirim).
- Bed yang disimpan lewat CMS otomatis mendapat `updatedAt` = sekarang dan `source = "cms"`.

### Upload gambar

- Hanya JPEG, PNG, atau WebP. Jenis file dicek dari isi file, bukan nama atau tipe kiriman browser.
- Maksimal **300 KB**. File lebih besar ditolak dengan 400 `Ukuran maksimal 300 KB`. **Frontend CMS wajib mengompres gambar di browser** sebelum upload: re-encode ke JPEG dengan sisi terpanjang maksimal 1600 px, turunkan kualitas lalu ukuran sampai muat. File yang sudah ≤ 300 KB dikirim apa adanya.
- Balasan berisi `url`. Di lokal bentuknya `/uploads/<tanggal>-<hex>.<ext>`, di produksi URL Vercel Blob. Simpan URL ini di field gambar.

### Sampul video Instagram/TikTok

- `POST /api/video-thumb` dengan body `{ "url": "<link post/reel/tv Instagram atau video TikTok>" }` mengembalikan **byte gambar**, bukan JSON. Link lain dibalas 400.
- Instagram dan TikTok tidak punya URL thumbnail publik yang awet. Karena itu CMS mengambil sampul ini, mengompresnya, lalu mengunggahnya lewat `/api/upload` dan memakai URL hasil upload sebagai `image` berita.
- Error: 400 untuk link tidak dikenali, 404 untuk post privat atau dihapus, 502 bila sumber gagal diunduh. Error tetap berbentuk JSON.

## Bentuk data

Semua field selalu ada di respons GET. List dikirim sebagai array.

### `doctors`
| Field | Tipe | Catatan |
|---|---|---|
| `id` | string | |
| `name` | string | nama lengkap dan gelar, contoh `dr. PRIYO, Sp.JP` |
| `specialty` | string | contoh `Spesialis Jantung & Pembuluh Darah`. Ada 16 nilai berbeda di data awal |
| `subSpecialty` | string | keterangan tambahan. Bila berisi `One Stop Service`, dokter ini bagian layanan One Stop Service |
| `sipNumber` | string | nomor SIP |
| `days` | string[] | nama hari: `Senin`, `Selasa`, `Rabu`, `Kamis`, `Jumat`, `Sabtu`, `Minggu` |
| `time` | string | jam praktik dengan format di bawah |
| `room` | string | ruang atau poli, contoh `Poli Jantung (Lt. 1)` |
| `status` | `"Tersedia"` \| `"Penuh"` | `Penuh` berarti kuota antrean hari ini habis |
| `quotaLeft` | int | sisa kuota |
| `experienceYears` | int | pengalaman dalam tahun |
| `rating` | number | 0 sampai 5 |
| `image` | string | URL foto. Data awal memakai `/assets/images/doctors/<nama>.png` (ada di `frontend/public`). Bisa kosong |

**Format `time`** (dipakai juga oleh logika status praktik di frontend):

- Satu jam untuk semua hari praktik: `06:30 - 08:30 WIB`.
- Jam berbeda per hari: segmen dipisah `|`, tiap segmen diawali awalan hari lalu `:`. Contoh: `Sen: 13:00 - 16:00 | Sel & Kam: 14:30 - 17:30 WIB` atau `Sen - Jum: 15:00 - 17:00 | Sab: 08:00 - 10:00 WIB`.
- Awalan hari: `Sen`, `Sel`, `Rab`, `Kam`, `Jum`, `Sab`, `Min` (nama lengkap juga boleh). Beberapa hari digabung dengan `,`, `&`, atau `dan`. Rentang hari ditulis `Sen - Jum` atau `Sen s/d Jum`.
- Jam ditulis `HH:MM` atau `HH.MM`. Rentang jam ditulis `HH:MM - HH:MM`, atau `HH:MM - Selesai` yang dianggap selesai pukul 21:00. Satu segmen boleh berisi lebih dari satu rentang jam.
- Bila tidak ada segmen yang cocok untuk suatu hari, seluruh teks dibaca sebagai jam untuk hari itu.
- Akhiran `WIB` hanya tampilan. Semua jam adalah waktu Jakarta.
- Saat menyimpan, CMS menggabungkan hari yang jamnya sama: `Sen & Kam: 14:00 - 16:00 | Sab: 09:00 - 11:00 WIB`. Bila semua hari sama jamnya, cukup `09:00 - 11:00 WIB`. Penggabungan beberapa hari ditulis `Sen, Rab & Kam`.

### `services`
| Field | Tipe | Catatan |
|---|---|---|
| `id`, `name`, `description` | string | |
| `category` | string | `Kegawatdaruratan`, `Rawat Jalan`, `Preventif`, `Rawat Inap`, `Khusus`, atau `Terapis` |
| `icon` | string | nama ikon: `Activity`, `Ambulance`, `BedDouble`, `ClipboardCheck`, `ShieldCheck`, atau `Stethoscope` (default `Activity`). Tidak diedit di CMS. Frontend bebas memetakannya ke ikon apa pun atau mengabaikannya |
| `features` | string[] | poin keunggulan |

### `facilities`
| Field | Tipe | Catatan |
|---|---|---|
| `id`, `name`, `description` | string | |
| `category` | string | `Diagnostik`, `Rawat Inap`, `Kegawatdaruratan`, atau `Penunjang Medis` |
| `tag` | string | label singkat, contoh `Respon Cepat 24 Jam` |
| `specs` | string[] | spesifikasi atau keunggulan alat |
| `image` | string | foto utama |
| `images` | string[] | galeri. Bila kosong, pakai `image` saja |

### `news`
| Field | Tipe | Catatan |
|---|---|---|
| `id`, `title`, `summary` | string | id berbentuk `news-<hex>` |
| `category` | string | `Berita` atau `Pengumuman` |
| `date` | string | `YYYY-MM-DD`. Default hari ini |
| `body` | string | teks biasa. Baris baru berarti paragraf atau baris baru, bukan HTML |
| `image` | string | sampul, boleh kosong |
| `images` | string[] | foto galeri tambahan |
| `videoUrl` | string | link post Instagram, video YouTube, atau video TikTok. Boleh kosong |
| `published` | boolean | hanya berita terbit yang tampil di website dan sitemap |

### `beds`: satu item per kamar
| Field | Tipe | Catatan |
|---|---|---|
| `id` | string | dari SIMRS: `bed-<code huruf kecil>` |
| `code` | string | kode kamar (≤ 32). Kosong berarti dibuat dari nama ruang |
| `type` | string | **ruang** (bangsal) tempat kamar dikelompokkan, contoh `Lantai 4` |
| `room` | string | nomor atau nama kamar, contoh `401`, `VIP 1`, `406 (Isolasi)` |
| `kelas` | string | kelas kamar: `1A` (1 bed per kamar), `1B` (2), `2` (3), `3` (4), `VIP` (1), atau kosong untuk kamar tanpa kelas (ICU, NICU, Perina). Nilai lain disimpan kosong. Diisi lewat CMS; sinkron SIMRS tidak mengubahnya. Kolom ini ditambahkan 6 Des 2026 lewat `ALTER TABLE beds ADD COLUMN IF NOT EXISTS kelas` di `db:setup` |
| `total` | int | jumlah bed (inkubator untuk NICU/Perina), ≥ 0 |
| `available` | int | bed kosong. Server membatasi ke 0 sampai `total` |
| `percentage` | string | dihitung server, contoh `"50%"` |
| `source` | `"cms"` \| `"simrs"` | asal data terakhir |
| `updatedAt` | string | waktu ISO pembaruan terakhir |

Daftar ruang yang dipakai CMS (dari pendataan 4 Des 2026): `Lantai 4`, `Lantai 5`, `Kebidanan`, `Flamboyan Depan`, `Flamboyan Belakang (Kelas 3)`, `ICU / HCU / Isolasi`, `NICU`, `Perina`. SIMRS bisa mengirim ruang lain, dan frontend harus tetap menampilkannya.

## Sinkron bed dari SIMRS Khanza (`/api/beds-sync`)

Endpoint ini bukan untuk frontend. Dicatat di sini agar fiturnya tidak hilang.

- Header: `X-API-Key: <key dari npm run db:key>`. Key salah dibalas 401, ditunda 500 ms.
- Body: `{"rooms":[{"code":"FLB-203","ward":"Flamboyan Belakang (Kelas 3)","name":"203","total":1,"available":0}]}`. Berisi 1 sampai 200 kamar. Field `occupied` boleh dikirim sebagai ganti `available`, dan `kelas` diterima sebagai ganti `ward`.
- Kamar dicocokkan lewat `code` (upsert). Kamar yang tidak dikirim tetap menyimpan nilai terakhirnya.
- Data tidak valid dibalas 422 dengan `details` berisi daftar pesan per baris.
- Balasan sukses: `{ ok: true, updated: <jumlah>, updatedAt }`.
- `scripts/khanza-beds-sync.php` dijalankan di jaringan RS. Script ini membaca DB Khanza dengan user MySQL read-only dan hanya mengirim jumlah bed, **tanpa data pasien**. Konfigurasinya di `scripts/khanza-sync.config.php` (salin dari `.example`, jangan di-commit). `scripts/simulate-simrs.php` dipakai untuk uji lokal.
- Website menandai data bed sebagai tertunda bila tidak ada pembaruan selama lebih dari 2 jam (lihat FRONTEND.md).

## Sitemap

- `GET /api/sitemap` berisi halaman `/`, `/layanan`, `/fasilitas`, `/jadwal-dokter`, `/berita`, `/tentang`, `/pendaftaran`, ditambah setiap berita terbit di `/berita/<id>-<slug>` dengan `lastmod` = tanggal berita.
- Aturan slug: judul diubah ke huruf kecil, aksen dibuang (NFKD), setiap deret karakter selain `a-z0-9` diganti satu `-`, tanda `-` di awal dan akhir dibuang, dipotong 80 karakter, lalu `-` di akhir dibuang lagi. Frontend harus memakai aturan yang sama.
- Bila frontend memakai path halaman lain, ubah daftar `PAGES` di `backend/api/sitemap.ts`.
- Origin diambil dari env `SITE_URL`, atau dari origin request bila `SITE_URL` kosong.

## Tabel database

`users`, `sessions` (hash token, kedaluwarsa), `login_attempts` (throttle per IP), `api_keys` (hash key, bisa dicabut), dan satu tabel per tipe konten: `doctors`, `services`, `facilities`, `news`, `beds`. Setiap tabel konten punya `sort_order`, `created_at`, dan `updated_at`. Field list disimpan sebagai teks JSON. Skema lengkap ada di `backend/server/content.ts`.

## Deploy ke Vercel (nanti, setelah frontend jadi)

Frontend (hasil build statis) dan `api/` berada dalam **satu project Vercel**, jadi `api/`, `server/`, dan `package.json` backend digabung ke root project frontend.

- Env: `DATABASE_URL` (connection string Neon), `BLOB_READ_WRITE_TOKEN` (Vercel Blob), dan `SITE_URL` (opsional).
- Isi database produksi dari komputer sendiri: `npx tsx --env-file=.env.production.local scripts/db.ts setup`, lalu `... admin admin`.
- Rewrite yang dibutuhkan:
  - `/sitemap.xml` ke `/api/sitemap`;
  - `/admin` ke entry CMS;
  - semua path selain `api/`, `assets/`, dan `uploads/` ke entry website (fallback SPA).
- Header keamanan:
  - `X-Content-Type-Options: nosniff`;
  - `X-Frame-Options: SAMEORIGIN`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Strict-Transport-Security: max-age=15552000`;
  - `X-Robots-Tag: noindex, nofollow` untuk domain `*.vercel.app` (demo tidak diindeks).
- Region: `sin1`.

## Keamanan

- Jangan commit `.env*`, `scripts/khanza-sync.config.php`, password, atau API key.
- Tidak ada data pasien yang boleh masuk ke website atau database ini. Sinkron SIMRS hanya mengirim jumlah bed.
- Upload hanya untuk admin, dibatasi tipe dan ukurannya. `video-thumb` hanya mengambil dari domain Instagram/TikTok yang dibangun ulang dari ID post.
