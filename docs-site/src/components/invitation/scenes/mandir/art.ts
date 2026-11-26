/**
 * The temple's pictures, in `public/invitation/`. Generated for Occasio as one set in one style
 * (see docs/recipient-experience.md > Photographs), then cut into the layers the page moves: the gate
 * photograph is split into the wall (doorway left open), the two door leaves and the toran that hangs
 * in front of them; the cloth ends and the knot are separate so the guest can tie them.
 */
const at = (file: string) => `/invitation/mandir-${file}.webp`;

export const MANDIR_ART = {
  wall: at('gate-wall'),
  leafLeft: at('gate-leaf-left'),
  leafRight: at('gate-leaf-right'),
  toran: at('gate-toran'),
  bell: at('bell'),
  aisle: at('aisle'),
  kalash: at('kalash'),
  chunri: at('chunri'),
  uparna: at('uparna'),
  knot: at('knot'),
  /** Photographs of a wedding (hands, the kalash, a betel leaf; no faces), across the page between parts. */
  photoKalash: at('photo-kalash'),
  photoHands: at('photo-hands'),
} as const;
