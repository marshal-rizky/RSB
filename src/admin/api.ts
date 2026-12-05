// CMS calls to the API. Any 401 sends the admin back to the login screen.
import { ApiError, getContent, request, type ContentType, type ContentTypes } from '../lib/api';
import { compressImage } from '../lib/image';

export interface User {
  id: number;
  username: string;
}

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

async function guard<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) onUnauthorized();
    throw e;
  }
}

export const getSession = () => request<{ user: User | null }>('GET', '/api/auth').then((r) => r.user);
export const login = (username: string, password: string) =>
  request<{ user: User }>('POST', '/api/auth', { action: 'login', username, password }).then((r) => r.user);
export const logout = () => request<{ ok: true }>('POST', '/api/auth', { action: 'logout' });

/** News is listed with all=1 so drafts show too. */
export const list = <K extends ContentType>(type: K) => guard(getContent(type, type === 'news'));

const url = (type: ContentType, extra = '') => `/api/content?type=${type}${extra}`;

export const create = <K extends ContentType>(type: K, item: Omit<ContentTypes[K], 'id'>) =>
  guard(request<ContentTypes[K]>('POST', url(type), item));

/** PUT replaces the whole item, so always send it complete. */
export const update = <K extends ContentType>(type: K, item: ContentTypes[K]) =>
  guard(request<ContentTypes[K]>('PUT', url(type, `&id=${encodeURIComponent(item.id)}`), item));

export const remove = (type: ContentType, id: string) =>
  guard(request<{ ok: true }>('DELETE', url(type, `&id=${encodeURIComponent(id)}`), {}));

export const reorder = (type: ContentType, ids: string[]) => guard(request<{ ok: true }>('POST', url(type, '&action=reorder'), { ids }));

/** Compresses in the browser (max 300 KB), then uploads. Returns the stored image URL. */
export async function uploadImage(file: Blob, name?: string): Promise<string> {
  const compressed = await compressImage(file, name ?? (file instanceof File ? file.name : undefined));
  const form = new FormData();
  form.append('file', compressed);
  let res: Response;
  try {
    res = await fetch('/api/upload', { method: 'POST', body: form, credentials: 'same-origin', cache: 'no-store' });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new ApiError(res.status, data?.error ?? `Upload gagal (${res.status})`);
    if (res.status === 401) onUnauthorized();
    throw error;
  }
  return String(data.url);
}

/** Cover image bytes of an Instagram/TikTok post (the API fetches it). */
export async function fetchVideoCover(link: string): Promise<Blob> {
  const res = await fetch('/api/video-thumb', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: link }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    if (res.status === 401) onUnauthorized();
    throw new ApiError(res.status, data?.error ?? 'Sampul video gagal diambil.');
  }
  return res.blob();
}
