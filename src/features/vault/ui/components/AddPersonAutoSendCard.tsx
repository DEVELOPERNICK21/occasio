import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { AUTO_SEND_DELIVERY_COPY } from '../../domain/vaultOccasion';

type Props = {
  title: string;
  enabled: boolean;
  /** Not available right now. The switch still answers a tap, by saying why (see `blockedReason`). */
  disabled: boolean;
  onToggle: () => void;
  body?: string;
  /** Why the switch is off, in plain words: shown when someone taps it while it is unavailable. */
  blockedReason?: string | null;
};

export function AddPersonAutoSendCard({
  title,
  enabled,
  disabled,
  onToggle,
  body = AUTO_SEND_DELIVERY_COPY,
  blockedReason = null,
}: Props) {
  const [asked, setAsked] = useState(false);
  // A dimmed switch that does nothing looks broken. Tapping it says why it is off, right there.
  const reason = disabled && asked ? blockedReason : null;

  return (
    <View style={styles.card}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        {reason ? (
          <Text style={styles.reason} accessibilityLiveRegion="polite">
            {reason}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={title}
        accessibilityHint={disabled ? (blockedReason ?? undefined) : undefined}
        accessibilityState={{ checked: enabled }}
        onPress={() => (disabled ? setAsked(true) : onToggle())}
        hitSlop={8}
        style={[styles.toggle, enabled && styles.toggleOn, disabled && styles.toggleDisabled]}
      >
        <View style={[styles.knob, enabled && styles.knobOn]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.sidebar,
    borderWidth: 1,
    borderColor: colors.border,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
    letterSpacing: -0.1,
  },
  body: {
    fontSize: typography.sizeXs,
    lineHeight: typography.sizeXs * 1.5,
    color: colors.inkSoft,
  },
  reason: {
    fontSize: typography.sizeXs,
    lineHeight: typography.sizeXs * 1.5,
    fontWeight: typography.weightMedium,
    color: colors.accentHover,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: colors.accent,
  },
  toggleDisabled: {
    opacity: 0.5,
  },
  knob: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.white,
  },
  knobOn: {
    alignSelf: 'flex-end',
  },
});
