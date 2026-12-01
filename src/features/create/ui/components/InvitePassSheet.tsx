import { CreditCard, Gift } from '../../../../shared/ui/icons/lucide';
import { ActionSheet, type SheetAction } from '../../../../shared/ui/ActionSheet';
import { PipFriend } from '../../../../shared/ui/PipFriend';
import type { InvitePassCopy } from '../../domain/invitePass';

type Props = {
  /** What to say; null while nothing is being asked. */
  copy: InvitePassCopy | null;
  onBuy: () => void;
  onUseFree: () => void;
  onClose: () => void;
};

/**
 * The one ask before an invitation's link is made, when no pass is waiting for it: pay once for the
 * event, or use the free card while it is there. Not now leaves everything as it was.
 */
export function InvitePassSheet({ copy, onBuy, onUseFree, onClose }: Props) {
  const actions: SheetAction[] = copy
    ? [
        { id: 'buy', label: copy.buyLabel, description: copy.buyDetail, icon: CreditCard, onPress: onBuy },
        ...(copy.freeDetail
          ? [{ id: 'free', label: 'Use my free card', description: copy.freeDetail, icon: Gift, onPress: onUseFree }]
          : []),
      ]
    : [];
  return (
    <ActionSheet
      visible={copy !== null}
      title={copy?.title ?? ''}
      message={copy?.message}
      header={<PipFriend spot="invitePass" variant="inline" size={72} />}
      actions={actions}
      cancelLabel="Not now"
      onClose={(why) => {
        if (why !== 'action') onClose();
      }}
    />
  );
}
