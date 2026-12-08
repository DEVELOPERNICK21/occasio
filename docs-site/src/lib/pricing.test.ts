import { eventTierFor } from './cardAllowance';
import { LAUNCH_ENDS_AT, pricingAt } from './pricing';
import { parseDemoSlug } from './recipientCard';

const launch = pricingAt(new Date(LAUNCH_ENDS_AT - 1));
const later = pricingAt(new Date(LAUNCH_ENDS_AT));

const choiceFor = (pricing: typeof launch, id: string) =>
  pricing.choices.find((choice) => choice.id === id)!;

describe('public price page', () => {
  it('links only to samples that exist', () => {
    for (const choice of launch.choices) {
      expect(parseDemoSlug(choice.sample.replace('/c/', ''))).not.toBeNull();
    }
  });

  it('prices each invitation size the way the server sells it', () => {
    const priceOf = (occasion: string) => choiceFor(launch, eventTierFor(occasion)).price;

    expect(priceOf('wedding')).toBe('₹299');
    expect(priceOf('engagement')).toBe('₹99');
    expect(priceOf('anniversary')).toBe('₹99');
    expect(priceOf('birthday')).toBe('₹99');
    expect(priceOf('housewarming')).toBe('₹99');
    expect(choiceFor(launch, 'wish').price).toBe('₹49');
  });

  it('says when the price goes up, next to every crossed one', () => {
    expect(choiceFor(launch, 'wedding')).toMatchObject({
      regular: '₹799',
      note: 'Launch price until 31 January. ₹799 from 1 February.',
    });
    expect(launch.note).toContain('1 February');
    expect(launch.choices.every((choice) => choice.regular && choice.note)).toBe(true);
  });

  it('shows the regular prices from 1 February, with nothing crossed out', () => {
    expect(later.choices.map((choice) => choice.price)).toEqual(['₹799', '₹399', '₹399', '₹149']);
    expect(later.choices.every((choice) => !choice.regular && !choice.note)).toBe(true);
    expect(later.note).toBeNull();
    expect(later.description).toContain('weddings ₹799');
  });

  it('does not sell Pro, or promise the five links before the app gives them', () => {
    const words = JSON.stringify(launch);

    expect(words).not.toMatch(/\bPro\b/);
    expect(words).not.toMatch(/5 links|five links/i);
  });
});
