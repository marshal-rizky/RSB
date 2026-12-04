// CMS login: scrypt password hashes, and sessions stored in the database (so logout really ends them).
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { HttpError, query } from './db.js';
import { getCookie, isHttps } from './http.js';

export const SESSION_COOKIE = 'rsb_cms';
const SESSION_HOURS = 8;

export interface User {
  id: number;
  username: string;
}

function scryptAsync(password: string, salt: Buffer, keylen: number, N: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, keylen, { N, r, p, maxmem: 64 * 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

/** Format: scrypt$N$r$p$<salt base64>$<hash base64> */
export async function hashPassword(password: string): Promise<string> {
  const [N, r, p] = [16384, 8, 1];
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64, N, r, p);
  return ['scrypt', N, r, p, salt.toString('base64'), hash.toString('base64')].join('$');
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, N, r, p, salt, hash] = stored.split('$');
  if (algo !== 'scrypt' || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = await scryptAsync(password, Buffer.from(salt, 'base64'), expected.length, Number(N), Number(r), Number(p));
  return timingSafeEqual(actual, expected);
}

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

/** Creates a session and returns the Set-Cookie header value. Only the token's hash is stored. */
export async function startSession(request: Request, userId: number): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);
  await query('DELETE FROM sessions WHERE expires_at < $1', [new Date().toISOString()]);
  await query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [sha256(token), userId, expires.toISOString()]);
  return sessionCookie(request, token, SESSION_HOURS * 3600);
}

export async function endSession(request: Request): Promise<string> {
  const token = getCookie(request, SESSION_COOKIE);
  if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
  return sessionCookie(request, '', 0);
}

function sessionCookie(request: Request, value: string, maxAge: number): string {
  // Secure only over HTTPS, so login also works on the local http dev server.
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isHttps(request) ? '; Secure' : ''}`;
}

export async function currentUser(request: Request): Promise<User | null> {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const rows = await query(
    'SELECT u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > $2',
    [sha256(token), new Date().toISOString()],
  );
  return rows[0] ? { id: Number(rows[0].id), username: String(rows[0].username) } : null;
}

export async function requireAuth(request: Request): Promise<User> {
  const user = await currentUser(request);
  if (!user) throw new HttpError(401, 'Silakan login terlebih dahulu');
  return user;
}
