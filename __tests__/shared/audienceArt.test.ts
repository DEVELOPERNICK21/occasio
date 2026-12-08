import { AUDIENCE_OPTIONS } from '../../src/features/create/domain/audienceOccasion';
import { audienceArt } from '../../src/shared/ui/art/audienceArt';

describe('audienceArt', () => {
  it('gives every "who is it for" choice a picture of its own', () => {
    const pictures = AUDIENCE_OPTIONS.map((option) => JSON.stringify(audienceArt(option.id).source));

    expect(new Set(pictures).size).toBe(AUDIENCE_OPTIONS.length);
  });

  it('falls back to the "someone special" picture for an id it does not know', () => {
    expect(audienceArt('neighbour')).toBe(audienceArt('someone_special'));
  });
});
