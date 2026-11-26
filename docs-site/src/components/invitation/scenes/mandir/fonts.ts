import localFont from 'next/font/local';

/**
 * The temple's lettering: a high-contrast serif for the names and headings, the way a printed wedding
 * card sets them, and a calligraphic script for "weds" and the small asides. Only this design uses
 * them, so they are not preloaded on every page.
 *
 * The files are in the project (`fonts/`, see its README) rather than fetched from Google at build
 * time, which failed on Vercel for these two families.
 */
const serif = localFont({
  variable: '--md-serif',
  src: [
    { path: './fonts/cormorant-garamond.woff2', weight: '300 700', style: 'normal' },
    { path: './fonts/cormorant-garamond-italic.woff2', weight: '300 700', style: 'italic' },
  ],
  display: 'swap',
  preload: false,
});

const script = localFont({
  variable: '--md-script',
  src: './fonts/pinyon-script.woff2',
  weight: '400',
  display: 'swap',
  preload: false,
});

export const mandirFonts = `${serif.variable} ${script.variable}`;
