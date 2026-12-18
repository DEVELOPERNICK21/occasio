import { contact } from './contact';

export type Platform = 'android' | 'ios' | 'other';

export function platformOf(userAgent: string): Platform {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  return 'other';
}

/**
 * Search and link-preview robots (Googlebot's phone sends "Android", WhatsApp and Facebook fetch a link
 * before it is shown). They read the page and its preview; sending them to a store would show a store
 * preview on every post that carries the link.
 */
const ROBOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|slack|discord|linkedin|pinterest|embedly|preview|lighthouse/i;

/** The tag a link carries (`/download?src=instagram`), so the Play Console shows which placement brought the install. */
export function cleanSource(value: string | string[] | undefined): string | null {
  const tag = ((Array.isArray(value) ? value[0] : value) ?? '').toLowerCase();
  return /^[a-z0-9_-]{1,24}$/.test(tag) ? tag : null;
}

export function downloadLinks(src: string | null): { ios: string; android: string } {
  const referrer = `utm_source=${src ?? 'download'}&utm_medium=smartlink`;
  return {
    // No country in the address, so each phone lands on its own storefront.
    ios: contact.appStoreAnywhere,
    android: `${contact.playStore}&referrer=${encodeURIComponent(referrer)}`,
  };
}

/** The store for the phone in hand, or null when the page itself should show (a computer, or a robot). */
export function downloadTarget(userAgent: string, src: string | null): string | null {
  if (ROBOT.test(userAgent)) return null;
  const links = downloadLinks(src);
  const platform = platformOf(userAgent);
  return platform === 'ios' ? links.ios : platform === 'android' ? links.android : null;
}
