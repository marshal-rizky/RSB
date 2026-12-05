// SIMRS -> website bridge for inpatient bed availability.
//   POST /api/beds-sync   header "X-API-Key: <key>"   body (application/json):
//   { "rooms": [ { "code": "FLM-203", "ward": "Flamboyan Belakang", "name": "203", "total": 1, "available": 0 } ] }
// One item per room. "ward" is the ruang the website groups by ("kelas" is accepted for older senders;
// without either, the name is used). "occupied" may be sent instead of "available".
// Rooms are upserted by code; rooms that are not sent keep their last values (delete them in the CMS).
// Create keys with: npm run db:key -- <label>
import { sha256 } from '../server/auth.js';
import { insertStatement, normalize, updateStatement } from '../server/content.js';
import { HttpError, query, transaction, type Statement } from '../server/db.js';
import { handle, json, methodNotAllowed, nowIso, readJson } from '../server/http.js';

const isInt = (v: unknown): v is number => Number.isInteger(v);

export default handle(async (request) => {
  if (request.method !== 'POST') return methodNotAllowed('POST');

  const key = request.headers.get('x-api-key') ?? '';
  const [found] = key ? await query('SELECT id FROM api_keys WHERE key_hash = $1 AND NOT revoked', [sha256(key)]) : [];
  if (!found) {
    await new Promise((r) => setTimeout(r, 500)); // slow down key guessing
    throw new HttpError(401, 'API key tidak valid');
  }

  const body = await readJson(request);
  const rooms = body.rooms;
  if (!Array.isArray(rooms) || rooms.length === 0 || rooms.length > 200) {
    throw new HttpError(422, '"rooms" harus berupa array berisi 1-200 item');
  }

  const clean = new Map<string, { code: string; name: string; ward: string; total: number; available: number }>();
  const errors: string[] = [];
  rooms.forEach((raw, i) => {
    const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const code = String(r.code ?? '');
    const name = String(r.name ?? '').trim();
    const ward = String(r.ward ?? r.kelas ?? '').trim();
    const total = r.total;
    const available = r.available ?? (isInt(r.occupied) && isInt(total) ? total - r.occupied : null);

    if (!/^[A-Za-z0-9_-]{1,32}$/.test(code)) errors.push(`rooms[${i}].code harus 1-32 karakter huruf/angka/_/-`);
    else if (!name || name.length > 80) errors.push(`rooms[${i}].name wajib diisi (maks 80 karakter)`);
    else if (ward.length > 80) errors.push(`rooms[${i}].ward maksimal 80 karakter`);
    else if (!isInt(total) || !isInt(available) || total < 0 || total > 10000 || available < 0 || available > total) {
      errors.push(`rooms[${i}]: total dan available harus bilangan bulat, 0 <= available <= total`);
    } else clean.set(code.toLowerCase(), { code, name, ward: ward || name, total, available });
  });
  if (errors.length) throw new HttpError(422, 'Data tidak valid', errors);

  const now = nowIso();
  const ids = [...clean.keys()].map((lower) => `bed-${lower}`);
  // Room class (kelas) is set in the CMS, not by SIMRS: keep it on rooms that already exist.
  const existing = new Map(
    (await query('SELECT id, kelas FROM beds WHERE id = ANY($1)', [ids])).map((r) => [String(r.id), String(r.kelas ?? '')]),
  );
  let next = Number((await query('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM beds'))[0].next);

  const statements: Statement[] = [];
  for (const [lower, r] of clean) {
    const item = normalize('beds', {
      id: `bed-${lower}`,
      code: r.code,
      type: r.ward,
      room: r.name,
      kelas: existing.get(`bed-${lower}`) ?? '',
      total: r.total,
      available: r.available,
      source: 'simrs',
      updatedAt: now,
    });
    statements.push(existing.has(String(item.id)) ? updateStatement('beds', item, now) : insertStatement('beds', item, next++, now));
  }
  statements.push({ text: 'UPDATE api_keys SET last_used_at = $1 WHERE id = $2', params: [now, found.id] });
  await transaction(statements);

  return json({ ok: true, updated: clean.size, updatedAt: now });
});
