import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, Phone, Siren, Ticket, X } from 'lucide-react';
import { LOGOS, NAV, PHONE_IGD, PHONE_POLRI } from '../../content/site';
import { useOpenIgd } from '../igd';
import s from './Header.module.css';

export function Header() {
  const openIgd = useOpenIgd();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the small-screen menu after navigating.
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className={s.header}>
      {/* The only red band on the site, like the canopy over the emergency entrance. */}
      <div className={s.strip}>
        <div className={`wrap ${s.stripRow}`}>
          <button type="button" className={s.igdButton} onClick={openIgd} aria-haspopup="dialog">
            <Siren /> IGD 24 jam
          </button>
          <a href={PHONE_IGD.href} className={s.stripLink}>
            <Phone /> {PHONE_IGD.label}
          </a>
          <a href={PHONE_POLRI.href} className={`${s.stripLink} ${s.wideOnly}`}>
            Call Center POLRI {PHONE_POLRI.label}
          </a>
          <span className={`${s.stripNote} ${s.wideOnly}`}>Dokter spesialis on-call 24/7</span>
        </div>
      </div>

      <div className={s.bar}>
        <div className={`wrap ${s.barRow}`}>
          <Link to="/" className={s.identity}>
            <img src={LOGOS.polri.src} alt={LOGOS.polri.alt} width="46" height="46" />
            <img src={LOGOS.lemdiklat.src} alt={LOGOS.lemdiklat.alt} width="39" height="46" />
            <span className={s.name}>
              RS Bhayangkara<span className={s.tier}> Tk. III</span>
              <br />
              Lemdiklat POLRI
            </span>
          </Link>

          <nav aria-label="Utama" className={s.nav}>
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={s.navLink}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link to="/pendaftaran" className={`btn btn-primary ${s.register}`}>
            <Ticket /> Daftar antrean
          </Link>

          <button
            type="button"
            className={`btn btn-outline ${s.menuButton}`}
            aria-expanded={menuOpen}
            aria-controls="menu-utama"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X /> : <Menu />} Menu
          </button>
        </div>

        <nav
          id="menu-utama"
          aria-label="Menu"
          className={s.menu}
          hidden={!menuOpen}
          onKeyDown={(e) => e.key === 'Escape' && setMenuOpen(false)}
        >
          <ul className="wrap">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/pendaftaran">Daftar antrean (Mobile JKN)</NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
