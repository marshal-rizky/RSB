import { NavLink } from 'react-router';
import { CalendarDays, House, Info, Siren, Ticket } from 'lucide-react';
import { useOpenIgd } from '../igd';
import s from './BottomNav.module.css';

/** Small screens only. The IGD action sits in the middle and stands out. */
export function BottomNav() {
  const openIgd = useOpenIgd();
  return (
    <nav aria-label="Navigasi bawah" className={s.nav}>
      <NavLink to="/" end className={s.item}>
        <House /> Beranda
      </NavLink>
      <NavLink to="/jadwal-dokter" className={s.item}>
        <CalendarDays /> Jadwal
      </NavLink>
      <button type="button" className={`${s.item} ${s.igd}`} onClick={openIgd} aria-haspopup="dialog">
        <span className={s.igdIcon}>
          <Siren />
        </span>
        IGD 24 jam
      </button>
      <NavLink to="/pendaftaran" className={s.item}>
        <Ticket /> Daftar JKN
      </NavLink>
      <NavLink to="/tentang" className={s.item}>
        <Info /> Tentang
      </NavLink>
    </nav>
  );
}
