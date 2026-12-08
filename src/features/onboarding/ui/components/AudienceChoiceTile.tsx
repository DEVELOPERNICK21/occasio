import { Check } from '../../../../shared/ui/icons/lucide';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { audienceArt } from '../../../../shared/ui/art/audienceArt';
import { AudiencePicture } from '../../../../shared/ui/AudiencePicture';
import { audienceTone } from '../../../../shared/ui/audienceStyle';
import type { Audience } from '../../../create/domain/templateSchema';

const SPRING = { damping: 18, stiffness: 420, mass: 0.6 };
/** Unselected tiles carry no outline, so only the chosen one reads as chosen. */
const IDLE_BORDER = 'transparent';

type Props = {
  audience: Audience;
  label: string;
  cue: string;
  index: number;
  selected: boolean;
  onPress: () => void;
};

/**
 * A selectable twin of the Create-home audience card: same picture and colours, with a chosen state.
 * Smaller and without the cue on screen, so all six fit on the first run without scrolling.
 */
export function AudienceChoiceTile({ audience, label, cue, index, selected, onPress }: Props) {
  const tone = audienceTone(audience);
  const { backdrop } = audienceArt(audience);
  const scale = useSharedValue(1);
  const check = useSharedValue(selected ? 1 : 0);
  const [held, setHeld] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    check.value = withSpring(selected ? 1 : 0, SPRING);
    if (selected) {
      scale.value = withSpring(1.03, SPRING);
      const settle = setTimeout(() => {
        scale.value = withSpring(1, SPRING);
      }, 140);
      return () => clearTimeout(settle);
    }
    return undefined;
  }, [check, scale, selected]);

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: check.value,
    transform: [{ scale: 0.6 + check.value * 0.4 }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(60 + index * 55).duration(320)}
      style={styles.slot}
    >
      <Pressable
        style={styles.fill}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={`${label}. ${cue}`}
        onPress={() => {
          setBurst((count) => count + 1);
          onPress();
        }}
        onPressIn={() => {
          scale.value = withSpring(0.96, SPRING);
          setHeld(true);
        }}
        onPressOut={() => {
          scale.value = withSpring(selected ? 1.03 : 1, SPRING);
          setHeld(false);
        }}
      >
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: backdrop, borderColor: selected ? tone.tile : IDLE_BORDER },
            selected && styles.cardSelected,
            cardStyle,
          ]}
        >
          <AudiencePicture audience={audience} index={index} leaning={held || selected} burst={burst} />
          <View style={styles.body}>
            <Text style={styles.label} numberOfLines={2}>
              {label}
            </Text>
          </View>
          <Animated.View style={[styles.badge, { backgroundColor: tone.tile }, checkStyle]}>
            <Check size={13} color={tone.iconColor} strokeWidth={3} />
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Three a row.
  slot: { width: '31.5%' },
  // The row stretches its tiles to the tallest, so a name that wraps does not leave the row uneven.
  fill: { flexGrow: 1 },
  card: {
    flexGrow: 1,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  cardSelected: { borderWidth: 2.5 },
  body: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  label: {
    fontSize: typography.sizeSm,
    lineHeight: typography.sizeSm * 1.25,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
    textAlign: 'center',
  },
  // Ringed in white so it still reads on top of the picture.
  badge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
