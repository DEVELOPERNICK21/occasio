'use client';

import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { trackCardEvent } from '@/lib/cardEvents';
import { startMusic } from '@/lib/experience/occasionMusic';
import { invitationSongType } from '@/lib/experience/occasionSongs';
import {
  OCCASION_INFO,
  calendarEntries,
  googleCalendarUrl,
  hostLineOf,
  invitationInitials,
  invitationTitle,
  type Invitation,
  type InvitationEvent,
  type Occasion,
} from '@/lib/invitation';
import type { InvitationTheme } from '@/lib/invitationTheme';
import type { RecipientCard } from '@/lib/recipientCard';
import { useBursts } from '../bursts';
import { haptic, prefersReducedMotion } from '../scroll';
import type { SceneContext } from './context';

/** Our drawing of the bride and groom (public/invitation), shown when a couple sends no photo. */
export const DEFAULT_COUPLE_PHOTO = '/invitation/couple-standing.webp';

/** At the functions before the wedding, our two are drawn as they are that day: sitting, dancing. */
const FUNCTION_COUPLE: Partial<Record<Occasion, string>> = {
  mehendi: '/invitation/couple-sitting.webp',
  sangeet: '/invitation/couple-dance.webp',
};

/** The state every scene shares: the entrance, the collected events and the effects. */
export function useInvitationState(
  card: RecipientCard & { invitation: Invitation },
  slug: string,
  theme: InvitationTheme,
) {
  const invitation = card.invitation;
  const { bursts, fire, fireFrom } = useBursts(theme.palette.confetti);
  const [opened, setOpened] = useState(false);
  const [gateGone, setGateGone] = useState(false);
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set());
  const [glow, setGlow] = useState(0);

  const entries = useMemo(() => calendarEntries(invitation), [invitation]);
  const total = entries.length;
  const photos = useMemo(() => (card.mediaUrls ?? []).filter(Boolean), [card.mediaUrls]);
  // The stack starts on the second photo and ends on the first, so the portrait is the last surprise.
  const stackPhotos = useMemo(
    () => (photos.length > 1 ? [...photos.slice(1), photos[0]!] : []),
    [photos],
  );
  // A couple's invitation sent without a photo still has a picture: ours, of the bride and groom.
  const defaultPhoto =
    photos.length === 0 && OCCASION_INFO[card.invitation.occasion].couple && card.invitation.design !== 'calendar'
      ? (FUNCTION_COUPLE[card.invitation.occasion] ?? DEFAULT_COUPLE_PHOTO)
      : null;

  const song = invitationSongType(invitation.occasion);
  const open = useCallback(() => {
    setOpened(true);
    // Started inside the tap that opens the entrance: a browser allows sound at no other moment.
    if (song) startMusic(song);
    trackCardEvent(slug, 'opened', card.isDemo);
  }, [card.isDemo, slug, song]);
  const gone = useCallback(() => setGateGone(true), []);
  const flash = useCallback(() => setGlow((count) => count + 1), []);

  const toggleToken = useCallback(
    (index: number, element: HTMLElement) => {
      const turningOn = !lit.has(index);
      setLit((current) => {
        const next = new Set(current);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
      });
      if (!turningOn) return;
      // A lamp lit in the temple throws embers off its flame; elsewhere a token gives a few sparks.
      const temple = theme.look === 'mandir';
      fireFrom(element, temple ? 'embers' : 'sparks');
      haptic(10);
      if (lit.size + 1 === total) {
        // Everything is collected: a toss of petals or confetti (embers in the temple) and a warm wash across the page.
        fireFrom(element, temple ? 'embers' : theme.family === 'regal' ? 'petals' : 'confetti', temple ? 1.8 : 1.5);
        setGlow((count) => count + 1);
      }
    },
    [fireFrom, lit, theme.family, theme.look, total],
  );

  const sendReply = useCallback(
    (pass: HTMLElement | null, answer: 'yes' | 'no') => {
      if (!pass) return;
      // The stamp lands a moment after the click; the confetti follows it.
      window.setTimeout(() => {
        const rect = pass.getBoundingClientRect();
        if (answer === 'yes') {
          const temple = theme.look === 'mandir';
          fire(rect.left + rect.width / 2, rect.top + Math.min(rect.height * 0.3, 220), temple ? 'embers' : 'confetti', temple ? 1.8 : 1.4);
          // In the temple a yes is a lamp lit for the couple: the page warms with it.
          if (temple) setGlow((count) => count + 1);
        }
      }, 380);
    },
    [fire, theme.look],
  );

  // Known only in the browser, so the server's page always links the file and Android swaps it after.
  const [android, setAndroid] = useState(false);
  useEffect(() => setAndroid(/android/i.test(navigator.userAgent)), []);
  const calendarLink = useCallback(
    (event?: InvitationEvent) =>
      android
        ? { href: googleCalendarUrl(invitation, event), target: '_blank', rel: 'noopener noreferrer' }
        : { href: `/api/v1/cards/${slug}/calendar` },
    [android, invitation, slug],
  );

  const goToReply = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('rsvp');
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const context: SceneContext = {
    card,
    slug,
    invitation,
    theme,
    title: invitationTitle(invitation),
    initials: invitationInitials(invitation),
    hostLine: hostLineOf(invitation),
    photos,
    defaultPhoto,
    stackPhotos,
    entries,
    hasReply: Boolean(invitation.rsvpWhatsapp),
    opened,
    gateGone,
    open,
    gone,
    lit,
    toggleToken,
    fire,
    fireFrom,
    sendReply,
    calendarLink,
    goToReply,
    flash,
  };

  return { context, bursts, glow };
}
