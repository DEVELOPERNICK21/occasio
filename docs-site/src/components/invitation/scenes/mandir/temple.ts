/**
 * The rules of the temple invitation, kept apart from the drawing so they can be tested.
 *
 * In a temple a bell is rung on the way in, to announce that you have come. Here the guest rings it
 * once and the doors swing open: guests found three rings a chore (Nov 2026). A button opens them
 * too, for anyone who would rather not ring (or who uses a screen reader, or prefers less motion).
 */

export const RINGS_TO_OPEN = 1;


/** What the hint under the bell says after each ring: how many are left, so nobody wonders. */
export function ringHint(rings: number, firstHint: string): string {
  if (rings <= 0) return firstHint;
  const left = RINGS_TO_OPEN - rings;
  if (left <= 0) return 'Welcome';
  return left === 1 ? 'One more ring' : 'Two more rings';
}

/** How hard each ring sounds: the last one, which opens the doors, is the fullest. */
export function ringStrength(rings: number): number {
  return rings >= RINGS_TO_OPEN ? 1 : 0.62 + rings * 0.1;
}

/**
 * When each lamp along the aisle lights, as a point of the walk in (`--p`, 0 to 1): the nearest pair
 * first, then each pair further in, so the light runs ahead of you towards the mandap.
 */
export function lampLightsAt(pair: number, pairs: number, from = 0.04, to = 0.5): number {
  if (pairs <= 1) return from;
  const step = (to - from) / (pairs - 1);
  return Number((from + Math.max(0, Math.min(pair, pairs - 1)) * step).toFixed(3));
}

/**
 * The gathbandhan, the knot that ties the couple's garments together. The guest drags the two ends
 * together (or taps the knot): how far along that is, from the gap the ends start at.
 */
export function knotProgress(gap: number, startGap: number, tieGap = 0.12): number {
  if (!Number.isFinite(gap) || startGap <= tieGap) return 1;
  return Math.max(0, Math.min(1, (startGap - gap) / (startGap - tieGap)));
}

/** The first letter of each name, for the brass seal on the doors. */
export function sealLetters(nameOne: string, nameTwo: string): string {
  const first = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? '';
  return [first(nameOne), first(nameTwo)].filter(Boolean).join('');
}
