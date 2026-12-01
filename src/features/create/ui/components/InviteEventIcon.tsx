import { Image, StyleSheet, View } from 'react-native';
import { env } from '../../../../shared/config/env';
import {
  Cake,
  Flower2,
  Gem,
  GraduationCap,
  Lamp,
  Music,
  PartyPopper,
  Star,
  Sun,
  Trophy,
  Utensils,
  Wine,
  type LucideIcon,
} from '../../../../shared/ui/icons/lucide';
import { OCCASION_INFO, invitationArtUrl, type InvitationOccasion } from '../../domain/invitation';
import { EVENT_PICTURE, eventKind, type EventKind } from '../../domain/inviteJourney';

const ICON: Record<EventKind, LucideIcon> = {
  henna: Flower2,
  music: Music,
  turmeric: Sun,
  ring: Gem,
  puja: Lamp,
  ceremony: Star,
  drinks: Wine,
  dinner: Utensils,
  cake: Cake,
  games: Trophy,
  other: PartyPopper,
};

type Props = {
  title: string;
  occasion: InvitationOccasion;
  size: number;
  tint: string;
  wash: string;
};

/**
 * The small picture for a part of the day: the couple at the sangeet, the haldi or the dinner for a
 * wedding, engagement or anniversary (the pictures their pages use), an icon for everything else.
 */
export function InviteEventIcon({ title, occasion, size, tint, wash }: Props) {
  const kind = eventKind(title);
  const round = { width: size, height: size, borderRadius: size / 2, backgroundColor: wash };
  if (OCCASION_INFO[occasion].couple) {
    return (
      <View style={[styles.round, round]}>
        <Image
          source={{ uri: invitationArtUrl(env.shareBaseUrl, EVENT_PICTURE[kind]) }}
          style={{ width: size * 0.9, height: size * 0.9 }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </View>
    );
  }
  const Icon = occasion === 'graduation' && kind === 'puja' ? GraduationCap : ICON[kind];
  return (
    <View style={[styles.round, round]}>
      <Icon size={size * 0.5} color={tint} strokeWidth={2} absoluteStrokeWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
