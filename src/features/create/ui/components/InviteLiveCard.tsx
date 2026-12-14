import { useEffect, useRef } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInRight, ZoomIn } from 'react-native-reanimated';
import { env } from '../../../../shared/config/env';
import { triggerSuccessHaptic, triggerTabHaptic } from '../../../../shared/platform/haptics';
import { inviteArt, radius, spacing, typography, type InviteArtPalette } from '../../../../shared/theme/tokens';
import { Flower2, Sparkles } from '../../../../shared/ui/icons/lucide';
import { Pip } from '../../../../shared/ui/Pip';
import { Text } from '../../../../shared/ui/Text';
import {
  INVOCATION_LINES,
  OCCASION_INFO,
  defaultHostLine,
  invitationArtUrl,
  invitationTitle,
  isSaveTheDate,
  isWeddingFunction,
  offersDesigns,
  type InvitationDraft,
} from '../../domain/invitation';
import { calendarPage, countdownLine, daysToGo, detailsPieces, touchesAdded } from '../../domain/inviteJourney';
import { InviteEventIcon } from './InviteEventIcon';

type Props = {
  invitation: InvitationDraft;
  /** The note for guests, which counts as a touch once written. */
  note?: string;
};

/** The design's colours; a mehendi and a sangeet have their own, and every other occasion the party look. */
export function paletteFor(invitation: Pick<InvitationDraft, 'occasion' | 'design'>): InviteArtPalette {
  if (isWeddingFunction(invitation.occasion)) return inviteArt[invitation.occasion];
  return offersDesigns(invitation.occasion) ? inviteArt[invitation.design] : inviteArt.party;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

/** Where a missing piece goes: a dashed space with its name, until the host fills it in. */
function Slot({ label, art }: { label: string; art: InviteArtPalette }) {
  return (
    <View style={[styles.slot, { borderColor: art.accent }]}>
      <Text style={[styles.slotText, { color: art.accent }]}>{label}</Text>
    </View>
  );
}

/**
 * The invitation, small, at the top of each step: it fills in as the host answers, a flower blooms
 * for each piece in place, and the couple rides in once they are named. A light tap of the phone
 * marks each new piece and a firmer one the moment the last of them is there.
 */
export function InviteLiveCard({ invitation, note = '' }: Props) {
  const art = paletteFor(invitation);
  const info = OCCASION_INFO[invitation.occasion];
  const brief = isSaveTheDate(invitation);
  const pieces = detailsPieces(invitation);
  const done = pieces.filter((piece) => piece.done).length;
  const touches = touchesAdded(invitation, note);
  const title = invitationTitle(invitation);
  const page = calendarPage(invitation.date);
  const countdown = countdownLine(daysToGo(invitation.date, new Date()));
  const events = brief ? [] : invitation.events.filter((event) => event.title.trim());
  const named = pieces[0]!.done;
  const one = invitation.nameOne.trim();
  const two = invitation.nameTwo.trim();
  const typing = one !== '' || two !== '';

  // Feel each new piece land; nothing on the first draw, so opening a step is quiet.
  const seen = useRef({ done, touches, events: events.length });
  useEffect(() => {
    const before = seen.current;
    if (done > before.done && done === pieces.length) triggerSuccessHaptic();
    else if (done > before.done || touches > before.touches || events.length > before.events) triggerTabHaptic();
    seen.current = { done, touches, events: events.length };
  }, [done, touches, events.length, pieces.length]);

  // The blessing is written in Devanagari and stays as it is; every other opening line is set in capitals.
  const blessed = invitation.blessing !== 'none' && !brief;
  const kicker =
    invitation.blessing !== 'none' && !brief
      ? INVOCATION_LINES[invitation.blessing]
      : (brief ? 'Save the date' : invitation.hostLine.trim() || defaultHostLine(invitation.occasion)).toUpperCase();

  return (
    <View
      style={[styles.card, { backgroundColor: art.paper, borderColor: art.soft }]}
      accessible
      accessibilityLabel={`Your invitation so far. ${done} of ${pieces.length} pieces in place.`}
    >
      <View style={[styles.rule, { borderColor: art.accent }]} pointerEvents="none" />

      {named && info.couple ? (
        <Animated.View entering={SlideInRight.duration(900)} style={styles.ride} pointerEvents="none">
          <Image source={{ uri: invitationArtUrl(env.shareBaseUrl, 'std-couple') }} style={styles.rideImage} resizeMode="contain" />
        </Animated.View>
      ) : null}
      {named && !info.couple ? (
        <Animated.View entering={ZoomIn.springify()} style={styles.pip} pointerEvents="none">
          <Pip mood="joy" size={46} />
        </Animated.View>
      ) : null}

      <Text style={[styles.kicker, blessed && styles.blessing, { color: art.accent }]} numberOfLines={1}>
        {kicker}
      </Text>

      <View style={styles.namesRow}>
        {named ? (
          <Animated.Text key="names" entering={FadeIn.duration(320)} style={[styles.names, { color: art.ink }]} numberOfLines={2}>
            {title}
          </Animated.Text>
        ) : typing ? (
          // Each letter shows on the card as it is typed; the second name keeps its place until it comes.
          <Text style={[styles.names, styles.namesTyping, { color: art.ink }]} numberOfLines={2}>
            {info.couple ? `${one || '…'} & ${two || '…'}` : one}
          </Text>
        ) : (
          <Slot label={info.couple ? 'Your names' : 'The name'} art={art} />
        )}
      </View>
      {invitation.tagline.trim() && !brief ? (
        <Text style={[styles.tagline, { color: art.ink }]} numberOfLines={1}>
          {invitation.tagline.trim()}
        </Text>
      ) : null}

      <View style={styles.ornament}>
        <View style={[styles.line, { backgroundColor: art.accent }]} />
        <Sparkles size={12} color={art.accent} strokeWidth={2} absoluteStrokeWidth />
        <View style={[styles.line, { backgroundColor: art.accent }]} />
      </View>

      <View style={styles.dayRow}>
        {page ? (
          <Animated.View key={invitation.date} entering={ZoomIn.springify()} style={styles.dayIn}>
            <Text style={[styles.day, { color: art.ink }]}>{`${page.weekday}, ${page.day} ${page.month} ${page.year}`}</Text>
            {countdown ? (
              <View style={[styles.countdown, { backgroundColor: art.soft }]}>
                <Text style={[styles.countdownText, { color: art.ink }]}>{countdown}</Text>
              </View>
            ) : null}
          </Animated.View>
        ) : (
          <Slot label="The day" art={art} />
        )}
      </View>

      <View style={styles.placeRow}>
        {pieces[2]!.done ? (
          <Animated.Text key="place" entering={FadeIn.duration(320)} style={[styles.place, { color: art.ink }]} numberOfLines={1}>
            {[invitation.venueName.trim(), brief ? '' : invitation.venueAddress.trim()].filter(Boolean).join(', ')}
          </Animated.Text>
        ) : (
          <Slot label={brief ? 'The town' : 'The venue'} art={art} />
        )}
      </View>

      {events.length > 0 ? (
        <View style={styles.events}>
          {events.map((event, index) => (
            <Animated.View key={`${index}-${event.title}`} entering={ZoomIn.springify()}>
              <InviteEventIcon title={event.title} occasion={invitation.occasion} size={30} tint={art.ink} wash={art.soft} />
            </Animated.View>
          ))}
        </View>
      ) : null}

      <View style={[styles.meter, { borderTopColor: art.soft }]}>
        <View style={styles.blooms}>
          {pieces.map((piece) =>
            piece.done ? (
              <Animated.View key={`${piece.id}-on`} entering={ZoomIn.springify()}>
                <Flower2 size={18} color={art.accent} fill={art.soft} strokeWidth={2} absoluteStrokeWidth />
              </Animated.View>
            ) : (
              <Flower2 key={`${piece.id}-off`} size={18} color={art.soft} strokeWidth={2} absoluteStrokeWidth />
            ),
          )}
          <Text style={[styles.meterText, { color: art.ink }]}>
            {done === pieces.length ? 'All in place' : `${done} of ${pieces.length} in place`}
          </Text>
        </View>
        {touches > 0 ? (
          <Animated.View key={`touches-${touches}`} entering={ZoomIn.springify()} style={styles.touches}>
            <Sparkles size={14} color={art.accent} strokeWidth={2} absoluteStrokeWidth />
            <Text style={[styles.meterText, { color: art.ink }]}>{touches === 1 ? '1 touch' : `${touches} touches`}</Text>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.sm,
    paddingTop: spacing.md + spacing.xs,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    gap: 6,
  },
  rule: {
    ...StyleSheet.absoluteFill,
    margin: 6,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    opacity: 0.6,
  },
  ride: {
    position: 'absolute',
    right: 2,
    bottom: 4,
    width: 76,
    height: 76,
  },
  rideImage: {
    width: '100%',
    height: '100%',
  },
  pip: {
    position: 'absolute',
    right: 10,
    bottom: 8,
  },
  kicker: {
    fontSize: 10,
    letterSpacing: 1.6,
    fontWeight: typography.weightSemibold,
    textAlign: 'center',
    maxWidth: '86%',
  },
  // Spacing letters apart breaks the joined Devanagari letters, so the blessing keeps its own shape.
  blessing: {
    fontSize: typography.sizeSm,
    letterSpacing: 0,
  },
  namesRow: {
    minHeight: 40,
    justifyContent: 'center',
    maxWidth: '86%',
  },
  names: {
    fontFamily: SERIF,
    fontStyle: 'italic',
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
  },
  namesTyping: {
    opacity: 0.6,
  },
  tagline: {
    fontFamily: SERIF,
    fontStyle: 'italic',
    fontSize: typography.sizeSm,
    opacity: 0.8,
  },
  slot: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.full,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
    opacity: 0.75,
  },
  slotText: {
    fontSize: typography.sizeSm,
  },
  ornament: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  line: {
    width: 44,
    height: StyleSheet.hairlineWidth * 2,
    opacity: 0.7,
  },
  dayRow: {
    minHeight: 28,
    justifyContent: 'center',
  },
  dayIn: {
    alignItems: 'center',
    gap: 6,
  },
  day: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  countdown: {
    borderRadius: radius.full,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  countdownText: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
  },
  placeRow: {
    minHeight: 24,
    justifyContent: 'center',
    maxWidth: '76%',
  },
  place: {
    fontSize: typography.sizeSm,
    textAlign: 'center',
  },
  events: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
    maxWidth: '76%',
  },
  meter: {
    alignSelf: 'stretch',
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    // The couple, or Pip, rides in over the right-hand end of this row.
    paddingRight: 72,
  },
  blooms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meterText: {
    marginLeft: 4,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
  },
  touches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});
