import { eventTierFor, WEDDING_KIT_LINKS, type EventTier } from '../../billing/domain/eventPasses';
import { launchDeal, type LaunchDeal, type StorePrice } from '../../billing/domain/launchPrice';
import { OCCASION_INFO, shortDay, type InvitationDraft } from './invitation';
import { SHARE_LINK_TTL_DAYS } from './shareLink';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The size of event an invitation is sold as. */
export function invitationTier(invitation: Pick<InvitationDraft, 'occasion'>): EventTier {
  return eventTierFor(invitation.occasion);
}

function isoDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export type InvitePassCopy = {
  title: string;
  message: string;
  /** The store's price, and the launch deal beside it while there is one. */
  price: string | null;
  deal: LaunchDeal | null;
  buyLabel: string;
  buyDetail: string;
  /** Null when the free card is not there to use. */
  freeDetail: string | null;
};

/**
 * The words of the one ask before an invitation's link is made: pay once for the event, or use the
 * free card while it is there. Said plainly, with the one fact that matters for a free link: when it
 * stops working, and whether that is before the day itself.
 */
export function invitePassCopy(input: {
  invitation: Pick<InvitationDraft, 'occasion' | 'date'>;
  price: StorePrice | null;
  freeLeft: boolean;
  today: Date;
}): InvitePassCopy {
  const { invitation, price, freeLeft, today } = input;
  const label = OCCASION_INFO[invitation.occasion].label.toLowerCase();
  const freeEnds = new Date(today.getTime() + SHARE_LINK_TTL_DAYS.free * DAY_MS);
  const freeEndsIso = isoDay(freeEnds);
  const day = shortDay(invitation.date);
  const after = day !== '' && invitation.date > freeEndsIso;

  const wedding = invitationTier(invitation) === 'wedding';
  const paid = wedding
    ? `Pay once for ${WEDDING_KIT_LINKS} links: save the date, the invitation and three more, such as mehendi, sangeet or reception. Each lasts a year, ends without the Occasio line, and you can change it whenever you like.`
    : 'Pay once for this event. The link lasts a year, ends without the Occasio line, and you can change it whenever you like.';
  const warning = freeLeft && after ? ` The ${label} is on ${day}, after a free link would stop working.` : '';
  return {
    title: `Your ${label} invitation`,
    message: `${paid}${warning}`,
    price: price?.label ?? null,
    deal: launchDeal(wedding ? 'wedding' : 'invitation', price, today),
    buyLabel: price ? `Buy for ${price.label}` : wedding ? 'Buy the wedding kit' : 'Buy this invitation',
    buyDetail: 'One payment, not a subscription',
    freeDetail: freeLeft ? `The link works for ${SHARE_LINK_TTL_DAYS.free} days, until ${shortDay(freeEndsIso)}, and ends with the Occasio line` : null,
  };
}
