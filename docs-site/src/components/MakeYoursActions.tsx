'use client';

import { useEffect, useState } from 'react';
import { trackCardEvent } from '@/lib/cardEvents';
import { contact } from '@/lib/contact';
import { androidIntentLink, appInviteLink, playStoreLink, type MakeYoursAsk } from '@/lib/makeYours';

type Platform = 'android' | 'ios' | 'other';

export function platformOf(userAgent: string): Platform {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  return 'other';
}

/**
 * One clear way on for the phone in hand: on Android a single tap opens the app on this invitation or,
 * without it, the Play listing; on an iPhone the App Store, with the app's own link beside it; on a
 * computer both stores. The first draw shows both stores, so the page works before this runs.
 */
export function MakeYoursActions({ ask }: { ask: MakeYoursAsk }) {
  const [platform, setPlatform] = useState<Platform>('other');
  useEffect(() => {
    setPlatform(platformOf(navigator.userAgent));
  }, []);

  const counted = () => {
    if (ask.ref) trackCardEvent(ask.ref, 'store');
  };

  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      {platform === 'android' ? (
        <a href={androidIntentLink(ask)} onClick={counted} className="landing-btn-primary">
          Make yours in the app
        </a>
      ) : null}
      {platform === 'ios' ? (
        <>
          <a href={contact.appStore} onClick={counted} className="landing-btn-primary" target="_blank" rel="noopener noreferrer">
            Download on the App Store
          </a>
          <a href={appInviteLink(ask)} onClick={counted} className="landing-btn-secondary">
            I have the app
          </a>
        </>
      ) : null}
      {platform === 'other' ? (
        <>
          <a href={playStoreLink(ask)} onClick={counted} className="landing-btn-primary" target="_blank" rel="noopener noreferrer">
            Get it on Google Play
          </a>
          <a href={contact.appStore} onClick={counted} className="landing-btn-secondary" target="_blank" rel="noopener noreferrer">
            Download on the App Store
          </a>
        </>
      ) : null}
    </div>
  );
}
