import { useCallback, useRef, useState } from 'react';
import { AnalyticsEvents, trackEvent } from '../../../shared/analytics/events';
import { createVaultPerson, newVaultPersonId } from '../data/relationshipRepository';
import { VaultError, vaultSaveError } from '../data/vaultErrors';
import { validatePersonDraft } from '../domain/personRules';
import { AUTO_SEND_LIVE } from '../domain/autoSendStatus';
import { canAddPerson, canEnableAutoSend } from '../domain/tierLimits';
import type { SubscriptionTier } from '../../billing/domain/types';
import type { PersonDraft, VaultPerson } from '../domain/types';

type State = {
  isSaving: boolean;
  error: string | null;
};

const initialState: State = {
  isSaving: false,
  error: null,
};

/** A save that has not finished by now stops spinning and says so; Save can be tapped again. */
export const SAVE_TIMEOUT_MS = 12_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        reject(
          new VaultError(
            'NETWORK',
            'Still saving. Check your connection, then tap Save again. They will not be added twice.',
            'timeout',
          ),
        ),
      ms,
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

type Options = {
  currentCount: number;
  tier?: SubscriptionTier;
};

export function useSavePerson(options: Options) {
  const { currentCount, tier = 'free' } = options;
  const [state, setState] = useState<State>(initialState);
  // One id per person being added, so tapping Save again after a slow connection writes the same document.
  const personId = useRef<string | null>(null);

  const save = useCallback(
    async (
      draft: PersonDraft,
      arms: { birthday: boolean; anniversary: boolean },
    ): Promise<VaultPerson | null> => {
      if (!canAddPerson(currentCount, tier)) {
        setState({
          isSaving: false,
          error: 'Person limit reached on your plan. Upgrade to save more.',
        });
        return null;
      }

      // Nothing is armed while auto-send is coming soon: it would promise a card that never goes.
      const wantsBirthday = AUTO_SEND_LIVE && arms.birthday && canEnableAutoSend(tier);
      const wantsAnniversary = AUTO_SEND_LIVE && arms.anniversary && canEnableAutoSend(tier);
      const validation = validatePersonDraft(draft, {
        autoSendBirthday: wantsBirthday,
        autoSendAnniversary: wantsAnniversary,
      });

      if (!validation.ok) {
        setState({ isSaving: false, error: validation.error });
        return null;
      }

      setState({ isSaving: true, error: null });

      try {
        personId.current = personId.current ?? newVaultPersonId();
        const person = await withTimeout(
          createVaultPerson(
            {
              ...validation.input,
              autoSendBirthday: wantsBirthday,
              autoSendAnniversary: wantsAnniversary,
            },
            personId.current,
          ),
          SAVE_TIMEOUT_MS,
        );
        personId.current = null;
        trackEvent(AnalyticsEvents.vaultPersonAdded, {
          relationshipType: person.relationshipType,
          hasBirthday: Boolean(person.birthday),
        });
        setState({ isSaving: false, error: null });
        return person;
      } catch (error) {
        const failure =
          error instanceof VaultError ? error : vaultSaveError(error);
        // So a save that fails for everyone shows up here, not first in a store review.
        trackEvent(AnalyticsEvents.vaultPersonSaveFailed, {
          code: failure.code,
          detail: failure.detail ?? 'none',
        });
        setState({ isSaving: false, error: failure.message });
        return null;
      }
    },
    [currentCount, tier],
  );

  const clearError = useCallback(() => {
    setState((current) => ({ ...current, error: null }));
  }, []);

  return {
    ...state,
    save,
    clearError,
    canEnableAutoSend: AUTO_SEND_LIVE && canEnableAutoSend(tier),
    personCapReached: !canAddPerson(currentCount, tier),
  };
}
