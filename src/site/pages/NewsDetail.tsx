import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { NEWS_NOT_FOUND, PAGE_META, SITE_URL, TITLE_SUFFIX } from '../../content/meta';
import { newsCover, publishedNews } from '../../lib/news';
import { newsIdFromParam, newsPath } from '../../lib/slug';
import { formatIsoDate } from '../../lib/time';
import type { News } from '../../lib/types';
import { parseVideo, type Video } from '../../lib/video';
import { Dialog } from '../components/Dialog';
import { NewsCard } from '../components/bits';
import { NEWS_POLL_MS, useContent } from '../data';
import { useMeta } from '../useMeta';
import s from './News.module.css';

const absolute = (url: string) => new URL(url, SITE_URL).href;

export function NewsDetail() {
  const { slug = '' } = useParams();
  const id = newsIdFromParam(slug);
  const news = useContent('news', { interval: NEWS_POLL_MS });
  const items = publishedNews(news.data ?? []);
  const post = id ? items.find((n) => n.id === id) : undefined;
  const missing = !id || (news.data !== null && !post);

  useMeta(
    post
      ? { title: `${post.title}${TITLE_SUFFIX}`, description: post.summary, path: newsPath(post) }
      : missing
        ? { ...NEWS_NOT_FOUND, path: `/berita/${slug}`, noindex: true }
        : { ...PAGE_META['/berita'], path: '/berita' },
  );

  // Old links keep working: if the title (and so the slug) changed, swap the URL in place.
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    if (post && decodeURI(pathname) !== newsPath(post)) navigate(newsPath(post), { replace: true, preventScrollReset: true });
  }, [post, pathname, navigate]);

  useNewsArticleJsonLd(post);

  if (missing) {
    return (
      <div className="wrap page-head">
        <h1>Berita tidak ditemukan</h1>
        <p>Berita ini tidak ada atau belum diterbitkan.</p>
        <p>
          <Link to="/berita">Kembali ke daftar berita</Link>
        </p>
      </div>
    );
  }
  if (!post) {
    return (
      <div className="wrap page-head">
        <p className="empty">{news.error ? 'Berita belum dapat dimuat. Coba muat ulang halaman.' : 'Memuat berita…'}</p>
      </div>
    );
  }

  const video = parseVideo(post.videoUrl);
  const cover = newsCover(post);
  const others = items.filter((n) => n.id !== post.id).slice(0, 3);

  return (
    <article>
      <div className={`wrap ${s.article}`}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/berita">Berita</Link></li>
            <li aria-current="page">{post.title}</li>
          </ol>
        </nav>
        <header className={s.head}>
          <p className={s.meta}>
            <strong>{post.category}</strong>
            <time dateTime={post.date}>{formatIsoDate(post.date)}</time>
          </p>
          <h1>{post.title}</h1>
          {post.summary && <p className={s.lead}>{post.summary}</p>}
        </header>

        {video ? (
          <VideoEmbed video={video} title={post.title} />
        ) : (
          cover && (
            <img className={s.cover} src={cover} alt={`Sampul: ${post.title}`} onError={(e) => (e.currentTarget.hidden = true)} />
          )
        )}

        {/* Plain text: line breaks kept, never rendered as HTML. */}
        <div className={s.body}>{post.body}</div>

        {post.images.length > 0 && <PhotoGallery images={post.images} title={post.title} />}

        <p className={s.back}>
          <Link to="/berita">Semua berita</Link>
        </p>
      </div>

      {others.length > 0 && (
        <section className="section" aria-labelledby="berita-lain">
          <div className="wrap">
            <div className="section-head">
              <h2 id="berita-lain">Berita lainnya</h2>
            </div>
            <div className={s.grid}>
              {others.map((n) => (
                <NewsCard key={n.id} news={n} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

function VideoEmbed({ video, title }: { video: Video; title: string }) {
  return (
    <figure className={s.video}>
      <div className={video.ratio === '9:16' ? s.portrait : s.landscape}>
        <iframe
          src={video.embedUrl}
          title={`Video ${video.platform}: ${title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <figcaption>
        <a href={video.pageUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" /> Buka di {video.platform}
        </a>
      </figcaption>
    </figure>
  );
}

function PhotoGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const count = images.length;
  const go = (i: number) => setIndex((i + count) % count);

  return (
    <section className={s.gallery} aria-labelledby="galeri-judul">
      <h2 id="galeri-judul">Galeri foto ({count})</h2>
      <ul>
        {images.map((src, i) => (
          <li key={src + i}>
            <button type="button" onClick={() => setIndex(i)} aria-haspopup="dialog" aria-label={`Buka foto ${i + 1} dari ${count}`}>
              <img src={src} alt="" loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={index !== null} onClose={() => setIndex(null)} labelledBy="lightbox-judul" className={s.lightbox}>
        {index !== null && (
          <div
            className={s.stage}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') go(index - 1);
              if (e.key === 'ArrowRight') go(index + 1);
            }}
            // A click anywhere outside the photo and the controls closes the lightbox.
            onClick={(e) => e.target === e.currentTarget && setIndex(null)}
          >
            <div className={s.stageBar}>
              <h2 id="lightbox-judul" className="sr-only">
                Foto {index + 1} dari {count}: {title}
              </h2>
              <span aria-hidden="true">
                {index + 1} / {count}
              </span>
              <button type="button" onClick={() => setIndex(null)}>
                Tutup
              </button>
            </div>
            <img src={images[index]} alt={`${title}, foto ${index + 1} dari ${count}`} />
            {count > 1 && (
              <div className={s.stageNav}>
                <button type="button" onClick={() => go(index - 1)} aria-label="Foto sebelumnya">
                  <ChevronLeft aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Foto berikutnya">
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </section>
  );
}

/** schema.org NewsArticle in the head while a post is shown. */
function useNewsArticleJsonLd(post: News | undefined) {
  useEffect(() => {
    if (!post) return;
    const url = SITE_URL + newsPath(post);
    const images = [post.image, ...post.images].filter(Boolean).map(absolute);
    const data = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: post.title.length > 110 ? `${post.title.slice(0, 109).trimEnd()}…` : post.title,
      description: post.summary,
      datePublished: `${post.date}T00:00:00+07:00`,
      ...(images.length ? { image: images } : {}),
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      publisher: { '@id': `${SITE_URL}/#hospital` },
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    document.head.appendChild(script);
    return () => script.remove();
  }, [post]);
}
