// What the front page sells: four things, each with its price and real samples to open. Prices and what each
// one includes come from `pricing.ts`, so the two pages cannot disagree. Server only (see `pricing.ts`).
import { contact } from './contact';
import { pricingAt, type PricingChoice, type PricingChoiceId } from './pricing';

/**
 * Turn on once the app version with the five-link wedding kit, mehendi and sangeet is live in BOTH stores.
 * On 14 December 2026 the iPhone app (1.0.3) still gave one link for a wedding purchase.
 */
export const NEW_APP_LIVE = false;

export type LandingSample = {
  name: string;
  line: string;
  href: string;
  /** A picture of its first screen, in `public/landing/designs`. */
  image: string;
};

export type LandingOffer = PricingChoice & {
  /** The part after # that opens this one: `/#wedding`. */
  hash: string;
  /** Short name on the picture tile. */
  tile: string;
  tileImage: string;
  /** Which part of the picture the tile shows (CSS object-position). */
  tileFocus: string;
  heading: string;
  intro: string;
  samples: LandingSample[];
  /** Whether "your first one is free" is said here. Never for a wedding. */
  firstFree: boolean;
  /** The Play listing, tagged so installs show which offer they came from. */
  playStore: string;
};

export type Landing = {
  offers: LandingOffer[];
  /** A date that is near, said plainly with a way to the wishes. Null the rest of the year. */
  season: { text: string; hash: string } | null;
  /** Said under the tiles while the launch prices last. */
  note: string | null;
  finePrint: string[];
  appStore: string;
  /** For the buttons that are about no one offer. */
  playStore: string;
  description: string;
};

const picture = (name: string) => `/landing/designs/${name}.webp`;

const sample = (name: string, line: string, slug: string, image: string): LandingSample => ({
  name,
  line,
  href: `/c/${slug}`,
  image: picture(image),
});

const WEDDING = [
  sample('Baraat road', 'Honk, and the baraat drives in', 'demo-invite-wedding-regal-example', 'wedding-baraat'),
  sample('Garden doors', 'Break the seal, walk into the garden', 'demo-invite-wedding-sage-example', 'wedding-garden'),
  sample('Pink City palace', 'Pull the rings on a golden gate', 'demo-invite-wedding-palace-nophoto-example', 'wedding-palace'),
  sample('Temple bells', 'Ring the bell, the doors open', 'demo-invite-wedding-mandir-example', 'wedding-mandir'),
  sample('Save the date', 'A calendar card you can save as a video', 'demo-invite-wedding-calendar-example', 'wedding-savedate'),
];

const WEDDING_FUNCTIONS = [
  sample('Mehendi', 'Hold to deepen the mehendi', 'demo-invite-mehendi-example', 'mehendi'),
  sample('Sangeet', 'Play the dhol to start the night', 'demo-invite-sangeet-example', 'sangeet'),
];

const CEREMONY = [
  sample('Garden doors', 'For an engagement', 'demo-invite-engagement-sage-example', 'engagement-garden'),
  sample('Pink City palace', 'For an anniversary', 'demo-invite-anniversary-palace-example', 'anniversary-palace'),
  sample('Baraat road', 'For an engagement', 'demo-invite-engagement-regal-example', 'engagement-baraat'),
  sample('Temple bells', 'For an engagement', 'demo-invite-engagement-mandir-example', 'engagement-mandir'),
];

const GATHERING = [
  sample('Birthday', 'Tap the balloon, the party starts', 'demo-invite-birthday-example', 'party-birthday'),
  sample('Baby shower', 'A soft welcome and the plan', 'demo-invite-baby_shower-example', 'party-babyshower'),
  sample('Housewarming', 'The address and directions in one tap', 'demo-invite-housewarming-example', 'party-housewarming'),
  sample('Graduation', 'The day, the place and replies', 'demo-invite-graduation-example', 'party-graduation'),
  sample('Party', 'Any get-together, big or small', 'demo-invite-party-example', 'party-party'),
];

const WISH_BIRTHDAY = sample('Birthday wish', 'Pip guards the gift until they open it', 'demo-birthday-maya-abc123', 'wish-birthday');
const WISH_CHRISTMAS = sample('Christmas wish', 'With its own look and surprise', 'demo-christmas-maya-abc123', 'wish-christmas');
const WISH_NEW_YEAR = sample('New Year wish', 'Start their year with your words', 'demo-new_year-maya-abc123', 'wish-newyear');
const WISH_ANNIVERSARY = sample('Anniversary wish', 'For a chapter you share', 'demo-anniversary-maya-abc123', 'wish-anniversary');
const WISH_THANKS = sample('Thank you', 'Let them know it mattered', 'demo-thank_you-maya-abc123', 'wish-thankyou');

/** Festivals on the same date every year, close enough to name. */
const SEASONS = [
  { label: 'Christmas', month: 12, day: 25 },
  { label: 'New Year', month: 1, day: 1 },
];
const SEASON_WITHIN_DAYS = 21;
const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** The nearest of those dates within three weeks, counted in days as India sees them. */
function seasonAt(now: Date): { label: string; days: number } | null {
  const india = new Date(now.getTime() + IST_OFFSET_MS);
  const today = Date.UTC(india.getUTCFullYear(), india.getUTCMonth(), india.getUTCDate());
  const near = SEASONS.map(({ label, month, day }) => {
    const thisYear = Date.UTC(india.getUTCFullYear(), month - 1, day);
    const next = thisYear >= today ? thisYear : Date.UTC(india.getUTCFullYear() + 1, month - 1, day);
    return { label, days: Math.round((next - today) / DAY_MS) };
  })
    .filter((s) => s.days <= SEASON_WITHIN_DAYS)
    .sort((a, b) => a.days - b.days);
  return near[0] ?? null;
}

type Shelf = Pick<LandingOffer, 'hash' | 'tile' | 'tileImage' | 'tileFocus' | 'heading' | 'intro' | 'samples' | 'firstFree'>;

/** In the order they are offered. */
const ORDER: PricingChoiceId[] = ['wedding', 'gathering', 'ceremony', 'wish'];

function shelves(newAppLive: boolean, festive: boolean): Record<PricingChoiceId, Shelf> {
  return {
    wedding: {
      hash: 'wedding',
      tile: 'Wedding',
      tileImage: picture('wedding-baraat'),
      tileFocus: '50% 80%',
      heading: 'Wedding invitations',
      intro: 'Open any design the way your guests will.',
      samples: newAppLive ? [...WEDDING, ...WEDDING_FUNCTIONS] : WEDDING,
      firstFree: false,
    },
    gathering: {
      hash: 'birthday',
      tile: 'Birthday or party',
      tileImage: picture('tile-party'),
      tileFocus: '50% 0%',
      heading: 'Birthday and party invitations',
      intro: 'Also baby shower, housewarming and graduation.',
      samples: GATHERING,
      firstFree: true,
    },
    ceremony: {
      hash: 'engagement',
      tile: 'Engagement or anniversary',
      tileImage: picture('wedding-garden'),
      tileFocus: '50% 70%',
      heading: 'Engagement and anniversary invitations',
      intro: 'Two names and one date, in the design you like.',
      samples: CEREMONY,
      firstFree: true,
    },
    wish: {
      hash: 'wish',
      tile: 'A wish for someone',
      tileImage: picture('wish-birthday'),
      tileFocus: '50% 18%',
      heading: 'Wishes they open like a present',
      intro: 'Your photo and your words, made for one person.',
      samples: festive
        ? [WISH_CHRISTMAS, WISH_NEW_YEAR, WISH_BIRTHDAY, WISH_ANNIVERSARY, WISH_THANKS]
        : [WISH_BIRTHDAY, WISH_ANNIVERSARY, WISH_THANKS, WISH_CHRISTMAS, WISH_NEW_YEAR],
      firstFree: true,
    },
  };
}

const playStoreFor = (campaign: string) =>
  `${contact.playStore}&referrer=${encodeURIComponent(`utm_source=landing&utm_medium=web&utm_campaign=${campaign}`)}`;

export function landingAt(now: Date, newAppLive: boolean = NEW_APP_LIVE): Landing {
  const pricing = pricingAt(now);
  const season = seasonAt(now);
  const all = shelves(newAppLive, season !== null);

  const offers = ORDER.map((id): LandingOffer => {
    const choice = pricing.choices.find((item) => item.id === id)!;
    const shelf = all[id];
    const kit = newAppLive && id === 'wedding';
    return {
      ...choice,
      ...shelf,
      gets: kit
        ? ['5 links: save the date, the invitation and three more, such as mehendi or sangeet', ...choice.gets]
        : choice.gets,
      playStore: playStoreFor(shelf.hash),
    };
  });

  const when = season && (season.days === 0 ? 'today' : season.days === 1 ? 'tomorrow' : `in ${season.days} days`);

  return {
    offers,
    season: season ? { text: `${season.label} is ${when}`, hash: all.wish.hash } : null,
    note: pricing.note,
    finePrint: pricing.finePrint,
    appStore: contact.appStore,
    playStore: playStoreFor('home'),
    description: pricing.description,
  };
}
