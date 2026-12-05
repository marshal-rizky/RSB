import { createContext, useContext, useState, type ReactNode } from 'react';
import { Phone } from 'lucide-react';
import { MAPS_URL, NAME, PHONE_IGD, PHONE_POLRI, TRIAGE } from '../content/site';
import { Dialog } from './components/Dialog';
import s from './igd.module.css';

const OpenIgd = createContext<() => void>(() => {});

/** Opens the global IGD panel. Used by the header, bottom nav, home, services, registration and footer. */
export const useOpenIgd = () => useContext(OpenIgd);

export function IgdProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <OpenIgd.Provider value={() => setOpen(true)}>
      {children}
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="igd-judul" className={s.dialog}>
        <IgdPanel onClose={() => setOpen(false)} />
      </Dialog>
    </OpenIgd.Provider>
  );
}

function IgdPanel({ onClose }: { onClose: () => void }) {
  return (
    <>
      <div className={s.head}>
        <div>
          <h2 id="igd-judul">Instalasi Gawat Darurat (IGD) 24 Jam</h2>
          <p>{NAME}</p>
        </div>
        <button type="button" className={s.close} onClick={onClose}>
          Tutup
        </button>
      </div>
      <div className={s.body}>
        <div className={s.calls}>
          <a href={PHONE_IGD.href} className={s.callMain}>
            <Phone />
            <span>
              <small>Hotline langsung IGD</small>
              <strong>{PHONE_IGD.label}</strong>
            </span>
          </a>
          <a href={PHONE_POLRI.href} className={s.call}>
            <Phone />
            <span>
              <small>Call Center POLRI (bebas pulsa)</small>
              <strong>{PHONE_POLRI.label}</strong>
            </span>
          </a>
        </div>

        <section aria-labelledby="triase-judul">
          <h3 id="triase-judul" className={s.subhead}>
            Panduan tingkat kegawatan (triase ATS)
          </h3>
          <ul className={s.triage}>
            {TRIAGE.map((t) => (
              <li key={t.level} className={s[t.colour]}>
                <h4>
                  {t.level} ({t.colour}): {t.response}
                </h4>
                <p className={s.meaning}>{t.meaning}</p>
                <p>Contoh: {t.examples}</p>
              </li>
            ))}
          </ul>
        </section>

        <p className={s.note}>
          IGD berada di sayap kiri gedung utama.{' '}
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
            Buka peta
          </a>
        </p>
        <p className={s.note}>Dokter spesialis on-call 24/7.</p>
      </div>
    </>
  );
}
