// Served as /sitemap.xml (see vercel.json): the site's pages plus every published news post,
// so new posts reach Google without editing a file.
import { query } from '../server/db.js';
import { handle } from '../server/http.js';

// Keep in sync with ROUTES in src/utils/routes.ts.
const PAGES = ['/', '/layanan', '/fasilitas', '/jadwal-dokter', '/berita', '/tentang', '/pendaftaran'];

// Same rules as slugify() in src/utils/routes.ts, so the URLs match the site's canonical links.
const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');

const escapeXml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

export default handle(async (request) => {
  // The site's own origin, so preview and production deployments each list their own URLs.
  const origin = process.env.SITE_URL?.replace(/\/+$/, '') || new URL(request.url).origin;
  const urls: { loc: string; lastmod?: string }[] = PAGES.map((p) => ({ loc: origin + p }));
  try {
    const rows = await query('SELECT id, title, date FROM news WHERE published ORDER BY date DESC');
    for (const n of rows) {
      const slug = slugify(String(n.title));
      const date = String(n.date);
      urls.push({ loc: `${origin}/berita/${n.id}${slug ? `-${slug}` : ''}`, lastmod: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined });
    }
  } catch {
    // Database down: still serve the static pages.
  }

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
});
