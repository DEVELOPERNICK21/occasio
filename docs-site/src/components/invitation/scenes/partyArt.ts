import type { Occasion } from '@/lib/invitation';
import type { EventKind } from '@/lib/invitationTheme';

const at = (file: string) => `/invitation/${file}.webp`;

/**
 * Pictures the party look shares, in `public/invitation/`. Cut one by one from the two sticker sheets
 * the owner made on 4 Dec 2026 (see docs/recipient-experience.md > Photographs).
 */
export const PARTY_ART = {
  balloons: at('party-balloons'),
  bunchGold: at('party-bunch-gold'),
  heart: at('party-heart'),
  star: at('party-star'),
  hatGold: at('party-hat-gold'),
  hatStripe: at('party-hat-stripe'),
  popper: at('party-popper'),
  cake: at('party-cake'),
  gifts: at('party-gifts'),
  cupcake: at('party-cupcake'),
  bunting: at('party-bunting'),
  jar: at('party-jar'),
  lanterns: at('party-lanterns'),
} as const;

/**
 * The small picture on each event card (lib/invitationTheme.ts `eventKind`): the cake for the cake, a
 * popper for music, gifts for games, lanterns for dinner, a cupcake for tea and drinks, and flowers
 * with fairy lights for a puja or any ceremony.
 */
export const PARTY_EVENT_ART: Record<EventKind, string> = {
  music: PARTY_ART.popper,
  games: PARTY_ART.gifts,
  cake: PARTY_ART.cake,
  dinner: PARTY_ART.lanterns,
  drinks: PARTY_ART.cupcake,
  puja: PARTY_ART.jar,
  ceremony: PARTY_ART.jar,
  henna: PARTY_ART.jar,
  turmeric: PARTY_ART.jar,
  ring: PARTY_ART.jar,
  other: PARTY_ART.star,
};

/**
 * The picture in the hero frame when the host sends no photo. A birthday keeps the monogram of the
 * name, which is more theirs than any picture.
 */
export const OCCASION_ART: Partial<Record<Occasion, string>> = {
  baby_shower: at('occasion-baby-shower'),
  housewarming: at('occasion-housewarming'),
  graduation: at('occasion-graduation'),
  party: at('occasion-party'),
};
