import { receiptLine } from '../../src/features/history/domain/historyList';
import type { HistoryEntry } from '../../src/features/history/domain/types';

function entry(overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    id: 'c1',
    userId: 'u1',
    creationId: 'c1',
    shareSlug: 'abc123',
    shareUrl: 'https://example.test/c/abc123',
    recipientName: 'Asha',
    templateType: 'birthday',
    message: '',
    createdAt: '2026-12-01T10:00:00.000Z',
    expiresAt: '2026-12-31T10:00:00.000Z',
    ...overrides,
  };
}

describe('what the sender sees about how a card was received', () => {
  it('says nothing until the website has said something, so an old card is never called unopened', () => {
    expect(receiptLine(entry())).toBeNull();
    expect(receiptLine(entry({ opens: 0, hearts: 0, firstOpenedAt: null }))).toBeNull();
  });

  it('says how soon a wish was first opened, and the hearts', () => {
    expect(receiptLine(entry({ firstOpenedAt: '2026-12-01T10:00:20.000Z', opens: 1 }))).toBe('Opened within a minute');
    expect(receiptLine(entry({ firstOpenedAt: '2026-12-01T10:04:00.000Z', opens: 2, hearts: 1 }))).toBe(
      'Opened 4 minutes after you shared it · 1 heart',
    );
    expect(receiptLine(entry({ firstOpenedAt: '2026-12-01T13:00:00.000Z', hearts: 3 }))).toBe(
      'Opened 3 hours after you shared it · 3 hearts',
    );
    expect(receiptLine(entry({ firstOpenedAt: '2026-12-03T10:00:00.000Z' }))).toBe('Opened 2 days after you shared it');
  });

  it('counts the opens of an invitation, which many guests open', () => {
    expect(receiptLine(entry({ templateType: 'invitation', firstOpenedAt: '2026-12-01T10:05:00.000Z', opens: 38 }))).toBe(
      'Opened 38 times',
    );
    expect(receiptLine(entry({ templateType: 'invitation', opens: 1, hearts: 2 }))).toBe('Opened once · 2 hearts');
  });
});
