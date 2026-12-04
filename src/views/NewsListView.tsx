import React, { useState } from 'react';
import { useLiveContent } from '../utils/content';
import { NewsCard, sortNewsByDate, type NewsItem } from '../components/NewsCard';

const FILTERS = ['Semua', 'Berita', 'Pengumuman'];

// /berita: every published post as a card; the video is only embedded on the post's own page.
export const NewsListView: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const news = useLiveContent<NewsItem>('news', 5 * 60 * 1000);
  const [filter, setFilter] = useState('Semua');
  const shown = sortNewsByDate(news ?? []).filter((n) => filter === 'Semua' || n.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 sm:py-14">
      <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">KABAR TERBARU</span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#000b21] tracking-tight mt-1">Berita & Pengumuman</h1>
      <p className="mt-2 text-slate-600 max-w-2xl">
        Informasi, pengumuman, dan video kegiatan RS Bhayangkara Tk. III Lemdiklat POLRI.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border cursor-pointer transition-colors ${
              filter === f ? 'bg-[#0d2240] text-white border-[#0d2240]' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {news === null ? (
        <p className="mt-10 text-slate-500">Memuat berita…</p>
      ) : shown.length === 0 ? (
        <p className="mt-10 text-slate-500">Belum ada {filter === 'Semua' ? 'berita' : filter.toLowerCase()}.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map((item) => (
            <NewsCard key={item.id} item={item} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
};
