import { eventMapsUrl, mapsUrl } from '../../../../lib/invitation';
import { RINGS_TO_OPEN, doorsAfter, knotProgress, lampLightsAt, ringHint, ringStrength, sealLetters } from './temple';

describe('ringing the temple bell', () => {
  it('opens the doors a little with each ring and all the way on the third', () => {
    expect(RINGS_TO_OPEN).toBe(3);
    const steps = [0, 1, 2, 3].map(doorsAfter);
    expect(steps[0]).toBe(0);
    expect(steps[3]).toBe(1);
    // always further open, never back
    for (let i = 1; i < steps.length; i += 1) expect(steps[i]!).toBeGreaterThan(steps[i - 1]!);
    // before the last ring the doors are only ajar, so the opening is still a surprise
    expect(steps[2]!).toBeLessThan(0.25);
    expect(doorsAfter(7)).toBe(1);
    expect(doorsAfter(Number.NaN)).toBe(0);
  });

  it('says what to do next in plain words, and welcomes the guest in', () => {
    expect(ringHint(0, 'Ring the bell to open the doors')).toBe('Ring the bell to open the doors');
    expect(ringHint(1, 'x')).toBe('Once more');
    expect(ringHint(2, 'x')).toBe('And once more');
    expect(ringHint(3, 'x')).toBe('Welcome');
  });

  it('rings fullest on the ring that opens the doors', () => {
    expect(ringStrength(3)).toBe(1);
    expect(ringStrength(1)).toBeLessThan(ringStrength(2));
    expect(ringStrength(2)).toBeLessThan(1);
  });
});

describe('the lamps along the aisle', () => {
  it('light from the nearest pair to the furthest, within the first half of the walk', () => {
    const times = Array.from({ length: 6 }, (_, pair) => lampLightsAt(pair, 6));
    expect(times[0]).toBe(0.04);
    expect(times[5]).toBe(0.5);
    for (let i = 1; i < times.length; i += 1) expect(times[i]!).toBeGreaterThan(times[i - 1]!);
    expect(lampLightsAt(99, 6)).toBe(0.5);
    expect(lampLightsAt(0, 1)).toBe(0.04);
  });
});

describe('tying the knot', () => {
  it('measures how close the two ends have come, from apart to tied', () => {
    expect(knotProgress(0.7, 0.7)).toBe(0);
    expect(knotProgress(0.12, 0.7)).toBe(1);
    expect(knotProgress(0.05, 0.7)).toBe(1);
    expect(knotProgress(0.41, 0.7)).toBeCloseTo(0.5, 2);
    expect(knotProgress(Number.NaN, 0.7)).toBe(1);
  });
});

describe('the seal and the directions', () => {
  it('puts the first letter of each name on the seal, whatever the script', () => {
    expect(sealLetters('rutuja', 'Atharva')).toBe('RA');
    expect(sealLetters(' Priya ', '')).toBe('P');
    expect(sealLetters('आदित्य', 'मीरा')).toBe('आम');
  });

  it('sends each event to its own place, or to the main venue when it is held there', () => {
    const invitation = { venueName: 'Ecoville The Farm', venueAddress: 'Pune, Maharashtra' };
    expect(eventMapsUrl(invitation, { venue: '' })).toBe(mapsUrl(invitation));
    expect(eventMapsUrl(invitation, { venue: 'ecoville the farm' })).toBe(mapsUrl(invitation));
    expect(eventMapsUrl(invitation, { venue: 'Nere, Dattawadi' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=Nere%2C%20Dattawadi',
    );
  });
});
