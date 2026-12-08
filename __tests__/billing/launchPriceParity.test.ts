import { LAUNCH_ENDS_AT as webEnds, LAUNCH_PRICES as webPrices } from '../../docs-site/src/lib/pricing';
import { LAUNCH_ENDS_AT, LAUNCH_PRICES } from '../../src/features/billing/domain/launchPrice';

// The price page and the app must not name different prices or end the launch on different days.
describe('launch price parity', () => {
  it('matches the price page', () => {
    expect(webPrices).toEqual(LAUNCH_PRICES);
    expect(webEnds).toBe(LAUNCH_ENDS_AT);
  });
});
