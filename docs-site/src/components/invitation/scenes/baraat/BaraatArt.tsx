'use client';

import type { CSSProperties } from 'react';
import { CEREMONY_ART } from '../ceremony/art';
import styles from './baraat.module.css';

/** Where each garland the guest hangs falls over the print of the car, left to right in turn. */
const HUNG_AT = [14, 86, 32, 68, 50] as const;

/** The toran's strings across the end of the road: a cluster every other one, the lengths a little uneven. */
const TORAN = Array.from({ length: 11 }, (_, i) => ({
  cluster: i % 2 === 0,
  length: i % 2 === 0 ? 118 + ((i * 7) % 3) * 8 : 96 + ((i * 5) % 3) * 10,
  delay: ((i * 37) % 10) / 10,
}));

/**
 * Marigolds, from the owner's pictures of real strings (CEREMONY_ART). `strands` strings hang over
 * the print of the car, one per garland the guest has hung; with `toran`, a row of them hangs across
 * the end of the road.
 */
export function Marigolds({ strands = 0, toran = false }: { strands?: number; toran?: boolean }) {
  if (toran) {
    return (
      <div className={styles.toran} aria-hidden>
        {TORAN.map((string, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            className={styles.toranString}
            src={string.cluster ? CEREMONY_ART.marigoldCluster : CEREMONY_ART.marigoldString}
            alt=""
            draggable={false}
            loading="lazy"
            style={{ height: string.length, animationDelay: `${string.delay}s` } as CSSProperties}
          />
        ))}
      </div>
    );
  }
  return (
    <div className={styles.strands}>
      {HUNG_AT.slice(0, strands).map((left, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={left}
          className={`${styles.strand} ${styles.hung}`}
          src={i % 2 === 0 ? CEREMONY_ART.marigoldCluster : CEREMONY_ART.marigoldString}
          alt=""
          draggable={false}
          style={{ left: `${left}%` } as CSSProperties}
        />
      ))}
    </div>
  );
}
