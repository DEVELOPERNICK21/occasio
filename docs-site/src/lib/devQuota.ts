/**
 * Dev-relaxed mode skips the card allowance and shortens links. Off unless a
 * server env var turns it on — `next dev` / NODE_ENV=development is not enough,
 * so a local or preview deploy cannot give cards away by accident.
 */
export function isDevRelaxedQuota(
  devModeRequested = false,
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (env.OCCASIO_DEV_RELAXED_QUOTA === 'true') {
    return true;
  }
  return devModeRequested && env.OCCASIO_ALLOW_DEV_CREATE === 'true';
}

/**
 * The team's own test accounts: make as many cards as they like, nothing counted, year-long links.
 * Listed by Firebase user id in `OCCASIO_UNLIMITED_UIDS` (commas or spaces between them), a server
 * setting only, so nobody can add themselves from the app. Unset means nobody.
 */
export function isUnlimitedTester(
  uid: string,
  env: Record<string, string | undefined> = process.env,
): boolean {
  const listed = (env.OCCASIO_UNLIMITED_UIDS ?? '').split(/[\s,]+/).filter(Boolean);
  return uid.trim() !== '' && listed.includes(uid);
}
