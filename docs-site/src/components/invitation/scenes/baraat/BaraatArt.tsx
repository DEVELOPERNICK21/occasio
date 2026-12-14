'use client';

import type { CSSProperties } from 'react';
import { CEREMONY_ART } from '../ceremony/art';
import styles from './baraat.module.css';

/** A toran's strings: a cluster every other one, the lengths a little uneven. */
function strings(count: number, long: number, short: number) {
  return Array.from({ length: count }, (_, i) => ({
    cluster: i % 2 === 0,
    length: i % 2 === 0 ? long + ((i * 7) % 3) * 6 : short + ((i * 5) % 3) * 7,
    delay: ((i * 37) % 10) / 10,
  }));
}

const ROAD_END = strings(11, 118, 96);
const OVER_A_STOP = strings(9, 62, 44);

/**
 * Marigolds, from the owner's pictures of real strings (CEREMONY_ART): a row of them across the end
 * of the road, or with `small`, the toran that drops over a celebration's picture when a guest hangs it.
 */
export function Marigolds({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? styles.stopToran : styles.toran} aria-hidden>
      {(small ? OVER_A_STOP : ROAD_END).map((string, i) => (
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
