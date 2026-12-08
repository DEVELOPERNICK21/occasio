import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';
import { Text } from './Text';

type Props = {
  /** What is charged now, as the store writes it. */
  price: string;
  /** The later price, shown crossed beside it, with what is saved today and until when. */
  deal?: { regular: string; saving: string; note: string } | null;
};

/** One price, big; and when there is a launch deal, the later price and the saving beside it. */
export function PriceTag({ price, deal = null }: Props) {
  return (
    <View
      accessible
      accessibilityLabel={deal ? `${price}. ${deal.saving}. ${deal.note}` : price}
      style={styles.root}
    >
      <View style={styles.row}>
        <Text style={styles.price}>{price}</Text>
        {deal ? <Text style={styles.regular}>{deal.regular}</Text> : null}
        {deal ? (
          <View style={styles.chip}>
            <Text style={styles.saving}>{deal.saving}</Text>
          </View>
        ) : null}
      </View>
      {deal ? <Text style={styles.note}>{deal.note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  price: {
    fontSize: typography.sizeXl,
    lineHeight: typography.sizeXl * 1.25,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  regular: {
    fontSize: typography.sizeMd,
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
  },
  saving: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    color: colors.accentHover,
  },
  note: {
    fontSize: typography.sizeXs,
    color: colors.muted,
    textAlign: 'center',
  },
});
