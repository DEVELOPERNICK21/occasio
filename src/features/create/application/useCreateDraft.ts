import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearCreationDraft,
  readCreationDraft,
  readSavedDrafts,
  removeSavedDraft,
  writeCreationDraft,
  writeSavedDraft,
} from '../data/createDraftStorage';
import { fetchOwnedCreation } from '../data/creationRepository';
import { CreationApiError } from '../data/types';
import {
  defaultTemplateIdForType,
  occasionFromTemplateType,
  occasionToTemplateType,
} from '../domain/audienceOccasion';
import { canPreviewDraft } from '../domain/creationRules';
import { isDraftWorthKeeping, upsertDraft, type SavedDraft } from '../domain/drafts';
import {
  INVITATION_TEMPLATE,
  emptyInvitation,
  invitationFromStored,
  invitationTitle,
  type InvitationDraft,
  type InvitationOccasion,
} from '../domain/invitation';
import { holidayById, type HolidayId } from '../domain/holidays';
import { carryFrames, parseFrames, type PhotoFrame } from '../domain/photoFrame';
import { parseTemplateType } from '../domain/templates';
import type { Audience, Occasion } from '../domain/templateSchema';
import {
  EMPTY_CREATION_DRAFT,
  type CreationDraft,
  type TemplateType,
} from '../domain/types';

const PERSIST_DEBOUNCE_MS = 300;

export function useCreateDraft() {
  const [draft, setDraft] = useState<CreationDraft>(EMPTY_CREATION_DRAFT);
  const [isHydrated, setIsHydrated] = useState(false);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const draftsRef = useRef<SavedDraft[]>([]);
  draftsRef.current = drafts;
  const draftRef = useRef(draft);
  draftRef.current = draft;
  /** A draft just read back: it is not a change, so it keeps its place and its time. */
  const untouchedRef = useRef<CreationDraft | null>(null);
  /** One timer per saved draft, so moving on to another never cancels the last write. */
  const saveTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const forgetDraft = useCallback((id: string) => {
    clearTimeout(saveTimersRef.current.get(id));
    setDrafts((list) => (list.some((d) => d.id === id) ? list.filter((d) => d.id !== id) : list));
    void removeSavedDraft(id);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([readCreationDraft(), readSavedDrafts()]).then(([stored, saved]) => {
      if (cancelled) return;
      setDrafts(saved);
      if (stored) {
        // One left by an earlier version has no id yet: that counts as new, so it joins the list.
        if (stored.draftId) untouchedRef.current = stored;
        setDraft(stored);
      }
      setIsHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
    }

    persistTimerRef.current = setTimeout(() => {
      void writeCreationDraft(draft);
    }, PERSIST_DEBOUNCE_MS);

    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
      }
    };
  }, [draft, isHydrated]);

  // The list follows the draft in hand: it appears there once there is something to keep.
  useEffect(() => {
    if (!isHydrated || draft === untouchedRef.current) return;
    const id = draft.draftId;
    if (!isDraftWorthKeeping(draft)) {
      if (id) forgetDraft(id);
      return;
    }
    if (!id) {
      setDraft((d) => ({ ...d, draftId: `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }));
      return;
    }
    const saved: SavedDraft = { id, updatedAt: Date.now(), draft };
    const { list, dropped } = upsertDraft(draftsRef.current, saved);
    setDrafts(list);
    dropped.forEach((old) => void removeSavedDraft(old.id));
    clearTimeout(saveTimersRef.current.get(id));
    saveTimersRef.current.set(id, setTimeout(() => void writeSavedDraft(saved), PERSIST_DEBOUNCE_MS));
  }, [draft, isHydrated, forgetDraft]);

  /** Takes a saved draft back into hand. */
  const openDraft = useCallback((id: string): CreationDraft | null => {
    const saved = draftsRef.current.find((d) => d.id === id);
    if (!saved) return null;
    const opened = { ...saved.draft, draftId: saved.id };
    untouchedRef.current = opened;
    setDraft(opened);
    return opened;
  }, []);

  const deleteDraft = useCallback(
    (id: string) => {
      forgetDraft(id);
      if (draftRef.current.draftId === id) {
        setDraft(EMPTY_CREATION_DRAFT);
        void clearCreationDraft();
      }
    },
    [forgetDraft],
  );

  /** The link is made: what is in hand is a sent card now, not a draft. */
  const markLinkMade = useCallback(() => {
    setDraft((d) => (d.linkMade ? d : { ...d, linkMade: true }));
  }, []);

  const setTemplate = useCallback((templateType: TemplateType) => {
    setDraft((d) => ({ ...d, templateType }));
  }, []);

  const setAudience = useCallback((audience: Audience) => {
    setDraft((d) => ({ ...d, audience }));
  }, []);

  const setOccasion = useCallback((occasion: Occasion) => {
    setDraft((d) => ({
      ...d,
      occasion,
      templateType: occasionToTemplateType(occasion),
    }));
  }, []);

  /** A festival picked as the moment on the design screen: unlike `startFromHoliday`, nothing made so far is lost. */
  const setFestival = useCallback((id: HolidayId) => {
    const holiday = holidayById(id);
    if (!holiday) return;
    setDraft((d) => ({ ...d, occasion: holiday.frame, templateType: holiday.id }));
  }, []);

  const setTemplateId = useCallback((templateId: string) => {
    setDraft((d) => ({ ...d, templateId }));
  }, []);

  const setPhotoUris = useCallback((photoUris: string[]) => {
    setDraft((d) => ({ ...d, photoUris, photoFrames: carryFrames(d.photoUris, d.photoFrames, photoUris) }));
  }, []);

  /** How each photo sits in its spot, in the same order as the photos. */
  const setPhotoFrames = useCallback((photoFrames: (PhotoFrame | null)[]) => {
    setDraft((d) => ({ ...d, photoFrames }));
  }, []);

  const setRecipientName = useCallback((recipientName: string) => {
    setDraft((d) => ({ ...d, recipientName }));
  }, []);

  const setFromName = useCallback((fromName: string) => {
    setDraft((d) => ({ ...d, fromName }));
  }, []);

  const setMessage = useCallback((message: string) => {
    setDraft((d) => ({ ...d, message }));
  }, []);

  const setBalloonLine = useCallback((balloonLine: string) => {
    setDraft((d) => ({ ...d, balloonLine }));
  }, []);

  const setReasons = useCallback((reasons: string[]) => {
    setDraft((d) => ({ ...d, reasons }));
  }, []);

  const setPasscode = useCallback((passcode: string) => {
    setDraft((d) => ({ ...d, passcode: passcode.replace(/\D/g, '').slice(0, 4) }));
  }, []);

  const setPasscodeHint = useCallback((passcodeHint: string) => {
    setDraft((d) => ({ ...d, passcodeHint: passcodeHint.slice(0, 60) }));
  }, []);

  const setExperienceMode = useCallback(
    (experienceMode: CreationDraft['experienceMode']) => {
      setDraft((d) => ({ ...d, experienceMode }));
    },
    [],
  );

  /** A new invitation for this occasion. It takes the place of the card in hand, which stays in the saved drafts. */
  const startInvitation = useCallback((occasion: InvitationOccasion) => {
    setDraft({
      ...EMPTY_CREATION_DRAFT,
      templateType: INVITATION_TEMPLATE,
      templateId: defaultTemplateIdForType(INVITATION_TEMPLATE),
      invitation: emptyInvitation(occasion),
    });
  }, []);

  /**
   * Changes some of the invitation's fields. The name the card is addressed to follows the names, so
   * a link, a History row and a guest's preview always say who it is for.
   */
  const updateInvitation = useCallback((patch: Partial<InvitationDraft>) => {
    setDraft((d) => {
      if (!d.invitation) return d;
      const invitation = { ...d.invitation, ...patch };
      return { ...d, invitation, recipientName: invitationTitle(invitation) };
    });
  }, []);

  /** Throws the draft in hand away, from the saved ones too. */
  const reset = useCallback(() => {
    const id = draftRef.current.draftId;
    if (id) forgetDraft(id);
    setDraft(EMPTY_CREATION_DRAFT);
    void clearCreationDraft();
  }, [forgetDraft]);

  /** Drop edit markers after a successful PATCH so the next create is fresh. */
  const clearEditing = useCallback(() => {
    setDraft((d) => ({
      ...d,
      editingCreationId: null,
      editingShareSlug: null,
      editingShareUrl: null,
      editingExpiresAt: null,
    }));
  }, []);

  const startWish = useCallback(
    (partial: Partial<Pick<CreationDraft, 'templateType' | 'recipientName'>>) => {
      const templateType = partial.templateType ?? 'birthday';
      setDraft({
        ...EMPTY_CREATION_DRAFT,
        templateType,
        templateId: defaultTemplateIdForType(templateType),
        occasion: occasionFromTemplateType(templateType),
        recipientName: partial.recipientName ?? '',
      });
    },
    [],
  );

  /** Frictionless path — occasion and frame preselected, photo is the first ask. */
  const startQuickCreate = useCallback((recipientName = '') => {
    setDraft({
      ...EMPTY_CREATION_DRAFT,
      templateId: 'B10',
      occasion: 'birthday',
      templateType: 'birthday',
      recipientName,
    });
  }, []);

  /**
   * A festival or holiday card: its type and stand-in occasion are set, the photo is the first ask.
   * With `who` it is for that person (name and audience set). `keepAudience` carries over who it is for when they already said (from the "What's the moment?"
   * step); otherwise the festival's usual audience, or a neutral one so the frames can be listed.
   */
  const startFromHoliday = useCallback(
    (id: HolidayId, keepAudience = false, who?: { recipientName: string; audience: Audience }) => {
      const holiday = holidayById(id);
      if (!holiday) return;
      setDraft((d) => ({
        ...EMPTY_CREATION_DRAFT,
        // Someone chosen by name (a suggestion from the festival coach) sets who it is for.
        audience: who ? who.audience : keepAudience && d.audience ? d.audience : (holiday.audience ?? 'someone_special'),
        occasion: holiday.frame,
        templateType: holiday.id,
        recipientName: who?.recipientName ?? '',
        // The sender's own name carries over from the card before, so a second card does not ask again.
        fromName: who ? d.fromName : '',
      }));
    },
    [],
  );

  const startFromAudience = useCallback((audience: Audience) => {
    setDraft({
      ...EMPTY_CREATION_DRAFT,
      audience,
    });
  }, []);

  /**
   * History → Edit: hydrate draft from owned creation (same share URL on save).
   */
  const loadForEdit = useCallback(async (creationId: string): Promise<string | null> => {
    try {
      const card = await fetchOwnedCreation(creationId);
      const templateType = parseTemplateType(card.templateType) ?? 'birthday';
      const photoUris =
        card.mediaUrls.length > 0
          ? card.mediaUrls
          : [];

      if (templateType === INVITATION_TEMPLATE) {
        const invitation = invitationFromStored(card.invitation);
        if (!invitation) return 'This invitation could not be opened for editing.';
        // An invitation may have no photos at all: the page shows our picture or the initials instead.
        setDraft({
          ...EMPTY_CREATION_DRAFT,
          templateType,
          templateId: defaultTemplateIdForType(templateType),
          photoUris,
          photoFrames: parseFrames(card.photoFrames),
          recipientName: card.recipientName,
          message: card.message ?? '',
          invitation,
          editingCreationId: card.creationId,
          editingShareSlug: card.shareSlug,
          editingShareUrl: card.shareUrl,
          editingExpiresAt: card.expiresAt,
        });
        return null;
      }

      if (photoUris.length < 1) {
        return 'This card has no photos to edit. Create a new card instead.';
      }

      setDraft({
        ...EMPTY_CREATION_DRAFT,
        templateType,
        templateId: card.templateId ?? defaultTemplateIdForType(templateType),
        occasion: occasionFromTemplateType(templateType),
        photoUris,
        photoFrames: parseFrames(card.photoFrames),
        recipientName: card.recipientName,
        fromName: card.fromName ?? '',
        message: card.message ?? '',
        experienceMode: card.experienceMode,
        balloonLine: card.balloonLine ?? '',
        reasons: card.reasons ?? [],
        passcodeHint: card.passcodeHint ?? '',
        hasPasscode: card.hasPasscode === true,
        editingCreationId: card.creationId,
        editingShareSlug: card.shareSlug,
        editingShareUrl: card.shareUrl,
        editingExpiresAt: card.expiresAt,
      });
      return null;
    } catch (error) {
      if (error instanceof CreationApiError) {
        return error.message;
      }
      return 'Could not load this card for editing.';
    }
  }, []);

  const canPreview = canPreviewDraft(draft);
  const isEditing = Boolean(draft.editingCreationId);

  return {
    draft,
    drafts,
    openDraft,
    deleteDraft,
    markLinkMade,
    setTemplate,
    setAudience,
    setOccasion,
    setFestival,
    setTemplateId,
    setPhotoUris,
    setPhotoFrames,
    setRecipientName,
    setFromName,
    setMessage,
    setBalloonLine,
    setReasons,
    setPasscode,
    setPasscodeHint,
    setExperienceMode,
    reset,
    clearEditing,
    startWish,
    startQuickCreate,
    startFromAudience,
    startFromHoliday,
    startInvitation,
    updateInvitation,
    loadForEdit,
    canPreview,
    isEditing,
    isHydrated,
  };
}
