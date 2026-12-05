import { Outlet, ScrollRestoration } from 'react-router';
import { IgdProvider } from '../igd';
import { BottomNav } from './BottomNav';
import { Footer } from './Footer';
import { Header } from './Header';
import s from './Layout.module.css';

export function Layout() {
  return (
    <IgdProvider>
      {/* Scrolls to the top on a new page, and back to the old position on back/forward.
          The first entry of every page load has the key "default", so key that one by path:
          otherwise loading /b restores the scroll position saved for an earlier load of /a. */}
      <ScrollRestoration getKey={(location) => (location.key === 'default' ? `awal:${location.pathname}` : location.key)} />
      <a href="#konten" className={s.skip}>
        Langsung ke konten
      </a>
      <Header />
      <main id="konten" tabIndex={-1} className={s.main}>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </IgdProvider>
  );
}
