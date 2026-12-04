import { useEffect, useState } from 'react';

/**
 * Loads CMS-managed content from the PHP API (public/api/content).
 * Falls back to the bundled data when the API is unreachable or empty, so the
 * site keeps working as a pure static build (high availability per BAST v1.0).
 */
export type ContentType = 'doctors' | 'services' | 'facilities' | 'news' | 'beds';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  import.meta.env.BASE_URL.replace(/\/+$/, '');

function fetchContentFresh(type: ContentType): Promise<unknown[] | null> {
  return fetch(`${API_BASE}/api/content?type=${type}`, { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => (Array.isArray(data) ? data : null))
    .catch(() => null);
}

/**
 * Polls the API (no cache) while the tab is visible. Returns null until the first
 * successful response, so callers can hide the widget instead of showing stale fakes.
 */
export function useLiveContent<T>(type: ContentType, intervalMs = 30000): T[] | null {
  const [items, setItems] = useState<T[] | null>(null);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.hidden) return;
      fetchContentFresh(type).then((data) => {
        if (active && Array.isArray(data)) setItems(data as T[]);
      });
    };
    load();
    const timer = setInterval(load, intervalMs);
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', load);
    };
  }, [type, intervalMs]);

  return items;
}

export function useContent<T>(type: ContentType, fallback: T[]): T[] {
  const [items, setItems] = useState<T[]>(fallback);

  useEffect(() => {
    let active = true;
    const load = () => {
      fetchContentFresh(type).then((data) => {
        // News has no bundled fallback, so an empty list from the API is meaningful.
        if (active && data && (data.length > 0 || type === 'news')) {
          setItems(data as T[]);
        }
      });
    };
    load();
    // Automatically refresh when user returns to the tab (e.g. after editing in Admin CMS)
    const onVisible = () => {
      if (!document.hidden) load();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [type]);

  return items;
}
