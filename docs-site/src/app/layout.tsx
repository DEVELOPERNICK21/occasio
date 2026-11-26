import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/*
 * The fonts are in the project (./fonts, see its README), not fetched from Google at build time:
 * Google Fonts began answering with addresses Next 15 cannot read, which failed the build at random.
 */
const display = localFont({
  variable: "--font-display",
  src: "./fonts/plus-jakarta-sans.woff2",
  weight: "500 700",
  display: "swap",
});

const displaySerif = localFont({
  variable: "--font-display-serif",
  src: [
    { path: "./fonts/fraunces.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "400 700", style: "italic" },
  ],
  display: "swap",
});

/** Warm handwritten accent for messages, captions, revealed words */
const handwriting = localFont({
  variable: "--font-hand",
  src: "./fonts/caveat.woff2",
  weight: "500 700",
  display: "swap",
});

const body = localFont({
  variable: "--font-body",
  src: "./fonts/inter.woff2",
  weight: "100 900",
  display: "swap",
});

const mono = localFont({
  variable: "--font-mono",
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Occasio",
    template: "%s · Occasio",
  },
  description: "Personalized digital wishes, sent on the right day.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${displaySerif.variable} ${handwriting.variable} ${body.variable} ${mono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
