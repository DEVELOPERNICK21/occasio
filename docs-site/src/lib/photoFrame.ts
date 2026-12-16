import type { CSSProperties } from 'react';

/**
 * Where each photo sits in its spot on a card, as the sender set it in the app: the point to keep
 * in the middle, how close to come, or the whole photo with space around it. The photo is stored
 * uncut, and each shape on the page works its own crop out from this.
 *
 * The app has its own copy of the maths (`src/features/create/domain/photoFrame.ts`); the test in
 * `__tests__/create/photoFrame.test.ts` holds the two together.
 */
export type PhotoFrame = { x: number; y: number; zoom: number; whole?: boolean };

export const MAX_ZOOM = 3;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function parsePhotoFrame(value: unknown): PhotoFrame | null {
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

/** One entry per photo, or nothing at all for a card made without frames. */
export function parsePhotoFrames(value: unknown, count: number): (PhotoFrame | null)[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const frames = Array.from({ length: count }, (_, i) => parsePhotoFrame(value[i]));
  return frames.some(Boolean) ? frames : undefined;
}

/** The part of the photo that fills a spot, as shares of the photo. Ratios are width over height. */
export function visiblePart(spot: number, photo: number, frame: PhotoFrame) {
  const width = 1 / (Math.max(1, photo / spot) * frame.zoom);
  const height = 1 / (Math.max(1, spot / photo) * frame.zoom);
  return {
    left: clamp(frame.x - width / 2, 0, 1 - width),
    top: clamp(frame.y - height / 2, 0, 1 - height),
    width,
    height,
  };
}

const percent = (share: number) => `${Math.round(share * 10000) / 100}%`;

/**
 * The frame as CSS for an `<img>` that fills its spot. As far as `cover` reaches, `object-position`
 * chooses the crop. To come closer, the chosen part is drawn as the image's background (the caller
 * swaps the picture itself for a clear one of the same size). That leaves `transform` and `scale`
 * to the design's own movement, and never covers a neighbour in a collage.
 */
export function frameStyle(spot: number, photo: number, frame: PhotoFrame): CSSProperties {
  if (frame.whole) return { objectFit: 'contain', objectPosition: '50% 50%' };

  const part = visiblePart(spot, photo, frame);
  // The percentage that brings the part's start to the box's start: one rule for both properties.
  const position = (start: number, size: number) => (size < 0.9999 ? start / (1 - size) : 0.5);
  const at = `${percent(position(part.left, part.width))} ${percent(position(part.top, part.height))}`;
  if (frame.zoom <= 1) return { objectFit: 'cover', objectPosition: at };

  return {
    backgroundSize: `${percent(1 / part.width)} ${percent(1 / part.height)}`,
    backgroundPosition: at,
    backgroundRepeat: 'no-repeat',
    backgroundOrigin: 'content-box',
    backgroundClip: 'content-box',
  };
}
