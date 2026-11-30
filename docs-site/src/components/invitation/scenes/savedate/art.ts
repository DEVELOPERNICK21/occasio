import type { PetalKind } from './timeline';

/**
 * The card's pictures, made for Occasio in one style (see docs/recipient-experience.md). Until a file
 * is there the card draws a plain stand-in, so it never shows a broken picture.
 */
export const ART = {
  frame: '/invitation/std-frame.webp',
  couple: '/invitation/std-couple.webp',
  rose: '/invitation/std-rose.webp',
} as const;

/** What drifts down over the card: petals, a blossom and a leaf cut from the frame picture itself. */
export const PETAL_ART: Record<PetalKind, string> = {
  peach: '/invitation/std-petal-peach.webp',
  blush: '/invitation/std-petal-blush.webp',
  blossom: '/invitation/std-petal-blossom.webp',
  leaf: '/invitation/std-petal-leaf.webp',
};

/** Sunday first, as Indian wall calendars print the week. */
export const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

/** A heart drawn by hand in red ink, the loop of the pen overlapping where it started, in a 48 by 44 box. */
export const INK_HEART = 'M24 40C14 33 4 25 5 14 6 6 14 3 19 7c3 2 4 5 5 7 2-5 6-10 12-10 7 1 10 8 7 16-3 8-12 15-21 21-2 1-4 0-3-2';
