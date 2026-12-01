import { templateLabel } from '../../create/domain/templates';
import type { HistoryEntry } from './types';
import { isHistoryEntryExpired } from './historyRules';

export type HistorySummary = {
  total: number;
  active: number;
  thisMonth: number;
};

export function recipientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function filterHistoryEntries(
  entries: HistoryEntry[],
  query: string,
): HistoryEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter(
    (entry) =>
      entry.recipientName.toLowerCase().includes(needle) ||
      entry.templateType.toLowerCase().includes(needle) ||
      // A festival is found by its name too: "new year", not only the stored "new_year".
      templateLabel(entry.templateType, '').toLowerCase().includes(needle) ||
      entry.message.toLowerCase().includes(needle),
  );
}

/** Active links first, expired last. Otherwise keeps the incoming order. */
export function sortHistoryEntries(
  entries: HistoryEntry[],
  now = new Date(),
): HistoryEntry[] {
  return entries
    .map((entry, index) => ({
      entry,
      index,
      expired: isHistoryEntryExpired(entry, now),
    }))
    .sort((a, b) => Number(a.expired) - Number(b.expired) || a.index - b.index)
    .map((item) => item.entry);
}

export function summarizeHistory(
  entries: HistoryEntry[],
  now = new Date(),
): HistorySummary {
  const month = now.getMonth();
  const year = now.getFullYear();

  return {
    total: entries.length,
    active: entries.filter((entry) => !isHistoryEntryExpired(entry, now)).length,
    thisMonth: entries.filter((entry) => {
      const created = new Date(entry.createdAt);
      return created.getMonth() === month && created.getFullYear() === year;
    }).length,
  };
}

export function historyStatusHeadline(entry: HistoryEntry, now = new Date()): string {
  if (isHistoryEntryExpired(entry, now)) {
    return 'Link expired';
  }
  const daysLeft = Math.ceil(
    (new Date(entry.expiresAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (daysLeft <= 0) return 'Expires today';
  if (daysLeft === 1) return 'Active for 1 more day';
  return `Active for ${daysLeft} more days`;
}

function waitLabel(ms: number): string {
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return 'within a minute';
  if (minutes < 60) return minutes === 1 ? '1 minute' : `${minutes} minutes`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return hours === 1 ? '1 hour' : `${hours} hours`;
  const days = Math.round(hours / 24);
  return days === 1 ? '1 day' : `${days} days`;
}

/**
 * What the sender may know about how their card was received: when it was first opened (an
 * invitation, how many times, since many guests open it) and the hearts. Null when the website has
 * said nothing about this card yet, which is also the case for cards made before it kept count, so
 * an old card is never called unopened.
 */
export function receiptLine(entry: HistoryEntry): string | null {
  const opens = entry.opens ?? 0;
  const hearts = entry.hearts ?? 0;
  if (!entry.firstOpenedAt && opens === 0 && hearts === 0) return null;
  const parts: string[] = [];
  if (entry.templateType === 'invitation') {
    if (opens > 0) parts.push(opens === 1 ? 'Opened once' : `Opened ${opens} times`);
  } else if (entry.firstOpenedAt) {
    const wait = new Date(entry.firstOpenedAt).getTime() - new Date(entry.createdAt).getTime();
    const label = waitLabel(Math.max(0, wait));
    parts.push(label === 'within a minute' ? 'Opened within a minute' : `Opened ${label} after you shared it`);
  }
  if (hearts > 0) parts.push(hearts === 1 ? '1 heart' : `${hearts} hearts`);
  return parts.length > 0 ? parts.join(' · ') : null;
}
