import type { HolidayId } from './holidays';
import type { InvitationDraft } from './invitation';
import type { PhotoFrame } from './photoFrame';
import type { Audience, Occasion } from './templateSchema';

/** The everyday moments, and the two old ones (sorry, proposal) that stored cards may still carry. */
export type BaseTemplateType =
  | 'birthday'
  | 'anniversary'
  | 'sorry'
  | 'proposal'
  | 'thank_you'
  | 'congratulations'
  | 'just_because'
  /** An invitation for many guests: its details are in `CreationDraft.invitation`. */
  | 'invitation';

/** A card type: an everyday moment, or one of the festivals and holidays in `holidays.ts`. */
export type TemplateType = BaseTemplateType | HolidayId;

export type CreationDraft = {
  templateType: TemplateType | null;
  templateId: string | null;
  audience: Audience | null;
  occasion: Occasion | null;
  photoUris: string[];
  /** How each photo sits in its spot, same order as `photoUris`. Missing or null: the default. */
  photoFrames?: (PhotoFrame | null)[];
  recipientName: string;
  /** Who the card is signed by — an unsigned card arrives anonymous. */
  fromName: string;
  message: string;
  /**
   * Recipient interactive story. Null = default from occasion
   * (all five create-flow moments → story).
   */
  experienceMode: 'story' | 'classic' | null;
  /**
   * Short line for balloon pops (max 8 words). Empty = default
   * "You are so special".
   */
  balloonLine: string;
  /** Up to 5 short "reasons" the recipient opens one tap at a time. Blank rows are ignored. */
  reasons: string[];
  /** Optional 4-digit code the recipient must enter. Empty = no lock (or keep the existing one when editing). */
  passcode: string;
  passcodeHint: string;
  /** True when the card being edited already has a passcode (the code itself is never returned). */
  hasPasscode: boolean;
  /** The details of an invitation, when `templateType` is `invitation`. Null for every other card. */
  invitation: InvitationDraft | null;
  /**
   * When set, Preview saves via PATCH (same share URL) instead of create.
   */
  editingCreationId: string | null;
  editingShareSlug: string | null;
  editingShareUrl: string | null;
  editingExpiresAt: string | null;
  /** Its place in the saved drafts (see `drafts.ts`); null until there is something worth keeping. */
  draftId?: string | null;
  /** Its link is made, so it is no longer a draft. */
  linkMade?: boolean;
};

export type Creation = CreationDraft & {
  id: string;
  shareSlug: string;
  shareUrl: string;
  watermarked: boolean;
  createdAt: string;
};

export const EMPTY_CREATION_DRAFT: CreationDraft = {
  templateType: null,
  templateId: null,
  audience: null,
  occasion: null,
  photoUris: [],
  photoFrames: [],
  recipientName: '',
  fromName: '',
  message: '',
  experienceMode: null,
  balloonLine: '',
  reasons: [],
  passcode: '',
  passcodeHint: '',
  hasPasscode: false,
  invitation: null,
  editingCreationId: null,
  editingShareSlug: null,
  editingShareUrl: null,
  editingExpiresAt: null,
  draftId: null,
  linkMade: false,
};
