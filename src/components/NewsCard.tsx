import React from 'react';
import { ChevronRight, Newspaper, PlayCircle } from 'lucide-react';
import { getAssetUrl } from '../utils/assetHelper';
import { getVideoEmbed } from '../utils/videoEmbed';
import { newsPath } from '../utils/routes';

export interface NewsItem {
  id: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  body: string;
  image?: string;
  images?: string[];
  videoUrl?: string;
}

export const formatNewsDate = (date: string) => {
  const d = new Date(`${date}T00:00:00+07:00`);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
};

export const sortNewsByDate = (news: NewsItem[]) => [...news].sort((a, b) => b.date.localeCompare(a.date));

// Cover image, else the first gallery photo, else the YouTube thumbnail when the post only has a video.
export const newsCoverUrl = (item: NewsItem) => {
  const photo = item.image || item.images?.[0];
  if (photo) return getAssetUrl(photo);
  return item.videoUrl ? getVideoEmbed(item.videoUrl)?.thumbnail : undefined;
};

// A real link (crawlable, opens in a new tab with middle-click); a plain click navigates inside the app.
export const NewsCard: React.FC<{ item: NewsItem; onNavigate: (path: string) => void }> = ({ item, onNavigate }) => {
  const href = newsPath(item);
  const video = item.videoUrl ? getVideoEmbed(item.videoUrl) : null;
  const cover = newsCoverUrl(item);

  return (
    <a
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate(href);
      }}
      className="group text-left bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
    >
      <div className="relative aspect-video bg-gradient-to-br from-[#000b21] to-[#0d2240] overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt=""
            loading="lazy"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/40">
            <Newspaper className="w-12 h-12" />
          </div>
        )}
        {video && (
          <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold text-white">
            <PlayCircle className="w-4 h-4" /> Video {video.platform}
          </span>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-amber-700">{item.category}</span>
          <span className="text-slate-500">{formatNewsDate(item.date)}</span>
        </div>
        <h3 className="mt-2 font-extrabold text-[#000b21] leading-snug line-clamp-2 group-hover:text-[#0d2240]">{item.title}</h3>
        <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">{item.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0d2240]">
          Baca selengkapnya <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </span>
      </div>
    </a>
  );
};
