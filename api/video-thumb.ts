// POST {"url": "<Instagram/TikTok post link>"} (admin) -> the post's cover image bytes.
// Instagram and TikTok have no public thumbnail URL, but their post pages expose og:image to link-preview
// crawlers. Those CDN links expire, so the CMS compresses the bytes and stores them via /api/upload.
import { requireAuth } from '../server/auth.js';
import { HttpError } from '../server/db.js';
import { handle, methodNotAllowed, readJson } from '../server/http.js';
import { sniffImage } from '../server/images.js';

// Link-preview user agent: both sites return og:image tags to it without a login wall.
const UA = 'Mozilla/5.0 (compatible; facebookexternalhit/1.1)';

const hostMatches = (host: string, suffixes: string[]) => suffixes.some((s) => host === s || host.endsWith(`.${s}`));

async function fetchCapped(url: string, maxBytes: number, follow: boolean): Promise<{ status: number; finalUrl: string; bytes: Uint8Array }> {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: follow ? 'follow' : 'manual', signal: AbortSignal.timeout(15000) });
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = res.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return { status: res.status, finalUrl: res.url || url, bytes: Buffer.concat(chunks) };
}

export default handle(async (request) => {
  if (request.method !== 'POST') return methodNotAllowed('POST');
  await requireAuth(request);

  let link: URL;
  try {
    link = new URL(String((await readJson(request)).url ?? '').trim());
  } catch {
    throw new HttpError(400, 'Hanya link post Instagram atau video TikTok');
  }
  const host = link.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
  let page: string;
  let pageHosts: string[];
  let imageHosts: string[];

  // The page URL is rebuilt from the extracted ID, so the server only ever requests these two sites.
  const ig = link.pathname.match(/^\/(?:[A-Za-z0-9_.]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)/);
  const tt = link.pathname.match(/^\/(@[A-Za-z0-9_.]+)\/video\/(\d+)/);
  if (host === 'instagram.com' && ig) {
    page = `https://www.instagram.com/${ig[1] === 'reels' ? 'reel' : ig[1]}/${ig[2]}/`;
    pageHosts = ['instagram.com'];
    imageHosts = ['cdninstagram.com', 'fbcdn.net'];
  } else if (host === 'tiktok.com' && tt) {
    page = `https://www.tiktok.com/${tt[1]}/video/${tt[2]}`;
    pageHosts = ['tiktok.com'];
    imageHosts = ['tiktokcdn.com', 'tiktokcdn-us.com', 'tiktokcdn-eu.com'];
  } else {
    throw new HttpError(400, 'Hanya link post Instagram atau video TikTok');
  }

  const html = await fetchCapped(page, 3 * 1024 * 1024, true);
  const final = new URL(html.finalUrl);
  const og = new TextDecoder().decode(html.bytes).match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
  if (html.status !== 200 || final.protocol !== 'https:' || !hostMatches(final.hostname, pageHosts) || !og) {
    throw new HttpError(404, 'Sampul video tidak ditemukan (post privat atau dihapus?)');
  }

  const imageUrl = new URL(og[1].replaceAll('&amp;', '&'));
  if (imageUrl.protocol !== 'https:' || !hostMatches(imageUrl.hostname.toLowerCase(), imageHosts)) {
    throw new HttpError(502, 'Sumber sampul tidak dikenal');
  }

  const image = await fetchCapped(imageUrl.href, 5 * 1024 * 1024, false);
  const mime = sniffImage(image.bytes);
  if (image.status !== 200 || !mime) throw new HttpError(502, 'Gagal mengunduh sampul video');

  return new Response(Buffer.from(image.bytes), { headers: { 'Content-Type': mime, 'Cache-Control': 'no-store' } });
});
