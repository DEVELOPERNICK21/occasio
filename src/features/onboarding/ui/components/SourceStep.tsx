import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { ComponentType } from 'react';
import {
  Check,
  Ellipsis,
  Gift,
  Search,
  Share2,
  Smartphone,
  Users,
  type LucideProps,
} from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { SOURCE_OPTIONS, type SourceId } from '../../domain/onboardingFlow';

const ICONS: Record<SourceId, ComponentType<LucideProps>> = {
  store: Smartphone,
  social: Share2,
  search: Search,
  card: Gift,
  friend: Users,
  other: Ellipsis,
};

type Props = {
  selected: SourceId | null | undefined;
  onPick: (source: SourceId) => void;
};

/** One optional question: how did you find us. Plain rows, one tap, nothing to type. */
export function SourceStep({ selected, onPick }: Props) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {SOURCE_OPTIONS.map((option, index) => {
        const isSelected = option.id === selected;
        const Icon = ICONS[option.id];
        return (
          <Animated.View key={option.id} entering={FadeInDown.delay(40 + index * 45).duration(280)}>
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`${option.label}. ${option.detail}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onPick(option.id)}
              style={({ pressed }) => [styles.row, isSelected && styles.rowSelected, pressed && styles.pressed]}
            >
              <View style={[styles.icon, isSelected && styles.iconSelected]}>
                <Icon
                  size={20}
                  color={isSelected ? colors.white : colors.accent}
                  strokeWidth={2}
                  absoluteStrokeWidth
                />
              </View>
              <View style={styles.text}>
                <Text style={styles.label}>{option.label}</Text>
                <Text style={styles.detail}>{option.detail}</Text>
              </View>
              {isSelected ? <Check size={18} color={colors.accentHover} strokeWidth={3} absoluteStrokeWidth /> : null}
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.sidebar,
  },
  rowSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  pressed: { opacity: 0.85 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  iconSelected: { backgroundColor: colors.accent },
  text: { flex: 1, gap: 2 },
  label: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  detail: { fontSize: typography.sizeSm, color: colors.muted },
});
