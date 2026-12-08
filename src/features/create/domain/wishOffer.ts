import { PACKAGE_SINGLE_WISH } from '../../billing/domain/entitlements';
import { launchDeal, type LaunchDeal } from '../../billing/domain/launchPrice';
import type { BillingPlan } from '../../billing/domain/types';
import { PRO_YEARLY_CARD_LIMIT } from '../../billing/domain/wishBalance';
import { SHARE_LINK_TTL_DAYS } from './shareLink';

/** The one-card product among what the store offers. */
export function singleWishPlan(plans: readonly BillingPlan[]): BillingPlan | null {
  return plans.find((plan) => plan.id.toLowerCase().includes(PACKAGE_SINGLE_WISH)) ?? null;
}

export type WishOfferCopy = {
  title: string;
  message: string;
  /** Null when the store has nothing to sell right now. */
  price: string | null;
  deal: LaunchDeal | null;
  buyLabel: string | null;
};

/** The words of the one ask when a card needs paying for: one more card, one payment. */
export function wishOfferCopy(input: {
  plan: BillingPlan | null;
  /** Someone with an older Pro plan who has used this year's cards. */
  outOfPlanCards: boolean;
  /** The free card is still there but cannot be used by this account, which the screen has just said. */
  freeCardBlocked?: boolean;
  today: Date;
}): WishOfferCopy {
  const { plan, outOfPlanCards, freeCardBlocked = false, today } = input;
  const reason = outOfPlanCards
    ? `All ${PRO_YEARLY_CARD_LIMIT} cards in your plan are used this year.`
    : 'Your free card is used.';
  const why = freeCardBlocked ? '' : `${reason} `;
  if (!plan) {
    return {
      title: 'One more card',
      message: `${why}Cards are not on sale just now. Check your connection and try again.`,
      price: null,
      deal: null,
      buyLabel: null,
    };
  }
  return {
    title: 'One more card',
    message: `${why}Pay once for one card. Its link works for ${SHARE_LINK_TTL_DAYS.free} days.`,
    price: plan.priceLabel,
    deal: launchDeal('wish', { label: plan.priceLabel, amount: plan.priceAmount, currency: plan.currency }, today),
    buyLabel: `Buy for ${plan.priceLabel}`,
  };
}
