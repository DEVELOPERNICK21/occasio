import {
  billingStateFromRevenueCatHttp,
  billingStateFromSubscriber,
  decideCreateAllowance,
  editKeepsPrice,
  eventPassToSpend,
  eventPassesUsed,
  eventTierFor,
  freeClaimId,
  NO_EVENT_PASSES,
  linkTtlDaysFor,
  PRO_YEARLY_CARD_LIMIT,
  proCardTimesInWindow,
  recipientEditAllowed,
  WEDDING_KIT_LINKS,
} from './cardAllowance';

const NOW = Date.parse('2026-06-15T00:00:00Z');
const DAY = 24 * 60 * 60 * 1000;
const noBilling = { proActive: false, creditsPurchased: 0 };
const pro = { proActive: true, creditsPurchased: 0 };

function times(count: number, ageDays = 1): number[] {
  return Array.from({ length: count }, (_, i) => NOW - ageDays * DAY - i);
}

describe('decideCreateAllowance', () => {
  it('gives the very first card for free, without asking RevenueCat', () => {
    expect(decideCreateAllowance({}, NOW, null)).toBe('free');
  });

  it('never refills the free card, however long ago it was used', () => {
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW + 400 * DAY, null)).toBe(
      'needs_billing',
    );
  });

  it('lets Pro through until the yearly allowance is used', () => {
    const used = { freeCardsUsed: 1 };
    expect(decideCreateAllowance(used, NOW, pro)).toBe('pro');
    expect(
      decideCreateAllowance(
        { ...used, proCardTimes: times(PRO_YEARLY_CARD_LIMIT - 1) },
        NOW,
        pro,
      ),
    ).toBe('pro');
    expect(
      decideCreateAllowance(
        { ...used, proCardTimes: times(PRO_YEARLY_CARD_LIMIT) },
        NOW,
        pro,
      ),
    ).toBe('none');
  });

  it('frees a Pro slot once a card is more than a year old', () => {
    const doc = {
      freeCardsUsed: 1,
      proCardTimes: [...times(PRO_YEARLY_CARD_LIMIT - 1), NOW - 366 * DAY],
    };
    expect(decideCreateAllowance(doc, NOW, pro)).toBe('pro');
  });

  it('spends a purchased credit when Pro is exhausted or absent', () => {
    const full = { freeCardsUsed: 1, proCardTimes: times(PRO_YEARLY_CARD_LIMIT) };
    expect(
      decideCreateAllowance(full, NOW, { proActive: true, creditsPurchased: 1 }),
    ).toBe('credit');
    expect(
      decideCreateAllowance(
        { freeCardsUsed: 1, wishCreditsUsed: 1 },
        NOW,
        { proActive: false, creditsPurchased: 2 },
      ),
    ).toBe('credit');
    expect(
      decideCreateAllowance(
        { freeCardsUsed: 1, wishCreditsUsed: 2 },
        NOW,
        { proActive: false, creditsPurchased: 2 },
      ),
    ).toBe('none');
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW, noBilling)).toBe('none');
  });

  it('ignores junk values in the user document', () => {
    expect(
      decideCreateAllowance(
        { freeCardsUsed: -5, wishCreditsUsed: 'x', proCardTimes: 'no' },
        NOW,
        null,
      ),
    ).toBe('free');
    expect(
      decideCreateAllowance(
        { freeCardsUsed: 1, proCardTimes: ['a', null, NaN] },
        NOW,
        pro,
      ),
    ).toBe('pro');
  });
});

describe('linkTtlDaysFor', () => {
  it('gives Pro cards a year and everything else 30 days', () => {
    expect(linkTtlDaysFor('pro')).toBe(365);
    expect(linkTtlDaysFor('free')).toBe(30);
    expect(linkTtlDaysFor('credit')).toBe(30);
  });
});

describe('proCardTimesInWindow', () => {
  it('keeps only valid timestamps from the last 365 days', () => {
    expect(
      proCardTimesInWindow([NOW - DAY, NOW - 400 * DAY, 'x', NOW - 364 * DAY], NOW),
    ).toEqual([NOW - DAY, NOW - 364 * DAY]);
  });
});

describe('freeClaimId', () => {
  it('maps the same inbox to one id, whatever the spelling', () => {
    const base = freeClaimId('Priya.Sharma@Gmail.com');
    expect(base).toBeTruthy();
    expect(freeClaimId('priyasharma@gmail.com')).toBe(base);
    expect(freeClaimId('priya.sharma+cards@gmail.com')).toBe(base);
    expect(freeClaimId('priyasharma@googlemail.com')).toBe(base);
  });

  it('keeps dots meaningful outside Gmail and never exposes the address', () => {
    expect(freeClaimId('a.b@example.com')).not.toBe(freeClaimId('ab@example.com'));
    expect(freeClaimId('a.b@example.com')).not.toContain('example');
  });

  it('has no id without an email', () => {
    expect(freeClaimId(null)).toBeNull();
    expect(freeClaimId('')).toBeNull();
  });
});

describe('billingStateFromSubscriber', () => {
  const now = new Date('2026-06-15T00:00:00Z');

  it('reads an active Pro entitlement and counts single-wish purchases', () => {
    expect(
      billingStateFromSubscriber(
        {
          entitlements: { occasio_pro: { expires_date: '2026-07-01T00:00:00Z' } },
          non_subscriptions: { occasio_wish_single: [{}, {}], single_wish: [{}] },
        },
        now,
      ),
    ).toEqual({ proActive: true, creditsPurchased: 3, eventPasses: NO_EVENT_PASSES });
  });

  it('counts the invitation links bought, five for each wedding purchase', () => {
    expect(
      billingStateFromSubscriber(
        { non_subscriptions: { occasio_event_wedding: [{}], occasio_event_gathering: [{}, {}] } },
        now,
      ).eventPasses,
    ).toEqual({ gathering: 2, ceremony: 0, wedding: WEDDING_KIT_LINKS });
    expect(WEDDING_KIT_LINKS).toBe(5);
  });

  it('treats an expired entitlement as free', () => {
    expect(
      billingStateFromSubscriber(
        { entitlements: { occasio_pro: { expires_date: '2026-06-01T00:00:00Z' } } },
        now,
      ),
    ).toEqual({ proActive: false, creditsPurchased: 0, eventPasses: NO_EVENT_PASSES });
  });
});

describe('billingStateFromRevenueCatHttp', () => {
  const now = new Date('2026-06-15T00:00:00Z');

  it('treats a missing subscriber as unpaid, not an outage', () => {
    expect(billingStateFromRevenueCatHttp(404, undefined, now)).toEqual({
      proActive: false,
      creditsPurchased: 0,
      eventPasses: NO_EVENT_PASSES,
    });
  });

  it('still fails closed when RevenueCat is actually down', () => {
    expect(() => billingStateFromRevenueCatHttp(503, undefined, now)).toThrow(
      'revenuecat_503',
    );
    expect(() => billingStateFromRevenueCatHttp(500, undefined, now)).toThrow(
      'revenuecat_500',
    );
  });

  it('reads a 200 the same way as the subscriber helper', () => {
    expect(
      billingStateFromRevenueCatHttp(
        200,
        { entitlements: { occasio_pro: { expires_date: '2026-07-01T00:00:00Z' } } },
        now,
      ),
    ).toEqual({ proActive: true, creditsPurchased: 0, eventPasses: NO_EVENT_PASSES });
  });
});

describe('invitations sold per event', () => {
  const passes = (counts: Partial<typeof NO_EVENT_PASSES>) => ({
    proActive: false,
    creditsPurchased: 0,
    eventPasses: { ...NO_EVENT_PASSES, ...counts },
  });

  it('sizes each occasion', () => {
    expect(eventTierFor('wedding')).toBe('wedding');
    expect(eventTierFor('engagement')).toBe('ceremony');
    expect(eventTierFor('anniversary')).toBe('ceremony');
    for (const occasion of ['birthday', 'baby_shower', 'housewarming', 'graduation', 'party']) {
      expect(eventTierFor(occasion)).toBe('gathering');
    }
  });

  it('asks RevenueCat first, so a bought pass is spent before the free card', () => {
    expect(decideCreateAllowance({}, NOW, null, 'wedding')).toBe('needs_billing');
    expect(decideCreateAllowance({}, NOW, passes({ wedding: 1 }), 'wedding')).toBe('event');
    expect(decideCreateAllowance({}, NOW, noBilling, 'gathering')).toBe('free');
  });

  it('never lets the free card pay for a wedding', () => {
    expect(decideCreateAllowance({}, NOW, noBilling, 'wedding')).toBe('none');
    expect(decideCreateAllowance({ freeCardsUsed: 0 }, NOW, passes({ gathering: 1 }), 'wedding')).toBe('none');
    expect(decideCreateAllowance({}, NOW, noBilling, 'ceremony')).toBe('free');
  });

  it('is never paid with Pro or a single wish', () => {
    const used = { freeCardsUsed: 1 };
    expect(decideCreateAllowance(used, NOW, pro, 'gathering')).toBe('none');
    expect(decideCreateAllowance(used, NOW, { proActive: false, creditsPurchased: 3 }, 'gathering')).toBe(
      'none',
    );
    // A wish card is still paid the usual way.
    expect(decideCreateAllowance(used, NOW, pro)).toBe('pro');
  });

  it('spends each pass once, and lets a bigger one pay for a smaller event', () => {
    const used = { freeCardsUsed: 1, eventPassesUsed: { wedding: 1 } };
    expect(decideCreateAllowance(used, NOW, passes({ wedding: 1 }), 'wedding')).toBe('none');
    expect(decideCreateAllowance(used, NOW, passes({ wedding: 2 }), 'wedding')).toBe('event');
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW, passes({ wedding: 1 }), 'gathering')).toBe('event');
    // A smaller pass never pays for a bigger event.
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW, passes({ gathering: 1 }), 'wedding')).toBe('none');
  });

  it('spends the five links of a wedding purchase one at a time', () => {
    const kit = billingStateFromSubscriber(
      { non_subscriptions: { occasio_event_wedding: [{}] } },
      new Date(NOW),
    );
    const spent = (wedding: number) => ({ freeCardsUsed: 1, eventPassesUsed: { wedding } });
    expect(decideCreateAllowance(spent(4), NOW, kit, 'wedding')).toBe('event');
    expect(decideCreateAllowance(spent(4), NOW, kit, 'gathering')).toBe('event');
    expect(decideCreateAllowance(spent(5), NOW, kit, 'wedding')).toBe('none');
  });

  it('treats the two same-price passes as one, and never lets them pay for a wedding', () => {
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW, passes({ gathering: 1 }), 'ceremony')).toBe('event');
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW, passes({ ceremony: 1 }), 'gathering')).toBe('event');
    expect(decideCreateAllowance({ freeCardsUsed: 1 }, NOW, passes({ ceremony: 1 }), 'wedding')).toBe('none');
  });

  it('keeps a link what it was paid as when it is edited', () => {
    expect(editKeepsPrice(null, null)).toBe(true);
    expect(editKeepsPrice('wedding', 'wedding')).toBe(true);
    expect(editKeepsPrice('wedding', 'gathering')).toBe(true);
    expect(editKeepsPrice('gathering', 'ceremony')).toBe(true);
    expect(editKeepsPrice('gathering', 'wedding')).toBe(false);
    expect(editKeepsPrice('ceremony', 'wedding')).toBe(false);
    expect(editKeepsPrice(null, 'gathering')).toBe(false);
    expect(editKeepsPrice('wedding', null)).toBe(false);
  });

  it('picks its own pass first, then one at the same price, then a wedding link', () => {
    const bought = { gathering: 1, ceremony: 1, wedding: 1 };
    expect(eventPassToSpend('gathering', bought, NO_EVENT_PASSES)).toBe('gathering');
    expect(eventPassToSpend('gathering', bought, { ...NO_EVENT_PASSES, gathering: 1 })).toBe('ceremony');
    expect(eventPassToSpend('ceremony', { ...bought, ceremony: 0 }, NO_EVENT_PASSES)).toBe('gathering');
    expect(eventPassToSpend('ceremony', { ...bought, ceremony: 0, gathering: 0 }, NO_EVENT_PASSES)).toBe('wedding');
    expect(eventPassToSpend('wedding', { ...bought, wedding: 0 }, NO_EVENT_PASSES)).toBeNull();
  });

  it('reads the spent passes defensively', () => {
    expect(eventPassesUsed({})).toEqual(NO_EVENT_PASSES);
    expect(eventPassesUsed({ eventPassesUsed: { wedding: 2, ceremony: 'x', gathering: -1 } })).toEqual({
      gathering: 0,
      ceremony: 0,
      wedding: 2,
    });
  });

  it('gives a bought invitation the year-long link', () => {
    expect(linkTtlDaysFor('event')).toBe(365);
  });
});

describe('recipientEditAllowed', () => {
  it('allows capitals and spaces to be tidied', () => {
    expect(recipientEditAllowed('Priya', 'priya ')).toBe(true);
    expect(recipientEditAllowed('Aarav  &  Priya', 'Aarav & Priya')).toBe(true);
  });

  it('refuses any other change to the name, even one letter', () => {
    expect(recipientEditAllowed('Pryia', 'Priya')).toBe(false);
    expect(recipientEditAllowed('Alexandra', 'Alexandr')).toBe(false);
    expect(recipientEditAllowed('Aarav & Priya', 'Aarav & Riya')).toBe(false);
  });

  it('refuses a different person', () => {
    expect(recipientEditAllowed('Priya', 'Rahul')).toBe(false);
    expect(recipientEditAllowed('Mom', 'Dad')).toBe(false);
    expect(recipientEditAllowed('Anna', 'Emma')).toBe(false);
  });
});
