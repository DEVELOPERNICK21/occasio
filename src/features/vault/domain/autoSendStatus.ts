/**
 * Whether Occasio sends cards by itself yet: auto-send on the day, and delivery on WhatsApp or by
 * email after the person approves. All of it runs on the Cloud Functions, which are not deployed
 * (docs/production-readiness.md), so until then the app shows it as coming soon: nothing can be
 * armed, no consent switch can be turned on, and no screen promises it. Set this to true in the
 * release that deploys them; every screen reads it from here.
 */
export const AUTO_SEND_LIVE = false;

/** The small label beside a feature that is on its way. */
export const COMING_SOON = 'Coming soon';

/** Under an auto-send switch while it is coming. */
export const AUTO_SEND_SOON_NOTE =
  'Coming soon: Occasio will get their card ready on the day and send it once you approve. Until then you send each card yourself.';

/** Under a WhatsApp or email delivery switch while it is coming. */
export const DELIVERY_SOON_NOTE =
  'Coming soon: Occasio will send the card here for you, once you approve it. Until then you share the link yourself.';

/** What a tap on a switch that is coming says. */
export const SOON_REASON = 'This is coming soon. Saving the person and sending cards yourself work today.';
