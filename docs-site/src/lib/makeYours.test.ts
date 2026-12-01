import { androidIntentLink, appInviteLink, demoLink, playStoreLink, readMakeYoursAsk } from './makeYours';

describe('the make-one-like-this page', () => {
  it('keeps only a known occasion, design and invitation', () => {
    expect(readMakeYoursAsk({ occasion: 'wedding', design: 'mandir', ref: 'abc123def' })).toEqual({
      occasion: 'wedding',
      design: 'mandir',
      ref: 'abc123def',
    });
    expect(readMakeYoursAsk({ occasion: 'javascript:alert(1)', design: '"><b>', ref: '../x' })).toEqual({
      occasion: 'wedding',
      design: null,
      ref: null,
    });
    // A birthday has one look, so a design in the address is dropped.
    expect(readMakeYoursAsk({ occasion: 'birthday', design: 'regal' }).design).toBeNull();
  });

  it('opens the app on the same invitation, or the store', () => {
    const ask = readMakeYoursAsk({ occasion: 'engagement', design: 'sage' });
    expect(appInviteLink(ask)).toBe('occasio://invite/new?occasion=engagement&design=sage');
    expect(playStoreLink(ask)).toBe(
      'https://play.google.com/store/apps/details?id=com.occasio.greetings&referrer=utm_source%3Dinvitation%26utm_medium%3Dguest%26utm_campaign%3Dengagement',
    );
    const intent = androidIntentLink(ask);
    expect(intent.startsWith('intent://invite/new?occasion=engagement&design=sage#Intent;scheme=occasio;')).toBe(true);
    expect(intent).toContain('package=com.occasio.greetings');
    expect(intent).toContain(`S.browser_fallback_url=${encodeURIComponent(playStoreLink(ask))}`);
    expect(demoLink(ask)).toBe('/c/demo-invite-engagement-sage-example');
    expect(demoLink(readMakeYoursAsk({ occasion: 'party' }))).toBe('/c/demo-invite-party-example');
  });
});
