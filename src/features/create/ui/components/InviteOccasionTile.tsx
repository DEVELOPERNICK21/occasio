import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radius, shadow, spacing, typography } from '../../../../shared/theme/tokens';
import { Text } from '../../../../shared/ui/Text';
import { TilePicture } from '../../../../shared/ui/TilePicture';
import { OCCASION_INFO, type InvitationOccasion } from '../../domain/invitation';
import { INVITE_ART } from './inviteArt';

const PRESS_SPRING = { damping: 20, stiffness: 520, mass: 0.6 };
/** A finger that starts scrolling within this time never counts as touching the tile. */
const PRESS_DELAY_MS = 80;
/** The paintings are square. */
const SHAPE = 1;
/** A deep fade, so there is no line between the painting and the words. */
const FADE_HEIGHT = 36;

type Props = {
  occasion: InvitationOccasion;
  /** Grid position: staggers the entrance and the drift. */
  index: number;
  onPress: () => void;
};

/** One kind of invitation on the home screen: its painting, its name and one line about it. */
export function InviteOccasionTile({ occasion, index, onPress }: Props) {
  const info = OCCASION_INFO[occasion];
  const art = INVITE_ART[occasion];
  const scale = useSharedValue(1);
  const [held, setHeld] = useState(false);
  const [burst, setBurst] = useState(0);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View entering={FadeInDown.delay(80 + index * 60).springify().damping(14)} style={styles.slot}>
      <Pressable
        style={styles.fill}
        accessibilityRole="button"
        accessibilityLabel={`${info.label} invitation. ${info.blurb}`}
        unstable_pressDelay={PRESS_DELAY_MS}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.97, PRESS_SPRING);
          setHeld(true);
          setBurst((count) => count + 1);
        }}
        onPressOut={() => {
          scale.value = withSpring(1, PRESS_SPRING);
          setHeld(false);
        }}
      >
        {/* Two views because iOS drops a shadow from a view that clips its contents. */}
        <Animated.View style={[styles.shadowShell, { backgroundColor: art.backdrop }, pressStyle]}>
          <View style={[styles.card, { borderColor: held ? colors.accentSoft : colors.white }]}>
            <TilePicture
              art={art}
              id={`invite-${occasion}`}
              shape={SHAPE}
              fadeHeight={FADE_HEIGHT}
              index={index}
              // One slow breath on arriving, then still: eight endless ones slowed the scroll.
              breaths={1}
              leaning={held}
              burst={burst}
            />
            <View style={styles.body}>
              <Text style={styles.label} numberOfLines={1}>
                {info.label}
              </Text>
              <Text style={styles.blurb} numberOfLines={3}>
                {info.blurb}
              </Text>
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: {
    flexGrow: 1,
    flexBasis: '47%',
  },
  // The row stretches both tiles to the taller one, so a short and a long line still end level.
  fill: {
    flexGrow: 1,
  },
  shadowShell: {
    flexGrow: 1,
    borderRadius: radius.xl,
    ...shadow.card,
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  card: {
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: spacing.sm + 2,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  label: {
    fontSize: typography.sizeMd,
    lineHeight: typography.sizeMd * 1.25,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
    textAlign: 'center',
  },
  blurb: {
    fontSize: typography.sizeXs,
    lineHeight: typography.sizeXs * 1.4,
    color: colors.inkSoft,
    textAlign: 'center',
  },
});
