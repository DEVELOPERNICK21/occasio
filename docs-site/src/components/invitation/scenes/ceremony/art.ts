import type { EventKind } from '@/lib/invitationTheme';

const at = (file: string) => `/invitation/${file}.webp`;

/** Pictures the ceremony designs share, in `public/invitation/` (see docs/recipient-experience.md > Photographs). */
export const CEREMONY_ART = {
  /** The two of them on a scooter, transparent (made by the owner from our prompt, 30 Nov 2026). */
  couple: at('std-couple'),
  /** From the owner's sheet in the same style (30 Nov 2026), each cut out on its own. */
  marigoldCluster: at('marigold-cluster'),
  marigoldString: at('marigold-string'),
  /** The designs' own photographs, used again for the venue card and the farewell. */
  baraatRoad: at('baraat-road'),
  gardenFountain: at('garden-fountain'),
  gardenGate: at('garden-gate'),
  palaceGate: at('palace-gate'),
} as const;

/**
 * The photograph for each kind of celebration (lib/invitationTheme.ts `eventKind`) on the cards of
 * Baraat road, Garden doors and Pink City palace, and the part of it to keep when it is cropped.
 */
export const EVENT_PHOTO: Record<EventKind, { src: string; focus: string }> = {
  henna: { src: at('mehendi-courtyard'), focus: '50% 76%' },
  music: { src: at('event-sangeet'), focus: '50% 58%' },
  turmeric: { src: at('event-haldi'), focus: '50% 55%' },
  ring: { src: at('event-reception'), focus: '50% 45%' },
  puja: { src: at('mandir-aisle'), focus: '50% 48%' },
  ceremony: { src: at('mandir-aisle'), focus: '50% 48%' },
  drinks: { src: at('event-reception'), focus: '50% 45%' },
  dinner: { src: at('event-reception'), focus: '50% 70%' },
  cake: { src: at('event-reception'), focus: '50% 45%' },
  games: { src: at('event-reception'), focus: '50% 45%' },
  other: { src: at('event-reception'), focus: '50% 45%' },
};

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
