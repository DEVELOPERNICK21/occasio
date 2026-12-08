/** The plan a person is on. Billing owns it; every other feature imports it from here. */
export type SubscriptionTier = 'free' | 'personal' | 'family';

export type BillingPlan = {
  id: string;
  title: string;
  priceLabel: string;
  periodLabel: string;
  /** Numeric price in the store currency, for savings maths. */
  priceAmount?: number;
  /** The store currency, such as "INR". */
  currency?: string;
  /** Store-formatted per-month price (yearly plans), e.g. "₹83.25". */
  perMonthLabel?: string;
};

export type BillingCustomerSnapshot = {
  appUserId: string;
  tier: SubscriptionTier;
  hasPro: boolean;
  activeEntitlements: string[];
  originalAppUserId: string | null;
};

/** How a wish beyond the free monthly allowance can be created, if at all. */
export type ExtraWishAccess = 'pro' | 'credit' | 'none';

export type PaywallPresentResult =
  | 'purchased'
  | 'restored'
  | 'cancelled'
  | 'not_presented'
  | 'error';
