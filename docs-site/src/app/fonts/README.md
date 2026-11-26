# Site fonts

Kept in the project so the build never fetches them. `next/font/google` in Next 15 crashes when Google
Fonts answers with a font address that has no file extension (`…/l/font?kit=…`),
which it began doing at random on 26 Nov 2026 (first for Cormorant Garamond on Vercel, then for Plus
Jakarta Sans), so a build could fail with no change to the code. Next 16 handles it; Next 15 does not.

Latin only, as before (`subsets: ['latin']`): the site has no Latin Extended text, and anything outside
the set falls back to the phone's own fonts, as it did.

| File | Font | Weights | Source |
|---|---|---|---|
| `plus-jakarta-sans.woff2` | Plus Jakarta Sans (variable) | 500 to 700 | Google Fonts, v12 |
| `fraunces.woff2`, `fraunces-italic.woff2` | Fraunces (variable) | 400 to 700 | Google Fonts, v38 |
| `caveat.woff2` | Caveat (variable) | 500 to 700 | Google Fonts, v23 |
| `inter.woff2` | Inter (variable) | 100 to 900 | Google Fonts, v20 |
| `ibm-plex-mono-400.woff2`, `ibm-plex-mono-500.woff2` | IBM Plex Mono | 400, 500 | Google Fonts, v23 |

All are published on Google Fonts under the SIL Open Font License 1.1 (https://openfontlicense.org):
free to use, embed and bundle, including commercially. Each file carries its own copyright notice and
license; keep the files unmodified. The temple design's own two fonts are in
`components/invitation/scenes/mandir/fonts/`.
