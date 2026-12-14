import { BEATS_TO_OPEN, HOLD_MS, TAP_MS, held, initialOf, released } from './games';

describe('the henna press', () => {
  it('deepens while held and stops at full', () => {
    expect(held(0, HOLD_MS / 2)).toBeCloseTo(0.5);
    expect(held(0.9, HOLD_MS)).toBe(1);
    expect(held(0.2, -50)).toBe(0.2);
  });

  it('also opens with three quick taps', () => {
    let depth = 0;
    for (let tap = 0; tap < 3; tap += 1) depth = released(depth, TAP_MS - 1);
    expect(depth).toBe(1);
  });

  it('adds nothing extra when a long press is let go', () => {
    expect(released(0.4, TAP_MS)).toBe(0.4);
  });
});

describe('the dhol', () => {
  it('opens after three beats', () => {
    expect(BEATS_TO_OPEN).toBe(3);
  });
});

describe('initialOf', () => {
  it('takes the first letter of a name, in any script', () => {
    expect(initialOf('  priya ')).toBe('P');
    expect(initialOf('आरव')).toBe('आ');
    expect(initialOf('')).toBe('');
  });
});
