/**
 * The launch prices. The store decides what is really charged; this only knows what each price goes to
 * afterwards, so the two can be shown side by side. Nothing is shown unless the store is charging the
 * launch price, in rupees, while the launch is still on: a crossed price is never made up.
 * The website says the same (`docs-site/src/lib/pricing.ts`).
 */
export type Offer = 'wish' | 'invitation' | 'wedding';

export const LAUNCH_PRICES: Record<Offer, { launch: number; regular: number }> = {
  wish: { launch: 49, regular: 149 },
  invitation: { launch: 99, regular: 399 },
  wedding: { launch: 299, regular: 799 },
};

/** The end of 31 January 2027 in India. */
export const LAUNCH_ENDS_AT = Date.parse('2027-02-01T00:00:00+05:30');

/** A price as the store reports it. */
export type StorePrice = { label: string; amount?: number; currency?: string };

export type LaunchDeal = { regular: string; saving: string; note: string };

export function launchDeal(offer: Offer, price: StorePrice | null, now: Date): LaunchDeal | null {
  const { launch, regular } = LAUNCH_PRICES[offer];
  if (!price || price.currency !== 'INR' || price.amount !== launch || now.getTime() >= LAUNCH_ENDS_AT) {
    return null;
  }
  return {
    regular: `₹${regular}`,
    saving: `Save ₹${regular - launch}`,
    note: `Launch price until 31 January. ₹${regular} from 1 February.`,
  };
}
