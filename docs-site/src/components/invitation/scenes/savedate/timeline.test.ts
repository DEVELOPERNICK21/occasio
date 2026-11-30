import { PETALS, T, VIDEO_SECONDS, between, cubicBezier, keyframes, progress, rideLift, rideOffset } from './timeline';
import { videoFileName, videoType } from './video';

describe('the card timeline', () => {
  it('follows a CSS timing curve from start to end', () => {
    const linear = cubicBezier(0, 0, 1, 1);
    expect(linear(0.3)).toBeCloseTo(0.3, 3);
    const ease = cubicBezier(0.25, 0.1, 0.25, 1);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    // ease starts slowly and is past halfway by the middle
    expect(ease(0.5)).toBeGreaterThan(0.75);
  });

  it('measures how far along an animation is', () => {
    expect(progress(0.5, 1, 2)).toBe(0);
    expect(progress(2, 1, 2)).toBe(0.5);
    expect(progress(9, 1, 2)).toBe(1);
  });

  it('reads values between keyframes, with the curve applied to each pair as CSS does', () => {
    const frames = [
      [0, 0],
      [0.5, 10],
      [1, 0],
    ] as const;
    expect(between(frames, 0.25)).toBe(5);
    expect(between(frames, 0.75)).toBe(5);
    const square = (t: number) => t * t;
    expect(keyframes(frames, 0.25, square)).toBeCloseTo(2.5);
    expect(keyframes(frames, 0.5, square)).toBe(10);
  });

  it('brings the scooter in slowly from off the right edge and leaves it still', () => {
    expect(rideOffset(0)).toBeCloseTo(1.15);
    expect(rideOffset(T.ride.start + T.ride.duration / 3)).toBeGreaterThan(0.2);
    expect(rideOffset(T.ride.start + T.ride.duration)).toBe(0);
    expect(rideOffset(20)).toBe(0);
    // a slow ride: more than three seconds from the edge to where it stops
    expect(T.ride.duration).toBeGreaterThanOrEqual(3);
  });

  it('lifts the scooter only a few pixels, over the bumps and while it idles', () => {
    for (let t = 0; t < 12; t += 0.05) {
      const lift = rideLift(t);
      expect(lift).toBeGreaterThanOrEqual(0);
      expect(lift).toBeLessThanOrEqual(3);
    }
    expect(rideLift(1)).toBe(0);
  });

  it('lets the whole card play in the video, with time to rest at the end', () => {
    const landed = T.heart.start + 6 * T.heart.hop + T.heart.land;
    expect(VIDEO_SECONDS).toBeGreaterThan(Math.max(landed, T.names.start + T.names.duration, T.ride.start + T.ride.duration) + 1.5);
  });

  it('scatters the petals the same way every time', () => {
    expect(PETALS).toHaveLength(12);
    expect(new Set(PETALS.map((petal) => petal.left)).size).toBe(12);
    expect(PETALS.every((petal) => petal.delay <= 0 && petal.duration > 0)).toBe(true);
  });
});

describe('the saved video', () => {
  it('prefers MP4, which WhatsApp and phone galleries take, and falls back to WebM', () => {
    expect(videoType(() => true)).toMatch(/^video\/mp4/);
    expect(videoType((type) => type.startsWith('video/webm'))).toMatch(/^video\/webm/);
    expect(videoType(() => false)).toBeNull();
  });

  it('names the file after the couple, with nothing a phone would refuse', () => {
    expect(videoFileName('Aarav & Priya', 'video/mp4;codecs=avc1')).toBe('Save the date - Aarav & Priya.mp4');
    expect(videoFileName('A/B: "C"', 'video/webm')).toBe('Save the date - AB C.webm');
    expect(videoFileName('  ', 'video/mp4')).toBe('Save the date.mp4');
  });
});
