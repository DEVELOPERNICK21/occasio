import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { Check, ChevronRight } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';

type Props = {
  title: string;
  /** "Optional" until something is added, then what was added. */
  status: string;
  done: boolean;
  onPress: () => void;
};

/** One thing an invitation can also have. Nobody has to open it to send the invitation. */
export function InviteExtraRow({ title, status, done, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${status}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.status}>{status}</Text>
      </View>
      {done ? <Check size={18} color={colors.success} strokeWidth={3} absoluteStrokeWidth /> : null}
      <ChevronRight size={20} color={colors.muted} strokeWidth={2} absoluteStrokeWidth />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  status: {
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
});
