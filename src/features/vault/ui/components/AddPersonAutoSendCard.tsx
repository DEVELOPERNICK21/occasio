import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { COMING_SOON, SOON_REASON } from '../../domain/autoSendStatus';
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
  /** Not built yet: a "Coming soon" label beside the title, and the switch stays off and says so when tapped. */
  soon?: boolean;
};

export function AddPersonAutoSendCard({
  title,
  enabled,
  disabled,
  onToggle,
  body = AUTO_SEND_DELIVERY_COPY,
  blockedReason = null,
  soon = false,
}: Props) {
  const [asked, setAsked] = useState(false);
  const off = disabled || soon;
  const on = enabled && !soon;
  const why = soon ? SOON_REASON : blockedReason;
  // A dimmed switch that does nothing looks broken. Tapping it says why it is off, right there.
  const reason = off && asked ? why : null;

  return (
    <View style={styles.card}>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {soon ? (
            <View style={styles.soon}>
              <Text style={styles.soonText}>{COMING_SOON}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.body}>{body}</Text>
        {reason ? (
          <Text style={styles.reason} accessibilityLiveRegion="polite">
            {reason}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={soon ? `${title}, ${COMING_SOON.toLowerCase()}` : title}
        accessibilityHint={off ? (why ?? undefined) : undefined}
        accessibilityState={{ checked: on }}
        onPress={() => (off ? setAsked(true) : onToggle())}
        hitSlop={8}
        style={[styles.toggle, on && styles.toggleOn, off && styles.toggleDisabled]}
      >
        <View style={[styles.knob, on && styles.knobOn]} />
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
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },
  soon: {
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  soonText: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    color: colors.inkSoft,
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
