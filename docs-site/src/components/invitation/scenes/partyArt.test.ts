import { existsSync, statSync } from 'fs';
import { join } from 'path';
import { OCCASION_INFO, OCCASIONS } from '../../../lib/invitation';
import { OCCASION_ART, PARTY_ART, PARTY_EVENT_ART } from './partyArt';

const publicFile = (src: string) => join(process.cwd(), 'docs-site', 'public', src);

describe('party art', () => {
  const all = [...Object.values(PARTY_ART), ...Object.values(PARTY_EVENT_ART), ...Object.values(OCCASION_ART)];

  it('points at pictures that exist', () => {
    for (const src of all) {
      expect(existsSync(publicFile(src))).toBe(true);
    }
  });

  it('keeps every picture small, so the page stays light', () => {
    for (const src of new Set(all)) {
      expect(statSync(publicFile(src)).size).toBeLessThan(30 * 1024);
    }
  });

  it('gives an occasion picture only to occasions that are not for a couple', () => {
    for (const occasion of Object.keys(OCCASION_ART)) {
      expect(OCCASIONS).toContain(occasion);
      expect(OCCASION_INFO[occasion as (typeof OCCASIONS)[number]].couple).toBe(false);
    }
  });
});
