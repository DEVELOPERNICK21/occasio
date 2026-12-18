import { contact } from './contact';
import { cleanSource, downloadLinks, downloadTarget, platformOf } from './download';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';
const IPHONE_INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0.0.30.109';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const ANDROID_INSTAGRAM = `${ANDROID} Instagram 360.0.0.52.109 Android`;
// An iPad asks for the computer's page.
const IPAD =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15';
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const WINDOWS_FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0';
const GOOGLEBOT_PHONE =
  'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const WHATSAPP = 'WhatsApp/2.24.20.85 A';
const FACEBOOK_PREVIEW = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

describe('the one download link', () => {
  it('sends an iPhone to the App Store and Android to Google Play', () => {
    expect(downloadTarget(IPHONE, null)).toBe('https://apps.apple.com/app/id6817678311');
    expect(downloadTarget(IPHONE_INSTAGRAM, null)).toBe('https://apps.apple.com/app/id6817678311');
    const play = downloadTarget(ANDROID, null);
    expect(play?.startsWith('https://play.google.com/store/apps/details?id=com.occasio.greetings&referrer=')).toBe(true);
    expect(downloadTarget(ANDROID_INSTAGRAM, null)).toBe(play);
  });

  it('shows the page on a computer, with both stores', () => {
    for (const computer of [MAC_CHROME, WINDOWS_FIREFOX, IPAD, '']) expect(downloadTarget(computer, null)).toBeNull();
  });

  it('keeps search and link-preview robots on the page, so a shared link shows Occasio and not a store', () => {
    for (const robot of [GOOGLEBOT_PHONE, WHATSAPP, FACEBOOK_PREVIEW]) expect(downloadTarget(robot, null)).toBeNull();
  });

  it('tags the Google Play install with where the link was placed', () => {
    const referrer = (src: string | null) => decodeURIComponent(downloadLinks(src).android.split('referrer=')[1] ?? '');
    expect(referrer('instagram')).toBe('utm_source=instagram&utm_medium=smartlink');
    expect(referrer(null)).toBe('utm_source=download&utm_medium=smartlink');
    expect(downloadTarget(ANDROID, 'threads')).toBe(downloadLinks('threads').android);
  });

  it('takes a placement tag from the address only if it is plain', () => {
    expect(cleanSource('Instagram')).toBe('instagram');
    expect(cleanSource(['bio', 'x'])).toBe('bio');
    expect(cleanSource('reddit_post-2')).toBe('reddit_post-2');
    for (const bad of [undefined, '', 'a b', '<script>', 'x&utm_medium=evil', 'a'.repeat(25)]) expect(cleanSource(bad)).toBeNull();
  });

  it('uses the same App Store listing as the rest of the site', () => {
    expect(contact.appStore).toContain('/id6817678311');
    expect(contact.appStoreAnywhere).toBe('https://apps.apple.com/app/id6817678311');
    expect(platformOf(ANDROID)).toBe('android');
    expect(platformOf(IPHONE)).toBe('ios');
    expect(platformOf(MAC_CHROME)).toBe('other');
  });
});
