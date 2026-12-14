import { colors } from '../../../../shared/theme/tokens';
import type { TileArt } from '../../../../shared/ui/TilePicture';
import type { InvitationOccasion } from '../../domain/invitation';

/**
 * The painted picture for each kind of invitation, cut from the owner's sheet (340 x 340 px each).
 * Mehendi and sangeet are generated photographs on a pale ground, until paintings are made for them.
 * `backdrop` is the pale colour under that picture on the sheet, so tile and painting read as one piece.
 */
export const INVITE_ART: Record<InvitationOccasion, TileArt> = {
  wedding: {
    source: require('../../assets/invites/wedding.jpg'),
    backdrop: '#FEF0F0',
    mark: 'heart',
    markColor: colors.accent,
  },
  mehendi: {
    source: require('../../assets/invites/mehendi.jpg'),
    backdrop: '#F3F6E4',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
  sangeet: {
    source: require('../../assets/invites/sangeet.jpg'),
    backdrop: '#F8EDF9',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
  engagement: {
    source: require('../../assets/invites/engagement.jpg'),
    backdrop: '#FEF4EC',
    mark: 'heart',
    markColor: colors.accent,
  },
  anniversary: {
    source: require('../../assets/invites/anniversary.jpg'),
    backdrop: '#FEEEEF',
    mark: 'heart',
    markColor: colors.accent,
  },
  birthday: {
    source: require('../../assets/invites/birthday.jpg'),
    backdrop: '#FEF5E7',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
  baby_shower: {
    source: require('../../assets/invites/baby-shower.jpg'),
    backdrop: '#F0F4FD',
    mark: 'heart',
    markColor: colors.accent,
  },
  housewarming: {
    source: require('../../assets/invites/housewarming.jpg'),
    backdrop: '#FAF4EA',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
  graduation: {
    source: require('../../assets/invites/graduation.jpg'),
    backdrop: '#F5EFFC',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
  party: {
    source: require('../../assets/invites/party.jpg'),
    backdrop: '#FCECFB',
    mark: 'sparkle',
    markColor: colors.secondary,
  },
};
