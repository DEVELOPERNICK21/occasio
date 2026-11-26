'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { formatDay, type Invitation } from '@/lib/invitation';
import { playTempleBell } from '@/lib/experience/sfx';
import { Invocation } from '../../Invocation';
import { haptic, prefersReducedMotion } from '../../scroll';
import { MANDIR_ART } from './art';
import { knotProgress } from './temple';
import styles from './mandir.module.css';

/** How far apart the two ends start, as a share of the width; and how far a drag must bring them to tie. */
const START_GAP = 0.62;
const TIES_AT = 0.6;

/**
 * Save the date, as the gathbandhan: at a Hindu wedding the end of the bride's chunri is knotted to
 * the groom's uparna, and they walk the seven steps tied together. Here the guest ties it. Drag either
 * end towards the other (both come, as if pulled by the cloth), or tap "Tie the knot"; when they
 * meet, the two silks become one knot, akshata is thrown, and the date unfolds beneath.
 *
 * With reduced motion it is tied from the start. The date is also in the hero, so nothing is lost by
 * leaving it untied.
 */
export function Gathbandhan({
  invitation,
  onTie,
}: {
  invitation: Invitation;
  /** Called once, when it is tied, with the knot, so the page can throw rice from it. */
  onTie: (knot: HTMLElement | null) => void;
}) {
  const [tied, setTied] = useState(false);
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const knot = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; side: 1 | -1; width: number } | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setTied(true);
      setPull(1);
    }
  }, []);

  const tie = () => {
    if (tied) return;
    setTied(true);
    setPull(1);
    haptic(24);
    playTempleBell(0.55, 1.5);
    // The silks settle into the knot over a moment; the rice flies as it closes.
    window.setTimeout(() => onTie(knot.current), 420);
  };

  const start = (side: 1 | -1) => (event: PointerEvent<HTMLButtonElement>) => {
    if (tied) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, side, width: box.current?.getBoundingClientRect().width ?? 320 };
    setDragging(true);
  };

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || tied) return;
    // Towards the middle is positive for both ends.
    const towards = (event.clientX - current.x) * current.side;
    const gap = START_GAP - (Math.max(0, towards) / current.width) * 2;
    setPull(knotProgress(gap, START_GAP));
  };

  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    if (pull >= TIES_AT) tie();
    else setPull(0);
  };

  const dayNumber = formatDay(invitation.date, 'dayNumber');
  const city = invitation.venueAddress.split(',').map((part) => part.trim()).filter(Boolean).slice(-2).join(', ');
  const tap = tied ? undefined : () => (pull === 0 ? tie() : undefined);

  return (
    <section className={styles.knotSection} aria-labelledby="knot-title">
      <Invocation blessing={invitation.blessing} className={styles.sectionInvocation} />
      <p className={styles.kicker} data-reveal="up">
        Save the date
      </p>
      <h2 className={styles.sectionTitle} id="knot-title" data-reveal="up">
        Tie the knot with us
      </h2>
      <p className={styles.knotIntro} data-reveal="up">
        {tied ? 'Tied, the way it is done at the mandap' : 'Bring the two silks together'}
      </p>

      <div
        ref={box}
        className={styles.knot}
        data-tied={tied ? '' : undefined}
        data-dragging={dragging ? '' : undefined}
        style={{ '--pull': pull } as CSSProperties}
      >
        <button
          type="button"
          className={`${styles.cloth} ${styles.clothLeft}`}
          onPointerDown={start(1)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onClick={tap}
          aria-label="Tie the chunri to the uparna"
          disabled={tied}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.clothImg} src={MANDIR_ART.chunri} alt="" draggable={false} loading="lazy" />
        </button>
        <button
          type="button"
          className={`${styles.cloth} ${styles.clothRight}`}
          onPointerDown={start(-1)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onClick={tap}
          aria-label="Tie the uparna to the chunri"
          disabled={tied}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.clothImg} src={MANDIR_ART.uparna} alt="" draggable={false} loading="lazy" />
        </button>
        {/* Centred by the layout, not by shifting it, so it stays in frame in every browser. */}
        <div className={styles.knotStage} aria-hidden>
          <div className={styles.knotFrame}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={knot} className={styles.knotImg} src={MANDIR_ART.knot} alt="" draggable={false} loading="lazy" />
            <span className={styles.knotShine} />
          </div>
        </div>
      </div>

      {tied ? null : (
        <button type="button" className={styles.tieButton} onClick={tie}>
          Tie the knot
        </button>
      )}

      <div className={styles.dateWrap} data-open={tied ? '' : undefined} aria-hidden={!tied}>
        <div className={styles.dateCard}>
          <p className={styles.dateWeekday}>{formatDay(invitation.date, 'weekday')}</p>
          <p className={styles.dateDay}>{dayNumber}</p>
          <p className={styles.dateMonth}>
            {formatDay(invitation.date, 'monthShort')} {invitation.date.slice(0, 4)}
          </p>
          {city ? <p className={styles.dateCity}>{city}</p> : null}
        </div>
      </div>
    </section>
  );
}
