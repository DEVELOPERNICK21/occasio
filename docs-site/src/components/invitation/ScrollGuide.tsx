'use client';

import { useEffect, useState } from 'react';
import styles from './invitation.module.css';

const COUPLE = '/invitation/couple-standing.webp';

/**
 * Says there is more below. The first screen of an invitation can look finished, so guests did not
 * know to scroll: a small "Scroll down" with the bride and groom waits at the bottom until they do.
 * After that the two of them stand on a thin line down the edge and travel down it with the page,
 * so a guest always knows how far there is to go. Neither ever takes a tap.
 *
 * Cheap on a phone: the line moves the picture by `--page` (set by `registerPage`, see scroll.ts),
 * a slide the compositor does alone, and nothing here is blurred or redrawn while scrolling.
 */
export function ScrollGuide({ couple }: { couple: boolean }) {
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    if (moved) return undefined;
    const check = () => {
      if (window.scrollY > 48) setMoved(true);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [moved]);

  return (
    <div className={styles.guide} aria-hidden>
      {couple ? (
        <div className={styles.guideRail} data-on={moved ? '' : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.guideRider} src={COUPLE} alt="" draggable={false} />
        </div>
      ) : null}
      <div className={styles.guideCue} data-gone={moved ? '' : undefined}>
        {couple ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.guideCouple} src={COUPLE} alt="" draggable={false} />
        ) : null}
        <span>Scroll down</span>
        <span className={styles.guideChevron} />
      </div>
    </div>
  );
}
