// Each tab has its own URL, title and description so search engines can index every page separately.
export const SITE_URL = 'https://rsbhayangkaralemdiklatpolri.com';

export interface Route {
  tab: string;
  path: string;
  title: string;
  description: string;
}

export const ROUTES: Route[] = [
  {
    tab: 'beranda',
    path: '/',
    title: 'RS Bhayangkara Tk. III Lemdiklat POLRI | Rumah Sakit Jakarta Selatan',
    description:
      'Rumah Sakit Bhayangkara Tk. III Lemdiklat POLRI di Jl. Ciputat Raya No.40, Kebayoran Lama, Jakarta Selatan. IGD 24 jam, rawat inap, poliklinik spesialis, melayani BPJS Kesehatan dan pasien umum.',
  },
  {
    tab: 'layanan',
    path: '/layanan',
    title: 'Pelayanan Medis | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Layanan medis RS Bhayangkara Lemdiklat POLRI: IGD 24 jam, rawat jalan poli spesialis, rawat inap, medical check up, terapi, dan kedokteran kepolisian.',
  },
  {
    tab: 'fasilitas',
    path: '/fasilitas',
    title: 'Fasilitas Unggulan | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Fasilitas RS Bhayangkara Lemdiklat POLRI: CT-Scan, laboratorium forensik, IGD, ruang rawat inap, dan penunjang medis lainnya.',
  },
  {
    tab: 'jadwal',
    path: '/jadwal-dokter',
    title: 'Jadwal Dokter Spesialis | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Jadwal praktik dokter spesialis dan subspesialis RS Bhayangkara Lemdiklat POLRI, Senin sampai Sabtu, lengkap dengan jam praktik dan poli.',
  },
  {
    tab: 'tentang',
    path: '/tentang',
    title: 'Tentang Kami | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Profil, visi misi, alamat, dan kontak RS Bhayangkara Tk. III Lemdiklat POLRI, Pondok Pinang, Kebayoran Lama, Jakarta Selatan.',
  },
  {
    tab: 'berita',
    path: '/berita',
    title: 'Berita & Pengumuman | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Berita, pengumuman, dan video kegiatan terbaru RS Bhayangkara Tk. III Lemdiklat POLRI, Jakarta Selatan.',
  },
  {
    tab: 'pendaftaran',
    path: '/pendaftaran',
    title: 'Pendaftaran Online | RS Bhayangkara Lemdiklat POLRI',
    description:
      'Daftar antrean online poliklinik RS Bhayangkara Lemdiklat POLRI untuk pasien BPJS Kesehatan dan pasien umum.',
  },
];

export const pathForTab = (tab: string) => ROUTES.find((r) => r.tab === tab)?.path ?? '/';

// News posts: /berita/<id>-<title-slug>. Only the id is used to find the post; the slug is for readers and search.
const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '') // drop accents left by NFKD
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');

export const newsPath = (post: { id: string; title: string }) => {
  const slug = slugify(post.title);
  return `/berita/${post.id}${slug ? `-${slug}` : ''}`;
};

export const newsIdFromPath = (pathname: string) =>
  pathname.match(/^\/berita\/(news-[A-Za-z0-9]+)(?:-[^/]*)?\/?$/)?.[1] ?? null;

// Unknown paths fall back to the home page; `known` lets the app mark them noindex.
export function routeForPath(pathname: string): { route: Route; known: boolean } {
  const clean = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
  const route = ROUTES.find((r) => r.path === clean);
  return route ? { route, known: true } : { route: ROUTES[0], known: false };
}

// Creates the tag if index.html does not have it.
function setHeadTag(tag: 'meta' | 'link', key: string, keyValue: string, attr: 'content' | 'href', value: string) {
  let el = document.head.querySelector(`${tag}[${key}="${keyValue}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(key, keyValue);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export function applyRouteMeta(route: Route, known: boolean) {
  const url = SITE_URL + route.path;
  document.title = route.title;
  setHeadTag('meta', 'name', 'description', 'content', route.description);
  // The server sends the same index.html for every path, so canonical is set only here (Google allows this
  // when the original HTML has no canonical).
  setHeadTag('link', 'rel', 'canonical', 'href', url);
  setHeadTag('meta', 'property', 'og:url', 'content', url);
  setHeadTag('meta', 'property', 'og:title', 'content', route.title);
  setHeadTag('meta', 'property', 'og:description', 'content', route.description);
  setHeadTag('meta', 'name', 'robots', 'content', known ? 'index, follow' : 'noindex');
}
