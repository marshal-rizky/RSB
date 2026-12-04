// GET -> {user} | POST {action:"login", username, password} | POST {action:"logout"}
import { currentUser, endSession, startSession, verifyPassword } from '../server/auth.js';
import { HttpError, query } from '../server/db.js';
import { clientIp, handle, json, methodNotAllowed, readJson } from '../server/http.js';

// Throttle per IP (not per username, so an attacker cannot lock the real admin out).
const MAX_LOGIN_FAILURES = 8;
const LOGIN_WINDOW_SECONDS = 900;

export default handle(async (request) => {
  if (request.method === 'GET') return json({ user: await currentUser(request) });
  if (request.method !== 'POST') return methodNotAllowed('GET, POST');

  const body = await readJson(request);
  if (body.action === 'logout') {
    return json({ ok: true }, 200, { 'Set-Cookie': await endSession(request) });
  }

  const ip = clientIp(request);
  const now = Math.floor(Date.now() / 1000);
  await query('DELETE FROM login_attempts WHERE attempted_at < $1', [now - LOGIN_WINDOW_SECONDS]);
  const [{ failures }] = await query('SELECT COUNT(*)::int AS failures FROM login_attempts WHERE ip = $1', [ip]);
  if (Number(failures) >= MAX_LOGIN_FAILURES) {
    return json({ error: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' }, 429, {
      'Retry-After': String(LOGIN_WINDOW_SECONDS),
    });
  }

  const [row] = await query('SELECT id, username, password_hash FROM users WHERE username = $1', [String(body.username ?? '')]);
  if (!row || !(await verifyPassword(String(body.password ?? ''), String(row.password_hash)))) {
    await query('INSERT INTO login_attempts (ip, attempted_at) VALUES ($1, $2)', [ip, now]);
    await new Promise((r) => setTimeout(r, 1000)); // slow down password guessing
    throw new HttpError(401, 'Username atau password salah');
  }

  await query('DELETE FROM login_attempts WHERE ip = $1', [ip]);
  const user = { id: Number(row.id), username: String(row.username) };
  return json({ user }, 200, { 'Set-Cookie': await startSession(request, user.id) });
});
