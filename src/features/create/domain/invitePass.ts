import { eventTierFor, type EventTier } from '../../billing/domain/eventPasses';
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
  price: string | null;
  freeLeft: boolean;
  today: Date;
}): InvitePassCopy {
  const { invitation, price, freeLeft, today } = input;
  const label = OCCASION_INFO[invitation.occasion].label.toLowerCase();
  const freeEnds = new Date(today.getTime() + SHARE_LINK_TTL_DAYS.free * DAY_MS);
  const freeEndsIso = isoDay(freeEnds);
  const day = shortDay(invitation.date);
  const after = day !== '' && invitation.date > freeEndsIso;

  const paid = 'Pay once for this event. The link lasts a year, ends without the Occasio line, and you can change it whenever you like.';
  const warning = freeLeft && after ? ` The ${label} is on ${day}, after a free link would stop working.` : '';
  return {
    title: `Your ${label} invitation`,
    message: `${paid}${warning}`,
    buyLabel: price ? `Buy for ${price}` : 'Buy this invitation',
    buyDetail: 'One payment, not a subscription',
    freeDetail: freeLeft ? `The link works for ${SHARE_LINK_TTL_DAYS.free} days, until ${shortDay(freeEndsIso)}, and ends with the Occasio line` : null,
  };
}
