'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BalloonArt } from '@/components/story/fx/BalloonArt';
import { playBalloonPop } from '@/lib/experience/playBalloonPop';
import { isSfxMuted } from '@/lib/experience/sfx';
import { haptic } from './scroll';
import { Bunting } from './ornaments';
import { PartyGateDecor } from './PartyGateDecor';
import { useScrollLock } from './scenes/useOpenGesture';
import { useInvitationTheme } from './theme';
import type { BurstKind } from './bursts';
import styles from './invitation.module.css';

type Props = {
  title: string;
  initials: string;
  /** Called the moment the entrance starts to open, with the point it opens from. */
  onOpen: (x: number, y: number) => void;
  /** Called once the entrance has left the screen. */
  onGone: () => void;
  burst: (x: number, y: number, kind?: BurstKind, scale?: number) => void;
  /** A birthday has a party behind the balloons, which rise in, pop out loud and come back. */
  birthday?: boolean;
};

const OPEN_MS = 1250;
/** A popped small balloon floats back after this long, so there is always one to pop. */
const RETURN_MS = 3200;

/** Torn pieces of a popped balloon: which way each flies (degrees) and how far (px). Uneven, as rubber tears. */
const SHARDS = [
  { angle: 8, far: 82 },
  { angle: 61, far: 58 },
  { angle: 104, far: 74 },
  { angle: 158, far: 62 },
  { angle: 205, far: 86 },
  { angle: 251, far: 54 },
  { angle: 312, far: 72 },
] as const;

const BALLOONS = [
  { x: 15, y: 38, size: 70, tone: 1, delay: 0 },
  { x: 82, y: 36, size: 78, tone: 2, delay: 0.7 },
  { x: 22, y: 76, size: 62, tone: 3, delay: 1.3 },
  { x: 78, y: 74, size: 66, tone: 4, delay: 0.4 },
] as const;

/**
 * A bunch of balloons floating in the middle of the screen. Pop any of them for confetti; pop the
 * big one with the initials on it and the whole screen lifts away like a curtain.
 */
export function PartyGate({ title, initials, onOpen, onGone, burst, birthday = false }: Props) {
  const { palette, copy } = useInvitationTheme();
  const [popped, setPopped] = useState<number[]>([]);
  const [lifting, setLifting] = useState(false);
  const finished = useRef(false);
  const returns = useRef<number[]>([]);
  useScrollLock();

  useEffect(() => {
    const pending = returns.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const pop = (index: number, element: HTMLElement) => {
    if (popped.includes(index) || finished.current) return;
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    setPopped((current) => [...current, index]);
    if (birthday && !isSfxMuted()) playBalloonPop();
    if (index !== 0) {
      burst(x, y, 'confetti', birthday ? 0.9 : 0.45);
      haptic(8);
      if (birthday) {
        returns.current.push(
          window.setTimeout(() => setPopped((current) => current.filter((item) => item !== index)), RETURN_MS),
        );
      }
      return;
    }
    finished.current = true;
    burst(x, y, 'confetti', 1.7);
    setLifting(true);
    onOpen(x, y);
    window.setTimeout(onGone, OPEN_MS);
  };

  return (
    <div
      className={`${styles.gate} ${styles.partyGate}`}
      data-lift={lifting ? '' : undefined}
      data-birthday={birthday ? '' : undefined}
    >
      {birthday ? <PartyGateDecor /> : null}
      <Bunting className={styles.gateBunting} />
      <div className={styles.gateText}>
        <p className={styles.gateEyebrow}>{copy.gateEyebrow}</p>
        <p className={styles.gateNames}>{title}</p>
      </div>
      {BALLOONS.map((b, i) => (
        <button
          key={i}
          type="button"
          className={styles.miniBalloon}
          data-popped={popped.includes(i + 1) ? '' : undefined}
          aria-label="Pop a balloon"
          style={
            {
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: b.size,
              height: b.size * 1.75,
              // A birthday balloon has two movements (rising in, then bobbing), each with its own wait.
              ...(birthday
                ? { '--bob-delay': `${b.delay}s`, '--in-delay': `${0.15 + i * 0.18}s` }
                : { animationDelay: `${b.delay}s` }),
            } as CSSProperties
          }
          onClick={(event) => pop(i + 1, event.currentTarget)}
        >
          <BalloonArt color={palette.confetti[b.tone % palette.confetti.length]!} />
        </button>
      ))}
      <button
        type="button"
        className={styles.bigBalloon}
        data-popped={popped.includes(0) ? '' : undefined}
        aria-label="Open the invitation"
        onClick={(event) => pop(0, event.currentTarget)}
      >
        <BalloonArt color={palette.primary} />
        <span className={styles.bigBalloonText}>{initials}</span>
      </button>
      {birthday
        ? BALLOONS.map((b, i) =>
            popped.includes(i + 1) ? (
              // Torn rubber flying from where the balloon was.
              <span
                key={i}
                className={styles.shards}
                aria-hidden
                style={
                  {
                    left: `${b.x}%`,
                    top: `${b.y}%`,
                    marginLeft: b.size / 2 - 35,
                    marginTop: b.size * 0.62 - 60,
                    '--c': palette.confetti[b.tone % palette.confetti.length],
                  } as CSSProperties
                }
              >
                {SHARDS.map((shard) => (
                  <i key={shard.angle} style={{ '--a': `${shard.angle}deg`, '--far': `${shard.far}px` } as CSSProperties} />
                ))}
              </span>
            ) : null,
          )
        : null}
      <p className={styles.partyHint}>{copy.gateHint}</p>
    </div>
  );
}
