import { scrollDelta, tooltipEdge } from '../../src/shared/ui/tour/SpotlightTour';

const hole = (y: number, height: number) => ({ x: 16, y, width: 320, height });

describe('tooltipEdge', () => {
  it('places the card below the hole when it fits in the safe area', () => {
    expect(tooltipEdge(hole(100, 80), 800, 0, 0, 140)).toEqual({ top: 196 });
  });

  it('flips above the hole when below would leave the card off-screen', () => {
    expect(tooltipEdge(hole(640, 80), 800, 0, 0, 160)).toEqual({ top: 464 });
  });

  it('pins the action row to the bottom inset when a tall hole leaves no side free', () => {
    // Card bottom lands on frameHeight - insetBottom - spacing.sm (800 - 34 - 8).
    expect(tooltipEdge(hole(120, 520), 800, 47, 34, 180)).toEqual({ top: 578 });
  });
});

describe('scrollDelta', () => {
  it('aligns a target taller than the band to the top, not the bottom', () => {
    expect(scrollDelta(400, 700, 0, 800)).toBe(300);
  });

  it('does not scroll a short target that already sits in the band', () => {
    expect(scrollDelta(200, 100, 0, 800)).toBe(0);
  });

  it('moves a short target up when its bottom crosses the card margin', () => {
    expect(scrollDelta(560, 100, 0, 800)).toBe(40);
  });
});
