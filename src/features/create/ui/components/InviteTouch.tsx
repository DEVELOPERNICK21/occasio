import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { Plus, Sparkles } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';

type ChipProps = { label: string; onPress: () => void };

/** An optional extra, offered as one tap: "+ Dress code". */
export function InviteTouchChip({ label, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Add ${label.toLowerCase()}`}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <Plus size={14} color={colors.accentHover} strokeWidth={2.4} absoluteStrokeWidth />
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

/** The heading over the extras: they are optional, and each one adds a touch to the card. */
export function InviteTouches({ children }: { children: ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.duration(380)} style={styles.touches}>
      <View style={styles.head}>
        <Sparkles size={16} color={colors.accentHover} strokeWidth={2} absoluteStrokeWidth />
        <Text style={styles.title}>Add a touch</Text>
        <Text style={styles.optional}>Optional</Text>
      </View>
      {children}
    </Animated.View>
  );
}

/** Where the chips sit, side by side. */
export function InviteTouchRow({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  touches: {
    gap: spacing.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  optional: {
    marginLeft: 'auto',
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.8,
  },
  chipText: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.accentHover,
  },
});
