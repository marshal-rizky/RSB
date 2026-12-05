// Services, facilities and news: one list layout, a form per type.
import { useRef, useState, type ReactNode } from 'react';
import { isGeneralFacility, NEWS_CATEGORIES, SERVICE_CATEGORIES } from '../content/pages';
import type { ContentTypes } from '../lib/api';
import { formatIsoDate, todayIso } from '../lib/time';
import type { Facility, News, Service } from '../lib/types';
import { parseVideo } from '../lib/video';
import { create, fetchVideoCover, remove, update, uploadImage } from './api';
import {
  Checkbox, ConfirmDelete, FormDialog, GalleryField, ImageField, SelectInput, TextArea, TextInput, toLines, VIDEO_MOVED, VideoField,
} from './fields';
import { EmptyRow, RowActions, SearchBox, SectionHead } from './parts';
import { useList } from './useList';
import s from './cms.module.css';

type ListType = 'services' | 'facilities' | 'news';

interface FormProps<T> {
  item: T | null;
  onSaved: (item: T) => void;
  onCancel: () => void;
}

interface Config<K extends ListType> {
  type: K;
  title: string;
  noun: string;
  label: (item: ContentTypes[K]) => string;
  subtitle: (item: ContentTypes[K]) => ReactNode;
  Form: (props: FormProps<ContentTypes[K]>) => ReactNode;
}

/** Remembers which control opened a form, to put focus back there when the form closes. */
export function useEditor<T>() {
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = (target: T | 'new') => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setEditing(target);
  };
  const close = () => {
    setEditing(null);
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>('main'))?.focus());
  };
  return { editing, open, close };
}

function ListSection<K extends ListType>({ config }: { config: Config<K> }) {
  type Item = ContentTypes[K];
  const { type, title, noun, label, subtitle, Form } = config;
  const data = useList(type);
  const editor = useEditor<Item>();
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);

  const q = query.trim().toLowerCase();
  const rows = data.items.filter((x) => !q || `${label(x)} ${String(subtitle(x))}`.toLowerCase().includes(q));
  const ids = rows.map((x) => x.id);

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await remove(type, deleting.id);
      data.removed(deleting.id);
    } catch (e) {
      data.setError((e as Error).message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  return (
    <section aria-label={title}>
      <SectionHead title={title} count={data.items.length} loading={data.loading} addLabel={`Tambah ${noun}`} onAdd={() => editor.open('new')} error={data.error} onDismiss={() => data.setError('')}>
        <SearchBox value={query} onChange={setQuery} label={`Cari ${noun}`} />
      </SectionHead>

      {data.loading && !data.items.length ? (
        <p className={s.empty}>Memuat…</p>
      ) : rows.length === 0 ? (
        <EmptyRow searching={!!q} />
      ) : (
        <ol className={s.rows}>
          {rows.map((item, i) => (
            <li key={item.id}>
              <div className={s.rowMain}>
                <strong>{label(item)}</strong>
                <span>{subtitle(item)}</span>
              </div>
              <RowActions
                label={label(item)}
                first={i === 0}
                last={i === rows.length - 1}
                onMove={(d) => void data.move(item.id, d, ids)}
                onEdit={() => editor.open(item)}
                onDelete={() => setDeleting(item)}
              />
            </li>
          ))}
        </ol>
      )}

      {editor.editing !== null && (
        <Form
          item={editor.editing === 'new' ? null : editor.editing}
          onCancel={editor.close}
          onSaved={(saved) => {
            data.saved(saved);
            editor.close();
          }}
        />
      )}
      <ConfirmDelete label={deleting ? label(deleting) : null} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </section>
  );
}

/** Shared save flow: required-field check, then POST (new) or PUT (the complete item). */
function useSave<K extends ListType>(type: K, item: ContentTypes[K] | null, onSaved: (x: ContentTypes[K]) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const save = async (payload: Omit<ContentTypes[K], 'id'>, required: Record<string, string>) => {
    const missing = Object.fromEntries(Object.entries(required).filter(([, v]) => !v.trim()).map(([k]) => [k, 'Wajib diisi']));
    setFieldErrors(missing);
    if (Object.keys(missing).length) {
      setError('Lengkapi kolom yang wajib diisi.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onSaved(item ? await update(type, { ...item, ...payload } as ContentTypes[K]) : await create(type, payload));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, fieldErrors, setFieldErrors, save, setBusy };
}

function ServiceForm({ item, onSaved, onCancel }: FormProps<Service>) {
  const [f, setF] = useState({
    name: item?.name ?? '',
    category: item?.category ?? 'Rawat Jalan',
    description: item?.description ?? '',
    features: (item?.features ?? []).join('\n'),
  });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const { busy, error, fieldErrors, save } = useSave('services', item, onSaved);

  return (
    <FormDialog
      open
      title={item ? 'Ubah layanan' : 'Tambah layanan'}
      busy={busy}
      error={error}
      onCancel={onCancel}
      onSubmit={() =>
        void save(
          { name: f.name.trim(), category: f.category, description: f.description.trim(), features: toLines(f.features), icon: item?.icon ?? 'Activity' },
          { name: f.name, description: f.description },
        )
      }
    >
      <TextInput label="Nama" required value={f.name} onChange={(name) => set({ name })} error={fieldErrors.name} />
      <SelectInput label="Kategori" value={f.category} onChange={(category) => set({ category })} options={SERVICE_CATEGORIES} />
      <TextArea label="Deskripsi" required value={f.description} onChange={(description) => set({ description })} error={fieldErrors.description} />
      <TextArea label="Poin keunggulan" hint="Satu poin per baris." value={f.features} onChange={(features) => set({ features })} rows={5} />
    </FormDialog>
  );
}

const FACILITY_KINDS = [
  { value: 'Penunjang', label: 'Penunjang medis', text: 'Alat dan layanan pemeriksaan, mis. CT-Scan, tensimeter' },
  { value: 'Umum', label: 'Fasilitas umum', text: 'Kenyamanan, mis. kantin, AC, TV, kamar VIP' },
];

function FacilityForm({ item, onSaved, onCancel }: FormProps<Facility>) {
  const [f, setF] = useState({
    name: item?.name ?? '',
    // Older categories (Diagnostik, Rawat Inap...) open as "Penunjang" and are saved that way.
    category: item && isGeneralFacility(item.category) ? 'Umum' : 'Penunjang',
    tag: item?.tag ?? '',
    description: item?.description ?? '',
    specs: (item?.specs ?? []).join('\n'),
    image: item?.image ?? '',
    images: item?.images ?? [],
  });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const [notice, setNotice] = useState('');
  const { busy, error, fieldErrors, save } = useSave('facilities', item, onSaved);
  // Facilities have no video field: a video link pasted as a photo is refused with a note.
  const noVideo = () => setNotice('Itu link video. Kolom gambar hanya untuk foto, dan fasilitas tidak memakai video.');

  return (
    <FormDialog
      open
      title={item ? 'Ubah fasilitas' : 'Tambah fasilitas'}
      busy={busy}
      error={error}
      notice={notice}
      onCancel={onCancel}
      onSubmit={() =>
        void save(
          { name: f.name.trim(), category: f.category, tag: f.tag.trim(), description: f.description.trim(), specs: toLines(f.specs), image: f.image.trim(), images: f.images },
          { name: f.name, description: f.description },
        )
      }
    >
      <TextInput label="Nama" required value={f.name} onChange={(name) => set({ name })} error={fieldErrors.name} />
      {/* Always exactly two kinds, so two side-by-side choices instead of a dropdown. */}
      <fieldset className={s.kind}>
        <legend>Jenis fasilitas</legend>
        {FACILITY_KINDS.map((k) => (
          <label key={k.value} className={f.category === k.value ? s.kindOn : undefined}>
            <input type="radio" name="jenis-fasilitas" value={k.value} checked={f.category === k.value} onChange={() => set({ category: k.value })} />
            <span>
              <strong>{k.label}</strong>
              <small>{k.text}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <TextInput label="Label singkat" hint="Contoh: Respon Cepat 24 Jam" value={f.tag} onChange={(tag) => set({ tag })} />
      <TextArea label="Deskripsi" required value={f.description} onChange={(description) => set({ description })} error={fieldErrors.description} />
      <TextArea label="Spesifikasi" hint="Satu poin per baris." value={f.specs} onChange={(specs) => set({ specs })} rows={4} />
      <ImageField label="Foto utama" value={f.image} onChange={(image) => set({ image })} onVideoLink={noVideo} />
      <GalleryField label="Galeri slider" value={f.images} onChange={(update) => setF((x) => ({ ...x, images: update(x.images) }))} onVideoLink={noVideo} />
    </FormDialog>
  );
}

const VIDEO_UNKNOWN = 'Link video tidak dikenali. Pakai link lengkap post/reel Instagram, video YouTube, atau video TikTok.';

function NewsForm({ item, onSaved, onCancel }: FormProps<News>) {
  const [f, setF] = useState({
    title: item?.title ?? '',
    category: item?.category ?? 'Berita',
    date: item?.date ?? todayIso(),
    summary: item?.summary ?? '',
    videoUrl: item?.videoUrl ?? '',
    image: item?.image ?? '',
    images: item?.images ?? [],
    body: item?.body ?? '',
    published: item?.published ?? false,
  });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const [notice, setNotice] = useState('');
  const [videoError, setVideoError] = useState('');
  const { busy, error, setError, fieldErrors, save, setBusy } = useSave('news', item, onSaved);

  const moveVideo = (link: string) => {
    setF((x) => ({ ...x, videoUrl: x.videoUrl.trim() ? x.videoUrl : link }));
    setNotice(VIDEO_MOVED);
  };

  const submit = async () => {
    // Video links that ended up among the photos are dropped; the first one becomes the video if none is set.
    const strays = [f.image, ...f.images].filter((u) => parseVideo(u));
    const images = f.images.filter((u) => !parseVideo(u));
    let image = parseVideo(f.image) ? '' : f.image.trim();
    const videoUrl = f.videoUrl.trim() || strays[0] || '';
    const video = parseVideo(videoUrl);
    if (videoUrl && !video) {
      setVideoError(VIDEO_UNKNOWN);
      setError(VIDEO_UNKNOWN);
      return;
    }
    setVideoError('');
    if (!f.title.trim() || !f.date || !f.summary.trim() || !f.body.trim()) {
      void save({} as Omit<News, 'id'>, { title: f.title, date: f.date, summary: f.summary, body: f.body });
      return;
    }
    // Instagram/TikTok have no lasting thumbnail URL: fetch the cover, compress and upload it.
    if (video && video.platform !== 'YouTube' && !image) {
      setBusy(true);
      try {
        image = await uploadImage(await fetchVideoCover(videoUrl), 'sampul-video.jpg');
      } catch {
        // Saved without a cover; the site shows a placeholder.
      }
    }
    await save(
      { title: f.title.trim(), category: f.category, date: f.date, summary: f.summary.trim(), body: f.body, videoUrl, image, images, published: f.published },
      { title: f.title, date: f.date, summary: f.summary, body: f.body },
    );
  };

  return (
    <FormDialog open title={item ? 'Ubah berita' : 'Tambah berita'} busy={busy} error={error} notice={notice} onCancel={onCancel} onSubmit={() => void submit()}>
      <TextInput label="Judul" required value={f.title} onChange={(title) => set({ title })} error={fieldErrors.title} />
      <div className={s.twoCols}>
        <SelectInput label="Kategori" value={f.category} onChange={(category) => set({ category })} options={NEWS_CATEGORIES} />
        <TextInput label="Tanggal" type="date" required value={f.date} onChange={(date) => set({ date })} error={fieldErrors.date} />
      </div>
      <TextArea label="Ringkasan" required value={f.summary} onChange={(summary) => set({ summary })} rows={3} error={fieldErrors.summary} />
      <VideoField value={f.videoUrl} onChange={(videoUrl) => { set({ videoUrl }); setVideoError(''); }} error={videoError} />
      <ImageField label="Gambar sampul" value={f.image} onChange={(image) => set({ image })} onVideoLink={moveVideo} />
      <GalleryField label="Foto galeri" value={f.images} onChange={(update) => setF((x) => ({ ...x, images: update(x.images) }))} onVideoLink={moveVideo} />
      <TextArea label="Isi lengkap" required hint="Teks biasa. Baris baru tetap tampil sebagai baris baru." value={f.body} onChange={(body) => set({ body })} rows={10} error={fieldErrors.body} />
      <Checkbox label="Terbitkan di website" hint="Bila tidak dicentang, berita disimpan sebagai draf dan tidak tampil di website." checked={f.published} onChange={(published) => set({ published })} />
    </FormDialog>
  );
}

export const ServicesSection = () => (
  <ListSection config={{ type: 'services', title: 'Layanan Medis', noun: 'layanan', label: (x) => x.name, subtitle: (x) => x.category, Form: ServiceForm }} />
);

export const FacilitiesSection = () => (
  <ListSection
    config={{ type: 'facilities', title: 'Fasilitas', noun: 'fasilitas', label: (x) => x.name, subtitle: (x) => [x.category, x.tag].filter(Boolean).join(' · '), Form: FacilityForm }}
  />
);

export const NewsSection = () => (
  <ListSection
    config={{
      type: 'news',
      title: 'Berita & Pengumuman',
      noun: 'berita',
      label: (x) => x.title,
      subtitle: (x) => `${x.category} · ${formatIsoDate(x.date)} · ${x.published ? 'Terbit' : 'Draf'}`,
      Form: NewsForm,
    }}
  />
);
