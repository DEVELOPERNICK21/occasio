import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { landingAt } from './landing';
import { LAUNCH_ENDS_AT, pricingAt } from './pricing';
import { parseDemoSlug } from './recipientCard';

const publicFile = (path: string) => join(__dirname, '..', '..', 'public', path);
const december = new Date('2026-12-14T10:00:00+05:30');
const offerIn = (landing: ReturnType<typeof landingAt>, id: string) => landing.offers.find((offer) => offer.id === id)!;

describe('the front page', () => {
  it('shows only samples that open, each with its picture', () => {
    for (const newAppLive of [false, true]) {
      for (const offer of landingAt(december, newAppLive).offers) {
        expect(existsSync(publicFile(offer.tileImage))).toBe(true);
        for (const design of offer.samples) {
          expect(parseDemoSlug(design.href.replace('/c/', ''))).not.toBeNull();
          expect(existsSync(publicFile(design.image))).toBe(true);
        }
      }
    }
    expect(existsSync(publicFile('/landing/share.jpg'))).toBe(true);
  });

  it('leads with the wedding and prices everything as the price page does', () => {
    const landing = landingAt(december);
    const prices = pricingAt(december);

    expect(landing.offers.map((offer) => offer.id)).toEqual(['wedding', 'gathering', 'ceremony', 'wish']);
    for (const offer of landing.offers) {
      const choice = prices.choices.find((item) => item.id === offer.id)!;
      expect([offer.price, offer.regular]).toEqual([choice.price, choice.regular]);
    }
    expect(landingAt(new Date(LAUNCH_ENDS_AT)).offers.every((offer) => !offer.regular)).toBe(true);
  });

  it('keeps mehendi, sangeet and the five links back until the app that has them is live', () => {
    const now = JSON.stringify(landingAt(december));
    expect(now).not.toMatch(/mehendi-|demo-invite-mehendi|demo-invite-sangeet|5 links|five links/i);
    expect(now).not.toMatch(/\bPro\b/);

    const wedding = offerIn(landingAt(december, true), 'wedding');
    expect(wedding.samples.map((design) => design.name)).toEqual(expect.arrayContaining(['Mehendi', 'Sangeet']));
    expect(wedding.gets[0]).toContain('5 links');
  });

  it('never calls a wedding free', () => {
    expect(offerIn(landingAt(december), 'wedding').firstFree).toBe(false);
  });

  it('tags each way to Google Play with the offer it came from', () => {
    const landing = landingAt(december);
    expect(offerIn(landing, 'wedding').playStore).toContain(encodeURIComponent('utm_campaign=wedding'));
    expect(offerIn(landing, 'gathering').playStore).toContain(encodeURIComponent('utm_campaign=birthday'));
    expect(landing.playStore).toContain(encodeURIComponent('utm_campaign=home'));
  });

  it('names a date that is near, by the day in India, and nothing otherwise', () => {
    expect(landingAt(december).season).toEqual({ text: 'Christmas is in 11 days', hash: 'wish' });
    // 24 December, 8 pm UTC is already Christmas in India.
    expect(landingAt(new Date('2026-12-24T20:00:00Z')).season?.text).toBe('Christmas is today');
    expect(landingAt(new Date('2026-12-28T10:00:00+05:30')).season?.text).toBe('New Year is in 4 days');
    expect(landingAt(new Date('2026-06-01T10:00:00+05:30')).season).toBeNull();
    expect(offerIn(landingAt(december), 'wish').samples[0]!.name).toBe('Christmas wish');
  });
});
