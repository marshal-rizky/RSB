// Request/response helpers shared by the API functions.
import { HttpError } from './db.js';

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

/** Wraps a handler so thrown HttpErrors become JSON responses and anything else a 500. */
export function handle(fn: (request: Request) => Promise<Response>) {
  return {
    async fetch(request: Request): Promise<Response> {
      try {
        return await fn(request);
      } catch (e) {
        if (e instanceof HttpError) {
          return json(e.details === undefined ? { error: e.message } : { error: e.message, details: e.details }, e.status);
        }
        console.error(e);
        return json({ error: 'Terjadi kesalahan di server' }, 500);
      }
    },
  };
}

/** Parses a JSON object body. Requiring the JSON content type also blocks plain cross-site form posts. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    throw new HttpError(415, 'Content-Type harus application/json');
  }
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Body JSON tidak valid');
  return data as Record<string, unknown>;
}

export function getCookie(request: Request, name: string): string {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return '';
}

export function isHttps(request: Request): boolean {
  return new URL(request.url).protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
}

/** Client IP as set by Vercel's edge (x-real-ip / first x-forwarded-for entry). */
export function clientIp(request: Request): string {
  const ip = request.headers.get('x-real-ip') || (request.headers.get('x-forwarded-for') ?? '').split(',')[0];
  return ip.trim().slice(0, 45) || 'unknown';
}

export const nowIso = () => new Date().toISOString();

export function methodNotAllowed(allow: string): Response {
  return json({ error: 'Method tidak didukung' }, 405, { Allow: allow });
}
