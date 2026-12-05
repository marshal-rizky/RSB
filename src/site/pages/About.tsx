import { MapPin, Navigation } from 'lucide-react';
import { PAGE_META } from '../../content/meta';
import { ABOUT, NAVIGATE_URL } from '../../content/pages';
import { ADDRESS_FULL, ARRIVAL, EMAIL, MAP_EMBED, MAPS_URL, MOTTO, PHONE_IGD, PHONE_INFO } from '../../content/site';
import { useMeta } from '../useMeta';
import s from './About.module.css';

export function About() {
  useMeta({ ...PAGE_META['/tentang'], path: '/tentang' });

  return (
    <>
      <div className="wrap page-head">
        <h1>Tentang RS Bhayangkara Tk. III Lemdiklat POLRI</h1>
        <p>{ABOUT.intro}</p>
      </div>

      <div className="wrap">
        <figure className={s.motto}>
          <blockquote>{MOTTO}</blockquote>
          <figcaption>Motto. {ABOUT.mottoText}</figcaption>
        </figure>
      </div>

      <section className="section" aria-labelledby="judul-sambutan">
        <div className={`wrap ${s.leader}`}>
          <figure className={s.portrait}>
            <img src={ABOUT.leader.photo} alt={`Foto ${ABOUT.leader.name}`} loading="lazy" decoding="async" />
            <figcaption>
              <span>{ABOUT.leader.rank}</span>
              <strong>{ABOUT.leader.name}</strong>
              <span>{ABOUT.leader.role}</span>
            </figcaption>
          </figure>
          <div>
            <p className={s.kicker}>Sambutan Kepala Rumah Sakit</p>
            <h2 id="judul-sambutan">{ABOUT.welcomeTitle}</h2>
            <blockquote className={s.welcome}>
              {ABOUT.welcome.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <footer>{ABOUT.welcomeSign}</footer>
            </blockquote>
            <ul className={s.badges}>
              {ABOUT.badges.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="judul-tentang">
        <div className={`wrap ${s.about}`}>
          <div>
            <p className={s.kicker}>Tentang kami</p>
            <h2 id="judul-tentang">{ABOUT.aboutTitle}</h2>
            {ABOUT.about.map((p) => (
              <p key={p.slice(0, 24)} className={s.text}>
                {p}
              </p>
            ))}
          </div>
          <ul className={s.highlights}>
            {ABOUT.highlights.map((h) => (
              <li key={h.title}>
                <strong>{h.title}</strong>
                <span>{h.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="wrap">
          <img
            className={s.building}
            src="/assets/images/rsb-gedung.jpg"
            alt="Gedung RS Bhayangkara Lemdiklat POLRI di Jl. Ciputat Raya No.40"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section className="section" aria-labelledby="judul-visi">
        <div className={`wrap ${s.vision}`}>
          <div>
            <h2 id="judul-visi">Visi</h2>
            <p className={s.visionText}>{ABOUT.vision}</p>
          </div>
          <div>
            <h2>Misi</h2>
            <ol className={s.mission}>
              {ABOUT.mission.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="judul-nilai">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="judul-nilai">Tata nilai pelayanan S.I.A.G.A</h2>
            </div>
          </div>
          <ul className={s.values}>
            {ABOUT.values.map((v) => (
              <li key={v.word}>
                <span className={s.letter} aria-hidden="true">
                  {v.word[0]}
                </span>
                <strong>{v.word}</strong>
                <span>{v.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="judul-lokasi">
        <div className={`wrap ${s.location}`}>
          <div>
            <h2 id="judul-lokasi">Lokasi &amp; kedatangan</h2>
            <address>{ADDRESS_FULL}</address>
            <dl className={s.arrival}>
              <div>
                <dt>Gerbang</dt>
                <dd>{ARRIVAL.gate}</dd>
              </div>
              <div>
                <dt>IGD</dt>
                <dd>{ARRIVAL.igd}</dd>
              </div>
              <div>
                <dt>Telepon</dt>
                <dd>
                  Informasi <a href={PHONE_INFO.href}>{PHONE_INFO.label}</a>, IGD <a href={PHONE_IGD.href}>{PHONE_IGD.label}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={EMAIL.href}>{EMAIL.label}</a>
                </dd>
              </div>
              <div>
                <dt>Jam operasional</dt>
                <dd>{ARRIVAL.hours}</dd>
              </div>
            </dl>
            <div className={s.actions}>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <MapPin /> Buka di Google Maps
              </a>
              <a href={NAVIGATE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <Navigation /> Mulai navigasi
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
    </>
  );
}
