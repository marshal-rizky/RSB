// News video links (FRONTEND.md, "Embed video berita"). The embed URL is always rebuilt from the
// extracted ID: a pasted link is never used as an iframe src. Unrecognised links mean "no video".

export interface Video {
  platform: 'YouTube' | 'Instagram' | 'TikTok';
  id: string;
  embedUrl: string;
  /** Link to open the post on the platform itself. */
  pageUrl: string;
  ratio: '16:9' | '9:16';
  /** YouTube only: Instagram and TikTok have no stable public thumbnail. */
  thumbnail?: string;
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

function toUrl(link: string): URL | null {
  const text = link.trim();
  if (!text) return null;
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
}

function youtube(id: string, short: boolean): Video | null {
  if (!YT_ID.test(id)) return null;
  return {
    platform: 'YouTube',
    id,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    pageUrl: short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
    ratio: short ? '9:16' : '16:9',
    thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

export function parseVideo(link: string): Video | null {
  const url = toUrl(link);
  if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:')) return null;
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
  const path = url.pathname;

  if (host === 'youtu.be') return youtube(path.split('/')[1] ?? '', false);
  if (host === 'youtube.com') {
    if (path === '/watch') return youtube(url.searchParams.get('v') ?? '', false);
    const m = /^\/(shorts|embed|live)\/([^/?#]+)/.exec(path);
    return m ? youtube(m[2], m[1] === 'shorts') : null;
  }

  if (host === 'instagram.com') {
    const m = /^\/(?:[A-Za-z0-9_.]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)/.exec(path);
    if (!m) return null;
    const kind = m[1] === 'reels' ? 'reel' : m[1];
    return {
      platform: 'Instagram',
      id: m[2],
      embedUrl: `https://www.instagram.com/${kind}/${m[2]}/embed/`,
      pageUrl: `https://www.instagram.com/${kind}/${m[2]}/`,
      ratio: '9:16',
    };
  }

  if (host === 'tiktok.com') {
    const m = /^\/(?:(@[A-Za-z0-9_.]+)\/(video|photo)|embed\/v2|player\/v1)\/(\d+)/.exec(path);
    if (!m) return null;
    return {
      platform: 'TikTok',
      id: m[3],
      embedUrl: `https://www.tiktok.com/player/v1/${m[3]}`,
      // Rebuilt from the parts we parsed; without a username only the player page exists.
      pageUrl: m[1] ? `https://www.tiktok.com/${m[1]}/${m[2]}/${m[3]}` : `https://www.tiktok.com/player/v1/${m[3]}`,
      ratio: '9:16',
    };
  }

  return null;
}
