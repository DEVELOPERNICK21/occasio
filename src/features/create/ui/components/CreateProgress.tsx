import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { triggerTabHaptic } from '../../../../shared/platform/haptics';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { Check } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';
import { getCreateProgress, type CreateProgressInput } from '../../domain/createProgress';

const DOT = 28;
const LINE = 3;

/**
 * The milestones in a screen's fixed header: every step by name, a tick on each one finished, and one
 * line on what comes next. A tick appears the moment the step has what it needs, before moving on.
 */
export function CreateProgress(props: CreateProgressInput) {
  const progress = getCreateProgress(props);
  const reached = progress.stages.filter((stage) => stage.state === 'done').length;
  const before = useRef(reached);

  useEffect(() => {
    // A small tap for a milestone earned on this screen, not for arriving with it already done.
    if (reached > before.current) triggerTabHaptic();
    before.current = reached;
  }, [reached]);

  const current = progress.stages[progress.current - 1]!;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${progress.current} of ${progress.total}, ${current.label}. ${progress.line}`}
      accessibilityValue={{ min: 0, max: progress.total, now: reached }}
      style={styles.root}
    >
      <View style={styles.steps}>
        {progress.stages.map((stage, index) => {
          const done = stage.state === 'done';
          const here = index === progress.current - 1;
          return (
            <View key={stage.id} style={styles.step}>
              {index > 0 ? (
                <View
                  style={[styles.line, progress.stages[index - 1]!.state === 'done' && styles.lineDone]}
                />
              ) : null}
              <View style={[styles.dot, here && styles.dotHere, done && styles.dotDone]}>
                {done ? (
                  <Animated.View entering={ZoomIn.springify().damping(12)}>
                    <Check size={16} color={colors.white} strokeWidth={3} absoluteStrokeWidth />
                  </Animated.View>
                ) : (
                  <Text style={[styles.number, here && styles.numberHere]}>{index + 1}</Text>
                )}
              </View>
              <Text style={[styles.label, here && styles.labelHere]} numberOfLines={1}>
                {stage.label}
              </Text>
            </View>
          );
        })}
      </View>
      <Animated.Text key={progress.line} entering={FadeIn.duration(350)} style={styles.note}>
        {progress.line}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  steps: {
    flexDirection: 'row',
  },
  step: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  /** From the edge of the dot before to the edge of this one. */
  line: {
    position: 'absolute',
    top: (DOT - LINE) / 2,
    left: '-50%',
    right: '50%',
    marginHorizontal: DOT / 2 + spacing.xs,
    height: LINE,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  lineDone: {
    backgroundColor: colors.accent,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotHere: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  dotDone: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  number: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    color: colors.muted,
  },
  numberHere: {
    color: colors.accentHover,
  },
  label: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  labelHere: {
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  note: {
    fontSize: typography.sizeSm,
    color: colors.inkSoft,
    textAlign: 'center',
  },
});
