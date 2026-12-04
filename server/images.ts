// Image checks and storage for uploads.
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { put } from '@vercel/blob';
import { HttpError } from './db.js';

export const MAX_UPLOAD_BYTES = 300 * 1024;
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;
export type ImageMime = keyof typeof EXTENSIONS;

/** Detects the image type from the file's first bytes (not its name or the browser-supplied type). */
export function sniffImage(bytes: Uint8Array): ImageMime | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Stores the image in Vercel Blob (or public/uploads when developing locally) and returns its URL. */
export async function storeImage(bytes: Uint8Array, mime: ImageMime): Promise<string> {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const name = `${date}-${randomBytes(6).toString('hex')}.${EXTENSIONS[mime]}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, Buffer.from(bytes), {
      access: 'public',
      contentType: mime,
      cacheControlMaxAge: 365 * 24 * 3600,
    });
    return blob.url;
  }
  // Vercel's file system is read-only: without Blob storage only local development can save files.
  if (process.env.VERCEL) throw new HttpError(500, 'Penyimpanan gambar (Vercel Blob) belum dihubungkan');
  await mkdir('public/uploads', { recursive: true });
  await writeFile(`public/uploads/${name}`, bytes);
  return `/uploads/${name}`;
}
