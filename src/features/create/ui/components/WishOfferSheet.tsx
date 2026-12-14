import { StyleSheet, View } from 'react-native';
import { ActionSheet, type SheetAction } from '../../../../shared/ui/ActionSheet';
import { PipFriend } from '../../../../shared/ui/PipFriend';
import { OfferBenefits } from './OfferBenefits';
import { PriceTag } from '../../../../shared/ui/PriceTag';
import { spacing } from '../../../../shared/theme/tokens';
import type { WishOfferCopy } from '../../domain/wishOffer';

type Props = {
  /** What to say; null while nothing is being asked. */
  copy: WishOfferCopy | null;
  onBuy: () => void;
  onClose: () => void;
};

/** The one ask when a card needs paying for. Not now leaves everything as it was. */
export function WishOfferSheet({ copy, onBuy, onClose }: Props) {
  const actions: SheetAction[] = copy?.buyLabel
    ? [{ id: 'buy', label: copy.buyLabel, description: copy.note, emphasis: 'primary', onPress: onBuy }]
    : [];
  return (
    <ActionSheet
      visible={copy !== null}
      title={copy?.title ?? ''}
      message={copy?.message}
      body={copy ? <OfferBenefits items={copy.benefits} /> : null}
      header={
        <View style={styles.header}>
          <PipFriend spot="invitePass" variant="inline" size={72} />
          {copy?.price ? <PriceTag price={copy.price} deal={copy.deal} /> : null}
        </View>
      }
      actions={actions}
      cancelLabel="Not now"
      onClose={(why) => {
        if (why !== 'action') onClose();
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
});
