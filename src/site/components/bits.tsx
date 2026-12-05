import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ImageOff, Play } from 'lucide-react';
import { newsCover } from '../../lib/news';
import { initials, type DoctorStatus, type ScheduleState } from '../../lib/schedule';
import { newsPath } from '../../lib/slug';
import { formatIsoDate } from '../../lib/time';
import type { News } from '../../lib/types';
import { parseVideo } from '../../lib/video';
import s from './bits.module.css';

/**
 * Doctor photo, or the initials when there is no photo or it fails to load.
 * Size comes from the CSS variable --photo-size set by the parent (default 76px).
 */
export function DoctorPhoto({ name, src }: { name: string; src: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className={s.photo} role="img" aria-label={`Inisial ${name}`}>
        {initials(name)}
      </span>
    );
  }
  return (
    <span className={s.photo}>
      <img src={src} alt={`Foto ${name}`} loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </span>
  );
}

const SHAPE: Record<ScheduleState, string> = {
  practicing_now: s.dot,
  upcoming_today: s.ring,
  scheduled_day: s.ring,
  finished_today: s.dash,
  off_today: s.dash,
  full: s.square,
};

/** Status as text, with a shape that repeats it (never colour alone). */
export function StatusLabel({ status }: { status: DoctorStatus }) {
  return (
    <span className={`${s.status} ${s[status.state]}`}>
      <span className={`${s.shape} ${SHAPE[status.state]}`} aria-hidden="true" />
      {status.label}
    </span>
  );
}

/** A number that briefly highlights when a live refresh changes it. */
export function LiveNumber({ value }: { value: number }) {
  const previous = useRef(value);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (previous.current !== value) setFlash((n) => n + 1);
    previous.current = value;
  }, [value]);
  return (
    <b key={flash} className={flash ? s.flash : undefined}>
      {value}
    </b>
  );
}

export interface ChipOption {
  value: string;
  label: string;
  count?: number;
}

/** A row of toggle buttons for one filter; the active one has aria-pressed="true". */
export function FilterChips({ label, options, value, onChange }: { label: string; options: ChipOption[]; value: string; onChange: (value: string) => void }) {
  return (
    <div role="group" aria-label={label} className={s.chips}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
          {o.count !== undefined && <span className={s.chipCount}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function NewsCard({ news, headingLevel = 3 }: { news: News; headingLevel?: 2 | 3 }) {
  const cover = newsCover(news);
  const video = parseVideo(news.videoUrl);
  const [broken, setBroken] = useState(false);
  const Heading = `h${headingLevel}` as const;
  return (
    <Link to={newsPath(news)} className={s.news}>
      <span className={s.cover}>
        {cover && !broken ? (
          <img src={cover} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
        ) : (
          <span className={s.placeholder}>
            <ImageOff aria-hidden="true" />
          </span>
        )}
        {video && (
          <span className={s.videoTag}>
            <Play aria-hidden="true" /> Video
          </span>
        )}
      </span>
      <span className={s.meta}>
        <strong>{news.category}</strong>
        <time dateTime={news.date}>{formatIsoDate(news.date)}</time>
      </span>
      <Heading className={s.newsTitle}>{news.title}</Heading>
      {news.summary && <span className={s.summary}>{news.summary}</span>}
    </Link>
  );
}
