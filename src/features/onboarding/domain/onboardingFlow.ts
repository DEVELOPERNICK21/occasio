import type { Audience, Occasion } from '../../create/domain/templateSchema';
import { daysUntilPersonDate } from '../../vault/domain/personRules';
import type { PersonDate } from '../../vault/domain/types';
import { AUTO_SEND_LIVE, COMING_SOON } from '../../vault/domain/autoSendStatus';

/**
 * First-run funnel. It follows the order people actually decide in:
 *
 *   who      the one person they would hate to let down (a real choice, not a form)
 *   when     their date, so everything after it is about a real day
 *   source   how they found Occasio: one optional tap, only so we can see what is working
 *   dream    open the gift: feel what the other person feels
 *   fear     picture the day it is forgotten: the cost of doing nothing
 *   ready    the relief: how Occasio makes sure it does not happen, then straight to the free card
 *
 * Emotion is allowed to carry the flow; invention is not. Every number on
 * screen comes from the person's own date or from what the app really enforces,
 * and there is never a timer, a made-up count or a "limited time". The tone
 * guard in __tests__/onboarding keeps it that way. Every step can be skipped
 * and has Back.
 */
export type OnboardingStepId = 'who' | 'when' | 'source' | 'dream' | 'fear' | 'ready';

export const ONBOARDING_STEPS: readonly OnboardingStepId[] = [
  'who',
  'when',
  'source',
  'dream',
  'fear',
  'ready',
] as const;

/** Only the two occasions with a yearly date. Everything else is chosen later, in Create. */
export type DateOccasion = Extract<Occasion, 'birthday' | 'anniversary'>;

export const DATE_OCCASIONS: readonly { id: DateOccasion; label: string }[] = [
  { id: 'birthday', label: 'Birthday' },
  { id: 'anniversary', label: 'Anniversary' },
] as const;

/** How the person found Occasio. One tap, optional, and never tied to a name. */
export type SourceId = 'store' | 'social' | 'search' | 'card' | 'friend' | 'other';

export type SourceOption = { id: SourceId; label: string; detail: string };

export const SOURCE_OPTIONS: readonly SourceOption[] = [
  { id: 'store', label: 'App Store or Google Play', detail: 'Searching or browsing' },
  { id: 'social', label: 'Instagram, Facebook or YouTube', detail: 'A post, a video or an ad' },
  { id: 'search', label: 'Google', detail: 'Searching or asking' },
  { id: 'card', label: 'A card someone sent me', detail: 'I opened it and wanted to make one' },
  { id: 'friend', label: 'Family or a friend', detail: 'Word of mouth' },
  { id: 'other', label: 'Somewhere else', detail: 'Anywhere not listed' },
] as const;

export type OnboardingAnswers = {
  audience: Audience | null;
  occasion: Occasion | null;
  /** The text of the date field, `dd/mm/yyyy` or empty. The year is ignored: only the day repeats. */
  dateText: string;
  /** Where they heard about Occasio; null when they did not say. Counted only, never handed to Create. */
  source?: SourceId | null;
};

export const EMPTY_ONBOARDING_ANSWERS: OnboardingAnswers = {
  audience: null,
  occasion: null,
  dateText: '',
  source: null,
};

/** What the person picked, handed to the Create flow when onboarding ends. */
export type OnboardingIntent = { audience: Audience; occasion: Occasion };

export function stepIndex(step: OnboardingStepId): number {
  return ONBOARDING_STEPS.indexOf(step);
}

export function progressLabel(index: number): string {
  return `Step ${index + 1} of ${ONBOARDING_STEPS.length}`;
}

/** Saves a tap: a partner's moment is usually an anniversary, anyone else's a birthday. */
export function defaultOccasionFor(audience: Audience): Occasion {
  return audience === 'partner' ? 'anniversary' : 'birthday';
}

const PHRASE: Record<Audience, string> = {
  mom: 'Mom',
  dad: 'Dad',
  partner: 'your partner',
  friend: 'your best friend',
  family: 'your family',
  someone_special: 'someone special',
};

const POSSESSIVE: Record<Audience, string> = {
  mom: "Mom's",
  dad: "Dad's",
  partner: "your partner's",
  friend: "your best friend's",
  family: "your family's",
  someone_special: 'their',
};

export function audiencePhrase(audience: Audience | null): string {
  return audience ? PHRASE[audience] : 'someone special';
}

const TICKET_NAME: Record<Audience, string> = {
  mom: 'Mom',
  dad: 'Dad',
  partner: 'Partner',
  friend: 'Best friend',
  family: 'Family',
  someone_special: 'Someone special',
};

export const TICKET_EYEBROW = 'A surprise for';

/** The short name on the gift ticket, the same ticket the recipient meets on the web. */
export function ticketName(audience: Audience | null): string {
  return audience ? TICKET_NAME[audience] : 'Someone special';
}

export function recipientLine(audience: Audience | null): string {
  return `For ${audiencePhrase(audience)}`;
}

function occasionWord(occasion: Occasion | null): 'birthday' | 'anniversary' {
  return occasion === 'anniversary' ? 'anniversary' : 'birthday';
}

/** "Mom's birthday", "your anniversary", "their birthday": the day, in the way the person would say it. */
export function dayLabel(audience: Audience | null, occasion: Occasion | null): string {
  const word = occasionWord(occasion);
  if (audience === 'partner' && word === 'anniversary') {
    return 'your anniversary';
  }
  const owner = audience ? POSSESSIVE[audience] : 'their';
  return `${owner} ${word}`;
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** `dd/mm/yyyy` → the day that repeats each year. `null` for anything that is not a real calendar day. */
export function parseOnboardingDate(text: string): PersonDate | null {
  const parts = text.split('/').map((part) => Number.parseInt(part, 10));
  const [day, month] = parts;
  if (!Number.isInteger(day) || !Number.isInteger(month) || !day || !month) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  // 2000 is a leap year, so 29 February is accepted; 31 April and the like are not.
  const check = new Date(2000, month - 1, day);
  return check.getMonth() === month - 1 && check.getDate() === day ? { month, day } : null;
}

/** Whole days until the next time this date comes round; `null` when there is no date. */
export function daysUntilDate(answers: OnboardingAnswers, now = new Date()): number | null {
  const date = parseOnboardingDate(answers.dateText);
  return date ? daysUntilPersonDate(date, now) : null;
}

/** "Mom's birthday is in 23 days." Computed from their date, never invented. */
export function countdownLine(
  audience: Audience | null,
  occasion: Occasion | null,
  days: number,
): string {
  const label = capitalise(dayLabel(audience, occasion));
  if (days === 0) {
    return `${label} is today.`;
  }
  if (days === 1) {
    return `${label} is tomorrow.`;
  }
  return `${label} is in ${days} days.`;
}

/**
 * The honest push: a real date that is close, and how little the card takes.
 * Nothing when the day is far off or unknown, because there is nothing true to say.
 */
export function readyUrgency(days: number | null): string | null {
  if (days === null || days > 30) {
    return null;
  }
  return days <= 7
    ? 'That is close. A card takes about two minutes.'
    : 'A card takes about two minutes. Start now and it is done.';
}

export function canContinue(step: OnboardingStepId, answers: OnboardingAnswers): boolean {
  switch (step) {
    case 'who':
      return answers.audience !== null;
    case 'when':
      return parseOnboardingDate(answers.dateText) !== null;
    default:
      return true;
  }
}

/** Both answers → the person's first card starts pre-filled. Otherwise nothing is carried over. */
export function intentFrom(answers: OnboardingAnswers): OnboardingIntent | null {
  return answers.audience && answers.occasion
    ? { audience: answers.audience, occasion: answers.occasion }
    : null;
}

export type StepCopy = { title: string; body: string };

export function stepCopy(
  step: OnboardingStepId,
  answers: Pick<OnboardingAnswers, 'audience' | 'occasion'>,
): StepCopy {
  const { audience, occasion } = answers;
  const day = dayLabel(audience, occasion);
  switch (step) {
    case 'who':
      return {
        title: 'Who do you never want to forget?',
        body: 'Pick one to start. You can add more people later.',
      };
    case 'when':
      return {
        title: `When is ${day}?`,
        body: "I'll count the days for you.",
      };
    case 'source':
      return {
        title: 'How did you hear about Occasio?',
        body: 'One tap. It only helps us see what is working. You can skip it.',
      };
    case 'dream':
      return {
        title: `Picture ${audiencePhrase(audience)} opening this.`,
        body: 'Tap the gift.',
      };
    case 'fear':
      return {
        title: 'Now picture the day you forget.',
        body: `A late \u201Chappy ${occasionWord(occasion)}\u201D never lands the same. ${capitalise(day)} comes once a year, and it does not wait.`,
      };
    case 'ready':
      return {
        title: `Be ready before ${day}.`,
        body: 'Save the date once. Occasio prepares the card on the day, and you approve it before anything is sent.',
      };
  }
}

/** What Pip says in the little bubble on the calmer steps. One short line, no pressure. */
export function pipSays(step: OnboardingStepId): string | null {
  switch (step) {
    case 'who':
      return "Hi, I'm Pip. I help people remember.";
    case 'when':
      return 'Tell me the day and I will keep count.';
    case 'ready':
      return 'Leave the remembering to me.';
    default:
      return null;
  }
}

export const DREAM_OPENED_LINE =
  'That look when someone feels remembered. You can give it every year.';

export const GIFT_OPENED_CAPTION =
  'They open it from a link in their browser. No app or account needed.';

export const SKIP_DATE_LABEL = "I'll add the date later";

export const REMEMBER_TRUST_LINE = 'You get 2 hours to approve, edit or cancel before it goes.';

export type TimelineStep = { id: string; title: string; detail: string };

/**
 * The real sequence, in plain words. It ends with the person sending the link:
 * that is what approving does today, so it is what we say.
 */
export const AUTO_SEND_TIMELINE: readonly TimelineStep[] = [
  { id: 'save', title: 'You save the date once', detail: 'Birthday or anniversary, kept in your Vault.' },
  { id: 'prepare', title: 'On the day, the card is prepared', detail: 'From the photo and message you chose.' },
  { id: 'review', title: 'You review it for 2 hours', detail: 'Approve, edit or cancel.' },
  { id: 'send', title: 'Then you send it in one tap', detail: 'Nothing goes out without your say.' },
] as const;

/** The label on the auto-send preview in onboarding: the plan it comes with, or that it is on its way. */
export const AUTO_SEND_TAG = AUTO_SEND_LIVE ? 'Occasio Pro' : COMING_SOON;

export function autoSendToggleLabel(audience: Audience | null): string {
  return `Auto-send for ${audiencePhrase(audience)}`;
}

/** One honest reassurance under each step's button. */
export function trustLine(step: OnboardingStepId): string {
  switch (step) {
    case 'who':
      return 'No account needed to start.';
    case 'when':
      return 'Only used to count the days. It stays on this phone.';
    case 'source':
      return 'Optional, and never tied to your name.';
    case 'dream':
      return 'Only people with your link can open it.';
    case 'fear':
      return 'There is an easy way to make sure it does not happen.';
    case 'ready':
      return 'Your first card is free, and saving dates is free.';
  }
}

export function continueLabel(step: OnboardingStepId): string {
  switch (step) {
    case 'fear':
      return "I won't forget";
    case 'ready':
      return 'Create your first card';
    default:
      return 'Continue';
  }
}

/** Every user-facing string in the flow, for the tone guard test. */
export function allCopyFor(audience: Audience, occasion: Occasion = 'birthday'): string[] {
  const answers = { audience, occasion };
  const steps = ONBOARDING_STEPS.flatMap((step) => {
    const copy = stepCopy(step, answers);
    return [copy.title, copy.body];
  });
  return [
    ...steps,
    ...ONBOARDING_STEPS.flatMap((step) => {
      const says = pipSays(step);
      return says ? [says] : [];
    }),
    TICKET_EYEBROW,
    ticketName(audience),
    DREAM_OPENED_LINE,
    GIFT_OPENED_CAPTION,
    SKIP_DATE_LABEL,
    REMEMBER_TRUST_LINE,
    ...ONBOARDING_STEPS.map(trustLine),
    ...ONBOARDING_STEPS.map(continueLabel),
    ...SOURCE_OPTIONS.flatMap((option) => [option.label, option.detail]),
    autoSendToggleLabel(audience),
    recipientLine(audience),
    countdownLine(audience, occasion, 0),
    countdownLine(audience, occasion, 1),
    countdownLine(audience, occasion, 23),
    readyUrgency(3) ?? '',
    readyUrgency(20) ?? '',
    ...AUTO_SEND_TIMELINE.flatMap((t) => [t.title, t.detail]),
  ];
}
