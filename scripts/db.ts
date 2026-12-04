// Database setup for the CMS (run from your computer, never deployed).
//   npm run db:setup                        create tables; fill empty tables from data/seed.json
//   npm run db:admin -- <username>          create an admin or reset its password (asked, not typed on the command line)
//   npm run db:key -- <label>               create an API key for the SIMRS Khanza bed sync (shown once)
//   npm run db:key -- --revoke <label>      revoke all keys with that label
// DATABASE_URL comes from .env.local (see .env.example).
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { hashPassword, sha256 } from '../server/auth.js';
import { CONTENT_TYPES, SCHEMA_SQL, insertStatement, normalize } from '../server/content.js';
import { query, transaction } from '../server/db.js';

const [command, ...args] = process.argv.slice(2);
const now = new Date().toISOString();

async function setup() {
  for (const statement of SCHEMA_SQL.split(';').map((s) => s.trim()).filter(Boolean)) {
    await query(statement);
  }
  console.log('Tabel siap.');

  const seed = JSON.parse(readFileSync('data/seed.json', 'utf8')) as Record<string, Record<string, unknown>[]>;
  for (const type of CONTENT_TYPES) {
    const [{ count }] = await query(`SELECT COUNT(*)::int AS count FROM ${type}`);
    if (Number(count) > 0 || !seed[type]?.length) {
      console.log(`Lewati ${type}: sudah berisi ${count} data (data dari CMS tidak ditimpa).`);
      continue;
    }
    await transaction(seed[type].map((item, i) => insertStatement(type, normalize(type, item), i, now)));
    console.log(`Isi ${type}: ${seed[type].length} data.`);
  }
}

async function admin(username: string) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const password = await rl.question(`Password baru untuk '${username}' (min 12 karakter): `);
  rl.close();
  if (password.length < 12) throw new Error('Password minimal 12 karakter.');
  const hash = await hashPassword(password);
  await query(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash',
    [username, hash],
  );
  // A password change logs out every open session of that user.
  await query('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE username = $1)', [username]);
  console.log(`Admin '${username}' siap.`);
}

async function apiKey(label: string, revoke: boolean) {
  if (revoke) {
    const rows = await query('UPDATE api_keys SET revoked = TRUE WHERE label = $1 RETURNING id', [label]);
    console.log(`Dicabut: ${rows.length} key.`);
    return;
  }
  const key = `rsb_${randomBytes(24).toString('hex')}`;
  await query('INSERT INTO api_keys (label, key_hash, created_at) VALUES ($1, $2, $3)', [label, sha256(key), now]);
  console.log(`API key untuk '${label}' (simpan sekarang, tidak bisa dilihat lagi):\n${key}`);
}

try {
  if (command === 'setup') await setup();
  else if (command === 'admin' && args[0]) await admin(args[0]);
  else if (command === 'key' && args[0] === '--revoke' && args[1]) await apiKey(args[1], true);
  else if (command === 'key' && args[0] && !args[0].startsWith('-')) await apiKey(args[0], false);
  else {
    console.error('Pemakaian: db.ts setup | admin <username> | key <label> | key --revoke <label>');
    process.exitCode = 1;
  }
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}
process.exit();
