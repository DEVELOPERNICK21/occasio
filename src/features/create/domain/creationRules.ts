import { INVITATION_TEMPLATE, isSaveTheDate } from './invitation';
import type { CreationDraft } from './types';

export const MAX_REASONS = 5;
export const REASON_MAX_CHARS = 90;
const PASSCODE_PATTERN = /^\d{4}$/;

export function isValidPasscode(code: string): boolean {
  return PASSCODE_PATTERN.test(code);
}

/**
 * The quiet line under the name boxes. The name cannot change once the link is made, and the server
 * holds the same rule (`recipientEditAllowed`).
 */
export function nameHint(editing: boolean, couple = false): string {
  if (editing) {
    return `${couple ? 'Names stay' : 'The name stays'} the same on this link. Everything else can be changed.`;
  }
  return `Check the spelling. ${couple ? 'Names' : 'The name'} cannot be changed once the link is made.`;
}

/** Trimmed, non-empty reasons only, capped to what the server accepts. */
export function cleanReasons(reasons: readonly string[]): string[] {
  return reasons
    .map((r) => r.trim().slice(0, REASON_MAX_CHARS))
    .filter(Boolean)
    .slice(0, MAX_REASONS);
}

/** Save the date shows no photos and no note, so it is the one card that needs neither. */
function isSaveTheDateDraft(draft: Pick<CreationDraft, 'templateType' | 'invitation'>): boolean {
  return draft.templateType === INVITATION_TEMPLATE && Boolean(draft.invitation) && isSaveTheDate(draft.invitation!);
}

/**
 * Whether this card needs at least one photo before it can be shared. An invitation does not: without
 * one, a couple's page shows our drawing of the bride and groom, and any other shows the initials.
 */
export function needsPhotos(draft: Pick<CreationDraft, 'templateType' | 'invitation'>): boolean {
  return draft.templateType !== INVITATION_TEMPLATE;
}

/**
 * The draft as it is sent. For Save the date, photos and a note left over from another design are
 * dropped: the card never shows them, so they are not uploaded or stored.
 */
export function draftToSend(draft: CreationDraft): CreationDraft {
  return isSaveTheDateDraft(draft) ? { ...draft, photoUris: [], message: '' } : draft;
}

export function canPreviewDraft(draft: CreationDraft): boolean {
  return (
    draft.templateId !== null &&
    (draft.photoUris.length >= 1 || !needsPhotos(draft)) &&
    draft.recipientName.trim().length > 0
  );
}

/** How many more photos a frame needs than the card has. 0 when it is full. */
export function framePhotosShort(photoCount: number, photoSlots: number | null): number {
  if (photoSlots === null) {
    return 0;
  }
  return Math.max(0, photoSlots - photoCount);
}

export function framePhotosMessage(photosShort: number, photoSlots: number): string {
  const word = photoSlots === 1 ? 'photo' : 'photos';
  const more = photosShort === 1 ? '1 more photo' : `${photosShort} more photos`;
  return `This frame uses ${photoSlots} ${word}. Add ${more} or pick another frame.`;
}

/**
 * A half-typed passcode would silently be dropped, so it blocks sharing. So does
 * a frame with empty slots: the card would show gaps the sender never saw.
 */
export function canGenerateShareLink(
  draft: CreationDraft,
  photoSlots: number | null = null,
): boolean {
  const passcodeOk = draft.passcode === '' || isValidPasscode(draft.passcode);
  return (
    canPreviewDraft(draft) &&
    passcodeOk &&
    framePhotosShort(draft.photoUris.length, photoSlots) === 0
  );
}
