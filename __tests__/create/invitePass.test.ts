import {
  EVENT_PASS_PRODUCT_IDS,
  NO_EVENT_PASSES,
  countEventPasses,
  eventPassToSpend,
  eventTierFor,
} from '../../src/features/billing/domain/eventPasses';
import { emptyInvitation, inviteFromLink } from '../../src/features/create/domain/invitation';
import { invitationTier, invitePassCopy } from '../../src/features/create/domain/invitePass';

describe('invitations sold per event', () => {
  it('sizes each occasion the way the server does', () => {
    expect(eventTierFor('wedding')).toBe('wedding');
    expect(eventTierFor('engagement')).toBe('ceremony');
    expect(eventTierFor('anniversary')).toBe('ceremony');
    expect(eventTierFor('baby_shower')).toBe('gathering');
    expect(invitationTier(emptyInvitation('housewarming'))).toBe('gathering');
    expect(EVENT_PASS_PRODUCT_IDS).toEqual({
      gathering: 'occasio_event_gathering',
      ceremony: 'occasio_event_ceremony',
      wedding: 'occasio_event_wedding',
    });
  });

  it('counts the passes bought and finds one that pays', () => {
    const bought = countEventPasses(['occasio_event_wedding', 'occasio_wish_single', 'occasio_event_gathering', 'occasio_event_gathering']);
    // One wedding purchase is five links.
    expect(bought).toEqual({ gathering: 2, ceremony: 0, wedding: 5 });
    expect(eventPassToSpend('ceremony', bought, NO_EVENT_PASSES)).toBe('gathering');
    expect(eventPassToSpend('ceremony', bought, { ...NO_EVENT_PASSES, gathering: 2 })).toBe('wedding');
    expect(eventPassToSpend('wedding', bought, { ...NO_EVENT_PASSES, wedding: 5 })).toBeNull();
    expect(eventPassToSpend('wedding', { ...NO_EVENT_PASSES, gathering: 3, ceremony: 3 }, NO_EVENT_PASSES)).toBeNull();
  });
});

describe('the ask before an invitation link is made', () => {
  const today = new Date(2026, 11, 1);
  const wedding = { ...emptyInvitation('wedding'), date: '2027-02-23' };
  const kit = { label: '₹299', amount: 299, currency: 'INR' };

  it('sells the wedding as a kit and never offers the free card for it', () => {
    const copy = invitePassCopy({ invitation: wedding, price: kit, freeLeft: true, today });
    expect(copy.title).toBe('Your wedding invitation');
    expect(copy.buyLabel).toBe('Buy for ₹299');
    expect(copy.price).toBe('₹299');
    expect(copy.message).toContain('Pay once for 5 links');
    expect(copy.deal).toEqual({
      regular: '₹799',
      saving: 'Save ₹500',
      note: 'Launch price until 31 January. ₹799 from 1 February.',
    });
    expect(copy.freeDetail).toBeNull();
    expect(copy.message).not.toContain('free link');
    expect(copy.benefits).toHaveLength(4);
    expect(copy.benefits[0]).toContain('5 links');
    expect(copy.buyDetail).toBe('One payment. Not a subscription. Nothing renews.');
  });

  it('offers the free card for any other invitation while it is there, and says when a free link would stop', () => {
    const birthday = { ...emptyInvitation('birthday'), date: '2027-02-23' };
    const copy = invitePassCopy({ invitation: birthday, price: { label: '₹99' }, freeLeft: true, today });
    expect(copy.title).toBe('Your birthday invitation');
    expect(copy.benefits).toContain('The link lasts a full year');
    expect(copy.freeDetail).toBe('The link works for 30 days, until 31 Dec 2026, and ends with the Occasio line');
    expect(copy.message).toContain('The birthday is on 23 Feb 2027, after a free link would stop working.');
  });

  it('says nothing about the free card once it is used, or when the day comes first', () => {
    const birthday = { ...emptyInvitation('birthday'), date: '2027-02-23' };
    expect(invitePassCopy({ invitation: birthday, price: null, freeLeft: false, today }).freeDetail).toBeNull();
    expect(invitePassCopy({ invitation: wedding, price: null, freeLeft: false, today }).buyLabel).toBe('Buy the wedding kit');
    const soon = invitePassCopy({ invitation: { ...birthday, date: '2026-12-20' }, price: kit, freeLeft: true, today });
    expect(soon.message).not.toContain('after a free link');
  });

  it('keeps its words calm', () => {
    const copy = invitePassCopy({ invitation: { ...emptyInvitation('birthday'), date: '2027-02-23' }, price: kit, freeLeft: true, today });
    for (const text of [copy.title, copy.message, copy.buyLabel, copy.buyDetail, copy.freeDetail ?? '', ...copy.benefits]) {
      expect(text).not.toMatch(/!|hurry|only today|last chance/i);
    }
  });
});

describe('an invitation started from a guest page', () => {
  it('keeps only what the app knows', () => {
    expect(inviteFromLink('wedding', 'mandir')).toEqual({ occasion: 'wedding', design: 'mandir' });
    expect(inviteFromLink('wedding', 'nope')).toEqual({ occasion: 'wedding', design: null });
    expect(inviteFromLink('birthday', 'regal')).toEqual({ occasion: 'birthday', design: null });
    expect(inviteFromLink('funeral', null)).toBeNull();
  });
});
