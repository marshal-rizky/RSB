import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import { BED_CLASSES } from '../content/site';
import { bedUnit, roomLabel } from '../lib/beds';
import { formatClock, formatDate } from '../lib/time';
import type { Bed } from '../lib/types';
import { create, remove, update } from './api';
import { ConfirmDelete, FormDialog, NumberInput, SelectInput, TextInput } from './fields';
import { RowActions, SearchBox, SectionHead } from './parts';
import { useEditor } from './sections';
import { useList } from './useList';
import s from './cms.module.css';

/** Wards used by the CMS (BACKEND.md, beds). SIMRS may send others; they get tabs after these. */
export const STANDARD_WARDS = ['Lantai 4', 'Lantai 5', 'Kebidanan', 'Flamboyan Depan', 'Flamboyan Belakang (Kelas 3)', 'ICU / HCU / Isolasi', 'NICU', 'Perina'];

const SAVE_DELAY_MS = 600;

export function BedsSection() {
  const data = useList('beds');
  const editor = useEditor<Bed>();
  const [ward, setWard] = useState(STANDARD_WARDS[0]);
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<Bed | null>(null);
  const [busy, setBusy] = useState(false);

  const wards = [...STANDARD_WARDS, ...new Set(data.items.map((b) => b.type).filter((t) => !STANDARD_WARDS.includes(t)))];
  const q = query.trim().toLowerCase();
  const inWard = data.items.filter((b) => b.type === ward);
  const rows = inWard.filter((b) => !q || roomLabel(b).toLowerCase().includes(q));
  const ids = rows.map((b) => b.id);
  const patch = (id: string, change: Partial<Bed>) => data.setItems((all) => all.map((b) => (b.id === id ? { ...b, ...change } : b)));

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await remove('beds', deleting.id);
      data.removed(deleting.id);
    } catch (e) {
      data.setError((e as Error).message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  return (
    <section aria-label="Ketersediaan Bed">
      <SectionHead title="Ketersediaan Bed" count={data.items.length} loading={data.loading} addLabel="Tambah kamar" onAdd={() => editor.open('new')} error={data.error} onDismiss={() => data.setError('')}>
        <div role="group" aria-label="Ruang" className={s.tabs}>
          {wards.map((w) => {
            const beds = data.items.filter((b) => b.type === w);
            const free = beds.reduce((n, b) => n + b.available, 0);
            const total = beds.reduce((n, b) => n + b.total, 0);
            return (
              <button key={w} type="button" aria-pressed={w === ward} onClick={() => setWard(w)}>
                {w}
                <span>
                  {free}/{total} kosong
                </span>
              </button>
            );
          })}
        </div>
        <SearchBox value={query} onChange={setQuery} label="Cari kamar" placeholder="Cari kamar, contoh 401" />
      </SectionHead>

      {data.loading && !data.items.length ? (
        <p className={s.empty}>Memuat…</p>
      ) : rows.length === 0 ? (
        <p className={s.empty}>{q ? `Tidak ada kamar “${query.trim()}”.` : 'Belum ada kamar di ruang ini.'}</p>
      ) : (
        <ol className={`${s.rows} ${s.bedRows}`}>
          {rows.map((bed, i) => (
            <BedRow
              key={bed.id}
              bed={bed}
              onLocal={(available) => patch(bed.id, { available })}
              onServer={(saved) => patch(bed.id, { updatedAt: saved.updatedAt, source: saved.source, percentage: saved.percentage })}
              onError={(message) => data.setError(message)}
              actions={
                <RowActions
                  label={`Kamar ${roomLabel(bed)}`}
                  first={i === 0}
                  last={i === rows.length - 1}
                  onMove={(d) => void data.move(bed.id, d, ids)}
                  onEdit={() => editor.open(bed)}
                  onDelete={() => setDeleting(bed)}
                />
              }
            />
          ))}
        </ol>
      )}

      {editor.editing !== null && (
        <BedForm
          item={editor.editing === 'new' ? null : editor.editing}
          wards={wards}
          onCancel={editor.close}
          onSaved={(saved) => {
            data.saved(saved);
            setWard(saved.type);
            editor.close();
          }}
        />
      )}
      <ConfirmDelete label={deleting ? `Kamar ${roomLabel(deleting)}` : null} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </section>
  );
}

type SaveState = 'idle' | 'waiting' | 'saving' | 'saved' | 'failed';
const SAVE_TEXT: Record<SaveState, string> = {
  idle: '',
  waiting: 'Menunggu…',
  saving: 'Menyimpan…',
  saved: 'Tersimpan',
  failed: 'Gagal menyimpan',
};

/**
 * − / + change the free count on screen at once and save themselves: one request ~600 ms after the
 * last click, carrying only the latest number. The reply's updatedAt/source are taken without
 * overwriting a number that was changed again meanwhile.
 */
function BedRow({ bed, onLocal, onServer, onError, actions }: {
  bed: Bed;
  onLocal: (available: number) => void;
  onServer: (saved: Bed) => void;
  onError: (message: string) => void;
  actions: ReactNode;
}) {
  const [state, setState] = useState<SaveState>('idle');
  const latest = useRef(bed);
  latest.current = bed;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = async () => {
    timer.current = null;
    const sent = latest.current;
    setState('saving');
    try {
      const saved = await update('beds', sent);
      onServer(saved);
      // Another click during the request has its own timer running; leave the indicator to it.
      if (!timer.current) setState('saved');
    } catch (e) {
      setState('failed');
      onError(`Kamar ${roomLabel(sent)}: ${(e as Error).message}`);
    }
  };

  // Leaving the tab with a change still waiting: save it now rather than drop it.
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        void send();
      }
    },
    [], // only on unmount; send() reads everything it needs from refs
  );

  const step = (delta: number) => {
    const next = Math.min(bed.total, Math.max(0, bed.available + delta));
    if (next === bed.available) return;
    latest.current = { ...bed, available: next };
    onLocal(next);
    setState('waiting');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void send(), SAVE_DELAY_MS);
  };

  const unit = bedUnit(bed.type);
  const updated = Date.parse(bed.updatedAt);

  return (
    <li>
      <div className={s.rowMain}>
        <strong>
          Kamar {roomLabel(bed)}
          {classText(bed.kelas) && <span className={s.classTag}>{classText(bed.kelas)}</span>}
        </strong>
        <span>
          {bed.source === 'simrs' ? 'SIMRS Khanza' : 'Manual (CMS)'}
          {Number.isNaN(updated) ? '' : `, ${formatDate(new Date(updated))} pukul ${formatClock(new Date(updated))} WIB`}
        </span>
      </div>
      <div className={s.stepper}>
        <button type="button" onClick={() => step(-1)} disabled={bed.available <= 0} aria-label={`Kurangi ${unit} kosong kamar ${roomLabel(bed)}`}>
          <Minus aria-hidden="true" />
        </button>
        <output aria-live="polite" aria-label={`${unit} kosong kamar ${roomLabel(bed)}`}>
          <b>{bed.available}</b> / {bed.total}
        </output>
        <button type="button" onClick={() => step(1)} disabled={bed.available >= bed.total} aria-label={`Tambah ${unit} kosong kamar ${roomLabel(bed)}`}>
          <Plus aria-hidden="true" />
        </button>
        <span className={`${s.saveState} ${state === 'failed' ? s.failedText : ''}`} role="status">
          {SAVE_TEXT[state]}
        </span>
      </div>
      {actions}
    </li>
  );
}

const NO_CLASS = 'Tanpa kelas (ICU, NICU, Perina…)';
const classText = (kelas: string) => BED_CLASSES.find((c) => c.value === kelas)?.label ?? '';

function BedForm({ item, wards, onSaved, onCancel }: { item: Bed | null; wards: string[]; onSaved: (b: Bed) => void; onCancel: () => void }) {
  const [f, setF] = useState({
    type: item?.type ?? STANDARD_WARDS[0],
    room: item?.room ?? '',
    kelas: item?.kelas ?? '',
    total: item?.total ?? 1,
    available: item?.available ?? 0,
  });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const errors = {
    room: f.room.trim() ? '' : 'Wajib diisi',
    total: Number.isInteger(f.total) && f.total >= 1 && f.total <= 100 ? '' : 'Isi 1 sampai 100',
    available: Number.isInteger(f.available) && f.available >= 0 && f.available <= 100 ? (f.available > f.total ? 'Tidak boleh lebih dari jumlah bed' : '') : 'Isi 0 sampai 100',
  };
  const options = wards.includes(f.type) ? wards : [...wards, f.type];
  const unit = bedUnit(f.type);

  const submit = async () => {
    setChecked(true);
    if (Object.values(errors).some(Boolean)) {
      setError('Perbaiki kolom yang ditandai.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = { type: f.type, room: f.room.trim(), kelas: f.kelas, total: f.total, available: f.available };
      onSaved(item ? await update('beds', { ...item, ...payload }) : await create('beds', { ...payload, code: '', percentage: '', source: 'cms', updatedAt: '' }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormDialog open title={item ? 'Ubah kamar' : 'Tambah kamar'} busy={busy} error={error} onCancel={onCancel} onSubmit={() => void submit()}>
      <SelectInput label="Ruang" required value={f.type} onChange={(type) => set({ type })} options={options} />
      <TextInput label="Nomor / nama kamar" required value={f.room} onChange={(room) => set({ room })} hint="Contoh: 401, VIP 1, 406 (Isolasi)" error={checked ? errors.room : ''} />
      <SelectInput
        label="Kelas"
        value={classText(f.kelas) || NO_CLASS}
        options={[...BED_CLASSES.map((c) => `${c.label}`), NO_CLASS]}
        hint="Memilih kelas mengisi jumlah bed sesuai kelasnya (1A: 1, 1B: 2, Kelas 2: 3, Kelas 3: 4, VIP: 1). Angkanya tetap bisa diubah."
        onChange={(label) => {
          const c = BED_CLASSES.find((x) => x.label === label);
          // A class sets the usual beds per room; free beds stay within that.
          setF((x) => (c ? { ...x, kelas: c.value, total: c.beds, available: Math.min(x.available, c.beds) } : { ...x, kelas: '' }));
        }}
      />
      <div className={s.twoCols}>
        <NumberInput label={`Jumlah ${unit}`} required min={1} max={100} value={f.total} onChange={(total) => set({ total, available: Math.min(f.available, Number.isFinite(total) ? total : f.available) })} error={checked ? errors.total : ''} />
        <NumberInput label={`${unit === 'bed' ? 'Bed' : 'Inkubator'} kosong saat dicek`} required min={0} max={Math.min(100, f.total || 100)} value={f.available} onChange={(available) => set({ available })} error={checked ? errors.available : ''} />
      </div>
    </FormDialog>
  );
}
