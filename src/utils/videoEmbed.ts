// Turns a public video link (Instagram, YouTube, TikTok) into an iframe embed URL.
// The embed URL is rebuilt from the extracted ID, so a pasted link can never point the iframe elsewhere.
export interface VideoEmbed {
  platform: 'Instagram' | 'YouTube' | 'TikTok';
  src: string;
  portrait: boolean; // reels, shorts and TikTok are 9:16
  thumbnail?: string;
}

export function getVideoEmbed(link: string): VideoEmbed | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  const path = url.pathname;

  if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    const id =
      host === 'youtu.be'
        ? path.slice(1)
        : url.searchParams.get('v') ?? path.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return {
      platform: 'YouTube',
      src: `https://www.youtube-nocookie.com/embed/${id}`,
      portrait: path.startsWith('/shorts/'),
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === 'instagram.com') {
    const m = path.match(/^\/(?:[A-Za-z0-9_.]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)/);
    if (!m) return null;
    const kind = m[1] === 'p' || m[1] === 'tv' ? m[1] : 'reel';
    return { platform: 'Instagram', src: `https://www.instagram.com/${kind}/${m[2]}/embed/`, portrait: true };
  }

  if (host === 'tiktok.com') {
    const id = path.match(/^\/(?:@[^/]+\/(?:video|photo)|embed\/v2|player\/v1)\/(\d+)/)?.[1];
    if (!id) return null;
    return { platform: 'TikTok', src: `https://www.tiktok.com/player/v1/${id}`, portrait: true };
  }

  return null;
}
