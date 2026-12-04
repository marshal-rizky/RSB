<?php
// Simulator kiriman SIMRS -> POST /api/beds-sync (untuk tes sebelum vendor siap).
//
//   php scripts/simulate-simrs.php <url> <api-key> [--loop=detik] [--bad]
//
// Contoh:
//   php scripts/simulate-simrs.php http://127.0.0.1:8080/api/beds-sync rsb_xxx
//   php scripts/simulate-simrs.php https://<project>.vercel.app/api/beds-sync rsb_xxx --loop=60
//   php scripts/simulate-simrs.php <url> <key> --bad     (kirim data invalid, harus ditolak 422)
declare(strict_types=1);

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

$args = array_slice($argv, 1);
$pos = array_values(array_filter($args, fn($a) => !str_starts_with($a, '--')));
if (count($pos) < 2) {
    fwrite(STDERR, "Pakai: php scripts/simulate-simrs.php <url> <api-key> [--loop=detik] [--bad]\n");
    exit(2);
}
[$url, $key] = $pos;
$loop = 0;
$bad = false;
foreach ($args as $a) {
    if (str_starts_with($a, '--loop=')) $loop = max(5, (int)substr($a, 7));
    if ($a === '--bad') $bad = true;
}

// Kapasitas tiap ruang; "available" diacak pelan-pelan seperti okupansi asli.
$rooms = [
    ['code' => 'VIP',  'name' => 'VIP',          'total' => 8],
    ['code' => 'K1',   'name' => 'Kelas 1',      'total' => 20],
    ['code' => 'K2',   'name' => 'Kelas 2',      'total' => 30],
    ['code' => 'K3',   'name' => 'Kelas 3',      'total' => 40],
    ['code' => 'ICU',  'name' => 'ICU',          'total' => 10],
    ['code' => 'ISO',  'name' => 'Isolasi',      'total' => 6],
];
$free = [];
foreach ($rooms as $r) $free[$r['code']] = random_int(0, $r['total']);

function push(string $url, string $key, array $payload): array {
    $ctx = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nX-API-Key: $key\r\n",
        'content' => json_encode($payload),
        'timeout' => 15,
        'ignore_errors' => true, // tetap baca body untuk status 4xx
    ]]);
    $body = @file_get_contents($url, false, $ctx);
    $status = 0;
    foreach ($http_response_header ?? [] as $h) {
        if (preg_match('#^HTTP/\S+\s+(\d{3})#', $h, $m)) $status = (int)$m[1];
    }
    return [$status, $body === false ? '(tidak ada respons)' : $body];
}

do {
    $payload = ['rooms' => []];
    foreach ($rooms as $r) {
        // geser okupansi -2..+2, jaga dalam 0..total
        $free[$r['code']] = min($r['total'], max(0, $free[$r['code']] + random_int(-2, 2)));
        $payload['rooms'][] = ['code' => $r['code'], 'name' => $r['name'], 'total' => $r['total'], 'available' => $free[$r['code']]];
    }
    if ($bad) $payload['rooms'][0]['available'] = $payload['rooms'][0]['total'] + 5; // sengaja salah

    [$status, $body] = push($url, $key, $payload);
    printf("[%s] HTTP %d %s\n", date('H:i:s'), $status, $body);
    if ($loop > 0) sleep($loop);
} while ($loop > 0);
