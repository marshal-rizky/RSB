import { useEffect, useState, type ComponentType, type FormEvent } from 'react';
import { BedDouble, CalendarDays, ExternalLink, LogOut, Newspaper, ScanLine, Stethoscope, type LucideIcon } from 'lucide-react';
import { LOGOS } from '../content/site';
import { getSession, login, logout, setUnauthorizedHandler, type User } from './api';
import { BedsSection } from './Beds';
import { DoctorsSection } from './Doctors';
import { FacilitiesSection, NewsSection, ServicesSection } from './sections';
import s from './cms.module.css';

const SECTIONS: { key: string; label: string; Icon: LucideIcon; Component: ComponentType }[] = [
  { key: 'dokter', label: 'Dokter & Jadwal', Icon: CalendarDays, Component: DoctorsSection },
  { key: 'layanan', label: 'Layanan Medis', Icon: Stethoscope, Component: ServicesSection },
  { key: 'fasilitas', label: 'Fasilitas', Icon: ScanLine, Component: FacilitiesSection },
  { key: 'berita', label: 'Berita & Pengumuman', Icon: Newspaper, Component: NewsSection },
  { key: 'bed', label: 'Ketersediaan Bed', Icon: BedDouble, Component: BedsSection },
];

export function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [sessionError, setSessionError] = useState('');
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setExpired(true);
    });
    getSession().then(setUser, (e: Error) => {
      setSessionError(e.message);
      setUser(null);
    });
  }, []);

  if (user === undefined) {
    return (
      <main className={s.center}>
        <p role="status">Memeriksa sesi…</p>
      </main>
    );
  }
  if (!user) {
    return (
      <Login
        notice={expired ? 'Sesi berakhir. Silakan masuk lagi.' : sessionError}
        onLogin={(u) => {
          setExpired(false);
          setSessionError('');
          setUser(u);
        }}
      />
    );
  }
  return <Shell user={user} onLogout={() => setUser(null)} />;
}

function Login({ notice, onLogin }: { notice: string; onLogin: (u: User) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await login(username.trim(), password));
    } catch (err) {
      setError((err as Error).message); // includes the 401 and 429 messages from the API
      setBusy(false);
    }
  };

  return (
    <main className={s.center}>
      <form className={s.login} onSubmit={submit}>
        <div className={s.loginLogos}>
          <img src={LOGOS.polri.src} alt={LOGOS.polri.alt} />
          <img src={LOGOS.lemdiklat.src} alt={LOGOS.lemdiklat.alt} />
        </div>
        <h1>Masuk CMS</h1>
        <p className={s.hint}>RS Bhayangkara Tk. III Lemdiklat POLRI</p>
        {notice && !error && <p className={s.notice} role="status">{notice}</p>}
        <div className={s.field}>
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        <div className={s.field}>
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p className={s.formError} role="alert">{error}</p>}
        <button type="submit" className={`${s.btn} ${s.btnMain}`} disabled={busy}>
          {busy ? 'Memeriksa…' : 'Masuk'}
        </button>
      </form>
    </main>
  );
}

function Shell({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [section, setSection] = useState(() => SECTIONS.find((x) => `#${x.key}` === window.location.hash)?.key ?? SECTIONS[0].key);
  const [leaving, setLeaving] = useState(false);
  const current = SECTIONS.find((x) => x.key === section) ?? SECTIONS[0];

  const choose = (key: string) => {
    setSection(key);
    history.replaceState(null, '', `#${key}`);
  };
  const signOut = async () => {
    setLeaving(true);
    try {
      await logout();
    } finally {
      onLogout();
    }
  };

  return (
    <div className={s.shell}>
      <header className={s.top}>
        <a href="/" className={s.brand}>
          <img src={LOGOS.lemdiklat.src} alt="" />
          <span>CMS RS Bhayangkara</span>
        </a>
        <a href="/" target="_blank" rel="noopener" className={s.siteLink}>
          <ExternalLink aria-hidden="true" /> Lihat website
        </a>
        <p className={s.who}>
          Masuk sebagai <strong>{user.username}</strong>
        </p>
        <button type="button" className={`${s.btn} ${s.btnLine} ${s.btnSmall}`} onClick={() => void signOut()} disabled={leaving}>
          <LogOut aria-hidden="true" /> {leaving ? 'Keluar…' : 'Keluar'}
        </button>
      </header>
      <nav className={s.side} aria-label="Bagian CMS">
        {SECTIONS.map(({ key, label, Icon }) => (
          <button key={key} type="button" aria-current={key === section ? 'page' : undefined} onClick={() => choose(key)}>
            <Icon aria-hidden="true" /> {label}
          </button>
        ))}
      </nav>
      <main className={s.main} tabIndex={-1}>
        <current.Component key={current.key} />
      </main>
    </div>
  );
}
