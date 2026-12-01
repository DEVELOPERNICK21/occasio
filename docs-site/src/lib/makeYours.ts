import { contact } from './contact';
import { DESIGNS, OCCASIONS, OCCASION_INFO, type InvitationDesign, type Occasion } from './invitation';

/**
 * The "make one like this" page a guest reaches from the end of an invitation. Everything it reads
 * from the address is checked against the known lists, so the page can only ever offer a real
 * occasion and design.
 */
export type MakeYoursAsk = {
  occasion: Occasion;
  design: InvitationDesign | null;
  /** The invitation the guest came from, for the anonymous funnel count. */
  ref: string | null;
};

const SLUG = /^[A-Za-z0-9-]{6,32}$/;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export function readMakeYoursAsk(params: Record<string, string | string[] | undefined>): MakeYoursAsk {
  const occasion = OCCASIONS.find((item) => item === first(params.occasion)) ?? 'wedding';
  const design = DESIGNS.find((item) => item === first(params.design)) ?? null;
  const ref = first(params.ref);
  return {
    occasion,
    design: design && OCCASION_INFO[occasion].couple ? design : null,
    ref: SLUG.test(ref) ? ref : null,
  };
}

/** The app's own link: it starts this invitation (`src/features/widgets/domain/widgetLinks.ts`). */
export function appInviteLink(ask: MakeYoursAsk): string {
  return `occasio://invite/new?occasion=${ask.occasion}${ask.design ? `&design=${ask.design}` : ''}`;
}

/** The Play listing, tagged so the Play Console shows how many installs came from guests. */
export function playStoreLink(ask: MakeYoursAsk): string {
  const referrer = `utm_source=invitation&utm_medium=guest&utm_campaign=${ask.occasion}`;
  return `${contact.playStore}&referrer=${encodeURIComponent(referrer)}`;
}

/**
 * On Android one tap opens the app on this invitation when it is installed, and the Play listing
 * when it is not.
 */
export function androidIntentLink(ask: MakeYoursAsk): string {
  const path = appInviteLink(ask).replace(/^occasio:\/\//, '');
  return `intent://${path}#Intent;scheme=occasio;package=com.occasio.greetings;S.browser_fallback_url=${encodeURIComponent(
    playStoreLink(ask),
  )};end`;
}

/** The live sample of the same look, to see it again. */
export function demoLink(ask: MakeYoursAsk): string {
  return `/c/demo-invite-${ask.occasion}${ask.design ? `-${ask.design}` : ''}-example`;
}
