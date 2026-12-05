import { useEffect } from 'react';
import { SITE_URL } from '../content/meta';

export interface HeadMeta {
  title: string;
  description: string;
  /** Path for canonical and og:url, e.g. "/layanan". */
  path: string;
  noindex?: boolean;
}

function set(selector: string, attribute: string, value: string) {
  document.head.querySelector(selector)?.setAttribute(attribute, value);
}

/** Keeps the head tags written in index.html in step with the current page. */
export function useMeta({ title, description, path, noindex = false }: HeadMeta) {
  useEffect(() => {
    const url = SITE_URL + path;
    document.title = title;
    set('meta[name="description"]', 'content', description);
    set('meta[name="robots"]', 'content', noindex ? 'noindex, follow' : 'index, follow');
    set('link[rel="canonical"]', 'href', url);
    set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'content', description);
  }, [title, description, path, noindex]);
}
