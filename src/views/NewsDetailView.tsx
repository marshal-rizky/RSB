import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLiveContent } from '../utils/content';
import { getAssetUrl } from '../utils/assetHelper';
import { getVideoEmbed } from '../utils/videoEmbed';
import { applyRouteMeta, newsPath, SITE_URL } from '../utils/routes';
import { formatNewsDate, NewsCard, sortNewsByDate, type NewsItem } from '../components/NewsCard';

const absoluteUrl = (path: string) => (/^https?:/i.test(path) ? path : `${SITE_URL}/${path.replace(/^\/+/, '')}`);

// Full-screen photo viewer with previous/next (buttons, arrow keys) and Esc to close.
const Lightbox: React.FC<{ photos: string[]; index: number; onChange: (i: number | null) => void }> = ({ photos, index, onChange }) => {
  const go = (step: number) => onChange((index + step + photos.length) % photos.length);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const button = 'absolute p-2 rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" onClick={() => onChange(null)}>
      <img src={getAssetUrl(photos[index])} alt="" className="max-h-[85vh] max-w-full rounded-lg" onClick={(e) => e.stopPropagation()} />
      <button aria-label="Tutup" className={`${button} top-4 right-4`} onClick={() => onChange(null)}><X className="w-6 h-6" /></button>
      {photos.length > 1 && (
        <>
          <button aria-label="Sebelumnya" className={`${button} left-4`} onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft className="w-7 h-7" /></button>
          <button aria-label="Berikutnya" className={`${button} right-4`} onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight className="w-7 h-7" /></button>
          <span className="absolute bottom-4 text-sm text-white/80">{index + 1} / {photos.length}</span>
        </>
      )}
    </div>
  );
};

// /berita/<id>-<slug>: one post with its full text and, when set, the embedded video.
export const NewsDetailView: React.FC<{ newsId: string; onNavigate: (path: string) => void }> = ({ newsId, onNavigate }) => {
  const news = useLiveContent<NewsItem>('news', 5 * 60 * 1000);
  const post = news?.find((n) => n.id === newsId);
  const video = post?.videoUrl ? getVideoEmbed(post.videoUrl) : null;
  const [viewing, setViewing] = useState<number | null>(null);

  useEffect(() => {
    if (!news) return;
    if (!post) {
      applyRouteMeta({ tab: 'berita', path: window.location.pathname, title: 'Berita tidak ditemukan | RS Bhayangkara Lemdiklat POLRI', description: '' }, false);
      return;
    }
    const path = newsPath(post);
    // Old or mistyped slugs still open the post; the address bar shows the current one.
    if (window.location.pathname !== path) window.history.replaceState(null, '', path);
    applyRouteMeta({ tab: 'berita', path, title: `${post.title} | RS Bhayangkara Lemdiklat POLRI`, description: post.summary }, true);

    // Article structured data for Google.
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: post.title.slice(0, 110),
      description: post.summary,
      datePublished: `${post.date}T00:00:00+07:00`,
      ...(post.image || post.images?.length
        ? { image: [post.image, ...(post.images ?? [])].filter(Boolean).map((p) => absoluteUrl(p as string)) }
        : {}),
      mainEntityOfPage: SITE_URL + path,
      publisher: {
        '@type': 'Hospital',
        '@id': `${SITE_URL}/#hospital`,
        name: 'RS Bhayangkara Tk. III Lemdiklat POLRI',
        logo: `${SITE_URL}/assets/images/lemdiklat_polri.png`,
      },
    });
    document.head.appendChild(ld);
    return () => ld.remove();
  }, [news, post]);

  const goList = (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate('/berita');
  };

  if (!news) {
    return <p className="max-w-3xl mx-auto px-4 py-16 text-slate-500">Memuat berita…</p>;
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-2xl font-extrabold text-[#000b21]">Berita tidak ditemukan</h1>
        <p className="mt-2 text-slate-600">Berita ini mungkin sudah dihapus atau belum diterbitkan.</p>
        <a href="/berita" onClick={goList} className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-[#0d2240] hover:underline">
          <ChevronLeft className="w-4 h-4" /> Semua berita
        </a>
      </div>
    );
  }

  const others = sortNewsByDate(news.filter((n) => n.id !== post.id)).slice(0, 3);
  // Extra photos only. The cover shows at the top when there is no video; with a video it is just the card
  // thumbnail (for Instagram/TikTok it is an auto-saved frame of the video, not a real photo).
  const gallery = (post.images ?? []).filter(Boolean);

  return (
    <div className="py-8 sm:py-12">
      <article className="max-w-3xl mx-auto px-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} className="hover:text-[#0d2240]">Beranda</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <a href="/berita" onClick={goList} className="hover:text-[#0d2240]">Berita</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-700 line-clamp-1">{post.title}</span>
        </nav>

        <span className="mt-6 block text-xs font-bold uppercase tracking-widest text-amber-700">{post.category}</span>
        <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold text-[#000b21] leading-tight tracking-tight">{post.title}</h1>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
          <CalendarDays className="w-4 h-4" />
          <time dateTime={post.date}>{formatNewsDate(post.date)}</time>
        </p>
        {post.summary && <p className="mt-5 text-lg text-slate-700 leading-relaxed font-medium">{post.summary}</p>}

        <div className="mt-6">
          {video ? (
            <div className={video.portrait ? 'mx-auto w-full max-w-[380px] aspect-[9/16]' : 'w-full aspect-video'}>
              <iframe
                src={video.src}
                title={`Video ${video.platform}: ${post.title}`}
                className="w-full h-full rounded-xl border border-slate-200 bg-slate-100"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            post.image && <img src={getAssetUrl(post.image)} alt={post.title} className="w-full rounded-xl border border-slate-200" />
          )}
          {video && post.videoUrl && (
            <a href={post.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0d2240] hover:underline">
              Buka di {video.platform} <ChevronRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="mt-6 text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">{post.body}</div>

        {gallery.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Galeri foto ({gallery.length})</h2>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {gallery.map((photo, i) => (
                <button
                  key={photo + i}
                  onClick={() => setViewing(i)}
                  className="group aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 cursor-zoom-in"
                >
                  <img src={getAssetUrl(photo)} alt={`Foto ${i + 1}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </button>
              ))}
            </div>
          </section>
        )}
        {viewing !== null && <Lightbox photos={gallery} index={viewing} onChange={setViewing} />}

        <a href="/berita" onClick={goList} className="mt-10 inline-flex items-center gap-1 text-sm font-bold text-[#0d2240] hover:underline">
          <ChevronLeft className="w-4 h-4" /> Semua berita
        </a>
      </article>

      {others.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 mt-14 pt-10 border-t border-slate-200">
          <h2 className="text-xl font-extrabold text-[#000b21]">Berita lainnya</h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {others.map((item) => (
              <NewsCard key={item.id} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
