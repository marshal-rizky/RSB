import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Pause, Play } from 'lucide-react';
import { useReducedMotion } from '../data';
import s from './Gallery.module.css';

const ROTATE_MS = 4000;

/**
 * Photo slider. With more than one photo it advances every 4 s, and stops while hovered or focused,
 * when the visitor pauses it, or when reduced motion is on. Previous/next, clickable position dots
 * and an "n/total" counter.
 */
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [holding, setHolding] = useState(false); // hover or focus inside
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const count = images.length;
  const rotating = count > 1 && !holding && !paused && !reduced;

  useEffect(() => {
    if (!rotating) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => clearInterval(timer);
  }, [rotating, count]);

  if (!count) {
    return (
      <div className={`${s.frame} ${s.empty}`}>
        <ImageOff aria-hidden="true" />
        <span>Foto belum tersedia</span>
      </div>
    );
  }

  const current = Math.min(index, count - 1);
  const go = (i: number) => setIndex((i + count) % count);

  return (
    <section
      className={s.gallery}
      aria-roledescription="carousel"
      aria-label={`Foto ${name}`}
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHolding(false)}
    >
      <div className={s.frame} aria-live={rotating ? 'off' : 'polite'}>
        {images.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt={`${name}, foto ${i + 1} dari ${count}`}
            loading="lazy"
            decoding="async"
            hidden={i !== current}
          />
        ))}
      </div>
      {count > 1 && (
        <div className={s.controls}>
          <button type="button" onClick={() => go(current - 1)} aria-label="Foto sebelumnya">
            <ChevronLeft aria-hidden="true" />
          </button>
          <div className={s.dots}>
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Tampilkan foto ${i + 1}`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <span className={s.counter}>
            {current + 1}/{count}
          </span>
          <button type="button" onClick={() => go(current + 1)} aria-label="Foto berikutnya">
            <ChevronRight aria-hidden="true" />
          </button>
          {!reduced && (
            <button type="button" className={s.pause} onClick={() => setPaused(!paused)} aria-pressed={paused}>
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              {paused ? 'Putar' : 'Jeda'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
