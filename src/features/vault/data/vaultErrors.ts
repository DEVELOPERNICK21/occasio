export type VaultErrorCode =
  | 'NOT_AUTHENTICATED'
  | 'PERSON_CAP_REACHED'
  | 'VALIDATION'
  | 'NETWORK'
  | 'PERMISSION'
  | 'UNKNOWN';

export class VaultError extends Error {
  constructor(
    public readonly code: VaultErrorCode,
    message: string,
    /** What the service said, for diagnosis ("permission-denied", "timeout"); never shown to the person. */
    public readonly detail?: string,
  ) {
    super(message);
    this.name = 'VaultError';
  }
}

function serviceCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === 'string') return code.replace(/^firestore\//, '');
  }
  return null;
}

/**
 * Why a save failed, in words that fit. A refused write is not a bad connection: saying "check your connection" to
 * someone whose connection is fine, with nothing else to try, is how a Save button comes to look broken.
 */
export function vaultSaveError(error: unknown): VaultError {
  if (error instanceof VaultError) return error;
  const code = serviceCode(error);
  if (code === 'permission-denied' || code === 'unauthenticated') {
    return new VaultError(
      'PERMISSION',
      'Occasio could not save this right now. Please update the app, then try again.',
      code,
    );
  }
  return new VaultError('NETWORK', 'Could not save person. Check your connection.', code ?? undefined);
}
