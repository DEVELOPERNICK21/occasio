import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { Check } from '../../../../shared/ui/icons/lucide';
import { Pip } from '../../../../shared/ui/Pip';
import { Text } from '../../../../shared/ui/Text';

type Props = {
  number: number;
  question: string;
  /** Shown under the question, for a choice that needs a word of explanation. */
  hint?: string;
  /** Tags the question "Optional", so a guest-reply or note question never looks required. */
  optional?: boolean;
  answered: boolean;
  /** The question waiting for an answer now: Pip asks it. */
  asking: boolean;
  children: ReactNode;
};

/**
 * One question of an invitation step, in its own card. It rises into place when it opens, Pip asks
 * the one waiting for an answer, and a tick replaces its number once it is answered.
 */
export function InviteQuestion({ number, question, hint, optional, answered, asking, children }: Props) {
  return (
    <Animated.View entering={FadeInDown.duration(380)} style={[styles.card, asking && styles.cardAsking]}>
      <View style={styles.head}>
        {answered ? (
          <Animated.View key="done" entering={ZoomIn.springify()} style={[styles.badge, styles.badgeDone]}>
            <Check size={14} color={colors.white} strokeWidth={3} absoluteStrokeWidth />
          </Animated.View>
        ) : asking ? (
          <View style={styles.pip} accessible={false}>
            <Pip mood="hopeful" size={34} blinks={2} groundShadow={false} />
          </View>
        ) : (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{number}</Text>
          </View>
        )}
        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <Text style={styles.question} accessibilityRole="header">
              {question}
            </Text>
            {optional ? <Text style={styles.optional}>Optional</Text> : null}
          </View>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
      </View>
      <View style={styles.body}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  cardAsking: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDone: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  badgeText: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    color: colors.muted,
  },
  pip: {
    width: 34,
    height: 38,
    marginTop: -6,
    justifyContent: 'flex-end',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.sm,
  },
  question: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  optional: {
    fontSize: typography.sizeXs,
    color: colors.muted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  hint: {
    fontSize: typography.sizeXs,
    color: colors.muted,
    lineHeight: typography.sizeXs * 1.4,
  },
  body: {
    gap: spacing.sm,
  },
});
