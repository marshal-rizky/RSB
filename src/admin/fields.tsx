import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { parseVideo } from '../lib/video';
import { Dialog } from '../site/components/Dialog';
import { uploadImage } from './api';
import s from './cms.module.css';

export const VIDEO_MOVED = 'Itu link video, jadi dipindahkan ke kolom "Link video". Kolom gambar hanya untuk foto.';

interface Base {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
}

function Wrap({ id, label, required, hint, error, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && <p className={s.hint} id={`${id}-hint`}>{hint}</p>}
      {error && <p className={s.fieldError} id={`${id}-error`}>{error}</p>}
    </div>
  );
}

const describedBy = (id: string, { hint, error }: Base) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

export function TextInput({ value, onChange, type = 'text', ...base }: Base & { value: string; onChange: (v: string) => void; type?: string }) {
  const id = useId();
  return (
    <Wrap id={id} {...base}>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required={base.required} aria-invalid={!!base.error} aria-describedby={describedBy(id, base)} />
    </Wrap>
  );
}

export function NumberInput({ value, onChange, min, max, step = 1, ...base }: Base & { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  const id = useId();
  return (
    <Wrap id={id} {...base}>
      <input
        id={id}
        type="number"
        inputMode={step < 1 ? 'decimal' : 'numeric'}
        value={Number.isFinite(value) ? value : ''}
        min={min}
        max={max}
        step={step}
        required={base.required}
        onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
        aria-invalid={!!base.error}
        aria-describedby={describedBy(id, base)}
      />
    </Wrap>
  );
}

export function TextArea({ value, onChange, rows = 4, ...base }: Base & { value: string; onChange: (v: string) => void; rows?: number }) {
  const id = useId();
  return (
    <Wrap id={id} {...base}>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} required={base.required} aria-invalid={!!base.error} aria-describedby={describedBy(id, base)} />
    </Wrap>
  );
}

export function SelectInput({ value, onChange, options, ...base }: Base & { value: string; onChange: (v: string) => void; options: string[] }) {
  const id = useId();
  return (
    <Wrap id={id} {...base}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={describedBy(id, base)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

export function Checkbox({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className={s.check}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>
        {label}
        {hint && <span>{hint}</span>}
      </label>
    </div>
  );
}

/** One entry per line, for lists like features and specs. */
export const toLines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);

/** Single image: upload (compressed first) or paste a URL, with preview and remove. */
export function ImageField({ label, value, onChange, onVideoLink }: { label: string; value: string; onChange: (v: string) => void; onVideoLink: (link: string) => void }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const typed = (text: string) => {
    if (parseVideo(text)) onVideoLink(text.trim());
    else onChange(text);
  };

  return (
    <fieldset className={s.media}>
      <legend>{label}</legend>
      <div className={s.mediaRow}>
        <div className={s.preview}>{value ? <img src={value} alt={`Pratinjau ${label.toLowerCase()}`} /> : <ImagePlus aria-hidden="true" />}</div>
        <div className={s.mediaControls}>
          <label className={`${s.btn} ${s.btnLine}`} aria-disabled={busy}>
            <Upload aria-hidden="true" /> {busy ? 'Mengompres & mengunggah…' : 'Unggah foto'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <label htmlFor={id} className={s.small}>
            atau tempel URL gambar
          </label>
          <input id={id} type="url" value={value} onChange={(e) => typed(e.target.value)} placeholder="https://…" />
          {value && (
            <button type="button" className={`${s.btn} ${s.btnQuiet}`} onClick={() => onChange('')}>
              <Trash2 aria-hidden="true" /> Hapus gambar
            </button>
          )}
          {error && <p className={s.fieldError} role="alert">{error}</p>}
        </div>
      </div>
    </fieldset>
  );
}

interface UploadState {
  name: string;
  status: string;
  failed?: boolean;
}

/** Gallery: several files at once with progress and errors per file, URLs by button or Enter, remove per photo. */
export function GalleryField({ label, value, onChange, onVideoLink }: { label: string; value: string[]; onChange: (update: (prev: string[]) => string[]) => void; onVideoLink: (link: string) => void }) {
  const id = useId();
  const [link, setLink] = useState('');
  const [uploads, setUploads] = useState<UploadState[]>([]);

  const setStatus = (index: number, patch: Partial<UploadState>) =>
    setUploads((list) => list.map((u, i) => (i === index ? { ...u, ...patch } : u)));

  const pick = async (files: File[]) => {
    const offset = uploads.length;
    setUploads((list) => [...list, ...files.map((f) => ({ name: f.name, status: 'Menunggu…' }))]);
    for (const [i, file] of files.entries()) {
      setStatus(offset + i, { status: 'Mengompres & mengunggah…' });
      try {
        const url = await uploadImage(file);
        onChange((prev) => [...prev, url]);
        setStatus(offset + i, { status: 'Selesai' });
      } catch (e) {
        setStatus(offset + i, { status: (e as Error).message, failed: true });
      }
    }
  };

  const add = () => {
    const text = link.trim();
    if (!text) return;
    if (parseVideo(text)) onVideoLink(text);
    else onChange((prev) => [...prev, text]);
    setLink('');
  };

  return (
    <fieldset className={s.media}>
      <legend>
        {label} ({value.length})
      </legend>
      {value.length > 0 && (
        <ul className={s.thumbs}>
          {value.map((src, i) => (
            <li key={src + i}>
              <img src={src} alt={`Foto ${i + 1}`} />
              <button type="button" onClick={() => onChange((prev) => prev.filter((_, j) => j !== i))} aria-label={`Hapus foto ${i + 1}`}>
                <Trash2 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={s.mediaControls}>
        <label className={`${s.btn} ${s.btnLine}`}>
          <Upload aria-hidden="true" /> Pilih beberapa foto
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void pick([...(e.target.files ?? [])]); e.target.value = ''; }} />
        </label>
        {uploads.length > 0 && (
          <ul className={s.progress} aria-live="polite">
            {uploads.map((u, i) => (
              <li key={i} className={u.failed ? s.failed : undefined}>
                <span>{u.name}</span> {u.status}
              </li>
            ))}
          </ul>
        )}
        <label htmlFor={id} className={s.small}>
          Tambah foto lewat URL
        </label>
        <div className={s.inline}>
          <input
            id={id}
            type="url"
            value={link}
            placeholder="https://…"
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
          />
          <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={add}>
            Tambah
          </button>
        </div>
      </div>
    </fieldset>
  );
}

/** Video link, checked as it is typed, with an embed preview. */
export function VideoField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const id = useId();
  const video = parseVideo(value);
  return (
    <div className={s.field}>
      <label htmlFor={id}>Link video</label>
      <input id={id} type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Link post/reel Instagram, video YouTube, atau video TikTok" aria-invalid={!!error} aria-describedby={`${id}-status`} />
      <div id={`${id}-status`} aria-live="polite">
        {video ? (
          <>
            <p className={s.ok}>Video {video.platform} terdeteksi.</p>
            {video.platform !== 'YouTube' && <p className={s.hint}>Sampul diambil otomatis saat disimpan bila gambar sampul kosong.</p>}
            <div className={video.ratio === '9:16' ? s.embedTall : s.embedWide}>
              <iframe src={video.embedUrl} title={`Pratinjau video ${video.platform}`} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          </>
        ) : (
          value.trim() && !error && <p className={s.hint}>Link belum dikenali sebagai video.</p>
        )}
        {error && <p className={s.fieldError}>{error}</p>}
      </div>
    </div>
  );
}

/** Add/edit form in a dialog: "Tambah X" / "Ubah X", Batal and Simpan ("Menyimpan…"). */
export function FormDialog({ open, title, busy, error, notice, onCancel, onSubmit, children }: { open: boolean; title: string; busy: boolean; error: string; notice?: string; onCancel: () => void; onSubmit: () => void; children: ReactNode }) {
  const titleId = useId();
  const form = useRef<HTMLFormElement>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!busy) onSubmit();
  };
  return (
    <Dialog open={open} onClose={onCancel} labelledBy={titleId} className={s.formDialog}>
      <form ref={form} onSubmit={submit} noValidate>
        <div className={s.formHead}>
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className={s.formBody}>
          {notice && <p className={s.notice} role="status">{notice}</p>}
          {children}
        </div>
        <div className={s.formFoot}>
          {error && <p className={s.formError} role="alert">{error}</p>}
          <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={onCancel}>
            Batal
          </button>
          <button type="submit" className={`${s.btn} ${s.btnMain}`} disabled={busy}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** "Hapus "<judul>"?" confirmation. */
export function ConfirmDelete({ label, busy, onCancel, onConfirm }: { label: string | null; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const titleId = useId();
  return (
    <Dialog open={label !== null} onClose={onCancel} labelledBy={titleId} className={s.confirm}>
      <div className={s.confirmBody}>
        <h2 id={titleId}>Hapus “{label}”?</h2>
        <p>Data yang dihapus tidak bisa dikembalikan.</p>
        <div className={s.formFootPlain}>
          <button type="button" className={`${s.btn} ${s.btnLine}`} onClick={onCancel}>
            Batal
          </button>
          <button type="button" className={`${s.btn} ${s.btnDanger}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Menghapus…' : 'Hapus'}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
