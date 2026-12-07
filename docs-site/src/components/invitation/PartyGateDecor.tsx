import type { CSSProperties } from 'react';
import { PARTY_ART } from './scenes/partyArt';
import { useInvitationTheme } from './theme';
import styles from './invitation.module.css';

/** Soft out-of-focus lights: where each sits (percent) and how wide (px). */
const LIGHTS = [
  { x: 12, y: 27, size: 56 },
  { x: 71, y: 19, size: 34 },
  { x: 90, y: 53, size: 74 },
  { x: 7, y: 68, size: 44 },
  { x: 38, y: 9, size: 28 },
  { x: 66, y: 66, size: 40 },
  { x: 29, y: 45, size: 22 },
];

const CONFETTI = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: ((i * 53) % 90) / 10,
  duration: 9 + ((i * 29) % 60) / 10,
  size: 7 + ((i * 17) % 6),
  sway: ((i * 41) % 120) - 60,
}));

/** Edges and corners only, so nothing covers the name or a balloon to tap. */
const PICTURES = [
  { src: PARTY_ART.bunchGold, place: styles.decorFarLeft },
  { src: PARTY_ART.balloons, place: styles.decorFarRight },
  { src: PARTY_ART.star, place: styles.decorStarLeft },
  { src: PARTY_ART.star, place: styles.decorStarRight },
  { src: PARTY_ART.heart, place: styles.decorHeart },
  { src: PARTY_ART.popper, place: styles.decorPopper },
  { src: PARTY_ART.gifts, place: styles.decorGifts },
  { src: PARTY_ART.cake, place: styles.decorCake },
];

/**
 * The party behind the birthday entrance, in layers: slow rays and soft lights, far-off balloons,
 * falling confetti, and a table at the foot with the cake, the presents and a popper. The pictures
 * are the owner's own. None of it takes a tap: the balloons in front are the game.
 */
export function PartyGateDecor() {
  const { palette } = useInvitationTheme();
  return (
    <div className={styles.decor} aria-hidden>
      <span className={styles.decorRays} />
      {LIGHTS.map((light, i) => (
        <span
          key={i}
          className={styles.decorLight}
          style={{ left: `${light.x}%`, top: `${light.y}%`, width: light.size, height: light.size, animationDelay: `-${i * 0.9}s` }}
        />
      ))}
      <div className={styles.ambient}>
        {CONFETTI.map((bit, i) => (
          <span
            key={i}
            className={`${styles.drift} ${styles.driftBit}`}
            style={
              {
                left: `${bit.left}%`,
                width: bit.size,
                height: bit.size * 0.7,
                background: palette.confetti[i % palette.confetti.length],
                animationDelay: `-${bit.delay}s`,
                animationDuration: `${bit.duration}s`,
                '--sway': `${bit.sway}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <span className={styles.decorTable} />
      <span className={styles.decorCandles} />
      {PICTURES.map((picture, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} className={picture.place} src={picture.src} alt="" draggable={false} decoding="async" />
      ))}
    </div>
  );
}
