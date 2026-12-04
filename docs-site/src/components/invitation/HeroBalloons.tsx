'use client';

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { PARTY_ART } from './scenes/partyArt';
import styles from './invitation.module.css';

type Props = {
  /** Called when a balloon is popped, with the tap, so the page can throw confetti from it. */
  onPop: (event: MouseEvent<HTMLElement>) => void;
};

/** Two lanes down the edges of the screen, so a bunch never covers the names. */
const BALLOONS = [
  { src: PARTY_ART.balloons, x: 1, size: 70, dur: 17, delay: 0, sway: 16, flip: false },
  { src: PARTY_ART.heart, x: 84, size: 54, dur: 14, delay: 3, sway: -14, flip: false },
  { src: PARTY_ART.bunchGold, x: 8, size: 52, dur: 20, delay: 9, sway: 12, flip: true },
  { src: PARTY_ART.balloons, x: 80, size: 60, dur: 19, delay: 12, sway: -10, flip: true },
  { src: PARTY_ART.bunchGold, x: 86, size: 46, dur: 22, delay: 6, sway: 10, flip: false },
] as const;

/** A popped bunch is back after this long, so the game never runs out. */
const RETURN_MS = 4500;

/**
 * Bunches of balloons that drift up past the hero, over and over: pictures of real, glossy balloons
 * cut from the owner's sheets. Pop one for confetti. It is only play: the portrait does the same
 * for anyone who cannot or would rather not, so they stay out of the reading and tab order.
 */
export function HeroBalloons({ onPop }: Props) {
  const [popped, setPopped] = useState<ReadonlySet<number>>(new Set());
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const pop = (index: number, event: MouseEvent<HTMLElement>) => {
    onPop(event);
    setPopped((current) => new Set(current).add(index));
    timers.current.push(
      window.setTimeout(() => {
        setPopped((current) => {
          const next = new Set(current);
          next.delete(index);
          return next;
        });
      }, RETURN_MS),
    );
  };

  return (
    <div className={styles.heroBalloons} aria-hidden>
      {BALLOONS.map((b, i) => (
        <span
          key={i}
          className={styles.heroBalloon}
          style={
            {
              '--x': `${b.x}%`,
              '--s': `${b.size}px`,
              '--dur': `${b.dur}s`,
              '--delay': `${b.delay}s`,
              '--sway': `${b.sway}px`,
              '--flip': b.flip ? -1 : 1,
            } as CSSProperties
          }
        >
          <button type="button" tabIndex={-1} data-popped={popped.has(i) ? '' : undefined} onClick={(event) => pop(i, event)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.src} alt="" draggable={false} decoding="async" />
          </button>
        </span>
      ))}
    </div>
  );
}
