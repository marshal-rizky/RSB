import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { QRCodeSVG } from 'qrcode.react';
import { ExternalLink, Phone, Siren, Smartphone } from 'lucide-react';
import { PAGE_META } from '../../content/meta';
import { JKN, JKN_NOTES, JKN_STEPS } from '../../content/pages';
import { PHONE_IGD, PHONE_INFO } from '../../content/site';
import { Dialog } from '../components/Dialog';
import { useOpenIgd } from '../igd';
import { useMeta } from '../useMeta';
import s from './Registration.module.css';

type Platform = 'android' | 'ios' | 'desktop';

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  // iPadOS reports itself as a Mac; touch support tells them apart.
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
}

const STORE = { android: JKN.play, ios: JKN.appStore } as const;
const FALLBACK_MS = 1800;

/** Tries the app; if the page is still in front after ~1.8 s the app is not installed, so go to the store. */
function openMobileJkn(platform: 'android' | 'ios') {
  window.location.href = platform === 'android' ? JKN.androidIntent : JKN.ios;
  window.setTimeout(() => {
    if (document.visibilityState === 'visible') window.location.href = STORE[platform];
  }, FALLBACK_MS);
}

export function Registration() {
  useMeta({ ...PAGE_META['/pendaftaran'], path: '/pendaftaran' });
  const openIgd = useOpenIgd();
  const [qrOpen, setQrOpen] = useState(false);
  const [step, setStep] = useState(0);

  // The desktop QR code points here with ?buka=jkn: on a phone, go straight to the right app store
  // (which offers "Open" when Mobile JKN is already installed).
  const [params] = useSearchParams();
  useEffect(() => {
    const platform = detectPlatform();
    if (params.get('buka') === 'jkn' && platform !== 'desktop') window.location.replace(STORE[platform]);
  }, [params]);

  const reserve = () => {
    const platform = detectPlatform();
    if (platform === 'desktop') setQrOpen(true);
    else openMobileJkn(platform);
  };
  const qrTarget = `${window.location.origin}/pendaftaran?buka=jkn`;

  return (
    <>
      <div className="wrap page-head">
        <h1>Pendaftaran online lewat Mobile JKN</h1>
        <p>
          Pendaftaran berobat dilakukan lewat aplikasi resmi <strong>Mobile JKN</strong> dari BPJS Kesehatan. Website ini
          tidak membuat antrean sendiri.
        </p>
      </div>

      <div className={`wrap ${s.top}`}>
        <section className={s.cta} aria-labelledby="judul-reservasi">
          <h2 id="judul-reservasi">Reservasi poliklinik</h2>
          <button type="button" className="btn btn-primary" onClick={reserve}>
            <Smartphone /> Reservasi melalui Mobile JKN
          </button>
          <p className={s.important}>
            <strong>Penting:</strong> tombol ini hanya membuka atau mengarahkan ke aplikasi Mobile JKN,{' '}
            <strong>bukan</strong> melakukan reservasi otomatis. Pemilihan poli, jadwal, dan konfirmasi pendaftaran tetap
            dilakukan di aplikasi.
          </p>
        </section>

        <section aria-labelledby="judul-alur" className={s.flow}>
          <h2 id="judul-alur">Apa yang terjadi saat tombol ditekan</h2>
          <ol>
            <li>Anda menekan tombol di website ini.</li>
            <li>Bila Mobile JKN sudah terpasang, aplikasi langsung terbuka.</li>
            <li>Bila belum, Anda diarahkan ke Google Play atau App Store untuk memasangnya.</li>
            <li>Selesaikan pendaftaran di aplikasi Mobile JKN.</li>
          </ol>
        </section>
      </div>

      <section className="section" aria-labelledby="judul-langkah">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="judul-langkah">Alur pendaftaran di Mobile JKN</h2>
              <p>Pilih langkah untuk melihat detailnya.</p>
            </div>
          </div>
          <ol className={s.steps}>
            {JKN_STEPS.map((item, i) => (
              <li key={item.title} className={i === step ? s.current : undefined}>
                <button type="button" onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}>
                  <span className={s.num} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <strong>
                      <span className="sr-only">Langkah {i + 1}: </span>
                      {item.title}
                    </strong>
                    <span className={s.stepText}>{item.text}</span>
                  </span>
                </button>
                {/* Shown for the chosen step; still read by screen readers and printed for every step. */}
                <p className={i === step ? s.detail : `${s.detail} ${s.detailHidden}`}>{item.detail}</p>
              </li>
            ))}
          </ol>
          <button type="button" className="btn btn-outline" onClick={() => setStep((step + 1) % JKN_STEPS.length)}>
            {step === JKN_STEPS.length - 1 ? 'Kembali ke langkah 1' : 'Langkah selanjutnya'}
          </button>
        </div>
      </section>

      <section className="section" aria-labelledby="judul-catatan">
        <div className="wrap">
          <div className="section-head">
            <h2 id="judul-catatan">Hal yang perlu diperhatikan</h2>
          </div>
          <ul className={s.notes}>
            {JKN_NOTES.map((n) => (
              <li key={n.title}>
                <strong>{n.title}</strong>
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="judul-bantuan">
        <div className={`wrap ${s.help}`}>
          <div>
            <h2 id="judul-bantuan">Mengalami kendala saat mendaftar?</h2>
            <p>Hubungi petugas informasi dan pendaftaran, atau hotline IGD untuk keadaan darurat.</p>
          </div>
          <div className={s.helpActions}>
            <a href={PHONE_INFO.href} className="btn btn-outline">
              <Phone /> Petugas {PHONE_INFO.label}
            </a>
            <button type="button" className="btn btn-igd" onClick={openIgd} aria-haspopup="dialog">
              <Siren /> Hotline IGD {PHONE_IGD.label}
            </button>
          </div>
        </div>
      </section>

      <Dialog open={qrOpen} onClose={() => setQrOpen(false)} labelledBy="qr-judul">
        <div className={s.qr}>
          <h2 id="qr-judul">Akses Mobile JKN di smartphone</h2>
          <p>
            Mobile JKN adalah aplikasi untuk ponsel. Pindai kode QR ini dengan kamera ponsel: Anda akan diarahkan ke Google Play
            atau App Store sesuai ponsel Anda.
          </p>
          <QRCodeSVG value={qrTarget} size={208} level="M" marginSize={4} title="Kode QR menuju Mobile JKN di toko aplikasi" className={s.code} />
          <ul className={s.qrLinks}>
            <li>
              <a href={JKN.play} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden="true" /> Google Play
              </a>
            </li>
            <li>
              <a href={JKN.appStore} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden="true" /> App Store
              </a>
            </li>
            <li>
              <a href={JKN.portal} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden="true" /> Portal BPJS Kesehatan
              </a>
            </li>
          </ul>
          <button type="button" className="btn btn-primary" onClick={() => setQrOpen(false)}>
            Saya mengerti
          </button>
        </div>
      </Dialog>
    </>
  );
}
