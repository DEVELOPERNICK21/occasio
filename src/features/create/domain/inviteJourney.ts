/**
 * The invitation steps as a short conversation rather than a form: one question at a time, the next
 * opening once the last is answered, and the card at the top filling in as the host goes. These are
 * the rules behind that: what is asked, what counts as answered, how many pieces are in place and
 * which small picture stands for each part of the day.
 */

import {
  INVITATION_LIMITS,
  OCCASION_INFO,
  fieldDateToIso,
  isSaveTheDate,
  isoToFieldDate,
  type InvitationDraft,
  type InvitationOccasion,
} from './invitation';

/** How the first question is put, for each occasion. */
const WHO_QUESTION: Record<InvitationOccasion, string> = {
  wedding: 'Who is getting married?',
  mehendi: 'Whose mehendi is it?',
  sangeet: 'Whose sangeet is it?',
  engagement: 'Who is getting engaged?',
  anniversary: 'Whose anniversary is it?',
  birthday: 'Whose birthday is it?',
  baby_shower: 'Who is the baby shower for?',
  housewarming: 'Whose new home is it?',
  graduation: 'Who is graduating?',
  party: 'Who is hosting?',
};

export function whoQuestion(occasion: InvitationOccasion): string {
  return WHO_QUESTION[occasion];
}

/** The questions of the first step, in the order they open. */
export type DetailsQuestion = 'names' | 'day' | 'place';

export const DETAILS_QUESTIONS: readonly DetailsQuestion[] = ['names', 'day', 'place'];

const filled = (value: string, max: number) => value.replace(/\s+/g, ' ').trim().slice(0, max).length > 0;

/** Whether one question of the first step has its answer. */
export function isAnswered(draft: InvitationDraft, question: DetailsQuestion): boolean {
  switch (question) {
    case 'names':
      return (
        filled(draft.nameOne, INVITATION_LIMITS.name) &&
        (!OCCASION_INFO[draft.occasion].couple || filled(draft.nameTwo, INVITATION_LIMITS.name))
      );
    case 'day':
      return fieldDateToIso(isoToFieldDate(draft.date)) !== '';
    case 'place':
      return filled(draft.venueName, INVITATION_LIMITS.venue);
  }
}

/**
 * How many questions are open: every answered one, and the first one still waiting. A draft opened
 * for editing, already answered, shows them all.
 */
export function openQuestions(draft: InvitationDraft): DetailsQuestion[] {
  const open: DetailsQuestion[] = [];
  for (const question of DETAILS_QUESTIONS) {
    open.push(question);
    if (!isAnswered(draft, question)) break;
  }
  return open;
}

/** The place question: a town for Save the date, the venue for everything else. */
export function placeQuestion(draft: Pick<InvitationDraft, 'occasion' | 'design'>): string {
  return isSaveTheDate(draft) ? 'Which town or city?' : 'Where is it?';
}

/** A piece of the card: required ones bloom on the card's meter; touches are the optional extras. */
export type CardPiece = { id: string; label: string; done: boolean };

/** The required pieces of the first step, for the meter on the card. */
export function detailsPieces(draft: InvitationDraft): CardPiece[] {
  return [
    { id: 'names', label: OCCASION_INFO[draft.occasion].couple ? 'Names' : 'Name', done: isAnswered(draft, 'names') },
    { id: 'day', label: 'Day', done: isAnswered(draft, 'day') },
    { id: 'place', label: isSaveTheDate(draft) ? 'Town' : 'Venue', done: isAnswered(draft, 'place') },
  ];
}

/** The optional extras a host has added, each one a small flourish on the card. */
export function touchesAdded(draft: InvitationDraft, note = ''): number {
  if (isSaveTheDate(draft)) return 0;
  return [
    draft.parentsOne || draft.parentsTwo,
    draft.tagline,
    draft.venueAddress,
    draft.dressCode,
    draft.hostLine,
    draft.rsvpPhone,
    draft.rsvpBy,
    draft.blessing !== 'none' ? 'yes' : '',
    note,
  ].filter((value) => value.trim().length > 0).length;
}

/** Whole days from today to `YYYY-MM-DD`, or null for an empty or unreal day. */
export function daysToGo(iso: string, today: Date): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match || !fieldDateToIso(isoToFieldDate(iso))) return null;
  const day = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((day - now) / 86_400_000);
}

/** "Today", "Tomorrow", "In 84 days", or nothing for a day that has passed. */
export function countdownLine(days: number | null): string {
  if (days === null || days < 0) return '';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** The parts of a day as a tear-off calendar page shows them, or null. */
export function calendarPage(iso: string): { month: string; day: number; weekday: string; year: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match || !fieldDateToIso(isoToFieldDate(iso))) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const weekday = new Date(Date.UTC(year, month, day)).getUTCDay();
  return { month: MONTHS[month]!, day, weekday: WEEKDAYS[weekday]!, year };
}

/** "Tue 23 Feb": short enough for half a row, with the weekday guests plan around. */
export function shortDayLabel(iso: string): string {
  const page = calendarPage(iso);
  return page ? `${page.weekday.slice(0, 3)} ${page.day} ${page.month.slice(0, 3)}` : '';
}

/** Which small picture stands for a part of the day, from the words of its title. Same as the page. */
export type EventKind =
  | 'henna'
  | 'music'
  | 'turmeric'
  | 'ceremony'
  | 'dinner'
  | 'cake'
  | 'games'
  | 'ring'
  | 'puja'
  | 'drinks'
  | 'other';

const EVENT_WORDS: ReadonlyArray<readonly [EventKind, RegExp]> = [
  ['henna', /mehendi|mehndi|henna/i],
  ['music', /sangeet|music|dance|dancing|dj|concert|garba/i],
  ['turmeric', /haldi|pithi|tilak/i],
  ['ring', /ring|engagement|roka|sagai/i],
  ['puja', /puja|pooja|havan|griha|pravesh|satyanarayan|ceremony|phera|jaimala|vidaai|baraat/i],
  ['cake', /cake|candle/i],
  ['games', /game|play|quiz/i],
  ['drinks', /drink|cocktail|toast|brunch|tea/i],
  ['dinner', /dinner|lunch|feast|food|reception|buffet|meal/i],
];

/** Mirrors `eventKind` in docs-site `lib/invitationTheme.ts`, so the app shows the picture guests see. */
export function eventKind(title: string): EventKind {
  for (const [kind, pattern] of EVENT_WORDS) {
    if (pattern.test(title)) return kind;
  }
  if (/wedding|marriage|vivah|nikah|shaadi|shadi/i.test(title)) return 'ceremony';
  return 'other';
}

/**
 * The picture of the couple for each part of the day, as the ceremony pages show it (docs-site
 * `scenes/ceremony/art.ts`). Only the couple occasions use them; every other occasion has an icon.
 */
export const EVENT_PICTURE: Record<EventKind, string> = {
  henna: 'couple-sitting',
  music: 'couple-dance',
  turmeric: 'couple-cheer',
  ring: 'couple-proposal',
  puja: 'mandap',
  ceremony: 'mandap',
  drinks: 'couple-toast',
  dinner: 'couple-standing',
  cake: 'couple-cheer',
  games: 'couple-cheer',
  other: 'couple-standing',
};
