/**
 * Where each photo sits in its spot on a card. The photo itself is never cut: a frame says which
 * point of it to keep in the middle and how close to come, and every shape (a tall print, a wide
 * picture, the website) works its own crop out from that.
 *
 * The website has its own copy of the maths (`docs-site/src/lib/photoFrame.ts`); the test in
 * `__tests__/create/photoFrame.test.ts` holds the two together.
 */
export type PhotoFrame = {
  /** The point of the photo kept in the middle, from 0 (left) to 1 (right). */
  x: number;
  /** The same from 0 (top) to 1 (bottom). */
  y: number;
  /** 1 fills the spot; up to MAX_ZOOM comes closer. */
  zoom: number;
  /** Show the whole photo, with space around it instead of cutting any of it. */
  whole?: boolean;
};

export const MAX_ZOOM = 3;
export const ZOOM_STEP = 0.25;

/** Faces usually sit a little above the middle, so a photo nobody has moved keeps that part. */
export const DEFAULT_FRAME: PhotoFrame = { x: 0.5, y: 0.38, zoom: 1 };

export type Size = { width: number; height: number };
export type Placement = Size & { left: number; top: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Puts `point` of the photo in the middle of the spot, without showing past an edge. */
const offset = (point: number, size: number, spot: number) => -clamp(point * size - spot / 2, 0, size - spot);

/** Size and position of the whole photo behind a spot of this size. `ratio` is its width over height. */
export function placePhoto(spot: Size, ratio: number, frame: PhotoFrame): Placement {
  const spotRatio = spot.width / spot.height;
  if (frame.whole) {
    const width = ratio > spotRatio ? spot.width : spot.height * ratio;
    const height = ratio > spotRatio ? spot.width / ratio : spot.height;
    return { width, height, left: (spot.width - width) / 2, top: (spot.height - height) / 2 };
  }
  const width = spot.width * Math.max(1, ratio / spotRatio) * frame.zoom;
  const height = spot.height * Math.max(1, spotRatio / ratio) * frame.zoom;
  return {
    width,
    height,
    left: offset(frame.x, width, spot.width),
    top: offset(frame.y, height, spot.height),
  };
}

/** The point now in the middle. A side with nothing spare to move keeps what it had. */
function middle(previous: number, start: number, size: number, spot: number): number {
  if (size - spot < 0.5) return previous;
  return (clamp(-start, 0, size - spot) + spot / 2) / size;
}

/** The frame after the photo is dragged by this much inside the spot. */
export function dragFrame(spot: Size, ratio: number, frame: PhotoFrame, dx: number, dy: number): PhotoFrame {
  if (frame.whole) return frame;
  const at = placePhoto(spot, ratio, frame);
  return {
    ...frame,
    x: middle(frame.x, at.left + dx, at.width, spot.width),
    y: middle(frame.y, at.top + dy, at.height, spot.height),
  };
}

/** Zooming always fills the spot, so it also leaves "whole photo". */
export function zoomFrame(frame: PhotoFrame, zoom: number): PhotoFrame {
  return { x: frame.x, y: frame.y, zoom: clamp(zoom, 1, MAX_ZOOM) };
}

/** A frame read from storage or the server; anything odd is dropped rather than guessed at. */
export function parseFrame(value: unknown): PhotoFrame | null {
  if (!value || typeof value !== 'object') return null;
  const { x, y, zoom, whole } = value as Record<string, unknown>;
  if (typeof x !== 'number' || typeof y !== 'number' || typeof zoom !== 'number') return null;
  if (![x, y, zoom].every(Number.isFinite)) return null;
  return {
    x: clamp(x, 0, 1),
    y: clamp(y, 0, 1),
    zoom: clamp(zoom, 1, MAX_ZOOM),
    ...(whole === true ? { whole: true } : {}),
  };
}

export function parseFrames(value: unknown): (PhotoFrame | null)[] {
  return Array.isArray(value) ? value.map(parseFrame) : [];
}

/** Frames follow their photos when photos are added, removed or put in a new order. */
export function carryFrames(
  before: readonly string[],
  frames: readonly (PhotoFrame | null)[] | undefined,
  after: readonly string[],
): (PhotoFrame | null)[] {
  const taken = new Set<number>();
  return after.map((uri) => {
    const from = before.findIndex((old, index) => old === uri && !taken.has(index));
    if (from < 0) return null;
    taken.add(from);
    return frames?.[from] ?? null;
  });
}

const rounded = (value: number) => Math.round(value * 1000) / 1000;

/** One frame for every photo sent, so the card looks the same for them as it did here. */
export function framesToSend(
  photoUris: readonly string[],
  frames: readonly (PhotoFrame | null)[] | undefined,
): PhotoFrame[] {
  return photoUris.map((_, index) => {
    const frame = frames?.[index] ?? DEFAULT_FRAME;
    return {
      x: rounded(frame.x),
      y: rounded(frame.y),
      zoom: rounded(frame.zoom),
      ...(frame.whole ? { whole: true } : {}),
    };
  });
}

/** Frames by the address of their photo, for whatever draws one. */
export function frameLookup(
  photoUris: readonly string[],
  frames: readonly (PhotoFrame | null)[] | undefined,
): ReadonlyMap<string, PhotoFrame> {
  const lookup = new Map<string, PhotoFrame>();
  photoUris.forEach((uri, index) => {
    const frame = frames?.[index];
    if (frame) lookup.set(uri, frame);
  });
  return lookup;
}
