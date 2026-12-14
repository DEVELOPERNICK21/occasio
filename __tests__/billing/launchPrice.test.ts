import { launchDeal, LAUNCH_PRICES } from '../../src/features/billing/domain/launchPrice';
import { singleWishPlan, wishOfferCopy } from '../../src/features/create/domain/wishOffer';

const during = new Date('2026-12-08T12:00:00+05:30');
const rupees = (amount: number) => ({ label: `₹${amount}`, amount, currency: 'INR' });

describe('the launch price', () => {
  it('shows the later price and the saving while the store charges the launch price', () => {
    expect(launchDeal('wish', rupees(49), during)).toEqual({
      regular: '₹149',
      saving: 'Save ₹100',
      note: 'Launch price until 31 January. ₹149 from 1 February.',
    });
    expect(launchDeal('invitation', rupees(99), during)?.saving).toBe('Save ₹300');
    expect(launchDeal('wedding', rupees(299), during)?.saving).toBe('Save ₹500');
  });

  it('crosses nothing out when the store charges anything else', () => {
    expect(launchDeal('wish', rupees(99), during)).toBeNull();
    expect(launchDeal('wedding', rupees(499), during)).toBeNull();
    expect(launchDeal('invitation', rupees(399), during)).toBeNull();
    expect(launchDeal('wish', { label: '$49', amount: 49, currency: 'USD' }, during)).toBeNull();
    expect(launchDeal('wish', { label: '₹49' }, during)).toBeNull();
    expect(launchDeal('wish', null, during)).toBeNull();
  });

  it('ends at midnight after 31 January in India', () => {
    expect(launchDeal('wish', rupees(49), new Date('2027-01-31T23:59:00+05:30'))).not.toBeNull();
    expect(launchDeal('wish', rupees(49), new Date('2027-02-01T00:00:00+05:30'))).toBeNull();
  });

  it('is always lower than the price it goes to', () => {
    for (const { launch, regular } of Object.values(LAUNCH_PRICES)) expect(launch).toBeLessThan(regular);
  });
});

describe('the ask for one more card', () => {
  const plan = { id: 'single_wish', title: 'One wish', priceLabel: '₹49', periodLabel: 'One-time', priceAmount: 49, currency: 'INR' };
  const pro = { id: '$rc_annual', title: 'Yearly', priceLabel: '₹999', periodLabel: 'Yearly' };

  it('sells the one card and nothing else', () => {
    expect(singleWishPlan([pro, plan])).toBe(plan);
    expect(singleWishPlan([pro])).toBeNull();
    const copy = wishOfferCopy({ plan, outOfPlanCards: false, today: during });
    expect(copy.buyLabel).toBe('Buy for ₹49');
    expect(copy.message).toBe('Your free card is used. Pay once for one more card.');
    expect(copy.benefits).toEqual([
      'The link works for 30 days',
      'Change the message or photo any time',
      'They open it in a browser, no app needed',
    ]);
    expect(copy.note).toBe('One payment. Not a subscription. Nothing renews.');
    expect(copy.deal?.regular).toBe('₹149');
  });

  it('says why to someone whose older plan has run out for the year', () => {
    expect(wishOfferCopy({ plan, outOfPlanCards: true, today: during }).message).toContain('All 24 cards in your plan');
  });

  it('does not call the free card used when it is only blocked', () => {
    const copy = wishOfferCopy({ plan, outOfPlanCards: false, freeCardBlocked: true, today: during });
    expect(copy.message).toBe('Pay once for one more card.');
  });

  it('offers nothing to tap when the store has nothing to sell', () => {
    const copy = wishOfferCopy({ plan: null, outOfPlanCards: false, today: during });
    expect(copy.buyLabel).toBeNull();
    expect(copy.benefits).toEqual([]);
    expect(copy.price).toBeNull();
  });

  it('keeps its words calm', () => {
    const copy = wishOfferCopy({ plan, outOfPlanCards: false, today: during });
    for (const text of [copy.title, copy.message, copy.buyLabel ?? '', copy.deal?.note ?? '']) {
      expect(text).not.toMatch(/!|hurry|only today|last chance/i);
    }
  });
});
