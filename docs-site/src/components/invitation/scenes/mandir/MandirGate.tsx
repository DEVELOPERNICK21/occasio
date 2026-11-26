'use client';

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { playTempleBell } from '@/lib/experience/sfx';
import type { SceneContext } from '../context';
import { Invocation } from '../../Invocation';
import { haptic, prefersReducedMotion } from '../../scroll';
import { MANDIR_ART } from './art';
import { RINGS_TO_OPEN, ringHint, ringStrength, sealLetters } from './temple';
import styles from './mandir.module.css';

/** The layers that must be there before the gate shows: the wall, the two leaves and the bell. */
const LAYERS_TO_LOAD = 4;

/** From the doors starting to move to the gate being gone: they swing, then you walk through (see the CSS). */
const WALK_THROUGH_MS = 2900;

/**
 * The temple door, a photograph cut into layers: the stone wall with the doorway open, the two carved
 * leaves behind it, and the marigold toran that hangs in front and stays where it is when they open.
 * Through the doorway is the page itself, so the aisle you are about to walk down shows through the
 * crack.
 *
 * In a temple you ring the bell as you walk in, to say you have come; here the guest does the same.
 * One ring swings the brass bell and sounds it; then the heavy doors swing slowly inward, lamplight
 * spills out across the floor, and you walk through the doorway into the aisle beyond (the page is
 * what shows through it, so there is no cut). For anyone who would rather not ring (or uses a screen
 * reader), a plain "Open the doors" appears after a moment.
 *
 * Nobody should have to guess: until it is rung the bell pulses and says "Tap the bell", and a tap
 * anywhere on the gate rings it. The gate waits for its pictures, so a slow connection never shows the
 * doors half drawn.
 */
export function MandirGate({ ctx }: { ctx: SceneContext }) {
  const [rings, setRings] = useState(0);
  const [opening, setOpening] = useState(false);
  const [patient, setPatient] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [slow, setSlow] = useState(false);
  const done = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const later = window.setTimeout(() => setPatient(true), 4500);
    // Never wait on a picture for long: after a moment the gate shows with whatever has arrived.
    const giveUp = window.setTimeout(() => setSlow(true), 2500);
    const pending = timers.current;
    return () => {
      window.clearTimeout(later);
      window.clearTimeout(giveUp);
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const arrived = () => setLoaded((count) => count + 1);
  const ready = slow || loaded >= LAYERS_TO_LOAD;

  const openFrom = (x: number, y: number) => {
    if (done.current) return;
    done.current = true;
    setOpening(true);
    ctx.open(x, y);
    timers.current.push(window.setTimeout(ctx.gone, prefersReducedMotion() ? 400 : WALK_THROUGH_MS));
  };

  const ring = () => {
    if (done.current || rings >= RINGS_TO_OPEN) return;
    const reduced = prefersReducedMotion();
    const next = reduced ? RINGS_TO_OPEN : rings + 1;
    playTempleBell(ringStrength(next));
    haptic(next >= RINGS_TO_OPEN ? 30 : 14);
    setRings(next);
    if (next >= RINGS_TO_OPEN) {
      // Open from the seam of the doors, and let the last ring be heard before they move.
      const x = window.innerWidth / 2;
      const y = window.innerHeight * 0.58;
      timers.current.push(window.setTimeout(() => openFrom(x, y), reduced ? 0 : 450));
    }
  };

  // A tap anywhere on the gate rings the bell; the bell itself is the button for keyboards and readers.
  const ringFromBell = (event: MouseEvent) => {
    event.stopPropagation();
    ring();
  };

  // The doors stay shut while the bell sounds, then swing in one movement.
  const open = opening ? 1 : 0;
  const seal = sealLetters(ctx.invitation.nameOne, ctx.invitation.nameTwo);

  return (
    <div
      className={styles.gate}
      data-opening={opening ? '' : undefined}
      data-rung={rings > 0 ? '' : undefined}
      data-blessing={ctx.invitation.blessing === 'none' ? undefined : ''}
      data-ready={ready ? '' : undefined}
      style={{ '--open': open } as CSSProperties}
    >
      <div className={styles.gateSides} aria-hidden />
      <div className={styles.stage} onClick={ring}>
        <div className={styles.doorway} aria-hidden>
          <div className={styles.beyond} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`${styles.leaf} ${styles.leafLeft}`}
            src={MANDIR_ART.leafLeft}
            alt=""
            draggable={false}
            fetchPriority="high"
            onLoad={arrived}
            onError={arrived}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`${styles.leaf} ${styles.leafRight}`}
            src={MANDIR_ART.leafRight}
            alt=""
            draggable={false}
            fetchPriority="high"
            onLoad={arrived}
            onError={arrived}
          />
          {seal ? (
            <div className={styles.seal}>
              <span>{seal}</span>
            </div>
          ) : null}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.wall}
          src={MANDIR_ART.wall}
          alt=""
          draggable={false}
          fetchPriority="high"
          onLoad={arrived}
          onError={arrived}
        />
        <span className={styles.spill} aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.toran} src={MANDIR_ART.toran} alt="" draggable={false} />
        <span className={`${styles.lampGlow} ${styles.lampGlowLeft}`} aria-hidden />
        <span className={`${styles.lampGlow} ${styles.lampGlowRight}`} aria-hidden />

        <div className={styles.gateTitle}>
          {ctx.invitation.blessing === 'none' ? (
            <p className={styles.gateEyebrow}>{ctx.theme.copy.gateEyebrow}</p>
          ) : (
            <Invocation blessing={ctx.invitation.blessing} tone="light" className={styles.gateInvocation} />
          )}
          <p className={styles.gateNames}>{ctx.title}</p>
        </div>

        <button
          type="button"
          className={styles.bell}
          onClick={ringFromBell}
          aria-label={rings === 0 ? 'Ring the temple bell to open the invitation' : 'Ring the bell again'}
        >
          {rings === 0 ? (
            <span className={styles.tapRipple} aria-hidden>
              <i />
              <i />
            </span>
          ) : null}
          <span key={rings} className={styles.bellSwing} data-rung={rings > 0 ? '' : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.bellImg}
              src={MANDIR_ART.bell}
              alt=""
              draggable={false}
              fetchPriority="high"
              onLoad={arrived}
              onError={arrived}
            />
            <span className={styles.bellGlint} aria-hidden />
          </span>
          {rings === 0 ? (
            <span className={styles.tapLabel} aria-hidden>
              Tap the bell
            </span>
          ) : null}
        </button>
      </div>

      <div className={styles.gateFoot}>
        <p className={styles.hint} aria-live="polite">
          {ringHint(rings, ctx.theme.copy.gateHint)}
        </p>
        {patient && !opening ? (
          <button
            type="button"
            className={styles.skip}
            onClick={() => openFrom(window.innerWidth / 2, window.innerHeight * 0.58)}
          >
            Open the doors
          </button>
        ) : null}
      </div>
    </div>
  );
}
