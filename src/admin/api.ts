import type { ContentType } from '../utils/content';
import { compressImage } from './compressImage';

export type Item = Record<string, unknown> & { id: string };
export type User = { id: number; username: string };

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '.';
const credentialsMode: RequestCredentials = import.meta.env.VITE_API_BASE_URL ? 'include' : 'same-origin';

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const fullUrl = url.startsWith('./') ? `${API_BASE}/${url.slice(2)}` : url;
  const res = await fetch(fullUrl, { credentials: credentialsMode, ...init });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Gagal (${res.status})`);
  return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  me: () => request<{ user: User | null }>('./api/auth'),
  login: (username: string, password: string) =>
    request<{ user: User }>('./api/auth', json('POST', { action: 'login', username, password })),
  logout: () => request('./api/auth', json('POST', { action: 'logout' })),

  list: (type: ContentType) => request<Item[]>(`./api/content?type=${type}&all=1`),
  create: (type: ContentType, item: Omit<Item, 'id'>) =>
    request<Item>(`./api/content?type=${type}`, json('POST', item)),
  update: (type: ContentType, item: Item) =>
    request<Item>(`./api/content?type=${type}&id=${encodeURIComponent(item.id)}`, json('PUT', item)),
  remove: (type: ContentType, id: string) =>
    request(`./api/content?type=${type}&id=${encodeURIComponent(id)}`, json('DELETE', {})),
  reorder: (type: ContentType, ids: string[]) =>
    request(`./api/content?type=${type}&action=reorder`, json('POST', { ids })),

  upload: async (file: File) => {
    const form = new FormData();
    form.append('file', await compressImage(file));
    return request<{ url: string }>('./api/upload', { method: 'POST', body: form });
  },

  // Saves the cover image of an Instagram/TikTok post as an upload (compressed like any upload).
  saveVideoCover: async (videoUrl: string) => {
    const res = await fetch(`${API_BASE}/api/video-thumb`, {
      credentials: credentialsMode,
      ...json('POST', { url: videoUrl }),
    });
    if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || `Gagal (${res.status})`);
    const blob = await res.blob();
    return api.upload(new File([blob], 'sampul-video.jpg', { type: blob.type }));
  },
};
