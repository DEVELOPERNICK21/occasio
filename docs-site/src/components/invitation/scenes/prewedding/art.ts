/**
 * The pictures of the mehendi and sangeet invitations, in `public/invitation/` (see
 * docs/recipient-experience.md > Photographs). `backdrop` is the place; `piece` is the thing a guest
 * plays with to get in, cut out on a transparent square.
 */
export const PREWEDDING_ART = {
  mehendi: {
    backdrop: '/invitation/mehendi-courtyard.webp',
    piece: '/invitation/mehendi-hands.webp',
  },
  sangeet: {
    backdrop: '/invitation/sangeet-stage.webp',
    piece: '/invitation/sangeet-dhol.webp',
  },
} as const;
