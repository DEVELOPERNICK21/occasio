'use client';

import { useEffect, useState } from 'react';
import { usePageProgress } from './scroll';
import styles from './invitation.module.css';

const COUPLE = '/invitation/couple-standing.webp';
/** How far a guest scrolls before the cue is sure they have understood and goes away. */
const GONE_AFTER = 140;

/**
 * Says there is more below, and how to scroll it. The first screen of an invitation can look
 * finished, so guests did not know to scroll, and the scenes move with the scroll, so a hard flick
 * skips them: a small "Scroll down slowly" with the bride and groom waits at the bottom until they
 * have scrolled a little. After that the two of them stand on a thin line down the edge and travel
 * down it with the page, so a guest always knows how far there is to go. Neither ever takes a tap.
 *
 * Cheap on a phone: the line moves the picture by `--page`, set on this element alone by
 * `usePageProgress` (see scroll.ts) so a scroll frame never restyles the rest of the page, a slide
 * the compositor does alone, and nothing here is blurred or redrawn while scrolling.
 */
export function ScrollGuide({ couple }: { couple: boolean }) {
  const [moved, setMoved] = useState(false);
  const guide = usePageProgress<HTMLDivElement>();

  useEffect(() => {
    if (moved) return undefined;
    const check = () => {
      if (window.scrollY > GONE_AFTER) setMoved(true);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [moved]);

  return (
    <div ref={guide} className={styles.guide} aria-hidden>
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
        <span>Scroll down slowly</span>
        <span className={styles.guideChevron} />
      </div>
    </div>
  );
}
