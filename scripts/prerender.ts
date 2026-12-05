// After `vite build`: write one HTML file per public page (dist/layanan.html, ...) with that page's
// title, description, canonical and og tags already in place, so crawlers get the right head without
// running JavaScript. Vercel serves them at /layanan etc. (cleanUrls); the app then takes over.
import { readFileSync, writeFileSync } from 'node:fs';
import { PAGE_META, SITE_URL } from '../src/content/meta.ts';

const dist = new URL('../dist/', import.meta.url);
const template = readFileSync(new URL('index.html', dist), 'utf8');
const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function withMeta(html: string, path: string, title: string, description: string): string {
  const url = SITE_URL + path;
  const swaps: [RegExp, string][] = [
    [/<title>[^<]*<\/title>/, `<title>${attr(title)}</title>`],
    [/(<meta name="description" content=")[^"]*/, `$1${attr(description)}`],
    [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
    [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${attr(title)}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${attr(description)}`],
  ];
  return swaps.reduce((out, [pattern, value]) => {
    if (!pattern.test(out)) throw new Error(`prerender: ${pattern} not found in dist/index.html`);
    return out.replace(pattern, value);
  }, html);
}

for (const [path, meta] of Object.entries(PAGE_META)) {
  if (path === '/') continue; // index.html already carries the home page's head
  const file = `${path.slice(1)}.html`;
  writeFileSync(new URL(file, dist), withMeta(template, path, meta.title, meta.description));
  console.log(`prerender: dist/${file}`);
}
