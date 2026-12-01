/**
 * Who may create a new card, decided server-side. The app's own count is only a
 * hint for the UI: History can be deleted and the app can be modified, so the
 * counters here live on `users/{uid}`, which clients cannot write.
 *
 * Plan: one free card per person, ever. Pro includes 24 cards in any rolling
 * 365 days; beyond that, single-wish credits still work. An invitation from an
 * app that sells them per event is paid with an event pass or the free card only.
 */
import { createHash } from 'node:crypto';

export const FREE_CARD_LIMIT = 1;
export const PRO_YEARLY_CARD_LIMIT = 24;

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const ENTITLEMENT_PRO = 'occasio_pro';
const WISH_CREDIT_PRODUCT_IDS = ['occasio_wish_single', 'single_wish'];

export type BillingState = {
  proActive: boolean;
  creditsPurchased: number;
  /** Invitations bought per event, by size. Missing means none. */
  eventPasses?: EventPassCounts;
};

/**
 * Invitations are sold once per event, by size, smallest first. A bigger pass also pays for a smaller
 * event, so a host who bought a wedding can still invite people to the mehendi on its own link.
 */
export const EVENT_TIERS = ['gathering', 'ceremony', 'wedding'] as const;
export type EventTier = (typeof EVENT_TIERS)[number];
export type EventPassCounts = Record<EventTier, number>;
export const NO_EVENT_PASSES: EventPassCounts = { gathering: 0, ceremony: 0, wedding: 0 };

/** Store product ids of the event passes. Must match the app (`src/features/billing/domain/eventPasses.ts`). */
export const EVENT_PASS_PRODUCT_IDS: Record<EventTier, string> = {
  gathering: 'occasio_event_gathering',
  ceremony: 'occasio_event_ceremony',
  wedding: 'occasio_event_wedding',
};

/** A wedding is the biggest event; an engagement or anniversary next; every other gathering is the smallest. */
export function eventTierFor(occasion: string): EventTier {
  if (occasion === 'wedding') return 'wedding';
  if (occasion === 'engagement' || occasion === 'anniversary') return 'ceremony';
  return 'gathering';
}

export type AllowanceUserDoc = {
  freeCardsUsed?: unknown;
  wishCreditsUsed?: unknown;
  /** Epoch ms of each card made under the Pro allowance. */
  proCardTimes?: unknown;
  /** Event passes spent, by size: `{ wedding: 1 }`. */
  eventPassesUsed?: unknown;
};

/**
 * `needs_billing`: RevenueCat has not been asked yet (the free card is used, or this is an invitation
 * sold per event, where a pass the host bought is spent before the free card).
 */
export type CreateAllowance = 'free' | 'pro' | 'credit' | 'event' | 'none' | 'needs_billing';

/** What a new card was paid with. */
export type SpentAllowance = 'free' | 'pro' | 'credit' | 'event';

/** Free cards and single wishes stay live for 30 days; Pro cards for a full year. */
export const FREE_LINK_TTL_DAYS = 30;
export const PRO_LINK_TTL_DAYS = 365;

/** A card made under the Pro allowance, and a bought invitation, get the year-long link. */
export function linkTtlDaysFor(allowance: SpentAllowance): number {
  return allowance === 'pro' || allowance === 'event' ? PRO_LINK_TTL_DAYS : FREE_LINK_TTL_DAYS;
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;
}

export function freeCardsUsed(doc: AllowanceUserDoc): number {
  return count(doc.freeCardsUsed);
}

export function wishCreditsUsed(doc: AllowanceUserDoc): number {
  return count(doc.wishCreditsUsed);
}

export function eventPassesUsed(doc: AllowanceUserDoc): EventPassCounts {
  const raw = doc.eventPassesUsed;
  const map = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return { gathering: count(map.gathering), ceremony: count(map.ceremony), wedding: count(map.wedding) };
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

/** Valid Pro card timestamps from the last 365 days (older ones free up a slot). */
export function proCardTimesInWindow(value: unknown, nowMs: number): number[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (t): t is number =>
      typeof t === 'number' && Number.isFinite(t) && t > nowMs - YEAR_MS && t <= nowMs,
  );
}

export function decideCreateAllowance(
  doc: AllowanceUserDoc,
  nowMs: number,
  billing: BillingState | null,
  /** Set for an invitation sold per event: only a pass of that size (or bigger) or the free card pays for it. */
  event?: EventTier,
): CreateAllowance {
  if (event) {
    // A pass the host bought is spent first, so the free card is not used up on an event they paid for.
    if (!billing) {
      return 'needs_billing';
    }
    if (eventPassToSpend(event, billing.eventPasses ?? NO_EVENT_PASSES, eventPassesUsed(doc))) {
      return 'event';
    }
    return freeCardsUsed(doc) < FREE_CARD_LIMIT ? 'free' : 'none';
  }
  if (freeCardsUsed(doc) < FREE_CARD_LIMIT) {
    return 'free';
  }
  if (!billing) {
    return 'needs_billing';
  }
  if (
    billing.proActive &&
    proCardTimesInWindow(doc.proCardTimes, nowMs).length < PRO_YEARLY_CARD_LIMIT
  ) {
    return 'pro';
  }
  return billing.creditsPurchased - wishCreditsUsed(doc) > 0 ? 'credit' : 'none';
}

/**
 * Stable id for "this inbox already had its free card", so deleting an account
 * and signing up again (same email, +tags, Gmail dots) does not refill it.
 * Only a hash is stored. `null` when the sign-in has no email.
 */
export function freeClaimId(email: string | null | undefined): string | null {
  const trimmed = email?.trim().toLowerCase();
  if (!trimmed || !trimmed.includes('@')) {
    return null;
  }
  const at = trimmed.lastIndexOf('@');
  let local = trimmed.slice(0, at).split('+')[0] ?? '';
  let domain = trimmed.slice(at + 1);
  if (domain === 'googlemail.com') {
    domain = 'gmail.com';
  }
  if (domain === 'gmail.com') {
    local = local.replace(/\./g, '');
  }
  if (!local || !domain) {
    return null;
  }
  return createHash('sha256').update(`${local}@${domain}`).digest('hex');
}

type RcSubscriber = {
  entitlements?: Record<string, { expires_date?: string | null }>;
  non_subscriptions?: Record<string, unknown[]>;
};

export function billingStateFromSubscriber(
  subscriber: RcSubscriber,
  now: Date,
): BillingState {
  const pro = subscriber.entitlements?.[ENTITLEMENT_PRO];
  const expires = pro?.expires_date ? new Date(pro.expires_date) : null;
  const proActive = Boolean(pro) && (expires === null || expires > now);

  const bought = (productId: string): number => {
    const purchases = subscriber.non_subscriptions?.[productId];
    return Array.isArray(purchases) ? purchases.length : 0;
  };
  const creditsPurchased = WISH_CREDIT_PRODUCT_IDS.reduce((sum, id) => sum + bought(id), 0);
  const eventPasses: EventPassCounts = {
    gathering: bought(EVENT_PASS_PRODUCT_IDS.gathering),
    ceremony: bought(EVENT_PASS_PRODUCT_IDS.ceremony),
    wedding: bought(EVENT_PASS_PRODUCT_IDS.wedding),
  };
  return { proActive, creditsPurchased, eventPasses };
}

/**
 * A brand-new Firebase uid (delete account, then sign in again) has no
 * RevenueCat subscriber yet. That is unpaid, not an outage — 5xx is the outage.
 */
export function billingStateFromRevenueCatHttp(
  status: number,
  subscriber: RcSubscriber | undefined,
  now: Date,
): BillingState {
  if (status === 404) {
    return { proActive: false, creditsPurchased: 0, eventPasses: NO_EVENT_PASSES };
  }
  if (status < 200 || status >= 300) {
    throw new Error(`revenuecat_${status}`);
  }
  return billingStateFromSubscriber(subscriber ?? {}, now);
}

/**
 * RevenueCat is the source of truth for plans and purchased credits. Without a
 * secret key nobody gets past the free card — failing open would give it away.
 */
export async function fetchBillingState(
  uid: string,
  now = new Date(),
): Promise<BillingState> {
  const secret = process.env.REVENUECAT_SECRET_KEY;
  if (!secret) {
    console.warn('[billing] REVENUECAT_SECRET_KEY is not set; paid wishes are refused');
    return { proActive: false, creditsPurchased: 0, eventPasses: NO_EVENT_PASSES };
  }
  const res = await fetch(
    `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(uid)}`,
    { headers: { Authorization: `Bearer ${secret}` }, cache: 'no-store' },
  );
  if (!res.ok) {
    return billingStateFromRevenueCatHttp(res.status, undefined, now);
  }
  const body = (await res.json()) as { subscriber?: RcSubscriber };
  return billingStateFromRevenueCatHttp(res.status, body.subscriber, now);
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** Edit distance where swapping two neighbouring letters counts as one edit. */
function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
      }
    }
  }
  return d[a.length]![b.length]!;
}

/**
 * A link is made for one person. Editing is free, so without this a single
 * free link could be rewritten and resent to anyone. Typo fixes still pass.
 */
export function recipientEditAllowed(previous: string, next: string): boolean {
  const a = normalizeName(previous);
  const b = normalizeName(next);
  if (a === b) {
    return true;
  }
  const length = Math.min(a.length, b.length);
  const tolerance = length >= 8 ? 2 : length >= 4 ? 1 : 0;
  return editDistance(a, b) <= tolerance;
}
