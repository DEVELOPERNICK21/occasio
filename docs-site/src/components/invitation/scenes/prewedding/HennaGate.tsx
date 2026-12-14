'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { haptic } from '../../scroll';
import type { SceneContext } from '../context';
import { useScrollLock } from '../useOpenGesture';
import { held, initialOf, released } from './games';
import { PREWEDDING_ART } from './art';
import styles from './prewedding.module.css';

/** How long the hands stay, deep and lettered, before the invitation takes their place. */
const SHOW_MS = 1900;

/**
 * The mehendi's entrance: the bride's hands, the henna still pale. Press and hold (or tap three
 * times) and it deepens, and the couple's initials come up in the two clearings on the palms, the
 * old game of finding the name hidden in the henna.
 */
export function HennaGate({ ctx }: { ctx: SceneContext }) {
  useScrollLock();
  const { invitation, theme, open, gone, fireFrom, title } = ctx;
  const [depth, setDepth] = useState(0);
  const frame = useRef(0);
  const pressedAt = useRef(0);
  const hands = useRef<HTMLButtonElement>(null);
  const done = depth >= 1;

  const stop = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);
  useEffect(() => stop, [stop]);

  const press = () => {
    if (done || frame.current) return;
    pressedAt.current = performance.now();
    let before = pressedAt.current;
    const step = (now: number) => {
      const ms = now - before;
      before = now;
      setDepth((value) => held(value, ms));
      frame.current = window.requestAnimationFrame(step);
    };
    frame.current = window.requestAnimationFrame(step);
  };
  const lift = () => {
    if (!frame.current) return;
    stop();
    setDepth((value) => released(value, performance.now() - pressedAt.current));
  };

  useEffect(() => {
    if (!done) return undefined;
    stop();
    const element = hands.current;
    const rect = element?.getBoundingClientRect();
    haptic(24);
    fireFrom(element, 'petals', 1.5);
    open(rect ? rect.left + rect.width / 2 : 0, rect ? rect.top + rect.height / 2 : 0);
    const id = window.setTimeout(gone, SHOW_MS);
    return () => window.clearTimeout(id);
    // Once, when the henna is deep: the player's callbacks do not change what happens then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  return (
    <div className={`${styles.gate} ${styles.hennaGate}`} data-done={done ? '' : undefined} style={{ '--deep': depth } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.gateBack} src={PREWEDDING_ART.mehendi.backdrop} alt="" aria-hidden draggable={false} />
      <div className={styles.gateText}>
        <p className={styles.gateEyebrow}>{theme.copy.gateEyebrow} to the mehendi of</p>
        <p className={styles.gateNames}>{title}</p>
      </div>
      <button
        ref={hands}
        type="button"
        className={styles.hands}
        aria-label="Deepen the mehendi to open the invitation"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          press();
        }}
        onPointerUp={lift}
        onPointerCancel={stop}
        onContextMenu={(event) => event.preventDefault()}
        onClick={(event) => {
          // A keyboard or screen-reader click has no pointer: each one is a tap.
          if (event.detail === 0) setDepth((value) => released(value, 0));
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.handsPhoto} src={PREWEDDING_ART.mehendi.piece} alt="" draggable={false} />
        <span className={`${styles.initial} ${styles.initialLeft}`} aria-hidden>
          {initialOf(invitation.nameOne)}
        </span>
        <span className={`${styles.initial} ${styles.initialRight}`} aria-hidden>
          {initialOf(invitation.nameTwo)}
        </span>
      </button>
      <div className={styles.gateFoot}>
        <p className={styles.gateHint} aria-live="polite">
          {done ? 'There they are' : theme.copy.gateHint}
        </p>
        <span className={styles.depthTrack} aria-hidden>
          <span className={styles.depthFill} />
        </span>
        <p className={styles.gateSmall}>Their initials are hiding in the henna</p>
      </div>
    </div>
  );
}
