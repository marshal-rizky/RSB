import { useId, useMemo, useState } from 'react';
import { doctorStatus, formatRanges, hoursForDay } from '../lib/schedule';
import { composeSchedule, DAY_ABBR, emptyWeek, parseSchedule, sameHoursForAll, toggleDay, validateWeek, type DaySlot } from '../lib/scheduleText';
import { DAYS, wib } from '../lib/time';
import type { Doctor } from '../lib/types';
import { DoctorPhoto, StatusLabel } from '../site/components/bits';
import { useNow } from '../site/data';
import { create, remove, update } from './api';
import { ConfirmDelete, FormDialog, ImageField, NumberInput, SelectInput, TextInput } from './fields';
import { EmptyRow, RowActions, SearchBox, SectionHead } from './parts';
import { useEditor } from './sections';
import { useList } from './useList';
import s from './cms.module.css';

/** Unambiguous two-letter day names for the weekly strip. */
const STRIP = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];

export function DoctorsSection() {
  const data = useList('doctors');
  const editor = useEditor<Doctor>();
  const now = useNow();
  const today = wib(now).day;
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [day, setDay] = useState('');
  const [deleting, setDeleting] = useState<Doctor | null>(null);
  const [busy, setBusy] = useState(false);

  const specialties = useMemo(() => [...new Set(data.items.map((d) => d.specialty))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'id')), [data.items]);
  const q = query.trim().toLowerCase();
  const rows = data.items.filter(
    (d) => (!q || `${d.name} ${d.specialty}`.toLowerCase().includes(q)) && (!specialty || d.specialty === specialty) && (!day || d.days.includes(day)),
  );
  const ids = rows.map((d) => d.id);
  const filtering = !!(q || specialty || day);
  const clearFilters = () => {
    setQuery('');
    setSpecialty('');
    setDay('');
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await remove('doctors', deleting.id);
      data.removed(deleting.id);
    } catch (e) {
      data.setError((e as Error).message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  return (
    <section aria-label="Dokter & Jadwal">
      <SectionHead title="Dokter & Jadwal" count={data.items.length} loading={data.loading} addLabel="Tambah dokter" onAdd={() => editor.open('new')} error={data.error} onDismiss={() => data.setError('')}>
        <div className={s.filters}>
          <SearchBox value={query} onChange={setQuery} label="Cari nama atau spesialis" />
          <label className={s.filterSelect}>
            <span className="sr-only">Filter spesialis</span>
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              <option value="">Semua spesialis</option>
              {specialties.map((sp) => (
                <option key={sp}>{sp}</option>
              ))}
            </select>
          </label>
          <label className={s.filterSelect}>
            <span className="sr-only">Filter hari</span>
            <select value={day} onChange={(e) => setDay(e.target.value)}>
              <option value="">Semua hari</option>
              {DAYS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
        </div>
      </SectionHead>

      {data.loading && !data.items.length ? (
        <p className={s.empty}>Memuat…</p>
      ) : rows.length === 0 ? (
        filtering ? (
          <p className={s.empty}>
            Tidak ada dokter yang cocok.{' '}
            <button type="button" className="link-button" onClick={clearFilters}>
              Hapus filter
            </button>
          </p>
        ) : (
          <EmptyRow searching={false} />
        )
      ) : (
        <ol className={`${s.rows} ${s.doctorRows}`}>
          {rows.map((d, i) => (
            <li key={d.id}>
              <DoctorPhoto key={d.image} name={d.name} src={d.image} />
              <div className={s.rowMain}>
                <strong>{d.name}</strong>
                <span>{d.specialty}</span>
                <StatusLabel status={doctorStatus(d, null, now)} />
              </div>
              <WeekStrip doctor={d} today={today} />
              <RowActions
                label={d.name}
                first={i === 0}
                last={i === rows.length - 1}
                onMove={(dir) => void data.move(d.id, dir, ids)}
                onEdit={() => editor.open(d)}
                onDelete={() => setDeleting(d)}
              />
            </li>
          ))}
        </ol>
      )}

      {editor.editing !== null && (
        <DoctorForm
          item={editor.editing === 'new' ? null : editor.editing}
          onCancel={editor.close}
          onSaved={(saved) => {
            data.saved(saved);
            editor.close();
          }}
        />
      )}
      <ConfirmDelete label={deleting?.name ?? null} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </section>
  );
}

function WeekStrip({ doctor, today }: { doctor: Doctor; today: number }) {
  return (
    <ul className={s.strip} aria-label="Jadwal mingguan">
      {DAYS.map((name, d) => {
        const hours = hoursForDay(doctor, d);
        const text = hours ? (hours.length ? `${formatRanges(hours)} WIB` : doctor.time) : 'libur';
        const classes = [hours ? s.stripOn : '', d === today ? s.stripToday : ''].join(' ');
        return (
          <li key={name} className={classes} title={`${name}: ${text}`}>
            <span aria-hidden="true">{STRIP[d]}</span>
            <span className="sr-only">
              {name}
              {d === today ? ' (hari ini)' : ''}: {text}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function DoctorForm({ item, onSaved, onCancel }: { item: Doctor | null; onSaved: (d: Doctor) => void; onCancel: () => void }) {
  const initialWeek = item ? parseSchedule(item.days, item.time) : emptyWeek();
  const [f, setF] = useState({
    name: item?.name ?? '',
    specialty: item?.specialty ?? '',
    subSpecialty: item?.subSpecialty ?? '',
    sipNumber: item?.sipNumber ?? '',
    room: item?.room ?? '',
    status: item?.status ?? 'Tersedia',
    quotaLeft: item?.quotaLeft ?? 0,
    experienceYears: item?.experienceYears ?? 0,
    rating: item?.rating ?? 5,
    image: item?.image ?? '',
  });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const [week, setWeek] = useState<DaySlot[]>(initialWeek ?? emptyWeek());
  const [manual, setManual] = useState(initialWeek === null);
  const [manualDays, setManualDays] = useState<string[]>(item?.days ?? []);
  const [manualTime, setManualTime] = useState(item?.time ?? '');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const validation = validateWeek(week);
  const scheduleError = manual
    ? manualDays.length && manualTime.trim()
      ? null
      : 'Isi jadwal praktik: minimal satu hari dengan jamnya.'
    : Object.keys(validation.days).length
      ? 'Periksa jam praktik yang ditandai.'
      : validation.error;
  const schedule = manual ? { days: DAYS.filter((d) => manualDays.includes(d)), time: manualTime.trim() } : composeSchedule(week);

  const numberErrors = {
    quotaLeft: !(f.quotaLeft >= 0) ? 'Minimal 0' : '',
    experienceYears: !(f.experienceYears >= 0) ? 'Minimal 0' : '',
    rating: !(f.rating >= 0 && f.rating <= 5) ? 'Antara 0 dan 5' : '',
  };

  const submit = async () => {
    setChecked(true);
    if (!f.name.trim() || !f.specialty.trim() || scheduleError || Object.values(numberErrors).some(Boolean)) {
      setError(scheduleError ?? 'Lengkapi atau perbaiki kolom yang ditandai.');
      return;
    }
    setBusy(true);
    setError('');
    const payload = {
      ...f,
      name: f.name.trim(),
      specialty: f.specialty.trim(),
      subSpecialty: f.subSpecialty.trim(),
      sipNumber: f.sipNumber.trim(),
      room: f.room.trim(),
      quotaLeft: Math.trunc(f.quotaLeft),
      experienceYears: Math.trunc(f.experienceYears),
      rating: Math.round(f.rating * 10) / 10,
      days: schedule.days,
      time: schedule.time,
    };
    try {
      onSaved(item ? await update('doctors', { ...item, ...payload }) : await create('doctors', payload));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    if (!manual) {
      const composed = composeSchedule(week);
      setManualDays(composed.days);
      setManualTime(composed.time);
      setManual(true);
      return;
    }
    const parsed = parseSchedule(DAYS.filter((d) => manualDays.includes(d)), manualTime);
    if (!parsed) {
      setNotice('Jadwal ini tidak bisa ditampilkan di grid (misalnya dua sesi sehari atau "Selesai"), jadi tetap di mode tulis manual.');
      return;
    }
    setWeek(parsed);
    setManual(false);
    setNotice('');
  };

  return (
    <FormDialog open title={item ? 'Ubah dokter' : 'Tambah dokter'} busy={busy} error={error} notice={notice} onCancel={onCancel} onSubmit={() => void submit()}>
      <TextInput label="Nama lengkap & gelar" required value={f.name} onChange={(name) => set({ name })} error={checked && !f.name.trim() ? 'Wajib diisi' : ''} hint="Contoh: dr. Budi Santoso, Sp.A" />
      <div className={s.twoCols}>
        <TextInput label="Spesialis" required value={f.specialty} onChange={(specialty) => set({ specialty })} error={checked && !f.specialty.trim() ? 'Wajib diisi' : ''} hint="Contoh: Spesialis Anak" />
        <TextInput label="Sub-spesialis / keterangan" value={f.subSpecialty} onChange={(subSpecialty) => set({ subSpecialty })} hint='Tulis "One Stop Service" bila termasuk layanan itu.' />
      </div>
      <div className={s.twoCols}>
        <TextInput label="Nomor SIP" value={f.sipNumber} onChange={(sipNumber) => set({ sipNumber })} />
        <TextInput label="Ruang / poli" value={f.room} onChange={(room) => set({ room })} hint="Contoh: Poli Anak (Lt. 1)" />
      </div>

      <fieldset className={s.schedule}>
        <legend>
          Jadwal praktik<span aria-hidden="true"> *</span>
        </legend>
        {manual ? (
          <ManualSchedule days={manualDays} onDays={setManualDays} time={manualTime} onTime={setManualTime} />
        ) : (
          <WeekEditor week={week} onChange={setWeek} errors={checked ? validation.days : {}} />
        )}
        <p className={s.previewText}>
          Di website: <strong>{schedule.time || '(belum ada jadwal)'}</strong>
          {schedule.days.length > 0 && <span> pada {schedule.days.join(', ')}</span>}
        </p>
        {checked && scheduleError && <p className={s.fieldError}>{scheduleError}</p>}
        <div className={s.inline}>
          {!manual && (
            <button type="button" className={`${s.btn} ${s.btnLine} ${s.btnSmall}`} onClick={() => setWeek(sameHoursForAll(week))}>
              Samakan jam semua hari
            </button>
          )}
          <button type="button" className={`${s.btn} ${s.btnQuiet} ${s.btnSmall}`} onClick={switchMode}>
            {manual ? 'Kembali ke grid' : 'Tulis manual'}
          </button>
        </div>
      </fieldset>

      <div className={s.twoCols}>
        <SelectInput label="Kuota hari ini" value={f.status} onChange={(status) => set({ status: status as Doctor['status'] })} options={['Tersedia', 'Penuh']} />
        <NumberInput label="Sisa kuota" min={0} value={f.quotaLeft} onChange={(quotaLeft) => set({ quotaLeft })} error={checked ? numberErrors.quotaLeft : ''} />
      </div>
      <div className={s.twoCols}>
        <NumberInput label="Pengalaman (tahun)" min={0} value={f.experienceYears} onChange={(experienceYears) => set({ experienceYears })} error={checked ? numberErrors.experienceYears : ''} />
        <NumberInput label="Rating" min={0} max={5} step={0.1} value={f.rating} onChange={(rating) => set({ rating })} error={checked ? numberErrors.rating : ''} />
      </div>
      <ImageField label="Foto" value={f.image} onChange={(image) => set({ image })} onVideoLink={() => setNotice('Itu link video. Kolom foto hanya untuk gambar.')} />
    </FormDialog>
  );
}

function WeekEditor({ week, onChange, errors }: { week: DaySlot[]; onChange: (w: DaySlot[]) => void; errors: Record<number, string> }) {
  const id = useId();
  const setTime = (day: number, patch: Partial<DaySlot>) => onChange(week.map((s, d) => (d === day ? { ...s, ...patch } : s)));
  return (
    <ul className={s.week}>
      {DAYS.map((name, d) => {
        const slot = week[d];
        return (
          <li key={name} className={slot.on ? s.weekOn : undefined}>
            <label className={s.dayToggle}>
              <input type="checkbox" role="switch" checked={slot.on} onChange={() => onChange(toggleDay(week, d))} />
              <span>{name}</span>
              <small>{slot.on ? 'Praktik' : 'Libur'}</small>
            </label>
            {slot.on && (
              <div className={s.times}>
                <label htmlFor={`${id}-${d}-a`} className="sr-only">
                  Jam mulai {name}
                </label>
                <input id={`${id}-${d}-a`} type="time" step={300} value={slot.start} onChange={(e) => setTime(d, { start: e.target.value })} aria-invalid={!!errors[d]} />
                <span aria-hidden="true">sampai</span>
                <label htmlFor={`${id}-${d}-b`} className="sr-only">
                  Jam selesai {name}
                </label>
                <input id={`${id}-${d}-b`} type="time" step={300} value={slot.end} onChange={(e) => setTime(d, { end: e.target.value })} aria-invalid={!!errors[d]} />
                {errors[d] && <span className={s.fieldError}>{errors[d]}</span>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ManualSchedule({ days, onDays, time, onTime }: { days: string[]; onDays: (d: string[]) => void; time: string; onTime: (t: string) => void }) {
  return (
    <div className={s.manual}>
      <p className={s.hint}>Untuk jadwal yang tidak bisa dibuat dengan grid, misalnya “08:00 - Selesai” atau dua sesi sehari.</p>
      <div className={s.inline} role="group" aria-label="Hari praktik">
        {DAYS.map((d, i) => (
          <label key={d} className={s.dayCheck}>
            <input type="checkbox" checked={days.includes(d)} onChange={(e) => onDays(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} />
            {DAY_ABBR[i]}
          </label>
        ))}
      </div>
      <TextInput label="Teks jam praktik" value={time} onChange={onTime} hint="Contoh: Sen & Kam: 14:00 - 16:00 | Sab: 08:00 - Selesai WIB" />
    </div>
  );
}
