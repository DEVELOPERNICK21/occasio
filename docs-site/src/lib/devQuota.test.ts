import { isDevRelaxedQuota, isUnlimitedTester } from './devQuota';

describe('test accounts with unlimited cards', () => {
  it('lets in only the user ids the server lists', () => {
    const env = { OCCASIO_UNLIMITED_UIDS: 'uidOne, uidTwo\nuidThree' };
    expect(isUnlimitedTester('uidOne', env)).toBe(true);
    expect(isUnlimitedTester('uidTwo', env)).toBe(true);
    expect(isUnlimitedTester('uidThree', env)).toBe(true);
    expect(isUnlimitedTester('uidFour', env)).toBe(false);
  });

  it('lets nobody in when the setting is missing or empty', () => {
    expect(isUnlimitedTester('uidOne', {})).toBe(false);
    expect(isUnlimitedTester('uidOne', { OCCASIO_UNLIMITED_UIDS: '' })).toBe(false);
    expect(isUnlimitedTester('', { OCCASIO_UNLIMITED_UIDS: ' , ' })).toBe(false);
  });

  it('matches the whole id, never a part of one', () => {
    expect(isUnlimitedTester('uid', { OCCASIO_UNLIMITED_UIDS: 'uidOne' })).toBe(false);
  });
});

describe('dev-relaxed quota', () => {
  it('stays off unless a server setting turns it on', () => {
    expect(isDevRelaxedQuota(true, {})).toBe(false);
    expect(isDevRelaxedQuota(true, { OCCASIO_ALLOW_DEV_CREATE: 'true' })).toBe(true);
    expect(isDevRelaxedQuota(false, { OCCASIO_DEV_RELAXED_QUOTA: 'true' })).toBe(true);
  });
});
