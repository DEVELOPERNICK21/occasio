/**
 * When things happen on the Save the date card, in seconds from when it is shown, and the small
 * curves they move along. The page's styles (savedate.module.css) use these same numbers; the video
 * of the card (video.ts) is drawn from them, so the two play alike.
 */
export const T = {
  banner: { start: 0.2, duration: 1.1 },
  heading: { start: 0.9, perLetter: 0.045, duration: 0.35 },
  month: { start: 1.9, duration: 0.8 },
  year: { start: 2.05, duration: 0.8 },
  calendar: { start: 2.2, duration: 0.8 },
  days: { start: 2.35, perRow: 0.08, duration: 0.5 },
  /** The scooter: a slow ride in from the right, small bumps on the way, then idling. */
  ride: { start: 2.4, duration: 3.6, bump: 0.32, bumps: 11, bob: 1.4 },
  /** The heart's first appearance and each hop after it. */
  heart: { start: 3, hop: 0.54, move: 0.44, draw: 0.34, landDraw: 0.7, land: 1, beatAfter: 1.3, beat: 1.6 },
  names: { start: 6.3, duration: 0.9 },
  save: { start: 6.7, duration: 0.8 },
} as const;

/** How long the video runs: the whole card plays and then rests a few seconds on the finished page. */
export const VIDEO_SECONDS = 10;

export type PetalKind = 'peach' | 'blush' | 'blossom' | 'leaf';

/**
 * Petals drifting down over the card. Fixed values (no randomness), so the page and the video agree;
 * the delays are negative so some are already falling when the card appears.
 */
export const PETALS = Array.from({ length: 12 }, (_, i) => ({
  /** From the left, in hundredths of the card's width. */
  left: (i * 37 + 9) % 100,
  /** In the card's units (an 800th of its height). */
  size: 11 + ((i * 13) % 8),
  duration: 11 + ((i * 7) % 6),
  delay: -((i * 29) % 110) / 10,
  /** Sideways drift halfway down, in units. */
  sway: ((i % 2 ? 1 : -1) * (18 + ((i * 11) % 22))),
  spin: (i % 3 ? 1 : -1) * (220 + ((i * 41) % 200)),
  kind: (['peach', 'blush', 'leaf', 'peach', 'blossom', 'blush'] as const)[i % 6]! as PetalKind,
}));

/** A CSS cubic-bezier timing curve as a function of progress, 0 to 1. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Find the curve's parameter for this x by halving, then read its y.
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < t) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}

export const ease = cubicBezier(0.25, 0.1, 0.25, 1);
export const easeOut = cubicBezier(0, 0, 0.58, 1);
export const easeInOut = cubicBezier(0.42, 0, 0.58, 1);

/** How far along an animation is at time `t`: 0 before it starts, 1 once it is done. */
export function progress(t: number, start: number, duration: number): number {
  if (t <= start) return 0;
  if (t >= start + duration) return 1;
  return (t - start) / duration;
}

/** A value between keyframes `[at, value]` (at 0 to 1, in order), straight between each pair. */
export function between(frames: ReadonlyArray<readonly [number, number]>, p: number): number {
  const first = frames[0]!;
  if (p <= first[0]) return first[1];
  for (let i = 1; i < frames.length; i += 1) {
    const [at, value] = frames[i]!;
    const [was, from] = frames[i - 1]!;
    if (p <= at) return from + (value - from) * ((p - was) / (at - was));
  }
  return frames[frames.length - 1]![1];
}

/**
 * A value between CSS keyframes `[at, value]` with a timing curve, which CSS applies afresh between
 * each pair of keyframes rather than across the whole animation.
 */
export function keyframes(frames: ReadonlyArray<readonly [number, number]>, p: number, timing: (t: number) => number): number {
  const first = frames[0]!;
  if (p <= first[0]) return first[1];
  for (let i = 1; i < frames.length; i += 1) {
    const [at, value] = frames[i]!;
    const [was, from] = frames[i - 1]!;
    if (p <= at) return from + (value - from) * timing((p - was) / (at - was));
  }
  return frames[frames.length - 1]![1];
}

/**
 * How far the scooter is from where it stops, as a share of its own width (1.15 is just off the
 * right edge), at time `t`. The same curve as `sdRide` in the styles.
 */
const rideCurve = cubicBezier(0.3, 0.1, 0.25, 1);

export function rideOffset(t: number): number {
  return keyframes(
    [
      [0, 1.15],
      [0.72, -0.025],
      [0.88, 0.008],
      [1, 0],
    ],
    progress(t, T.ride.start, T.ride.duration),
    rideCurve,
  );
}

/** How far the scooter is lifted, in the page's pixels, at time `t`: bumps on the road while riding, then a slow idle. */
export function rideLift(t: number): number {
  const { start, duration, bump, bumps, bob } = T.ride;
  if (t < start) return 0;
  if (t < start + bump * bumps) {
    const k = (t - start) / bump;
    const up = Math.floor(k) % 2 === 0 ? k % 1 : 1 - (k % 1);
    return 2 * easeInOut(up);
  }
  const idleFrom = start + duration;
  if (t < idleFrom) return 0;
  const k = (t - idleFrom) / bob;
  const up = Math.floor(k) % 2 === 0 ? k % 1 : 1 - (k % 1);
  return 3 * easeInOut(up);
}
