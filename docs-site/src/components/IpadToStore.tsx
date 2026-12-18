'use client';

import { useEffect } from 'react';

/**
 * An iPad asks for the computer's page, so the server cannot tell it from a Mac. A Mac-like browser with a
 * touch screen is an iPad: send it on to the App Store once the page is up.
 */
export function IpadToStore({ href }: { href: string }) {
  useEffect(() => {
    if (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) window.location.replace(href);
  }, [href]);
  return null;
}
