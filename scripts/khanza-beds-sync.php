<?php
// Sinkron ketersediaan tempat tidur: DB SIMRS Khanza (lokal RS) -> website /api/beds-sync.
// Jalankan di jaringan RS (server Khanza / PC yang bisa akses MySQL Khanza). Hanya MEMBACA DB Khanza
// dan MENGIRIM (push) ringkasan per kamar lewat HTTPS, jadi port MySQL Khanza tidak perlu dibuka ke internet.
//
// Di Khanza satu baris tabel `kamar` = satu bed. Bed dikelompokkan per bangsal + kelas, lalu dikirim
// sebagai satu baris (jumlah bed + bed kosong). Website menampilkan baris itu di bawah ruang (= nama bangsal).
//
//   php scripts/khanza-beds-sync.php --dry-run      tampilkan payload, tidak mengirim
//   php scripts/khanza-beds-sync.php                kirim sekali (untuk cron / Task Scheduler)
//   php scripts/khanza-beds-sync.php --loop=300     kirim tiap 300 detik
//
// Konfigurasi: salin scripts/khanza-sync.config.php.example -> scripts/khanza-sync.config.php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
date_default_timezone_set('Asia/Jakarta');

$configFile = __DIR__ . '/khanza-sync.config.php';
if (!is_file($configFile)) {
    fwrite(STDERR, "Config tidak ada: $configFile (salin dari khanza-sync.config.php.example)\n");
    exit(2);
}
$cfg = require $configFile;

$dryRun = in_array('--dry-run', $argv, true);
$loop = 0;
foreach ($argv as $a) {
    if (str_starts_with($a, '--loop=')) $loop = max(60, (int)substr($a, 7));
}

// Struktur tabel standar Khanza (kamar + bangsal). Hanya bed aktif (statusdata = '1').
// Status selain KOSONG (ISI, DIBERSIHKAN, DIBOOKING) dihitung tidak tersedia.
const DEFAULT_QUERY = "
    SELECT b.kd_bangsal AS bangsal, b.nm_bangsal AS name, k.kelas AS kelas,
           COUNT(*) AS total,
           SUM(CASE WHEN k.status = 'KOSONG' THEN 1 ELSE 0 END) AS available
    FROM kamar k
    JOIN bangsal b ON b.kd_bangsal = k.kd_bangsal
    WHERE k.statusdata = '1'
    GROUP BY b.kd_bangsal, b.nm_bangsal, k.kelas
    ORDER BY k.kelas, b.nm_bangsal";

function read_rooms(array $cfg): array
{
    $pdo = new PDO($cfg['khanza_dsn'], $cfg['khanza_user'], $cfg['khanza_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ]);
    $rooms = [];
    foreach ($pdo->query($cfg['query'] ?? DEFAULT_QUERY) as $r) {
        // /api/beds-sync hanya menerima kode [A-Za-z0-9_-]{1,32}; buang karakter lain (spasi, titik, dll).
        $code = substr(preg_replace('/[^A-Za-z0-9_-]/', '', $r['bangsal'] . '-' . $r['kelas']), 0, 32);
        if ($code === '' || $code === '-') {
            fwrite(STDERR, "Lewati bangsal dengan kode tidak valid: '{$r['bangsal']}'\n");
            continue;
        }
        $rooms[] = [
            'code' => $code,
            // Ruang di website = nama bangsal Khanza; tiap kelas di bangsal itu jadi satu baris.
            'ward' => mb_substr(trim((string)$r['name']), 0, 80),
            'name' => mb_substr(trim((string)$r['kelas']) ?: trim((string)$r['name']), 0, 80),
            'total' => (int)$r['total'],
            'available' => (int)$r['available'],
        ];
    }
    return $rooms;
}

function push(string $url, string $key, array $rooms): array
{
    $ctx = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nX-API-Key: $key\r\n",
        'content' => json_encode(['rooms' => $rooms], JSON_UNESCAPED_UNICODE),
        'timeout' => 20,
        'ignore_errors' => true,
    ]]);
    $body = @file_get_contents($url, false, $ctx);
    $status = 0;
    foreach ($http_response_header ?? [] as $h) {
        if (preg_match('#^HTTP/\S+\s+(\d{3})#', $h, $m)) $status = (int)$m[1];
    }
    return [$status, $body === false ? '(tidak ada respons)' : $body];
}

do {
    try {
        $rooms = read_rooms($cfg);
        if ($dryRun) {
            echo json_encode(['rooms' => $rooms], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), "\n";
        } elseif (!$rooms) {
            fwrite(STDERR, "[" . date('H:i:s') . "] Tidak ada data kamar dari Khanza, tidak dikirim.\n");
        } else {
            // Endpoint menerima maksimal 200 kamar per request.
            foreach (array_chunk($rooms, 200) as $chunk) {
                [$status, $body] = push($cfg['endpoint'], $cfg['api_key'], $chunk);
                printf("[%s] HTTP %d %s\n", date('H:i:s'), $status, $body);
            }
        }
    } catch (Throwable $e) {
        fwrite(STDERR, "[" . date('H:i:s') . "] Gagal: " . $e->getMessage() . "\n");
        if ($loop === 0) exit(1);
    }
    if ($loop > 0) sleep($loop);
} while ($loop > 0);
