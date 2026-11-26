'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { formatDay, type Invitation } from '@/lib/invitation';
import { playTempleBell } from '@/lib/experience/sfx';
import { haptic, prefersReducedMotion } from '../../scroll';
import { knotProgress } from './temple';
import styles from './mandir.module.css';

/** How far apart the two ends start, as a share of the width; and how far a drag must bring them to tie. */
const START_GAP = 0.62;
const TIES_AT = 0.6;

/**
 * Save the date, as the gathbandhan: at a Hindu wedding the end of the bride's chunri is knotted to
 * the groom's uparna, and they walk the seven steps tied together. Here the guest ties it. Drag either
 * end towards the other (both come, as if pulled by the cloth), or tap "Tie the knot"; when they
 * meet the knot draws itself, akshata is thrown, and the date unfolds beneath.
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
  const box = useRef<HTMLDivElement>(null);
  const knot = useRef<HTMLDivElement>(null);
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
    // The knot is drawn over a moment; the rice flies as it closes.
    window.setTimeout(() => onTie(knot.current), 380);
  };

  const start = (side: 1 | -1) => (event: PointerEvent<HTMLButtonElement>) => {
    if (tied) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, side, width: box.current?.getBoundingClientRect().width ?? 320 };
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
    if (pull >= TIES_AT) tie();
    else setPull(0);
  };

  const dayNumber = formatDay(invitation.date, 'dayNumber');
  const city = invitation.venueAddress.split(',').map((part) => part.trim()).filter(Boolean).slice(-2).join(', ');

  return (
    <section className={styles.knotSection} aria-labelledby="knot-title">
      <p className={styles.kicker} data-reveal="up">
        Save the date
      </p>
      <h2 className={styles.sectionTitle} id="knot-title" data-reveal="up">
        Tie the knot with us
      </h2>
      <p className={styles.knotIntro} data-reveal="up">
        {tied ? 'Tied, the way it is done at the mandap.' : 'Bring the two ends together'}
      </p>

      <div
        ref={box}
        className={styles.knot}
        data-tied={tied ? '' : undefined}
        data-dragging={drag.current ? '' : undefined}
        style={{ '--pull': pull } as CSSProperties}
      >
        <button
          type="button"
          className={`${styles.cloth} ${styles.clothLeft}`}
          onPointerDown={start(1)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onClick={tied ? undefined : () => (pull === 0 ? tie() : undefined)}
          aria-label={`Tie ${invitation.nameOne}'s chunri to ${invitation.nameTwo}'s uparna`}
          disabled={tied}
        >
          <span className={styles.clothName}>{invitation.nameOne}</span>
        </button>
        <button
          type="button"
          className={`${styles.cloth} ${styles.clothRight}`}
          onPointerDown={start(-1)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onClick={tied ? undefined : () => (pull === 0 ? tie() : undefined)}
          aria-label={`Tie ${invitation.nameTwo}'s uparna to ${invitation.nameOne}'s chunri`}
          disabled={tied}
        >
          <span className={styles.clothName}>{invitation.nameTwo}</span>
        </button>
        <div ref={knot} className={styles.knotMark} aria-hidden>
          <svg viewBox="0 0 80 60">
            <path d="M6 30 C20 30 26 12 40 12 C54 12 58 30 40 34 C22 38 26 50 40 50 C54 50 60 30 74 30" />
            <circle cx="40" cy="31" r="5" />
          </svg>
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
