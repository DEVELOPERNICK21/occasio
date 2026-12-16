import { audienceLabel } from './audienceOccasion';
import { INVITATION_TEMPLATE, OCCASION_INFO, invitationTitle, isInvitationReady, offersDesigns } from './invitation';
import { templateLabel } from './templates';
import type { CreationDraft } from './types';

/**
 * Cards started and not sent, kept on this phone so they can be carried on later.
 *
 * A draft begins at the first real effort: a photo added, or words typed. Who it is for, the moment and the
 * design are one tap each to choose again, so on their own they are not worth a place in the list.
 */

/** A draft holds its photos, so only a few are kept: past this the oldest goes. */
export const MAX_DRAFTS = 5;

export type SavedDraft = {
  id: string;
  /** When it was last changed. */
  updatedAt: number;
  draft: CreationDraft;
};

export function isDraftWorthKeeping(draft: CreationDraft): boolean {
  // A sent card is in History, and an edit of one still has the sent card to start from again.
  if (draft.linkMade || draft.editingCreationId) return false;
  const names = draft.invitation ? `${draft.invitation.nameOne}${draft.invitation.nameTwo}` : '';
  return draft.photoUris.length > 0 || draft.message.trim() !== '' || names.trim() !== '';
}

/** Newest first. `dropped` are the ones pushed off the end. */
export function upsertDraft(list: readonly SavedDraft[], saved: SavedDraft): { list: SavedDraft[]; dropped: SavedDraft[] } {
  const next = [saved, ...list.filter((other) => other.id !== saved.id)].sort((a, b) => b.updatedAt - a.updatedAt);
  return { list: next.slice(0, MAX_DRAFTS), dropped: next.slice(MAX_DRAFTS) };
}

export function draftTitle(draft: CreationDraft): string {
  if (draft.templateType === INVITATION_TEMPLATE && draft.invitation) {
    const names = invitationTitle(draft.invitation);
    const kind = `${OCCASION_INFO[draft.invitation.occasion].label} invitation`;
    return names ? `${kind} · ${names}` : kind;
  }
  const kind = draft.templateType ? `${templateLabel(draft.templateType)} card` : 'Card';
  const who = draft.recipientName.trim() || (draft.audience === 'someone_special' ? null : audienceLabel(draft.audience));
  return who ? `${kind} for ${who}` : kind;
}

export type ResumeStep = 'TemplateRecommend' | 'AddPhotos' | 'Details' | 'InviteDetails' | 'Preview';

/** The first step that still needs something. `photoSlots` is how many the chosen design takes. */
export function resumeStep(draft: CreationDraft, photoSlots: number): ResumeStep {
  if (draft.templateType === INVITATION_TEMPLATE) {
    return isInvitationReady(draft.invitation) ? 'Preview' : 'InviteDetails';
  }
  if (!draft.templateId) return 'TemplateRecommend';
  if (draft.photoUris.length < photoSlots) return 'AddPhotos';
  return draft.recipientName.trim() && draft.message.trim() ? 'Preview' : 'Details';
}

/** The screens to stack up so that Back from the resumed step goes where it would have. */
export function resumeRoutes(draft: CreationDraft, step: ResumeStep): { tab: 'CreateTab' | 'InvitesTab'; routes: string[] } {
  if (draft.templateType === INVITATION_TEMPLATE && draft.invitation) {
    const design = offersDesigns(draft.invitation.occasion) ? ['InviteDesign'] : [];
    const rest = step === 'Preview' ? ['InviteDetails', 'Preview'] : ['InviteDetails'];
    return { tab: 'InvitesTab', routes: ['InviteHome', ...design, 'AddPhotos', ...rest] };
  }
  const flow: ResumeStep[] = ['TemplateRecommend', 'AddPhotos', 'Details', 'Preview'];
  return { tab: 'CreateTab', routes: ['CreateHome', ...flow.slice(0, flow.indexOf(step) + 1)] };
}

export function resumeLine(draft: CreationDraft, step: ResumeStep): string {
  switch (step) {
    case 'TemplateRecommend':
      return 'Next: pick a design';
    case 'AddPhotos':
      return 'Next: add photos';
    case 'Details':
      return draft.recipientName.trim() ? 'Next: your words' : 'Next: their name';
    case 'InviteDetails':
      return 'Next: finish the details';
    case 'Preview':
      return 'Ready to check and send';
  }
}

export function draftAge(updatedAt: number, now: number): string {
  const minutes = Math.floor((now - updatedAt) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  const days = Math.floor(minutes / (24 * 60));
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}
