import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ExternalLink, Search, Ticket, X } from 'lucide-react';
import { PAGE_META } from '../../content/meta';
import { INTRO, POSTERS, POSTERS_UPDATED } from '../../content/pages';
import { doctorStatus, formatRanges, hoursForDay, practicesToday, sortByStatus, type DoctorStatus } from '../../lib/schedule';
import { DAYS, formatClock, formatDate, wib } from '../../lib/time';
import type { Doctor } from '../../lib/types';
import { Dialog } from '../components/Dialog';
import { DoctorPhoto, FilterChips, StatusLabel } from '../components/bits';
import { useContent, useNow } from '../data';
import { useMeta } from '../useMeta';
import s from './Schedule.module.css';

const WEEKDAYS = DAYS.slice(0, 6); // filters run Senin to Sabtu
const OSS = 'One Stop Service';
const poli = (specialty: string) => `Poli ${specialty.replace(/^Spesialis\s+/i, '')}`;

export function Schedule() {
  useMeta({ ...PAGE_META['/jadwal-dokter'], path: '/jadwal-dokter' });
  const doctors = useContent('doctors');
  const count = doctors.data?.length ?? 0;
  const [mode, setMode] = useState<'list' | 'poster'>('list');

  return (
    <>
      <div className="wrap page-head">
        <h1>{INTRO.jadwal.title}</h1>
        <p>
          Didukung dokter spesialis dan konsultan berpengalaman, dengan layanan unggulan <strong>{OSS}</strong> bagi pasien
          Penyakit Dalam dan Bedah Mulut tanpa antrean.
        </p>
      </div>
      <div className="wrap">
        <div role="group" aria-label="Tampilan jadwal" className={s.modes}>
          <button type="button" aria-pressed={mode === 'list'} onClick={() => setMode('list')}>
            Daftar dokter <span>{doctors.data ? count : ''}</span>
          </button>
          <button type="button" aria-pressed={mode === 'poster'} onClick={() => setMode('poster')}>
            Poster resmi <span>{POSTERS.length}</span>
          </button>
        </div>
        {mode === 'list' ? <DoctorList doctors={doctors.data} error={doctors.error} /> : <Posters />}
      </div>
    </>
  );
}

function DoctorList({ doctors, error }: { doctors: Doctor[] | null; error: string | null }) {
  const now = useNow();
  const today = wib(now).day;
  const [params] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [day, setDay] = useState<number | null>(null);
  const [specialty, setSpecialty] = useState('');
  const [todayOnly, setTodayOnly] = useState(false);

  const all = doctors ?? [];
  const specialties = useMemo(() => [...new Set(all.map((d) => d.specialty))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'id')), [all]);
  const availableToday = all.filter((d) => practicesToday(d, now));
  const practicingNow = all.filter((d) => doctorStatus(d, null, now).state === 'practicing_now').length;

  const q = query.trim().toLowerCase();
  const rows = sortByStatus(
    all
      .filter(
        (d) =>
          (!q || [d.name, d.specialty, d.subSpecialty, d.room].some((field) => field.toLowerCase().includes(q))) &&
          (day === null || d.days.includes(DAYS[day])) &&
          (!specialty || d.specialty === specialty) &&
          (!todayOnly || practicesToday(d, now)),
      )
      .map((doctor) => ({ doctor, status: doctorStatus(doctor, day, now) })),
  );

  const active: { label: string; clear: () => void }[] = [];
  if (q) active.push({ label: `Cari "${query.trim()}"`, clear: () => setQuery('') });
  if (todayOnly) active.push({ label: `Tersedia hari ${DAYS[today]}`, clear: () => setTodayOnly(false) });
  if (day !== null) active.push({ label: `Hari ${DAYS[day]}`, clear: () => setDay(null) });
  if (specialty) active.push({ label: poli(specialty), clear: () => setSpecialty('') });
  const reset = () => {
    setQuery('');
    setDay(null);
    setSpecialty('');
    setTodayOnly(false);
  };

  if (!doctors) {
    return <p className="empty">{error ? 'Jadwal dokter belum dapat dimuat. Coba muat ulang halaman.' : 'Memuat jadwal dokter…'}</p>;
  }

  return (
    <>
      <section className={s.today} aria-label="Status hari ini">
        <p className={s.when}>
          {DAYS[today]}, {formatDate(now)} <span>pukul {formatClock(now)} WIB</span>
        </p>
        <p>
          <b>{availableToday.length}</b> dokter praktik hari ini
          {practicingNow > 0 && (
            <>
              , <b>{practicingNow}</b> sedang praktik saat ini
            </>
          )}
          .
        </p>
      </section>

      <div className={s.filters}>
        <FilterChips
          label="Pintasan"
          value={todayOnly ? 'today' : 'all'}
          onChange={(v) => {
            setTodayOnly(v === 'today');
            if (v === 'today') setDay(null);
          }}
          options={[
            { value: 'all', label: 'Semua jadwal', count: all.length },
            { value: 'today', label: `Tersedia hari ${DAYS[today]}`, count: availableToday.length },
          ]}
        />

        <div className={s.controls}>
          <div className={s.search}>
            <label htmlFor="cari-jadwal">Cari nama, spesialis, atau ruang</label>
            <div className={s.searchRow}>
              <Search aria-hidden="true" />
              <input id="cari-jadwal" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: anak, jantung, Poli Gigi" autoComplete="off" />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                  <X aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div className={s.select}>
            <label htmlFor="pilih-poli">Poli / spesialis</label>
            <select id="pilih-poli" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              <option value="">Semua poli</option>
              {specialties.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>
        </div>

        <FilterChips
          label="Hari praktik"
          value={day === null ? 'all' : String(day)}
          onChange={(v) => {
            setDay(v === 'all' ? null : Number(v));
            if (v !== 'all') setTodayOnly(false);
          }}
          options={[{ value: 'all', label: 'Semua hari' }, ...WEEKDAYS.map((d, i) => ({ value: String(i), label: d }))]}
        />

        {active.length > 0 && (
          <div className={s.active}>
            <span>Filter aktif:</span>
            {active.map((f) => (
              <button key={f.label} type="button" onClick={f.clear} aria-label={`Hapus filter ${f.label}`}>
                {f.label} <X aria-hidden="true" />
              </button>
            ))}
            <button type="button" className="link-button" onClick={reset}>
              Reset filter
            </button>
          </div>
        )}
      </div>

      <p className={s.result} role="status">
        Menampilkan {rows.length} dokter
        {day !== null && ` · Hari ${DAYS[day]}`}
        {specialty && ` · ${poli(specialty)}`}
        {todayOnly && ` · Tersedia hari ${DAYS[today]}`}
      </p>

      {rows.length === 0 ? (
        <div className={s.none}>
          <p>Tidak ada dokter yang cocok dengan filter ini.</p>
          <button type="button" className="btn btn-outline" onClick={reset}>
            Reset semua filter
          </button>
        </div>
      ) : (
        <ul className={s.cards}>
          {rows.map(({ doctor, status }) => (
            <DoctorCard key={doctor.id} doctor={doctor} status={status} activeDay={day ?? today} />
          ))}
        </ul>
      )}
    </>
  );
}

function DoctorCard({ doctor, status, activeDay }: { doctor: Doctor; status: DoctorStatus; activeDay: number }) {
  const hours = hoursForDay(doctor, activeDay);
  const dayHours = hours?.length ? `${formatRanges(hours)} WIB` : '';
  const showDayHours = dayHours && dayHours !== doctor.time.trim();
  const practiceDays = DAYS.filter((d) => doctor.days.includes(d));

  return (
    <li className={s.card}>
      <div className={s.cardHead}>
        <DoctorPhoto key={doctor.image} name={doctor.name} src={doctor.image} />
        <div>
          <h2>{doctor.name}</h2>
          <p className={s.specialty}>{doctor.specialty}</p>
          {doctor.subSpecialty && <p className={s.sub}>{doctor.subSpecialty}</p>}
          {doctor.subSpecialty.includes(OSS) && <span className={s.oss}>{OSS}</span>}
        </div>
      </div>
      <p className={s.status}>
        <StatusLabel status={status} />
        <span>{status.detail}</span>
      </p>
      <dl className={s.facts}>
        <div>
          <dt>Hari praktik</dt>
          <dd>
            <ul className={s.days}>
              {practiceDays.map((d) => (
                <li key={d} className={d === DAYS[activeDay] ? s.dayActive : undefined}>
                  {d}
                  {d === DAYS[activeDay] && <span className="sr-only"> (hari dipilih)</span>}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>Jam praktik</dt>
          <dd>
            {doctor.time}
            {showDayHours && (
              <span className={s.dayHours}>
                Hari {DAYS[activeDay]}: {dayHours}
              </span>
            )}
          </dd>
        </div>
        {doctor.room && (
          <div>
            <dt>Ruang</dt>
            <dd>{doctor.room}</dd>
          </div>
        )}
      </dl>
      <Link to="/pendaftaran" className={`btn btn-outline ${s.register}`} aria-label={`Daftar antrean ${doctor.name}`}>
        <Ticket /> Daftar antrean
      </Link>
    </li>
  );
}

function Posters() {
  const [day, setDay] = useState('all');
  const [open, setOpen] = useState<(typeof POSTERS)[number] | null>(null);
  const shown = day === 'all' ? POSTERS : POSTERS.filter((p) => p.day === day);

  return (
    <>
      <div className={s.filters}>
        <FilterChips
          label="Hari poster"
          value={day}
          onChange={setDay}
          options={[{ value: 'all', label: 'Semua' }, ...WEEKDAYS.map((d) => ({ value: d, label: d }))]}
        />
        <p className={s.result}>Poster jadwal resmi, diperbarui {POSTERS_UPDATED}.</p>
      </div>
      <ul className={s.posters}>
        {shown.map((p) => (
          <li key={p.file}>
            <button type="button" onClick={() => setOpen(p)} aria-haspopup="dialog">
              <span className={s.posterImage}>
                <img src={p.src} alt="" loading="lazy" decoding="async" />
                <span className={s.posterDay}>{p.day}</span>
              </span>
              <span className={s.posterTitle}>{p.title}</span>
              <span className={s.posterPoli}>Poli: {p.poli}</span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={open !== null} onClose={() => setOpen(null)} labelledBy="poster-judul" className={s.posterDialog}>
        {open && (
          <div className={s.posterView}>
            <div className={s.posterViewHead}>
              <div>
                <h2 id="poster-judul">{open.title}</h2>
                <p>Poli: {open.poli}</p>
              </div>
              <button type="button" className="btn btn-outline" onClick={() => setOpen(null)}>
                Tutup
              </button>
            </div>
            <img src={open.src} alt={`${open.title}. Poli: ${open.poli}`} />
            <a href={open.src} target="_blank" rel="noopener" download className="btn btn-primary">
              <ExternalLink /> Buka di tab baru / Unduh
            </a>
          </div>
        )}
      </Dialog>
    </>
  );
}
