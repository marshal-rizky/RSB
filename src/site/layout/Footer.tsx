import { Link } from 'react-router';
import {
  ADDRESS_FULL, BEDS_ANCHOR, EMAIL, FOOTER_CLINICS, LOGOS, MAPS_URL, MOTTO, PHONE_IGD, PHONE_INFO, PHONE_POLRI,
} from '../../content/site';
import { wib } from '../../lib/time';
import { useOpenIgd } from '../igd';
import s from './Footer.module.css';

export function Footer() {
  const openIgd = useOpenIgd();
  const year = wib(new Date()).year;

  return (
    <footer className={s.footer}>
      <div className="wrap">
        <div className={s.grid}>
          <div>
            <div className={s.logos}>
              <img src={LOGOS.polri.src} alt={LOGOS.polri.alt} width="52" height="52" loading="lazy" />
              <img src={LOGOS.lemdiklat.src} alt={LOGOS.lemdiklat.alt} width="44" height="52" loading="lazy" />
            </div>
            <p className={s.name}>RS Bhayangkara Tk. III Lemdiklat POLRI</p>
            <p>
              Rumah Sakit pilihan bagi Pegawai Negeri pada Polri, keluarga, dan masyarakat umum di wilayah Jakarta Selatan.
              Melayani dengan peduli dan sepenuh hati.
            </p>
            <p className={s.motto}>{MOTTO}</p>
          </div>

          <nav aria-labelledby="kaki-poli">
            <h2 id="kaki-poli">Poliklinik unggulan</h2>
            <ul>
              {FOOTER_CLINICS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="kaki-akses">
            <h2 id="kaki-akses">Akses pasien</h2>
            <ul>
              <li><Link to="/pendaftaran">Pendaftaran Berobat Online (Mobile JKN)</Link></li>
              <li><Link to="/jadwal-dokter">Jadwal Praktik Dokter Terkini</Link></li>
              <li><Link to={`/#${BEDS_ANCHOR}`}>Informasi Ketersediaan Kamar Rawat Inap</Link></li>
              <li>
                <button type="button" className="link-button" onClick={openIgd} aria-haspopup="dialog">
                  Panduan Triase Pasien Gawat Darurat
                </button>
              </li>
            </ul>
          </nav>

          <div>
            <h2>Kontak &amp; lokasi</h2>
            <ul>
              <li>
                {ADDRESS_FULL}.{' '}
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Petunjuk arah</a>
              </li>
              <li>Informasi: <a href={PHONE_INFO.href}>{PHONE_INFO.label}</a></li>
              <li>
                Hotline IGD: <a href={PHONE_IGD.href}>{PHONE_IGD.label}</a> / <a href={PHONE_POLRI.href}>{PHONE_POLRI.label}</a>
              </li>
              <li><a href={EMAIL.href}>{EMAIL.label}</a></li>
              <li>Pelayanan IGD: 24 Jam Non-Stop</li>
            </ul>
          </div>
        </div>

        <div className={s.bottom}>
          <p>© {year} Rumah Sakit Bhayangkara Tk. III Lemdiklat POLRI. Hak Cipta Dilindungi Undang-Undang.</p>
          <p>Rastra Sewakottama, Dokkes Presisi, Kemenkes RI</p>
        </div>
      </div>
    </footer>
  );
}
