import { useId, useState } from 'react';
import { Phone, Siren } from 'lucide-react';
import { BED_CLASSES, BED_GROUPS, BEDS_ANCHOR, OTHER_BED_GROUP, PHONE_INFO } from '../../content/site';
import { groupByClass, groupByNeed, groupWards, isStale, latestUpdate, roomLabel, type BedLevel, type NeedGroup } from '../../lib/beds';
import { formatClock, formatDate } from '../../lib/time';
import type { Bed } from '../../lib/types';
import { useOpenIgd } from '../igd';
import { LiveNumber } from './bits';
import { Dialog } from './Dialog';
import s from './BedWidget.module.css';

const LEVEL_CLASS: Record<BedLevel, string> = { Tersedia: s.ok, 'Hampir penuh': s.almost, Penuh: s.full };

/** Level as text, with a shape (circle, diamond, square) so it never relies on colour alone. */
export function BedLevelText({ level }: { level: BedLevel }) {
  return <span className={`${s.level} ${LEVEL_CLASS[level]}`}>{level}</span>;
}

/** "Diperbarui 18.10 WIB", or the "Data tertunda" marker after 2 hours without an update. */
export function BedFreshness({ beds, now }: { beds: Bed[]; now: Date }) {
  const latest = latestUpdate(beds);
  if (isStale(latest, now)) {
    return (
      <span className={s.stale}>
        <strong>Data tertunda</strong>
        {latest ? `, terakhir diperbarui ${formatDate(latest)} pukul ${formatClock(latest)} WIB` : ', waktu pembaruan tidak diketahui'}
      </span>
    );
  }
  return <span>Diperbarui {formatClock(latest!)} WIB</span>;
}

/**
 * Bed availability, answering the patient's question first: is there room for the kind of care I need?
 * One card per need; the wards and rooms behind it open in a detail dialog. Hidden until bed data exists.
 */
export function BedWidget({ beds, now }: { beds: Bed[] | null; now: Date }) {
  const openIgd = useOpenIgd();
  const [detail, setDetail] = useState<string | null>(null);
  if (!beds?.length) return null;

  const groups = groupByNeed(groupWards(beds), BED_GROUPS, OTHER_BED_GROUP);
  const available = groups.reduce((n, g) => n + g.available, 0);
  const total = groups.reduce((n, g) => n + g.total, 0);
  // Looked up by key on every render, so the open dialog follows the 30-second refresh.
  const open = groups.find((g) => g.key === detail) ?? null;

  return (
    <section id={BEDS_ANCHOR} className="section" aria-labelledby="judul-bed">
      <div className="wrap">
        <div className="section-head">
          <div>
            <h2 id="judul-bed">Ketersediaan tempat tidur</h2>
            <p>Tempat tidur kosong menurut jenis perawatan.</p>
          </div>
          <div className={s.total}>
            <p>
              <LiveNumber value={available} /> kosong dari {total}
            </p>
            <small>
              <BedFreshness beds={beds} now={now} />
            </small>
          </div>
        </div>

        <ul className={s.groups}>
          {groups.map((g) => (
            <li key={g.key} className={s.card}>
              <h3>{g.title}</h3>
              <p className={s.muted}>{g.text}</p>
              <p className={s.status}>
                <BedLevelText level={g.level} />
                <span>
                  <LiveNumber value={g.available} /> kosong dari {g.total}
                </span>
              </p>
              <GroupSummary group={g} />
              <button type="button" className={`btn btn-outline ${s.more}`} aria-haspopup="dialog" onClick={() => setDetail(g.key)}>
                Lihat ruang &amp; kamar
              </button>
            </li>
          ))}
        </ul>

        <div className={s.actions}>
          <p>Angka bisa berubah setiap saat. Penempatan kamar ditentukan petugas pendaftaran rawat inap.</p>
          <div>
            <a href={PHONE_INFO.href} className="btn btn-outline">
              <Phone /> Tanya kamar {PHONE_INFO.label}
            </a>
            <button type="button" className="btn btn-igd" onClick={openIgd} aria-haspopup="dialog">
              <Siren /> Darurat: IGD
            </button>
          </div>
        </div>
      </div>

      <Dialog open={open !== null} onClose={() => setDetail(null)} labelledBy="detail-bed-judul" className={s.dialog}>
        {open && <BedDetail key={open.key} group={open} onClose={() => setDetail(null)} />}
      </Dialog>
    </section>
  );
}

const classLabel = (kelas: string) => BED_CLASSES.find((c) => c.value === kelas);

/**
 * Card body: free beds per room class (what BPJS patients look for: their entitled class), or per ward
 * while no room in the group has a class yet (ICU, NICU...).
 */
function GroupSummary({ group }: { group: NeedGroup }) {
  const classes = groupByClass(group.wards.flatMap((w) => w.rooms), BED_CLASSES);
  if (classes.length) {
    return (
      <ul className={s.wardList} aria-label="Per kelas">
        {classes.map((c) => {
          const info = classLabel(c.kelas);
          return (
            <li key={c.kelas || 'lain'}>
              <span>
                {c.label}
                {info && <small className={s.perRoom}>{info.beds} bed per kamar</small>}
              </span>
              <span className={c.available > 0 ? s.wardFree : s.wardNone}>{c.available > 0 ? `${c.available} kosong` : 'Penuh'}</span>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className={s.wardList}>
      {group.wards.map((w) => (
        <li key={w.type}>
          <span>{w.type}</span>
          <span className={w.available > 0 ? s.wardFree : s.wardNone}>{w.available > 0 ? `${w.available} ${w.unit} kosong` : 'Penuh'}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Detail of one group: a tile per ward (lantai) in a strong colour for its level; the chosen ward's
 * rooms are listed per class (kelas → nomor kamar). By default only wards and rooms that still have
 * a free bed are shown.
 */
function BedDetail({ group, onClose }: { group: NeedGroup; onClose: () => void }) {
  const panelId = useId();
  const [onlyFree, setOnlyFree] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const wards = onlyFree ? group.wards.filter((w) => w.available > 0) : group.wards;
  const ward = wards.find((w) => w.type === selected) ?? null;
  const rooms = ward ? (onlyFree ? ward.rooms.filter((r) => r.available > 0) : ward.rooms) : [];

  return (
    <div className={s.detail}>
      <div className={s.detailHead}>
        <div>
          <h2 id="detail-bed-judul">{group.title}</h2>
          <p className={s.muted}>
            {group.available} kosong dari {group.total} di {group.wards.length} ruang
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          Tutup
        </button>
      </div>

      <label className={s.filter}>
        <input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} /> Hanya yang kosong
      </label>

      {wards.length === 0 ? (
        <p className={s.none}>Semua ruang di bagian ini sedang penuh. Hubungi petugas pendaftaran untuk informasi terbaru.</p>
      ) : (
        <>
          <p className={s.pick}>Pilih ruang untuk melihat kamarnya.</p>
          <ul className={s.tiles}>
            {wards.map((w) => (
              <li key={w.type}>
                <button
                  type="button"
                  className={`${s.tile} ${LEVEL_CLASS[w.level]}`}
                  aria-expanded={w.type === ward?.type}
                  aria-controls={panelId}
                  onClick={() => setSelected(w.type === ward?.type ? null : w.type)}
                >
                  <span className={s.tileName}>{w.type}</span>
                  <span className={s.tileCount}>
                    <b>{w.available}</b> dari {w.total} {w.unit} kosong
                  </span>
                  <span className={s.tileLevel}>{w.level}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div id={panelId} className={s.roomsPanel} hidden={!ward}>
        {ward && (
          <>
            <h3>Kamar di {ward.type}</h3>
            {rooms.length === 0 ? (
              <p className={s.none}>Tidak ada kamar kosong di ruang ini saat ini.</p>
            ) : (
              <RoomsByClass rooms={rooms} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RoomList({ rooms }: { rooms: Bed[] }) {
  return (
    <ul className={s.rooms}>
      {rooms.map((r) => (
        <li key={r.id} className={r.available > 0 ? s.roomFree : s.roomFull}>
          <b>{roomLabel(r)}</b>
          {r.available > 0 ? `${r.available} dari ${r.total} kosong` : 'Penuh'}
        </li>
      ))}
    </ul>
  );
}

/** Rooms under a heading per class; a plain list while no room has a class. */
function RoomsByClass({ rooms }: { rooms: Bed[] }) {
  const classes = groupByClass(rooms, BED_CLASSES);
  if (!classes.length) return <RoomList rooms={rooms} />;
  return (
    <div className={s.classes}>
      {classes.map((c) => {
        const info = classLabel(c.kelas);
        return (
          <section key={c.kelas || 'lain'} aria-label={c.label}>
            <h4>
              {c.label}
              {info && <span>{info.beds} bed per kamar</span>}
              <span>
                {c.available} dari {c.total} kosong
              </span>
            </h4>
            <RoomList rooms={c.rooms} />
          </section>
        );
      })}
    </div>
  );
}
