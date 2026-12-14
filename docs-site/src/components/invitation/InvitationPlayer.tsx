'use client';

import { useMemo, useRef, type ComponentType, type CSSProperties } from 'react';
import { preload } from 'react-dom';
import { ReportCardLink } from '@/components/ReportCardLink';
import { invitationSongType } from '@/lib/experience/occasionSongs';
import { OCCASION_INFO, type Invitation } from '@/lib/invitation';
import { themeFor, themeVars, type Look } from '@/lib/invitationTheme';
import type { RecipientCard } from '@/lib/recipientCard';
import { BurstLayer } from './bursts';
import { ScrollGuide } from './ScrollGuide';
import { useReveal } from './scroll';
import { SoundSwitch } from './SoundSwitch';
import { BaraatScene } from './scenes/baraat/BaraatScene';
import { GardenScene } from './scenes/garden/GardenScene';
import { MandirScene } from './scenes/mandir/MandirScene';
import { PalaceScene } from './scenes/palace/PalaceScene';
import { PreWeddingScene } from './scenes/prewedding/PreWeddingScene';
import { PartyScene } from './scenes/PartyScene';
import { SaveTheDateScene } from './scenes/savedate/SaveTheDateScene';
import type { SceneContext } from './scenes/context';
import { useInvitationState } from './scenes/useInvitationState';
import { ThemeContext } from './theme';
import styles from './invitation.module.css';

type Props = { card: RecipientCard & { invitation: Invitation }; slug: string };

/** Which scene tells each look's story. Each owns its entrance, its art and the order of its page. */
const SCENES: Record<Look, ComponentType<{ ctx: SceneContext }>> = {
  party: PartyScene,
  regal: BaraatScene,
  sage: GardenScene,
  palace: PalaceScene,
  mandir: MandirScene,
  calendar: SaveTheDateScene,
  mehendi: PreWeddingScene,
  sangeet: PreWeddingScene,
};

/**
 * The big picture on each look's first screen. A stylesheet names it, so a phone would only learn of it
 * after the styles had arrived; asking for it with the page gets the entrance on screen sooner.
 */
const FIRST_PICTURE: Partial<Record<Look, string>> = {
  regal: '/invitation/baraat-road.webp',
  mehendi: '/invitation/mehendi-courtyard.webp',
  sangeet: '/invitation/sangeet-stage.webp',
  sage: '/invitation/garden-gate.webp',
  palace: '/invitation/palace-gate.webp',
  mandir: '/invitation/mandir-gate-wall.webp',
  calendar: '/invitation/std-frame.webp',
};

/**
 * An invitation as an experience rather than a page. The player owns what every look shares: the
 * theme, the game state, the confetti and the report link. The scene it picks (`SCENES`) is the
 * story: the entrance you open yourself and everything that happens as you scroll.
 *
 * One link for every guest; nothing a guest does is stored. The reply is a WhatsApp message.
 */
export function InvitationPlayer({ card, slug }: Props) {
  const invitation = card.invitation;
  const theme = useMemo(
    () => themeFor(invitation.occasion, invitation.design),
    [invitation.occasion, invitation.design],
  );
  const { context, bursts, glow } = useInvitationState(card, slug, theme);
  const root = useRef<HTMLDivElement>(null);

  useReveal(root);

  const firstPicture = FIRST_PICTURE[theme.look];
  if (firstPicture) preload(firstPicture, { as: 'image', fetchPriority: 'high' });

  const Scene = SCENES[theme.look];
  // Save the date is one short card; every other invitation is read by scrolling, once its entrance has gone.
  const guided = context.gateGone && theme.look !== 'calendar';

  return (
    <ThemeContext.Provider value={theme}>
      <div
        ref={root}
        className={styles.root}
        data-family={theme.family}
        data-look={theme.look}
        data-opened={context.opened ? '' : undefined}
        data-guide={guided ? '' : undefined}
        style={themeVars(theme.palette) as CSSProperties}
      >
        <Scene ctx={context} />
        {glow > 0 ? <div key={glow} className={styles.glow} aria-hidden /> : null}
        <BurstLayer bursts={bursts} />
        {invitationSongType(invitation.occasion) ? <SoundSwitch /> : null}
        {guided ? <ScrollGuide couple={OCCASION_INFO[invitation.occasion].couple} /> : null}
        {/* Save the date is one screen with no footer, so its report links sit in the corner; every other look has them in its footer. */}
        {theme.look === 'calendar' ? <ReportCardLink slug={slug} /> : null}
      </div>
    </ThemeContext.Provider>
  );
}
