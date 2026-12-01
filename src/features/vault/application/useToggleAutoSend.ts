import { useCallback, useState } from 'react';
import {
  setVaultPersonAutoSendAnniversary,
  setVaultPersonAutoSendBirthday,
} from '../data/relationshipRepository';
import { VaultError } from '../data/vaultErrors';
import { AUTO_SEND_LIVE, SOON_REASON } from '../domain/autoSendStatus';
import { canEnableAutoSend } from '../domain/tierLimits';
import type { SubscriptionTier } from '../../billing/domain/types';
import type { OccasionType } from '../domain/types';

export function useToggleAutoSend(tier: SubscriptionTier = 'free') {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const autoSendAllowed = AUTO_SEND_LIVE && canEnableAutoSend(tier);

  const toggle = useCallback(
    async (
      personId: string,
      occasion: OccasionType,
      nextValue: boolean,
    ) => {
      if (!autoSendAllowed) {
        setError(AUTO_SEND_LIVE ? 'Occasio Pro unlocks auto-send arming. Upgrade in Account.' : SOON_REASON);
        return false;
      }

      setPendingId(personId);
      setError(null);
      try {
        if (occasion === 'anniversary') {
          await setVaultPersonAutoSendAnniversary(personId, nextValue);
        } else {
          await setVaultPersonAutoSendBirthday(personId, nextValue);
        }
        return true;
      } catch (e) {
        setError(
          e instanceof VaultError ? e.message : 'Could not update auto-send.',
        );
        return false;
      } finally {
        setPendingId(null);
      }
    },
    [autoSendAllowed],
  );

  return {
    toggle,
    pendingId,
    error,
    autoSendAllowed,
    clearError: () => setError(null),
  };
}
