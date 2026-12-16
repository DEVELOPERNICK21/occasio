import { useCallback } from 'react';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { MainTabParamList } from '../../../shared/navigation/types';
import { resumeRoutes, resumeStep } from '../domain/drafts';
import type { CreationDraft } from '../domain/types';
import { useCreateDraftContext } from './CreateDraftContext';
import { useTemplateCatalog } from './useTemplateCatalog';

/** Opens a saved draft on the first step that still needs something. */
export function useContinueDraft() {
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const { openDraft } = useCreateDraftContext();
  const { getById } = useTemplateCatalog();

  const stepFor = useCallback(
    (draft: CreationDraft) =>
      resumeStep(draft, Math.max(1, (draft.templateId ? getById(draft.templateId)?.photoSlots : null) ?? 1)),
    [getById],
  );

  const open = useCallback(
    (id: string) => {
      const draft = openDraft(id);
      if (!draft) return;
      const { tab, routes } = resumeRoutes(draft, stepFor(draft));
      // The whole stack is set, so Back from the resumed step goes to the step before it.
      const state = { index: routes.length - 1, routes: routes.map((name) => ({ name })) };
      navigation.navigate(tab, { state } as never);
    },
    [navigation, openDraft, stepFor],
  );

  return { stepFor, open };
}
