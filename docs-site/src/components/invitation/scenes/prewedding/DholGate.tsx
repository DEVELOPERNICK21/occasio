'use client';

import { useRef, useState, type CSSProperties } from 'react';
import { playDhol } from '@/lib/experience/sfx';
import { haptic } from '../../scroll';
import type { SceneContext } from '../context';
import { useScrollLock } from '../useOpenGesture';
import { BEATS_TO_OPEN } from './games';
import { PREWEDDING_ART } from './art';
import styles from './prewedding.module.css';

/** How long the lit stage stays before the invitation takes its place. */
const SHOW_MS = 1500;

/**
 * The sangeet's entrance: a dark stage and a dhol. Each tap is a beat and brings up more of the
 * lights; the third one starts the night.
 */
export function DholGate({ ctx }: { ctx: SceneContext }) {
  useScrollLock();
  const { theme, open, gone, fireFrom, title } = ctx;
  const [beats, setBeats] = useState(0);
  const count = useRef(0);
  const done = beats >= BEATS_TO_OPEN;

  const beat = (element: HTMLElement) => {
    if (count.current >= BEATS_TO_OPEN) return;
    count.current += 1;
    setBeats(count.current);
    playDhol(1 + (count.current - 1) * 0.12);
    haptic(22);
    fireFrom(element, 'sparks');
    if (count.current < BEATS_TO_OPEN) return;
    const rect = element.getBoundingClientRect();
    fireFrom(element, 'confetti', 1.6);
    open(rect.left + rect.width / 2, rect.top + rect.height / 2);
    window.setTimeout(gone, SHOW_MS);
  };

  return (
    <div
      className={`${styles.gate} ${styles.dholGate}`}
      data-done={done ? '' : undefined}
      style={{ '--lit': beats / BEATS_TO_OPEN } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.gateBack} src={PREWEDDING_ART.sangeet.backdrop} alt="" aria-hidden draggable={false} />
      <div className={styles.gateText}>
        <p className={styles.gateEyebrow}>{theme.copy.gateEyebrow} to the sangeet of</p>
        <p className={styles.gateNames}>{title}</p>
      </div>
      <button type="button" className={styles.dhol} aria-label="Play the dhol" onClick={(event) => beat(event.currentTarget)}>
        {beats > 0 ? <span key={beats} className={styles.ripple} aria-hidden /> : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={`dhol-${beats}`} className={styles.dholPhoto} data-hit={beats > 0 ? '' : undefined} src={PREWEDDING_ART.sangeet.piece} alt="" draggable={false} />
      </button>
      <div className={styles.gateFoot}>
        <p className={styles.gateHint} aria-live="polite">
          {beats === 0 ? theme.copy.gateHint : done ? 'Let the night begin' : `${beats} of ${BEATS_TO_OPEN} beats`}
        </p>
        <span className={styles.lamps} aria-hidden>
          {Array.from({ length: BEATS_TO_OPEN }, (_, i) => (
            <span key={i} className={styles.lamp} data-on={i < beats ? '' : undefined} />
          ))}
        </span>
        <p className={styles.gateSmall}>Tap the drum. Sound on is nicer.</p>
      </div>
    </div>
  );
}
