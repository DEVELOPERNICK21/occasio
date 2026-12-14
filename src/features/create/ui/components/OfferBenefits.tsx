import { StyleSheet, View } from 'react-native';
import { Check } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';

type Props = {
  /** What the purchase includes, one short line each. Nothing is drawn for an empty list. */
  items: readonly string[];
};

/** What you get for the price, as a short list of ticks, so the choice reads at a glance. */
export function OfferBenefits({ items }: Props) {
  if (items.length === 0) return null;
  return (
    <View style={styles.list} accessibilityLabel={`Includes: ${items.join('. ')}`} accessible>
      {items.map((item) => (
        <View key={item} style={styles.row}>
          <View style={styles.tick}>
            <Check size={12} color={colors.accentHover} strokeWidth={3} absoluteStrokeWidth />
          </View>
          <Text style={styles.text}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tick: {
    width: 20,
    height: 20,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, fontSize: typography.sizeSm, lineHeight: typography.sizeSm * 1.4, color: colors.ink },
});
