import type { HttpErrorCode } from '../../../shared/api/errors';
import type { TemplateType } from '../domain/types';

export type PresignUploadResponse = {
  uploadUrl: string;
  photoRef: string;
  expiresIn: number;
};

export type CreateCreationRequest = {
  templateType: TemplateType;
  recipientName: string;
  message: string;
  photoRefs: string[];
  guestSessionId?: string;
};

export type CreateCreationResponse = {
  creationId: string;
  shareSlug: string;
  shareUrl: string;
  expiresAt: string;
  watermarked: boolean;
};

/** GET /api/v1/creations/:id — owned card for edit. */
export type OwnedCreationResponse = CreateCreationResponse & {
  templateType: string;
  templateId: string | null;
  recipientName: string;
  fromName: string;
  message: string;
  photoRefs: string[];
  mediaUrls: string[];
  /** How each photo sits in its spot; absent on cards made before this. Read back with `parseFrames`. */
  photoFrames?: unknown;
  experienceMode: 'story' | 'classic' | null;
  balloonLine: string | null;
  reasons?: string[];
  hasPasscode?: boolean;
  passcodeHint?: string | null;
  /** The stored invitation, for `invitation` cards. Read back with `invitationFromStored`. */
  invitation?: unknown;
};

/** The API errors the create flow tells apart; anything else is reported as `INTERNAL`. */
export type ApiErrorCode = Extract<
  HttpErrorCode,
  | 'VALIDATION_ERROR'
  | 'QUOTA_EXCEEDED'
  | 'UPLOAD_MISSING'
  | 'UNAUTHORIZED'
  | 'FREE_CARD_NEEDS_PROVIDER'
  | 'EMAIL_NOT_ALLOWED'
  | 'APP_CHECK_FAILED'
  | 'INTERNAL'
>;

export class CreationApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'CreationApiError';
  }
}
