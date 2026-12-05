import { useState } from 'react';
import { Link } from 'react-router';
import { Activity, Ambulance, BedDouble, ClipboardCheck, ShieldCheck, Siren, Stethoscope, Ticket, type LucideIcon } from 'lucide-react';
import { PAGE_META } from '../../content/meta';
import { INTRO, SERVICE_CATEGORIES } from '../../content/pages';
import { PHONE_IGD } from '../../content/site';
import { FilterChips } from '../components/bits';
import { useContent } from '../data';
import { useOpenIgd } from '../igd';
import { useMeta } from '../useMeta';
import s from './Services.module.css';

const ICONS: Record<string, LucideIcon> = { Activity, Ambulance, BedDouble, ClipboardCheck, ShieldCheck, Stethoscope };
const ALL = 'Semua';

export function Services() {
  useMeta({ ...PAGE_META['/layanan'], path: '/layanan' });
  const openIgd = useOpenIgd();
  const services = useContent('services');
  const [category, setCategory] = useState(ALL);

  const items = services.data ?? [];
  const shown = category === ALL ? items : items.filter((x) => x.category === category);
  const options = [ALL, ...SERVICE_CATEGORIES].map((c) => ({
    value: c,
    label: c,
    count: c === ALL ? items.length : items.filter((x) => x.category === c).length,
  }));

  return (
    <>
      <div className="wrap page-head">
        <h1>{INTRO.layanan.title}</h1>
        <p>{INTRO.layanan.text}</p>
      </div>
      <div className="wrap">
        {!services.data ? (
          <p className="empty">{services.error ? 'Daftar layanan belum dapat dimuat. Coba muat ulang halaman.' : 'Memuat layanan…'}</p>
        ) : (
          <>
            <FilterChips label="Kategori layanan" options={options} value={category} onChange={setCategory} />
            {shown.length === 0 ? (
              <p className="empty">Belum ada layanan di kategori ini.</p>
            ) : (
              <ul className={s.list}>
                {shown.map((service) => {
                  const Icon = ICONS[service.icon] ?? Activity;
                  const emergency = service.category === 'Kegawatdaruratan';
                  return (
                    <li key={service.id} className={emergency ? s.emergency : undefined}>
                      <article>
                        <p className={s.category}>
                          <Icon aria-hidden="true" /> {service.category}
                        </p>
                        <h2>{service.name}</h2>
                        <p className={s.description}>{service.description}</p>
                        {service.features.length > 0 && (
                          <ul className={s.features}>
                            {service.features.map((f) => (
                              <li key={f}>{f}</li>
                            ))}
                          </ul>
                        )}
                        <div className={s.action}>
                          {emergency ? (
                            <button type="button" className="btn btn-igd" onClick={openIgd} aria-haspopup="dialog">
                              <Siren /> Hotline IGD {PHONE_IGD.label}
                            </button>
                          ) : (
                            <Link to="/pendaftaran" className="btn btn-outline">
                              <Ticket /> Daftar layanan online
                            </Link>
                          )}
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
}
