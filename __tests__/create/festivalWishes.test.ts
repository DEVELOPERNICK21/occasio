import { readyWishes } from '../../src/features/create/domain/festivalWishes';

/** The message box holds 280; a wish leaves room for the sender to add a line of their own. */
const ROOM_TO_ADD = 220;

const WITH_WISHES = ['christmas', 'new_years_eve', 'new_year'] as const;

describe('readyWishes', () => {
  it('has a good set for Christmas, New Year’s Eve and New Year, each with its own tones', () => {
    for (const id of WITH_WISHES) {
      const wishes = readyWishes(id);
      expect(wishes.length).toBeGreaterThanOrEqual(6);
      const whom = wishes.map((wish) => wish.for);
      expect(new Set(whom).size).toBe(whom.length);
      expect(new Set(wishes.map((wish) => wish.text)).size).toBe(wishes.length);
      for (const needed of ['For family', 'For a friend', 'For a partner', 'For colleagues']) {
        expect(whom).toContain(needed);
      }
    }
  });

  it('keeps every wish inside the message box with room to add to it', () => {
    for (const id of WITH_WISHES) {
      for (const wish of readyWishes(id)) {
        expect(wish.text.length).toBeLessThanOrEqual(ROOM_TO_ADD);
        expect(wish.text.length).toBeGreaterThan(60);
        expect(wish.text).toBe(wish.text.trim());
      }
    }
  });

  it('keeps the voice calm: no exclamation marks, no emoji, no hype', () => {
    for (const id of WITH_WISHES) {
      for (const wish of readyWishes(id)) {
        const text = `${wish.for} ${wish.text}`;
        expect(text).not.toContain('!');
        expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(text).not.toMatch(/amazing|awesome|best ever|epic/i);
      }
    }
  });

  it('does not repeat what the card already says or leave a gap to fill in', () => {
    for (const id of WITH_WISHES) {
      for (const wish of readyWishes(id)) {
        expect(wish.text).not.toMatch(/^(merry christmas|happy new year)/i);
        expect(wish.text).not.toMatch(/\[|\]|\{|\}|<|>|___/);
        expect(wish.text.endsWith('.')).toBe(true);
      }
    }
  });

  it('offers a Hinglish wish for Christmas and New Year, written in Latin letters', () => {
    for (const id of ['christmas', 'new_year'] as const) {
      const hinglish = readyWishes(id).find((wish) => wish.for === 'In Hinglish');
      expect(hinglish).toBeDefined();
      expect(hinglish?.text).toMatch(/^[\x20-\x7E]+$/);
    }
  });

  it('is empty for a card with no wishes, or none at all', () => {
    expect(readyWishes('birthday')).toEqual([]);
    expect(readyWishes('diwali')).toEqual([]);
    expect(readyWishes(null)).toEqual([]);
  });
});
