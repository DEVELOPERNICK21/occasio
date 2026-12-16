import {
  DEFAULT_FRAME,
  MAX_ZOOM,
  carryFrames,
  dragFrame,
  framesToSend,
  parseFrame,
  placePhoto,
  zoomFrame,
  type PhotoFrame,
} from '../../src/features/create/domain/photoFrame';
import { frameStyle, parsePhotoFrames, visiblePart } from '../../docs-site/src/lib/photoFrame';

const PORTRAIT_SPOT = { width: 80, height: 100 };
const WIDE_SPOT = { width: 100, height: 80 };
const middle: PhotoFrame = { x: 0.5, y: 0.5, zoom: 1 };

/** The part of the photo the app shows in a spot, as shares of the photo. */
function shownByApp(spot: { width: number; height: number }, ratio: number, frame: PhotoFrame) {
  const at = placePhoto(spot, ratio, frame);
  return {
    left: -at.left / at.width,
    top: -at.top / at.height,
    width: spot.width / at.width,
    height: spot.height / at.height,
  };
}

describe('placing a photo in its spot', () => {
  it('fills the spot and keeps the chosen point in the middle', () => {
    // A wide photo (2:1) in a portrait spot: 200 wide behind 80, with the point at 60%.
    const at = placePhoto(PORTRAIT_SPOT, 2, { x: 0.6, y: 0.5, zoom: 1 });
    expect(at).toEqual({ width: 200, height: 100, left: -80, top: -0 });
  });

  it('never shows past an edge, however near the edge the point is', () => {
    expect(placePhoto(PORTRAIT_SPOT, 2, { x: 0, y: 0, zoom: 1 }).left).toBeCloseTo(0);
    expect(placePhoto(PORTRAIT_SPOT, 2, { x: 1, y: 1, zoom: 1 }).left).toBeCloseTo(-120);
  });

  it('keeps the upper part of a tall photo in a wide spot until they move it', () => {
    const top = shownByApp(WIDE_SPOT, 0.75, DEFAULT_FRAME).top;
    const centred = shownByApp(WIDE_SPOT, 0.75, middle).top;
    expect(top).toBeLessThan(centred);
    expect(top).toBeGreaterThan(0);
  });

  it('shows all of it, with space around, when asked for the whole photo', () => {
    const at = placePhoto(PORTRAIT_SPOT, 2, { ...middle, whole: true });
    expect(at).toEqual({ width: 80, height: 40, left: 0, top: 30 });
  });
});

describe('moving and zooming', () => {
  it('follows the finger and stops at the edge', () => {
    const right = dragFrame(PORTRAIT_SPOT, 2, middle, 20, 0);
    expect(right.x).toBeCloseTo(0.4);
    expect(placePhoto(PORTRAIT_SPOT, 2, right).left).toBeCloseTo(-40);
    expect(placePhoto(PORTRAIT_SPOT, 2, dragFrame(PORTRAIT_SPOT, 2, middle, 999, 0)).left).toBeCloseTo(0);
  });

  it('leaves a side with nothing to move as it was', () => {
    expect(dragFrame(PORTRAIT_SPOT, 2, { x: 0.5, y: 0.2, zoom: 1 }, 0, 30).y).toBe(0.2);
  });

  it('can move both ways once zoomed in', () => {
    const zoomed = zoomFrame(middle, 2);
    const moved = dragFrame(PORTRAIT_SPOT, 0.8, zoomed, -10, -10);
    expect(moved.x).toBeGreaterThan(0.5);
    expect(moved.y).toBeGreaterThan(0.5);
  });

  it('keeps zoom between filling the spot and the most, and leaves "whole photo"', () => {
    expect(zoomFrame(middle, 0.2).zoom).toBe(1);
    expect(zoomFrame(middle, 9).zoom).toBe(MAX_ZOOM);
    expect(zoomFrame({ ...middle, whole: true }, 1.5).whole).toBeUndefined();
  });
});

describe('frames go with their photos', () => {
  const a: PhotoFrame = { x: 0.1, y: 0.1, zoom: 2 };
  const b: PhotoFrame = { x: 0.9, y: 0.9, zoom: 1.5 };

  it('follows a new order and a removed photo', () => {
    expect(carryFrames(['one', 'two'], [a, b], ['two', 'one'])).toEqual([b, a]);
    expect(carryFrames(['one', 'two'], [a, b], ['two'])).toEqual([b]);
  });

  it('gives a replaced or new photo none', () => {
    expect(carryFrames(['one', 'two'], [a, b], ['new', 'two', 'more'])).toEqual([null, b, null]);
  });

  it('sends one for every photo', () => {
    expect(framesToSend(['one', 'two'], [null, { x: 0.123456, y: 0, zoom: 1, whole: true }])).toEqual([
      DEFAULT_FRAME,
      { x: 0.123, y: 0, zoom: 1, whole: true },
    ]);
  });

  it('drops anything that is not a frame', () => {
    expect(parseFrame({ x: '0', y: 0, zoom: 1 })).toBeNull();
    expect(parseFrame({ x: Number.NaN, y: 0, zoom: 1 })).toBeNull();
    expect(parseFrame({ x: -4, y: 7, zoom: 40 })).toEqual({ x: 0, y: 1, zoom: MAX_ZOOM });
  });
});

describe('the website shows the same part of the photo as the app', () => {
  const spots = [PORTRAIT_SPOT, WIDE_SPOT, { width: 320, height: 100 }, { width: 90, height: 90 }];
  const ratios = [0.5625, 0.75, 1, 1.333, 2.2];
  const frames: PhotoFrame[] = [
    DEFAULT_FRAME,
    middle,
    { x: 0, y: 0, zoom: 1 },
    { x: 0.83, y: 0.21, zoom: 1.7 },
    { x: 1, y: 1, zoom: 3 },
  ];
  const cases = spots.flatMap((spot) => ratios.flatMap((ratio) => frames.map((frame) => ({ spot, ratio, frame }))));

  it('works the crop out the same way', () => {
    for (const { spot, ratio, frame } of cases) {
      const app = shownByApp(spot, ratio, frame);
      const web = visiblePart(spot.width / spot.height, ratio, frame);
      for (const side of ['left', 'top', 'width', 'height'] as const) {
        expect(web[side]).toBeCloseTo(app[side], 6);
      }
    }
  });

  /** What a browser would show for these styles, worked back into shares of the photo. */
  function shownByBrowser(spot: number, ratio: number, frame: PhotoFrame) {
    const style = frameStyle(spot, ratio, frame) as Record<string, string>;
    const numbers = (value: string) => (value.match(/-?\d+(\.\d+)?/g) ?? []).map((n) => Number(n) / 100);
    // A background is sized against the box; `cover` sizes itself from the two shapes.
    const [wide, tall] = style.backgroundSize
      ? (numbers(style.backgroundSize) as [number, number])
      : [Math.max(1, ratio / spot), Math.max(1, spot / ratio)];
    const size = { width: 1 / wide, height: 1 / tall };
    const [px, py] = numbers((style.backgroundPosition ?? style.objectPosition)!) as [number, number];
    return { left: px * (1 - size.width), top: py * (1 - size.height), ...size };
  }

  it('writes CSS that shows that part', () => {
    for (const { spot, ratio, frame } of cases) {
      const wanted = visiblePart(spot.width / spot.height, ratio, frame);
      const seen = shownByBrowser(spot.width / spot.height, ratio, frame);
      for (const side of ['left', 'top', 'width', 'height'] as const) {
        expect(seen[side]).toBeCloseTo(wanted[side], 2);
      }
    }
  });

  it('leaves the design its own movement, and shows the whole photo on request', () => {
    const zoomed = frameStyle(0.8, 2, { ...middle, zoom: 2 });
    expect(frameStyle(0.8, 2, middle)).not.toHaveProperty('backgroundSize');
    expect(zoomed).toHaveProperty('backgroundSize');
    for (const property of ['scale', 'transform', 'transformOrigin', 'clipPath']) {
      expect(zoomed).not.toHaveProperty(property);
    }
    expect(frameStyle(0.8, 2, { ...middle, whole: true })).toEqual({ objectFit: 'contain', objectPosition: '50% 50%' });
  });

  it('keeps nothing for a card sent without frames', () => {
    expect(parsePhotoFrames(undefined, 2)).toBeUndefined();
    expect(parsePhotoFrames([null, 'x'], 2)).toBeUndefined();
    expect(parsePhotoFrames([middle], 2)).toEqual([middle, null]);
  });
});
