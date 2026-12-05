import { useState } from 'react';
import { Link } from 'react-router';
import { CalendarDays } from 'lucide-react';
import { PAGE_META } from '../../content/meta';
import { INTRO, isGeneralFacility } from '../../content/pages';
import { Gallery } from '../components/Gallery';
import { useContent } from '../data';
import { useMeta } from '../useMeta';
import s from './Facilities.module.css';

/** Exactly two kinds, for good: a two-sided switch rather than an open-ended filter list. */
const SIDES = [
  { key: 'penunjang', label: 'Penunjang medis', text: 'Alat dan layanan pemeriksaan' },
  { key: 'umum', label: 'Fasilitas umum', text: 'Kenyamanan pasien dan keluarga' },
] as const;

export function Facilities() {
  useMeta({ ...PAGE_META['/fasilitas'], path: '/fasilitas' });
  const facilities = useContent('facilities');
  const [side, setSide] = useState<(typeof SIDES)[number]['key']>('penunjang');

  const items = facilities.data ?? [];
  const bySide = {
    penunjang: items.filter((f) => !isGeneralFacility(f.category)),
    umum: items.filter((f) => isGeneralFacility(f.category)),
  };
  const shown = bySide[side];

  return (
    <>
      <div className="wrap page-head">
        <h1>{INTRO.fasilitas.title}</h1>
        <p>{INTRO.fasilitas.text}</p>
      </div>
      <div className="wrap">
        {!facilities.data ? (
          <p className="empty">{facilities.error ? 'Data fasilitas belum dapat dimuat. Coba muat ulang halaman.' : 'Memuat fasilitas…'}</p>
        ) : (
          <>
            <div role="group" aria-label="Jenis fasilitas" className={s.switch}>
              {SIDES.map((x) => (
                <button key={x.key} type="button" aria-pressed={side === x.key} onClick={() => setSide(x.key)}>
                  <span className={s.switchLabel}>
                    {x.label} <span className={s.switchCount}>{bySide[x.key].length}</span>
                  </span>
                  <span className={s.switchText}>{x.text}</span>
                </button>
              ))}
            </div>
            {shown.length === 0 ? (
              <p className="empty">Belum ada fasilitas di bagian ini.</p>
            ) : (
              <ul className={s.list}>
                {shown.map((f) => (
                  <li key={f.id}>
                    <Gallery images={f.images.length ? f.images : [f.image].filter(Boolean)} name={f.name} />
                    <article className={s.text}>
                      {f.tag && (
                        <p className={s.meta}>
                          <span className={s.tag}>{f.tag}</span>
                        </p>
                      )}
                      <h2>{f.name}</h2>
                      <p className={s.description}>{f.description}</p>
                      {f.specs.length > 0 && (
                        <ul className={s.specs} aria-label="Spesifikasi">
                          {f.specs.map((spec) => (
                            <li key={spec}>{spec}</li>
                          ))}
                        </ul>
                      )}
                      {/* Booking fits medical support, not a canteen or a TV. */}
                      {side === 'penunjang' && (
                        <Link to="/pendaftaran" className="btn btn-outline">
                          <CalendarDays /> Konsultasi / jadwalkan pemeriksaan
                        </Link>
                      )}
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
}
