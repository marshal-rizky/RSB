import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { CalendarDays, ClipboardCheck, MapPin, Phone, ScanLine, Search, Siren, Ticket } from 'lucide-react';
import { PAGE_META } from '../../content/meta';
import {
  ADDRESS_FULL, ARRIVAL, BEDS_ANCHOR, MAP_EMBED, MAPS_URL, MOTTO, PARTNERS, PHONE_IGD, PHONE_INFO,
} from '../../content/site';
import { groupWards, isStale, latestUpdate } from '../../lib/beds';
import { publishedNews } from '../../lib/news';
import { doctorStatus, formatRanges, hoursForDay, sortByStatus } from '../../lib/schedule';
import { DAYS, formatClock, formatDate, wib } from '../../lib/time';
import type { Bed, Doctor } from '../../lib/types';
import { BedWidget } from '../components/BedWidget';
import { DoctorPhoto, LiveNumber, NewsCard, StatusLabel } from '../components/bits';
import { BEDS_POLL_MS, useContent, useNow } from '../data';
import { useOpenIgd } from '../igd';
import { useMeta } from '../useMeta';
import s from './Home.module.css';

const pukul = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`;

/** Today's doctors with their status, best first. */
function todaysDoctors(doctors: Doctor[], now: Date) {
  const today = DAYS[wib(now).day];
  return sortByStatus(doctors.filter((d) => d.days.includes(today)).map((d) => ({ doctor: d, status: doctorStatus(d, null, now) })));
}

export function Home({ noindex = false }: { noindex?: boolean }) {
  useMeta({ ...PAGE_META['/'], path: '/', noindex });
  const openIgd = useOpenIgd();
  const now = useNow();
  const doctors = useContent('doctors');
  const services = useContent('services');
  const news = useContent('news');
  const beds = useContent('beds', { interval: BEDS_POLL_MS });

  const today = todaysDoctors(doctors.data ?? [], now);
  const specialists = doctors.data?.filter((d) => /^spesialis/i.test(d.specialty)).length;
  const latestNews = publishedNews(news.data ?? []).slice(0, 3);

  // The footer links to /#tempat-tidur, but the widget only appears once bed data has loaded.
  const { hash } = useLocation();
  const scrolled = useRef(false);
  useEffect(() => {
    if (hash === `#${BEDS_ANCHOR}` && beds.data?.length && !scrolled.current) {
      scrolled.current = true;
      document.getElementById(BEDS_ANCHOR)?.scrollIntoView();
    }
  }, [hash, beds.data]);

  return (
    <>
      <section className={s.hero} aria-labelledby="judul">
        <div className={`wrap ${s.heroGrid}`}>
          <h1 id="judul" className={s.title}>RS Bhayangkara Tk. III Lemdiklat POLRI</h1>
          <p className={s.motto}>{MOTTO}</p>
          <div className={s.actions}>
            <Link to="/pendaftaran" className="btn btn-primary">
              <Ticket /> Daftar antrean
            </Link>
            <button type="button" className="btn btn-igd" onClick={openIgd} aria-haspopup="dialog">
              <Siren /> IGD 24 jam
            </button>
          </div>

          <TodayBoard doctors={doctors.data} error={doctors.error} today={today} beds={beds.data} now={now} />

          <form className={s.search} action="/jadwal-dokter" role="search">
            <label htmlFor="cari-dokter">Cari dokter atau spesialis</label>
            <div className={s.searchRow}>
              <input id="cari-dokter" name="q" type="search" placeholder="Contoh: anak, jantung, gigi" autoComplete="off" />
              <button type="submit">
                <Search /> Cari
              </button>
            </div>
          </form>

          <dl className={s.summary} aria-label="Ringkasan">
            <div>
              <dt>IGD 24/7</dt>
              <dd>IGD dan rawat inap non-stop</dd>
            </div>
            <div>
              <dt>Paripurna</dt>
              <dd>Akreditasi KARS</dd>
            </div>
            <div>
              <dt>{specialists ? `${specialists} dokter` : 'Dokter'}</dt>
              <dd>Spesialis dan subspesialis</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="wrap">
        <figure className={s.building}>
          <img
            src="/assets/images/rsb-gedung.jpg"
            alt="Gedung RS Bhayangkara Lemdiklat POLRI dengan kanopi merah di pintu masuk IGD"
            loading="lazy"
            decoding="async"
          />
          <figcaption>Pintu masuk IGD di bawah kanopi merah, Jl. Ciputat Raya No.40, Pondok Pinang.</figcaption>
        </figure>

        <nav className={s.quick} aria-label="Akses cepat">
          <ul>
            <li>
              <Link to="/jadwal-dokter">
                <CalendarDays /> <strong>Jadwal dokter</strong> <span>Jam praktik dan status hari ini</span>
              </Link>
            </li>
            <li>
              <Link to="/pendaftaran">
                <Ticket /> <strong>Antrean online</strong> <span>Daftar lewat Mobile JKN</span>
              </Link>
            </li>
            <li>
              <Link to="/layanan">
                <ClipboardCheck /> <strong>Medical check up</strong> <span>MCU umum dan Rikkes Polri</span>
              </Link>
            </li>
            <li>
              <Link to="/fasilitas">
                <ScanLine /> <strong>Diagnostik</strong> <span>CT-Scan, radiologi, laboratorium</span>
              </Link>
            </li>
            <li className={s.quickIgd}>
              <button type="button" onClick={openIgd} aria-haspopup="dialog">
                <Siren /> <strong>IGD {PHONE_IGD.label}</strong> <span>Panduan triase dan akses IGD</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <section className="section" aria-labelledby="judul-dokter">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="judul-dokter">Dokter praktik hari ini</h2>
              {doctors.data && today.length > 0 && (
                <p>
                  {today.length} dokter praktik hari {DAYS[wib(now).day]}. Yang sedang dan akan praktik tampil lebih dulu.
                </p>
              )}
            </div>
            <Link to="/jadwal-dokter" className="see-all">
              Semua jadwal
            </Link>
          </div>
          {!doctors.data ? (
            <p className="empty">{doctors.error ? 'Jadwal dokter belum dapat dimuat.' : 'Memuat jadwal dokter…'}</p>
          ) : today.length === 0 ? (
            <p className="empty">Tidak ada praktik dokter hari ini.</p>
          ) : (
            <ul className={s.doctors}>
              {today.slice(0, 6).map(({ doctor, status }) => {
                const hours = hoursForDay(doctor, wib(now).day);
                return (
                  <li key={doctor.id}>
                    <DoctorPhoto key={doctor.image} name={doctor.name} src={doctor.image} />
                    <div>
                      <h3>{doctor.name}</h3>
                      <p className={s.specialty}>{doctor.specialty}</p>
                      <p className={s.status}>
                        <StatusLabel status={status} />
                        <span>{hours?.length ? `${formatRanges(hours)} WIB` : doctor.time}</span>
                      </p>
                    </div>
                    <Link to="/pendaftaran" className={s.register} aria-label={`Daftar antrean ${doctor.name}`}>
                      Daftar
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <BedWidget beds={beds.data} now={now} />

      <section className="section" aria-label="Layanan dan berita">
        <div className={`wrap ${s.twoCol}`}>
          <div>
            <div className="section-head">
              <h2>Layanan</h2>
              <Link to="/layanan" className="see-all">
                Semua layanan
              </Link>
            </div>
            {services.data?.length ? (
              <ul className={s.services}>
                {services.data.slice(0, 8).map((service) => (
                  <li key={service.id}>
                    <Link to="/layanan">{service.name}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty">{services.data || services.error ? 'Daftar layanan belum tersedia.' : 'Memuat layanan…'}</p>
            )}
          </div>
          {latestNews.length > 0 && (
            <div>
              <div className="section-head">
                <h2>Berita terbaru</h2>
                <Link to="/berita" className="see-all">
                  Semua berita
                </Link>
              </div>
              <div className={s.news}>
                {latestNews.map((n) => (
                  <NewsCard key={n.id} news={n} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="judul-lokasi">
        <div className={`wrap ${s.location}`}>
          <div>
            <h2 id="judul-lokasi">Lokasi</h2>
            <address>{ADDRESS_FULL}</address>
            <p className={s.arrival}>{ARRIVAL.gate}</p>
            <p className={s.arrival}>{ARRIVAL.igd}</p>
            <div className={s.actions}>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <MapPin /> Petunjuk arah
              </a>
              <a href={PHONE_INFO.href} className="btn btn-outline">
                <Phone /> {PHONE_INFO.label}
              </a>
            </div>
          </div>
          <iframe
            title="Peta lokasi RS Bhayangkara Lemdiklat POLRI"
            src={MAP_EMBED}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className={s.map}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="judul-mitra">
        <div className="wrap">
          <div className="section-head">
            <h2 id="judul-mitra">Penjamin &amp; mitra</h2>
          </div>
          <ul className={s.partners}>
            {PARTNERS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

interface BoardProps {
  doctors: Doctor[] | null;
  error: string | null;
  today: ReturnType<typeof todaysDoctors>;
  beds: Bed[] | null;
  now: Date;
}

/** "Hari ini di RSB": the live state written as sentences. */
function TodayBoard({ doctors, error, today, beds, now }: BoardProps) {
  const { day, minutes } = wib(now);
  const practicing = today.filter((t) => t.status.state === 'practicing_now').length;
  const upcoming = today.filter((t) => t.status.state === 'upcoming_today');
  const nextStart = upcoming
    .flatMap((t) => hoursForDay(t.doctor, day) ?? [])
    .filter((r) => r.start > minutes)
    .reduce<number | null>((min, r) => (min === null || r.start < min ? r.start : min), null);

  const wards = beds?.length ? groupWards(beds) : [];
  const latest = beds ? latestUpdate(beds) : null;

  return (
    <aside className={s.board} aria-labelledby="judul-papan">
      <h2 id="judul-papan">
        Hari ini di RSB <span>Diperbarui otomatis</span>
      </h2>
      <p className={s.when}>
        {DAYS[day]}, {formatDate(now)}, pukul {formatClock(now)} WIB
      </p>
      <ul className={s.facts}>
        <li>
          {!doctors ? (
            <p className={s.quiet}>{error ? 'Jadwal dokter belum dapat dimuat.' : 'Memuat jadwal dokter…'}</p>
          ) : practicing > 0 ? (
            <p>
              <LiveNumber value={practicing} /> dokter sedang praktik
              {upcoming.length === 1 && nextStart !== null
                ? `, 1 lagi mulai pukul ${pukul(nextStart)}`
                : upcoming.length > 0
                  ? `, ${upcoming.length} lagi mulai nanti`
                  : ''}
              .
            </p>
          ) : upcoming.length > 0 ? (
            <p>
              <LiveNumber value={upcoming.length} /> dokter akan praktik lagi hari ini
              {nextStart !== null ? `, mulai pukul ${pukul(nextStart)}` : ''}.
            </p>
          ) : (
            <p>{today.length ? 'Tidak ada lagi praktik dokter hari ini.' : 'Tidak ada praktik dokter hari ini.'}</p>
          )}
          {doctors && today.length > 0 && (
            <small>
              {today.length} dokter terjadwal hari {DAYS[day]}. <Link to="/jadwal-dokter">Lihat jadwal</Link>
            </small>
          )}
        </li>
        {wards.length > 0 && (
          <li>
            <p>
              <LiveNumber value={wards.reduce((n, w) => n + w.available, 0)} /> tempat tidur kosong dari{' '}
              {wards.reduce((n, w) => n + w.total, 0)}, di {wards.length} ruang rawat inap.
            </p>
            <small>
              {isStale(latest, now) ? (
                <>
                  <strong className={s.stale}>Data tertunda</strong>
                  {latest ? `, terakhir ${formatDate(latest)} pukul ${formatClock(latest)} WIB.` : '.'}{' '}
                </>
              ) : (
                `Diperbarui pukul ${formatClock(latest!)} WIB. `
              )}
              <a href={`#${BEDS_ANCHOR}`}>Lihat per ruang</a>
            </small>
          </li>
        )}
        <li className={s.igd}>
          <p>
            IGD buka 24 jam, <a href={PHONE_IGD.href}>{PHONE_IGD.label}</a>
          </p>
          <small>Masuk dari sayap kiri gedung utama. Dokter spesialis on-call 24/7.</small>
        </li>
      </ul>
    </aside>
  );
}
