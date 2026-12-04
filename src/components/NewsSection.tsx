import React from 'react';
import { ChevronRight } from 'lucide-react';
import { NewsCard, sortNewsByDate, type NewsItem } from './NewsCard';

// Homepage teaser: the 3 latest posts, each linking to its own page, plus a link to the full list.
export const NewsSection: React.FC<{ news: NewsItem[]; onNavigate: (path: string) => void }> = ({ news, onNavigate }) => {
  const latest = sortNewsByDate(news).slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">KABAR TERBARU</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000b21] tracking-tight mt-1">Berita & Pengumuman</h2>
        </div>
        <a
          href="/berita"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/berita');
          }}
          className="inline-flex items-center gap-1 text-sm font-bold text-[#0d2240] hover:underline whitespace-nowrap"
        >
          Lihat semua <ChevronRight className="w-4 h-4" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {latest.map((item) => (
          <NewsCard key={item.id} item={item} onNavigate={onNavigate} />
        ))}
      </div>
    </section>
  );
};
