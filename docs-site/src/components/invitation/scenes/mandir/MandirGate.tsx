'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { playTempleBell } from '@/lib/experience/sfx';
import type { SceneContext } from '../context';
import { haptic, prefersReducedMotion } from '../../scroll';
import { DoorLeaf, LampStand, Rangoli, SmallBell, TempleBell, Toran } from './MandirArt';
import { RINGS_TO_OPEN, doorsAfter, ringHint, ringStrength, sealLetters } from './temple';
import styles from './mandir.module.css';

const SMALL_BELLS = 7;

/**
 * The temple door. In a temple you ring the bell as you walk in, to say you have come; here the guest
 * does the same. Each ring swings the big bell (and the small bells along the door in sympathy),
 * sounds it, and opens the carved doors a little further, so light shows through the crack. The
 * third ring swings them open on warm light and the guest walks in.
 *
 * The doors carry शुभ and मंगल in kumkum, the way a family paints its own door for an auspicious day.
 * For anyone who would rather not ring (or uses a screen reader, or prefers less motion), a plain
 * "Open the doors" appears after a moment; with reduced motion one ring opens them.
 */
export function MandirGate({ ctx }: { ctx: SceneContext }) {
  const [rings, setRings] = useState(0);
  const [opening, setOpening] = useState(false);
  const [patient, setPatient] = useState(false);
  const bell = useRef<HTMLButtonElement>(null);
  const done = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const later = window.setTimeout(() => setPatient(true), 4500);
    const pending = timers.current;
    return () => {
      window.clearTimeout(later);
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const openFrom = (x: number, y: number) => {
    if (done.current) return;
    done.current = true;
    setOpening(true);
    ctx.open(x, y);
    ctx.fire(x, y, 'petals', 1.4);
    timers.current.push(window.setTimeout(ctx.gone, prefersReducedMotion() ? 400 : 2400));
  };

  const ring = () => {
    if (done.current || rings >= RINGS_TO_OPEN) return;
    const reduced = prefersReducedMotion();
    const next = reduced ? RINGS_TO_OPEN : rings + 1;
    playTempleBell(ringStrength(next));
    haptic(next >= RINGS_TO_OPEN ? 30 : 14);
    setRings(next);
    if (next >= RINGS_TO_OPEN) {
      const rect = bell.current?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.bottom : window.innerHeight / 2;
      // Let the last ring be heard before the doors move.
      timers.current.push(window.setTimeout(() => openFrom(x, y), reduced ? 0 : 480));
    }
  };

  const open = opening ? 1 : doorsAfter(rings);
  const seal = sealLetters(ctx.invitation.nameOne, ctx.invitation.nameTwo);

  return (
    <div
      className={styles.gate}
      data-opening={opening ? '' : undefined}
      style={{ '--open': open } as CSSProperties}
    >
      <div className={styles.rig}>
        <div className={styles.wall} />
        <div className={styles.gateTitle}>
          <p className={styles.gateEyebrow}>{ctx.theme.copy.gateEyebrow}</p>
          <p className={styles.gateNames}>{ctx.title}</p>
        </div>

        <div className={styles.doorFrame} aria-hidden />
        <div className={styles.doorway} aria-hidden>
          <div className={styles.light} />
          <div className={`${styles.leaf} ${styles.leafLeft}`}>
            <DoorLeaf className={styles.leafArt} />
            <span className={styles.kumkum}>शुभ</span>
          </div>
          <div className={`${styles.leaf} ${styles.leafRight}`}>
            <DoorLeaf className={`${styles.leafArt} ${styles.mirror}`} />
            <span className={styles.kumkum}>मंगल</span>
          </div>
          {seal ? (
            <div className={styles.seal}>
              <span>{seal}</span>
            </div>
          ) : null}
        </div>

        <Toran className={styles.gateToran} count={13} />
        <div className={styles.smallBells} aria-hidden>
          {Array.from({ length: SMALL_BELLS }, (_, i) => (
            <span
              key={`${i}-${rings}`}
              className={styles.smallBell}
              data-rung={rings > 0 ? '' : undefined}
              style={{ '--i': i } as CSSProperties}
            >
              <SmallBell />
            </span>
          ))}
        </div>

        <div className={styles.chain} aria-hidden />
        <button
          ref={bell}
          type="button"
          className={styles.bell}
          onClick={ring}
          aria-label={rings === 0 ? 'Ring the temple bell to open the invitation' : 'Ring the bell again'}
        >
          <span key={rings} className={styles.bellSwing} data-rung={rings > 0 ? '' : undefined}>
            <TempleBell className={styles.bellArt} clapperClass={styles.clapper} />
          </span>
          {rings > 0 ? (
            <span key={`waves-${rings}`} className={styles.waves} aria-hidden>
              <i />
              <i />
              <i />
            </span>
          ) : null}
        </button>

        <div className={styles.threshold} aria-hidden>
          <Rangoli className={styles.rangoli} />
          <LampStand className={`${styles.doorLamp} ${styles.doorLampLeft}`} flameClass={styles.doorFlame} />
          <LampStand className={`${styles.doorLamp} ${styles.doorLampRight}`} flameClass={styles.doorFlame} />
        </div>
      </div>

      <div className={styles.gateFoot}>
        <p className={styles.hint} aria-live="polite">
          {ringHint(rings, ctx.theme.copy.gateHint)}
        </p>
        {patient && !opening ? (
          <button
            type="button"
            className={styles.skip}
            onClick={() => openFrom(window.innerWidth / 2, window.innerHeight * 0.6)}
          >
            Open the doors
          </button>
        ) : null}
      </div>
    </div>
  );
}
