import type { EventKind } from '@/lib/invitationTheme';

const at = (file: string) => `/invitation/${file}.webp`;

/** Pictures the ceremony designs share, in `public/invitation/` (see docs/recipient-experience.md > Photographs). */
export const CEREMONY_ART = {
  /** The two of them on a scooter, transparent (made by the owner from our prompt, 30 Nov 2026). */
  couple: at('std-couple'),
  /** From the owner's sheet in the same style (30 Nov 2026), each cut out on its own. */
  marigoldCluster: at('marigold-cluster'),
  marigoldString: at('marigold-string'),
  signpost: at('signpost'),
  /** The designs' own photographs, used again for the venue card and the farewell. */
  baraatCar: at('baraat-car'),
  gardenFountain: at('garden-fountain'),
  gardenGate: at('garden-gate'),
  palaceGate: at('palace-gate'),
} as const;

/**
 * The picture for each kind of celebration (lib/invitationTheme.ts `eventKind`), from the same sheet:
 * the two of them sitting for the mehendi, dancing at the sangeet, the proposal for an engagement,
 * the mandap for the wedding itself, a toast for drinks; standing together for the rest.
 */
export const EVENT_ART: Record<EventKind, string> = {
  henna: at('couple-sitting'),
  music: at('couple-dance'),
  turmeric: at('couple-cheer'),
  ring: at('couple-proposal'),
  puja: at('mandap'),
  ceremony: at('mandap'),
  drinks: at('couple-toast'),
  dinner: at('couple-standing'),
  cake: at('couple-cheer'),
  games: at('couple-cheer'),
  other: at('couple-standing'),
};
