import { Cormorant_Garamond, Pinyon_Script } from 'next/font/google';

/**
 * The temple's lettering: a high-contrast serif for the names and headings, the way a printed wedding
 * card sets them, and a calligraphic script for "weds" and the small asides. Only this design uses
 * them, so they are not preloaded on every page.
 */
const serif = Cormorant_Garamond({
  variable: '--md-serif',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  preload: false,
});

const script = Pinyon_Script({
  variable: '--md-script',
  subsets: ['latin'],
  weight: '400',
  preload: false,
});

export const mandirFonts = `${serif.variable} ${script.variable}`;
