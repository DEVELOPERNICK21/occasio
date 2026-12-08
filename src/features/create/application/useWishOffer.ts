import { useCallback, useRef, useState } from 'react';
import { AnalyticsEvents, trackEvent } from '../../../shared/analytics/events';
import type { BillingPlan, SubscriptionTier } from '../../billing/domain/types';
import { singleWishPlan, wishOfferCopy, type WishOfferCopy } from '../domain/wishOffer';

type Options = {
  plans: readonly BillingPlan[] | undefined;
  tier: SubscriptionTier;
  purchase: ((planId: string) => Promise<boolean>) | undefined;
};

/** Shows the one-card offer wherever a card is needed, and carries on once it is paid for. */
export function useWishOffer({ plans, tier, purchase }: Options) {
  const [copy, setCopy] = useState<WishOfferCopy | null>(null);
  const afterwards = useRef<(() => void) | undefined>(undefined);
  const plan = singleWishPlan(plans ?? []);

  const ask = useCallback(
    (source: string, onBought?: () => void, freeCardBlocked = false) => {
      afterwards.current = onBought;
      trackEvent(AnalyticsEvents.paywallShown, { source });
      setCopy(wishOfferCopy({ plan, outOfPlanCards: tier !== 'free', freeCardBlocked, today: new Date() }));
    },
    [plan, tier],
  );

  const close = useCallback(() => setCopy(null), []);

  const buy = useCallback(() => {
    setCopy(null);
    if (!plan || !purchase) return;
    const next = afterwards.current;
    void purchase(plan.id).then((bought) => {
      if (bought) next?.();
    });
  }, [plan, purchase]);

  return { copy, ask, buy, close };
}
