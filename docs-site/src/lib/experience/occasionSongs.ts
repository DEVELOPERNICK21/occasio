import { effectForTemplateType, type ScreenEffectId } from '../occasionEffects';

export type Song = { file: string; loop: boolean };

/** The longer tracks are real songs and loop; the short ones are one-off chimes. */
const SONGS: Record<ScreenEffectId, Song> = {
  balloons: { file: '/sounds/balloons.mp3', loop: true },
  hearts: { file: '/sounds/hearts.mp3', loop: true },
  sparkles: { file: '/sounds/sparkles.mp3', loop: true },
  // The chimes for these moments only last a second, so they borrow a song that suits them.
  confetti: { file: '/sounds/balloons.mp3', loop: true },
  celebration: { file: '/sounds/sparkles.mp3', loop: true },
};

/** The instrumental for a wedding and the days around it (made for Occasio; see docs/recipient-experience.md). */
const WEDDING_SONG: Song = { file: '/sounds/wedding.mp3', loop: true };
const WEDDING_OCCASIONS: readonly string[] = ['wedding', 'engagement', 'anniversary', 'mehendi', 'sangeet'];

export function songFor(templateType: string): Song {
  if (templateType === 'wedding') return WEDDING_SONG;
  return SONGS[effectForTemplateType(templateType)];
}

/**
 * Which invitations play music once they are opened, given as the template type whose song they
 * play. A wedding and the days around it play the wedding instrumental, a birthday invitation the
 * birthday cards' song; the others stay quiet.
 */
export function invitationSongType(occasion: string): string | null {
  if (occasion === 'birthday') return 'birthday';
  return WEDDING_OCCASIONS.includes(occasion) ? 'wedding' : null;
}
