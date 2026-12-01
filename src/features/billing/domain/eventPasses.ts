/**
 * Invitations are sold once per event, by size. A bigger pass also pays for a smaller event. The
 * server spends them (`docs-site/src/lib/cardAllowance.ts`, the same tiers and product ids); the app
 * only shows the price, sells the pass and reads back what is left.
 */
export const EVENT_TIERS = ['gathering', 'ceremony', 'wedding'] as const;
export type EventTier = (typeof EVENT_TIERS)[number];
export type EventPassCounts = Record<EventTier, number>;
export const NO_EVENT_PASSES: EventPassCounts = { gathering: 0, ceremony: 0, wedding: 0 };

/** Store product ids (one-time, consumable). Create them in Google Play and App Store Connect with these ids. */
export const EVENT_PASS_PRODUCT_IDS: Record<EventTier, string> = {
  gathering: 'occasio_event_gathering',
  ceremony: 'occasio_event_ceremony',
  wedding: 'occasio_event_wedding',
};

/** What the person is buying, in their words. */
export const EVENT_PASS_LABEL: Record<EventTier, string> = {
  gathering: 'invitation',
  ceremony: 'invitation',
  wedding: 'wedding invitation',
};

/** A wedding is the biggest event; an engagement or anniversary next; every other gathering is the smallest. */
export function eventTierFor(occasion: string): EventTier {
  if (occasion === 'wedding') return 'wedding';
  if (occasion === 'engagement' || occasion === 'anniversary') return 'ceremony';
  return 'gathering';
}

/** Event passes bought, from the store's one-time transactions. */
export function countEventPasses(productIdentifiers: readonly string[]): EventPassCounts {
  const counts = { ...NO_EVENT_PASSES };
  for (const tier of EVENT_TIERS) {
    counts[tier] = productIdentifiers.filter((id) => id === EVENT_PASS_PRODUCT_IDS[tier]).length;
  }
  return counts;
}

/** The pass that pays for an event of this size: its own first, else the smallest bigger one left. */
export function eventPassToSpend(
  tier: EventTier,
  purchased: EventPassCounts,
  used: EventPassCounts,
): EventTier | null {
  for (const candidate of EVENT_TIERS.slice(EVENT_TIERS.indexOf(tier))) {
    if (purchased[candidate] - used[candidate] > 0) return candidate;
  }
  return null;
}
