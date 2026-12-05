import { useLocation, type RouteObject } from 'react-router';
import { Layout } from './layout/Layout';
import { About } from './pages/About';
import { Facilities } from './pages/Facilities';
import { Home } from './pages/Home';
import { NewsDetail } from './pages/NewsDetail';
import { NewsList } from './pages/NewsList';
import { Registration } from './pages/Registration';
import { Schedule } from './pages/Schedule';
import { Services } from './pages/Services';

// Unknown paths show the home page, marked noindex.
function NotFound() {
  const { pathname } = useLocation();
  return <Home key={pathname} noindex />;
}

export const routes: RouteObject[] = [
  {
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'layanan', Component: Services },
      { path: 'fasilitas', Component: Facilities },
      { path: 'jadwal-dokter', Component: Schedule },
      { path: 'berita', Component: NewsList },
      { path: 'berita/:slug', Component: NewsDetail },
      { path: 'tentang', Component: About },
      { path: 'pendaftaran', Component: Registration },
      { path: '*', Component: NotFound },
    ],
  },
];
