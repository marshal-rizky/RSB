import type { News } from './types';
import { parseVideo } from './video';

/** Published posts, newest date first (stable for equal dates). */
export function publishedNews(items: News[]): News[] {
  return items.filter((n) => n.published).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Cover: the image, else the first gallery photo, else the YouTube thumbnail. null for a placeholder. */
export function newsCover(news: News): string | null {
  return news.image || news.images[0] || parseVideo(news.videoUrl)?.thumbnail || null;
}
