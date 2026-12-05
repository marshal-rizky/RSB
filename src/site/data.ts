// Data loading for the public site (FRONTEND.md, "Pemuatan data").
import { useEffect, useState } from 'react';
import { getContent, type ContentType, type ContentTypes } from '../lib/api';

export interface Remote<T> {
  /** null until the first successful load. A failed refresh keeps the last good data. */
  data: T | null;
  error: string | null;
  loading: boolean;
}

interface Options {
  /** Poll every `interval` ms while the tab is visible. */
  interval?: number;
}

const REFRESH_GAP_MS = 2000; // focus and visibilitychange often fire together

/**
 * Loads a content list when the page opens and again when the tab becomes active.
 * With `interval`, also polls while the tab is visible (and loads at once when it becomes visible).
 */
export function useContent<K extends ContentType>(type: K, { interval }: Options = {}): Remote<ContentTypes[K][]> {
  const [state, setState] = useState<Remote<ContentTypes[K][]>>({ data: null, error: null, loading: true });

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    let last = 0;

    const load = () => {
      last = Date.now();
      getContent(type).then(
        (data) => alive && setState({ data, error: null, loading: false }),
        (e: Error) => alive && setState((s) => ({ ...s, error: e.message, loading: false })),
      );
    };
    const poll = () => {
      clearInterval(timer);
      if (interval && document.visibilityState === 'visible') timer = setInterval(load, interval);
    };
    const onActive = () => {
      if (document.visibilityState === 'visible' && Date.now() - last > REFRESH_GAP_MS) load();
      poll();
    };

    load();
    poll();
    document.addEventListener('visibilitychange', onActive);
    window.addEventListener('focus', onActive);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onActive);
      window.removeEventListener('focus', onActive);
    };
  }, [type, interval]);

  return state;
}

/** Follows the visitor's prefers-reduced-motion setting, live. */
export function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

export const BEDS_POLL_MS = 30_000;
export const NEWS_POLL_MS = 5 * 60_000;

/**
 * The current time, for schedule status: refreshed on each new minute (at most every 60 s)
 * and when the tab becomes active again.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(new Date());
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    const onActive = () => document.visibilityState === 'visible' && setNow(new Date());
    document.addEventListener('visibilitychange', onActive);
    window.addEventListener('focus', onActive);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onActive);
      window.removeEventListener('focus', onActive);
    };
  }, []);
  return now;
}
