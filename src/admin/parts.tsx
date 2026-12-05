import { useId, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import s from './cms.module.css';

/** Section header: title with count, "Tambah" button, dismissible error. */
export function SectionHead({ title, count, loading, addLabel, onAdd, error, onDismiss, children }: {
  title: string;
  count: number;
  loading: boolean;
  addLabel: string;
  onAdd: () => void;
  error: string;
  onDismiss: () => void;
  children?: ReactNode;
}) {
  return (
    <>
      <div className={s.sectionHead}>
        <h1>
          {title} <span className={s.count}>{loading ? 'memuat…' : `${count} data`}</span>
        </h1>
        <button type="button" className={`${s.btn} ${s.btnMain}`} onClick={onAdd}>
          <Plus aria-hidden="true" /> {addLabel}
        </button>
      </div>
      {error && (
        <div className={s.alert} role="alert">
          <p>{error}</p>
          <button type="button" onClick={onDismiss} aria-label="Tutup pesan">
            <X aria-hidden="true" />
          </button>
        </div>
      )}
      {children}
    </>
  );
}

export function SearchBox({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string }) {
  const id = useId();
  return (
    <div className={s.searchBox}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search aria-hidden="true" />
      <input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? label} />
    </div>
  );
}

/** Up / down / edit / delete for one row. */
export function RowActions({ label, first, last, onMove, onEdit, onDelete }: {
  label: string;
  first: boolean;
  last: boolean;
  onMove: (direction: -1 | 1) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={s.rowActions}>
      <button type="button" className={s.iconBtn} onClick={() => onMove(-1)} disabled={first} aria-label={`Naikkan “${label}”`} title="Naikkan">
        <ArrowUp aria-hidden="true" />
      </button>
      <button type="button" className={s.iconBtn} onClick={() => onMove(1)} disabled={last} aria-label={`Turunkan “${label}”`} title="Turunkan">
        <ArrowDown aria-hidden="true" />
      </button>
      <button type="button" className={`${s.btn} ${s.btnLine} ${s.btnSmall}`} onClick={onEdit} aria-label={`Ubah “${label}”`}>
        <Pencil aria-hidden="true" /> Ubah
      </button>
      <button type="button" className={`${s.btn} ${s.btnQuiet} ${s.btnSmall}`} onClick={onDelete} aria-label={`Hapus “${label}”`}>
        <Trash2 aria-hidden="true" /> Hapus
      </button>
    </div>
  );
}

export function EmptyRow({ searching }: { searching: boolean }) {
  return <p className={s.empty}>{searching ? 'Tidak ada yang cocok.' : 'Belum ada data.'}</p>;
}
