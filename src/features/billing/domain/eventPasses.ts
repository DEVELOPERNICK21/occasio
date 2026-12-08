/**
 * Invitations are sold once per event. A wedding is bought as a kit of links; every other event costs
 * the same, under two store products. The server spends them (`docs-site/src/lib/cardAllowance.ts`,
 * the same rules and product ids); the app only shows the price, sells the pass and reads what is left.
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
  wedding: 'wedding kit',
};

/** Links in one wedding purchase: save the date, the invitation and three more. */
export const WEDDING_KIT_LINKS = 5;

/** Which passes pay for an event, in the order they are spent. A wedding takes a wedding link only. */
const PASSES_FOR: Record<EventTier, readonly EventTier[]> = {
  gathering: ['gathering', 'ceremony', 'wedding'],
  ceremony: ['ceremony', 'gathering', 'wedding'],
  wedding: ['wedding'],
};

/** A wedding is the biggest event; an engagement or anniversary next; every other gathering is the smallest. */
export function eventTierFor(occasion: string): EventTier {
  if (occasion === 'wedding') return 'wedding';
  if (occasion === 'engagement' || occasion === 'anniversary') return 'ceremony';
  return 'gathering';
}

/** Invitation links bought, from the store's one-time transactions. */
export function countEventPasses(productIdentifiers: readonly string[]): EventPassCounts {
  const counts = { ...NO_EVENT_PASSES };
  for (const tier of EVENT_TIERS) {
    counts[tier] = productIdentifiers.filter((id) => id === EVENT_PASS_PRODUCT_IDS[tier]).length;
  }
  counts.wedding *= WEDDING_KIT_LINKS;
  return counts;
}

/** The pass that pays for this event: its own first, else one at the same price, else a wedding link. */
export function eventPassToSpend(
  tier: EventTier,
  purchased: EventPassCounts,
  used: EventPassCounts,
): EventTier | null {
  return PASSES_FOR[tier].find((candidate) => purchased[candidate] - used[candidate] > 0) ?? null;
}
