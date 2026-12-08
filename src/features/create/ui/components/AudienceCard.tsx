import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, shadow, spacing, typography } from '../../../../shared/theme/tokens';
import { audienceArt } from '../../../../shared/ui/art/audienceArt';
import { AudiencePicture } from '../../../../shared/ui/AudiencePicture';
import { audienceTone } from '../../../../shared/ui/audienceStyle';
import type { Audience } from '../../domain/templateSchema';

const PRESS_SPRING = { damping: 20, stiffness: 520, mass: 0.6 };
/** A finger that starts scrolling within this time never counts as touching the tile. */
const PRESS_DELAY_MS = 80;

type Props = {
  audience: Audience;
  label: string;
  cue: string;
  /** Grid position — staggers the entrance. */
  index?: number;
  onPress: () => void;
};

export function AudienceCard({ audience, label, cue, index = 0, onPress }: Props) {
  const scale = useSharedValue(1);
  const [held, setHeld] = useState(false);
  const [burst, setBurst] = useState(0);
  const tone = audienceTone(audience);
  const { backdrop } = audienceArt(audience);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(120 + index * 70).springify().damping(14)}
      style={styles.slot}
    >
      <Pressable
        style={styles.fill}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${cue}`}
        accessibilityHint="Choose the moment next"
        unstable_pressDelay={PRESS_DELAY_MS}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.96, PRESS_SPRING);
          setHeld(true);
          setBurst((count) => count + 1);
        }}
        onPressOut={() => {
          scale.value = withSpring(1, PRESS_SPRING);
          setHeld(false);
        }}
      >
        <View style={[styles.shadowShell, { shadowColor: tone.tile }]}>
          <Animated.View
            style={[
              styles.card,
              { backgroundColor: backdrop, borderColor: held ? tone.tile : backdrop },
              cardStyle,
            ]}
          >
            <AudiencePicture audience={audience} index={index} leaning={held} burst={burst} />
            <View style={styles.body}>
              <Text style={styles.label} numberOfLines={1}>
                {label}
              </Text>
              <Text style={styles.cue} numberOfLines={2}>
                {cue}
              </Text>
            </View>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: {
    width: '48%',
  },
  // The row stretches both tiles to the taller one, so a one-line and a two-line cue still end level.
  fill: {
    flexGrow: 1,
  },
  shadowShell: {
    flexGrow: 1,
    borderRadius: radius.lg,
    ...shadow.card,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  card: {
    flexGrow: 1,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: spacing.sm + 2,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm + 2,
    gap: 3,
  },
  label: {
    fontSize: typography.sizeMd,
    lineHeight: typography.sizeMd * 1.25,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  cue: {
    fontSize: typography.sizeXs,
    lineHeight: typography.sizeXs * 1.35,
    fontWeight: typography.weightMedium,
    color: colors.inkSoft,
  },
});
