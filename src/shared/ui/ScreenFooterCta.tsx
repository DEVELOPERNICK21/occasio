import { StyleSheet, View } from 'react-native';
import { colors, spacing, typography } from '../theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  /** Plain reason when the primary is disabled — omit when ready. */
  hint?: string | null;
};

/** Sticky-footer primary continue: one accent button + optional muted why-disabled line. */
export function ScreenFooterCta({ label, onPress, disabled, loading, hint }: Props) {
  const showHint = Boolean(hint && disabled);
  return (
    <View style={styles.root}>
      {showHint ? (
        <Text style={styles.hint} accessibilityLiveRegion="polite">
          {hint}
        </Text>
      ) : null}
      <Button label={label} onPress={onPress} disabled={disabled} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  hint: {
    fontSize: typography.sizeSm,
    lineHeight: typography.sizeSm * 1.4,
    color: colors.muted,
    textAlign: 'center',
  },
});
