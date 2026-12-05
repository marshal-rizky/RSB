// Same-origin API client (BACKEND.md, "Aturan untuk frontend").
import type { Bed, Doctor, Facility, News, Service } from './types';

export interface ContentTypes {
  doctors: Doctor;
  services: Service;
  facilities: Facility;
  news: News;
  beds: Bed;
}
export type ContentType = keyof ContentTypes;

/** An error the API answered with. `message` is the API's own Indonesian text, safe to show. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/**
 * Every request: no-store, same-origin cookies. Requests other than GET always send a JSON object body
 * (the API answers 415 otherwise, even for DELETE).
 */
export async function request<T>(method: string, url: string, body?: object): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data && typeof data.error === 'string' ? data.error : `Permintaan gagal (${res.status})`;
    throw new ApiError(res.status, message, data?.details);
  }
  return data as T;
}

export function getContent<K extends ContentType>(type: K, all = false): Promise<ContentTypes[K][]> {
  return request('GET', `/api/content?type=${type}${all ? '&all=1' : ''}`).then((data) => {
    if (!Array.isArray(data)) throw new ApiError(0, 'Data dari server tidak sesuai.');
    return data as ContentTypes[K][];
  });
}
