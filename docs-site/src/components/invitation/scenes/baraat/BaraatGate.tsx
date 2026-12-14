'use client';

import { useEffect, useRef, useState } from 'react';
import { playHorn } from '@/lib/experience/sfx';
import { formatDay } from '@/lib/invitation';
import { haptic } from '../../scroll';
import { CEREMONY_ART } from '../ceremony/art';
import type { SceneContext } from '../context';
import { useScrollLock } from '../useOpenGesture';
import styles from './baraat.module.css';

/** How long the gate drives forward before it fades, and then goes, in milliseconds. */
const FADE_AFTER_MS = 1200;
const GONE_AFTER_MS = 2200;

/**
 * The road to the wedding, a photograph: the dressed car waits under marigold arches at dusk, with
 * the two names in the sky above it. Honk the horn and the headlights flash, marigold petals fly and
 * the view drives forward into the invitation.
 */
export function BaraatGate({ ctx }: { ctx: SceneContext }) {
  const { invitation } = ctx;
  const [struck, setStruck] = useState(false);
  const [fading, setFading] = useState(false);
  const timers = useRef<number[]>([]);
  useScrollLock();

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const strike = (from: Element) => {
    if (struck) return;
    const rect = from.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    setStruck(true);
    haptic(24);
    playHorn();
    ctx.open(x, y);
    ctx.fire(x, y, 'petals', 1.8);
    timers.current.push(
      window.setTimeout(() => ctx.fire(x, y - 160, 'confetti', 0.9), 320),
      window.setTimeout(() => setFading(true), FADE_AFTER_MS),
      window.setTimeout(ctx.gone, GONE_AFTER_MS),
    );
  };

  return (
    <div className={styles.gate} data-fading={fading ? '' : undefined} data-struck={struck ? '' : undefined}>
      <div className={styles.gateScene} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.gatePhoto} src={CEREMONY_ART.baraatRoad} alt="" draggable={false} />
        <span className={`${styles.beam} ${styles.beamLeft}`} />
        <span className={`${styles.beam} ${styles.beamRight}`} />
      </div>
      <div className={styles.gateHead}>
        <p className={styles.gateEyebrow}>{ctx.theme.copy.gateEyebrow}</p>
        <p className={styles.gateNames}>
          <span>{invitation.nameOne}</span>
          {invitation.nameTwo ? (
            <>
              <span className={styles.gateAmp}>&amp;</span>
              <span>{invitation.nameTwo}</span>
            </>
          ) : null}
        </p>
        <p className={styles.gateDate}>
          {formatDay(invitation.date, 'weekday')} · {formatDay(invitation.date)}
        </p>
      </div>
      <button type="button" className={styles.hornButton} aria-label="Open the invitation" onClick={(event) => strike(event.currentTarget)}>
        <span className={styles.hornHalo} />
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
          <path d="M3 9.500v5h3.500L17 20V4L6.500 9.500z" fill="currentColor" />
          <path d="M19.500 8.500a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" />
        </svg>
        <span className={styles.hornLabel}>{ctx.theme.copy.gateHint}</span>
      </button>
    </div>
  );
}
