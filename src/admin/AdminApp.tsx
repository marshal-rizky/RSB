import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Bed, CircleAlert, CircleCheck, ExternalLink, Hospital, LogOut, Newspaper, Pencil, Plus, Stethoscope, Trash2, Upload, UserRound, X } from 'lucide-react';
import { api, type Item, type User } from './api';
import { DAYS, SECTIONS, type Field, type Section } from './schemas';
import { getDoctorImageUrl } from '../utils/assetHelper';
import { getVideoEmbed } from '../utils/videoEmbed';
import { getDoctorAvailability, useWibClock } from '../utils/scheduleHelper';
import type { Doctor } from '../types';

const ICONS = { doctors: UserRound, services: Stethoscope, facilities: Hospital, news: Newspaper, beds: Bed };

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0d2240] focus:outline-none focus:ring-2 focus:ring-[#0d2240]/20';

export const AdminApp: React.FC = () => {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    api.me().then((r) => setUser(r.user)).catch(() => setUser(null));
  }, []);

  if (user === undefined) return <div className="p-10 text-sm text-slate-500">Memuat…</div>;
  if (!user) return <Login onLogin={setUser} />;
  return <Dashboard user={user} onLogout={() => api.logout().finally(() => setUser(null))} />;
};

const Login: React.FC<{ onLogin: (u: User) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin((await api.login(username, password)).user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#000b21] to-[#0d2240] p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl p-8 shadow-2xl space-y-4">
        <div className="text-center">
          <img src="./assets/images/lemdiklat_polri.png" alt="" className="w-14 h-14 mx-auto object-contain" />
          <h1 className="mt-3 text-lg font-extrabold text-[#000b21]">CMS RS Bhayangkara</h1>
          <p className="text-xs text-slate-500">Tk. III Lemdiklat POLRI</p>
        </div>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-slate-700">Username</span>
          <input className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-slate-700">Password</span>
          <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-[#000b21] py-2.5 text-sm font-bold text-white hover:bg-[#0d2240] disabled:opacity-60 cursor-pointer">
          {busy ? 'Memproses…' : 'Masuk'}
        </button>
      </form>
    </div>
  );
};

const Dashboard: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const [active, setActive] = useState<Section>(SECTIONS[0]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-64 shrink-0 bg-[#000b21] text-white flex md:flex-col">
        <div className="hidden md:block p-5 border-b border-white/10">
          <p className="font-extrabold">CMS RS Bhayangkara</p>
          <p className="text-xs text-slate-400">Masuk sebagai {user.username}</p>
        </div>
        <nav className="flex md:flex-col gap-1 p-2 md:p-3 overflow-x-auto flex-1">
          {SECTIONS.map((s) => {
            const Icon = ICONS[s.type];
            return (
              <button
                key={s.type}
                onClick={() => setActive(s)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                  active.type === s.type ? 'bg-amber-500 text-[#000b21]' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" /> {s.label}
              </button>
            );
          })}
        </nav>
        <div className="flex md:flex-col gap-1 p-2 md:p-3 md:border-t border-white/10">
          <a href="./" target="_blank" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10">
            <ExternalLink className="w-4 h-4" /> <span className="hidden md:inline">Lihat website</span>
          </a>
          <button onClick={onLogout} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 cursor-pointer">
            <LogOut className="w-4 h-4" /> <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-4 md:p-8">
        <ItemList key={active.type} section={active} />
      </main>
    </div>
  );
};

const ItemList: React.FC<{ section: Section }> = ({ section }) => {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const now = useWibClock(60000);

  const load = () => api.list(section.type).then(setItems).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const remove = async (item: Item) => {
    if (!confirm(`Hapus "${section.title(item)}"?`)) return;
    try {
      await api.remove(section.type, item.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const move = async (index: number, delta: number) => {
    if (!items) return;
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    setItems(next);
    try {
      await api.reorder(section.type, next.map((i) => i.id));
    } catch (e) {
      setError((e as Error).message);
      load();
    }
  };

  const q = query.toLowerCase().trim();
  const visible = (items ?? []).filter((i) => !q || `${section.title(i)} ${section.subtitle(i)}`.toLowerCase().includes(q));

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#000b21]">{section.label}</h1>
          <p className="text-xs text-slate-500">{items ? `${items.length} data` : 'Memuat…'}</p>
        </div>
        <div className="flex gap-2">
          <input className={`${inputClass} w-48`} placeholder="Cari…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button
            onClick={() => setEditing(section.defaults())}
            className="flex items-center gap-1.5 rounded-lg bg-[#000b21] px-4 py-2 text-sm font-bold text-white hover:bg-[#0d2240] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Tambah {section.singular}
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {visible.map((item) => {
          const index = items!.indexOf(item);
          const docAvail = section.type === 'doctors' ? getDoctorAvailability(item as unknown as Doctor, 'Semua', now) : null;
          return (
            <li key={item.id} className="flex items-center gap-3 px-4 py-3">
              {section.type === 'doctors' && (
                <img src={getDoctorImageUrl(String(item.image ?? ''))} alt="" className="w-10 h-10 rounded-lg object-cover object-top bg-slate-100 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-bold text-[#000b21]">{section.title(item)}</p>
                  {docAvail && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${docAvail.badgeClass}`}>
                      {docAvail.dotClass && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${docAvail.dotClass}`} />}
                      <span>{docAvail.label}</span>
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-slate-500">{section.subtitle(item)}</p>
              </div>
              {!q && (
                <>
                  <IconButton label="Naik" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="w-4 h-4" /></IconButton>
                  <IconButton label="Turun" disabled={index === items!.length - 1} onClick={() => move(index, 1)}><ArrowDown className="w-4 h-4" /></IconButton>
                </>
              )}
              <IconButton label="Ubah" onClick={() => setEditing(item)}><Pencil className="w-4 h-4" /></IconButton>
              <IconButton label="Hapus" danger onClick={() => remove(item)}><Trash2 className="w-4 h-4" /></IconButton>
            </li>
          );
        })}
        {items && visible.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">Belum ada data.</li>}
      </ul>

      {editing && (
        <ItemForm
          section={section}
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
};

const IconButton: React.FC<{ label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }> = ({
  label, onClick, disabled, danger, children,
}) => (
  <button
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={`p-2 rounded-lg disabled:opacity-25 cursor-pointer disabled:cursor-default ${danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-600 hover:bg-slate-100'}`}
  >
    {children}
  </button>
);

const ItemForm: React.FC<{
  section: Section;
  initial: Record<string, unknown>;
  onClose: () => void;
  onSaved: () => void;
}> = ({ section, initial, onClose, onSaved }) => {
  const [values, setValues] = useState<Record<string, unknown>>(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const set = (key: string, value: unknown) => setValues((v) => ({ ...v, [key]: value }));

  // A video link pasted into an image field belongs in the video field; move it there instead of
  // keeping a "picture" that cannot load.
  const videoKey = section.fields.find((f) => f.kind === 'video')?.key;
  const setField = (field: Field, value: unknown) => {
    setNotice('');
    if (videoKey && field.kind === 'image' && typeof value === 'string' && getVideoEmbed(value)) {
      set(videoKey, value.trim());
      set(field.key, '');
      setNotice('Itu link video, jadi dipindahkan ke kolom "Link video". Kolom gambar hanya untuk foto.');
      return;
    }
    if (videoKey && field.kind === 'images' && Array.isArray(value)) {
      const link = value.find((v) => typeof v === 'string' && getVideoEmbed(v));
      if (link) {
        set(videoKey, String(link).trim());
        set(field.key, value.filter((v) => v !== link));
        setNotice('Itu link video, jadi dipindahkan ke kolom "Link video". Galeri hanya untuk foto.');
        return;
      }
    }
    set(field.key, value);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = section.prepare ? await section.prepare(values) : values;
      if (typeof data.id === 'string') await api.update(section.type, data as Item);
      else await api.create(section.type, data);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl flex flex-col"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="font-extrabold text-[#000b21]">{typeof initial.id === 'string' ? 'Ubah' : 'Tambah'} {section.singular}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Tutup">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 space-y-4 px-6 py-5">
          {notice && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">{notice}</p>
          )}
          {section.fields.map((field) => (
            <FieldInput key={field.key} field={field} value={values[field.key]} onChange={(v) => setField(field, v)} />
          ))}
        </div>
        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
          {error && <p className="mr-auto text-xs font-semibold text-red-600">{error}</p>}
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">Batal</button>
          <button disabled={busy} className="rounded-lg bg-[#000b21] px-5 py-2 text-sm font-bold text-white hover:bg-[#0d2240] disabled:opacity-60 cursor-pointer">
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  );
};

const FieldInput: React.FC<{ field: Field; value: unknown; onChange: (v: unknown) => void }> = ({ field, value, onChange }) => {
  const label = <span className="text-xs font-bold text-slate-700">{field.label}</span>;
  const required = 'required' in field && field.required;

  switch (field.kind) {
    case 'textarea':
      return (
        <label className="block space-y-1">{label}
          <textarea className={inputClass} rows={field.key === 'body' ? 10 : 3} value={String(value ?? '')} required={required} onChange={(e) => onChange(e.target.value)} />
        </label>
      );
    case 'number':
      return (
        <label className="block space-y-1">{label}
          <input type="number" className={inputClass} value={value === undefined ? '' : String(value)} min={field.min} max={field.max} step={field.step ?? 1} required={required}
            onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
        </label>
      );
    case 'select':
      return (
        <label className="block space-y-1">{label}
          <select className={inputClass} value={String(value ?? field.options[0])} onChange={(e) => onChange(e.target.value)}>
            {field.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      );
    case 'checkbox':
      return (
        <label className="flex items-center gap-2">
          <input type="checkbox" className="w-4 h-4" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />{label}
        </label>
      );
    case 'list':
      return (
        <label className="block space-y-1">{label}
          <textarea className={inputClass} rows={4} value={((value as string[]) ?? []).join('\n')}
            onChange={(e) => onChange(e.target.value.split('\n'))}
            onBlur={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))} />
        </label>
      );
    case 'days': {
      const selected = (value as string[]) ?? [];
      return (
        <fieldset className="space-y-1">{label}
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <label key={day} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${selected.includes(day) ? 'border-[#000b21] bg-[#000b21] text-white' : 'border-slate-300 text-slate-700'}`}>
                <input type="checkbox" className="sr-only" checked={selected.includes(day)}
                  onChange={() => onChange(selected.includes(day) ? selected.filter((d) => d !== day) : DAYS.filter((d) => d === day || selected.includes(d)))} />
                {day}
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    case 'image':
      return (
        <div className="space-y-1">{label}
          <ImageInput value={String(value ?? '')} onChange={onChange} />
        </div>
      );
    case 'images':
      return (
        <div className="space-y-1">{label}
          <GalleryInput value={(value as string[]) ?? []} onChange={onChange} />
        </div>
      );
    case 'video':
      return (
        <div className="space-y-1">{label}
          <VideoInput value={String(value ?? '')} onChange={onChange} />
        </div>
      );
    default:
      return (
        <label className="block space-y-1">{label}
          <input type={field.kind === 'date' ? 'date' : 'text'} className={inputClass} value={String(value ?? '')} required={required} onChange={(e) => onChange(e.target.value)} />
        </label>
      );
  }
};

const ImageInput: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange((await api.upload(file)).url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-start gap-3">
      <div className="w-20 h-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
        {value && <img src={getDoctorImageUrl(value)} alt="" className="w-full h-full object-cover object-top" />}
      </div>
      <div className="flex-1 space-y-2">
        <input className={inputClass} placeholder="URL gambar (link video taruh di kolom Link video)" value={value} onChange={(e) => onChange(e.target.value)} />
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <Upload className="w-3.5 h-3.5" /> {busy ? 'Mengompres & mengunggah…' : 'Unggah (JPG/PNG/WebP, otomatis dikompres ≤300 KB)'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
        </label>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
};

const VideoInput: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const link = value.trim();
  const video = link ? getVideoEmbed(link) : null;

  return (
    <div className="space-y-2">
      <input
        className={inputClass}
        placeholder="Tempel link Instagram, YouTube, atau TikTok"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {!link && (
        <p className="text-xs text-slate-500">
          Contoh: youtube.com/watch?v=…, youtube.com/shorts/…, instagram.com/reel/…, tiktok.com/@akun/video/…
        </p>
      )}
      {link && !video && (
        <p className="flex items-start gap-1.5 text-xs font-semibold text-red-600">
          <CircleAlert className="w-4 h-4 shrink-0" />
          Link tidak dikenali. Pakai link lengkap post/reel Instagram, video YouTube, atau video TikTok (bukan link pendek vt.tiktok.com).
        </p>
      )}
      {video && (
        <>
          <p className="flex items-start gap-1.5 text-xs font-semibold text-emerald-700">
            <CircleCheck className="w-4 h-4 shrink-0" />
            Video {video.platform} terdeteksi.
            {video.platform !== 'YouTube' && ' Bila gambar sampul kosong, sampul diambil otomatis saat disimpan.'}
          </p>
          <div className={video.portrait ? 'w-44 aspect-[9/16]' : 'w-full max-w-sm aspect-video'}>
            <iframe
              src={video.src}
              title="Pratinjau video"
              className="w-full h-full rounded-lg border border-slate-200 bg-slate-100"
              allow="encrypted-media; picture-in-picture; fullscreen"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </>
      )}
    </div>
  );
};

// Photo gallery: pick several files at once (each compressed to <=300 KB), or add an image URL.
const GalleryInput: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');
  const list = value.filter(Boolean);

  const uploadMany = async (files: File[]) => {
    if (!files.length) return;
    setError('');
    const added: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress(`Mengompres & mengunggah ${i + 1}/${files.length}…`);
        added.push((await api.upload(files[i])).url);
      }
    } catch (e) {
      setError(`${files[added.length]?.name ?? 'File'}: ${(e as Error).message}`);
    } finally {
      setProgress('');
      if (added.length) onChange([...list, ...added]);
    }
  };

  const addUrl = () => {
    if (!url.trim()) return;
    onChange([...list, url.trim()]);
    setUrl('');
  };

  return (
    <div className="space-y-2">
      {list.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {list.map((src, i) => (
            <div key={src + i} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img src={getDoctorImageUrl(src)} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label={`Hapus foto ${i + 1}`}
                onClick={() => onChange(list.filter((_, j) => j !== i))}
                className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-red-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
        <Upload className="w-3.5 h-3.5" /> {progress || 'Unggah foto (bisa pilih banyak sekaligus)'}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={Boolean(progress)}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            uploadMany(files);
          }}
        />
      </label>
      <div className="flex gap-2">
        <input
          className={inputClass}
          placeholder="…atau tempel URL gambar"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addUrl();
            }
          }}
        />
        <button type="button" onClick={addUrl} className="rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
          Tambah
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
