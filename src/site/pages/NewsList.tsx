import { useState } from 'react';
import { PAGE_META } from '../../content/meta';
import { INTRO, NEWS_CATEGORIES } from '../../content/pages';
import { publishedNews } from '../../lib/news';
import { FilterChips, NewsCard } from '../components/bits';
import { NEWS_POLL_MS, useContent } from '../data';
import { useMeta } from '../useMeta';
import s from './News.module.css';

const ALL = 'Semua';

export function NewsList() {
  useMeta({ ...PAGE_META['/berita'], path: '/berita' });
  const news = useContent('news', { interval: NEWS_POLL_MS });
  const [category, setCategory] = useState(ALL);

  const items = publishedNews(news.data ?? []);
  const shown = category === ALL ? items : items.filter((n) => n.category === category);
  const options = [ALL, ...NEWS_CATEGORIES].map((c) => ({
    value: c,
    label: c,
    count: c === ALL ? items.length : items.filter((n) => n.category === c).length,
  }));

  return (
    <>
      <div className="wrap page-head">
        <h1>{INTRO.berita.title}</h1>
        <p>{INTRO.berita.text}</p>
      </div>
      <div className="wrap">
        <FilterChips label="Kategori berita" options={options} value={category} onChange={setCategory} />
        {!news.data ? (
          <p className="empty">{news.error ? 'Berita belum dapat dimuat. Coba muat ulang halaman.' : 'Memuat berita…'}</p>
        ) : shown.length === 0 ? (
          <p className="empty">Belum ada berita/pengumuman.</p>
        ) : (
          <div className={s.grid}>
            {shown.map((n) => (
              <NewsCard key={n.id} news={n} headingLevel={2} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
