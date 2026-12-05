// News URLs: /berita/<id>-<slug>. Same slug rules as slugify() in backend/api/sitemap.ts,
// so the site's links match the sitemap. Only the id is used to find a post.
import type { News } from './types';

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');

export function newsPath(news: Pick<News, 'id' | 'title'>): string {
  const slug = slugify(news.title);
  return `/berita/${news.id}${slug ? `-${slug}` : ''}`;
}

/** "news-1a2b3c4d-judul-berita" -> "news-1a2b3c4d" (ids are "news-" plus hex, without dashes). */
export function newsIdFromParam(param: string): string | null {
  return /^(news-[0-9a-f]+)(?:-|$)/i.exec(param)?.[1] ?? null;
}
