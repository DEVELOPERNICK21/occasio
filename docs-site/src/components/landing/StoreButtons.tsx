'use client';

import { useEffect, useState } from 'react';
import { platformOf } from '@/components/MakeYoursActions';

/** Which phone is in hand, once the page has started. Until then, as on a computer. */
export function usePlatform() {
  const [platform, setPlatform] = useState<ReturnType<typeof platformOf>>('other');
  useEffect(() => {
    setPlatform(platformOf(navigator.userAgent));
  }, []);
  return platform;
}

/** The one store for the phone in hand; both on a computer. */
export function StoreButtons({ playStore, appStore }: { playStore: string; appStore: string }) {
  const platform = usePlatform();
  return (
    <>
      {platform !== 'ios' ? (
        <a className="landing-btn-primary" href={playStore} target="_blank" rel="noopener noreferrer">
          {platform === 'android' ? 'Make yours on Google Play' : 'Get it on Google Play'}
        </a>
      ) : null}
      {platform !== 'android' ? (
        <a className="landing-btn-primary" href={appStore} target="_blank" rel="noopener noreferrer">
          {platform === 'ios' ? 'Make yours on the App Store' : 'Download on the App Store'}
        </a>
      ) : null}
    </>
  );
}

/** The header's way to the app: straight to the store on a phone, to both buttons on a computer. */
export function HeaderAppLink({ playStore, appStore }: { playStore: string; appStore: string }) {
  const platform = usePlatform();
  const href = platform === 'android' ? playStore : platform === 'ios' ? appStore : '/#get';
  return (
    <a
      href={href}
      {...(platform === 'other' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
    >
      Get the app
    </a>
  );
}
