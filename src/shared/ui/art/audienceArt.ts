import type { ImageSourcePropType } from 'react-native';
import { colors } from '../../theme/tokens';

/**
 * The painted picture for each "who is it for" choice, cut from one sheet (440 x 400 px each).
 * `backdrop` is that picture's own background colour, so the words under it read as one piece with it.
 * Keyed by the audience id (a string), like `audienceStyle`.
 */
export type AudienceArt = {
  source: ImageSourcePropType;
  backdrop: string;
  /** What rises on touch, matching the little marks painted in the picture. */
  mark: 'heart' | 'sparkle';
  markColor: string;
};

const FALLBACK = 'someone_special';

const ART: Record<string, AudienceArt> = {
  someone_special: {
    source: require('./audience/someone-special.jpg'),
    backdrop: '#DECBEF',
    mark: 'heart',
    markColor: '#6C57A8',
  },
  mom: { source: require('./audience/mom.jpg'), backdrop: '#FDD6DE', mark: 'heart', markColor: colors.accent },
  dad: { source: require('./audience/dad.jpg'), backdrop: '#DDEEE3', mark: 'sparkle', markColor: colors.secondary },
  friend: {
    source: require('./audience/friend.jpg'),
    backdrop: '#FFE2B8',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
  partner: { source: require('./audience/partner.jpg'), backdrop: '#FDD9DA', mark: 'heart', markColor: colors.accent },
  family: { source: require('./audience/family.jpg'), backdrop: '#E3E9D4', mark: 'heart', markColor: colors.accent },
};

export function audienceArt(audience: string): AudienceArt {
  return ART[audience] ?? ART[FALLBACK]!;
}
