// What the public price page shows. Server only: `cardAllowance` uses Node, so client components
// take these as props and import the types alone.
//
// The stores charge the money, so a price changed there must be changed here too.
import { FREE_LINK_TTL_DAYS, PRO_LINK_TTL_DAYS } from './cardAllowance';
import { contact } from './contact';

export type PricingChoiceId = 'wedding' | 'ceremony' | 'gathering' | 'wish';

export type PricingChoice = {
  id: PricingChoiceId;
  name: string;
  price: string;
  /** What the price goes to after the launch, shown crossed out. Null once the launch is over. */
  regular: string | null;
  /** Said under the tiles while this one is picked. Null once the launch is over. */
  note: string | null;
  /** What Pip says when this one is picked. */
  pipSays: string;
  forWhat: string;
  gets: string[];
  sample: string;
};

/** The same figures and end date as the app (`src/features/billing/domain/launchPrice.ts`). */
export const LAUNCH_PRICES = {
  wish: { launch: 49, regular: 149 },
  invitation: { launch: 99, regular: 399 },
  wedding: { launch: 299, regular: 799 },
};

/** The end of 31 January 2027 in India. */
export const LAUNCH_ENDS_AT = Date.parse('2027-02-01T00:00:00+05:30');

const paidLinkLasts = PRO_LINK_TTL_DAYS === 365 ? '1 year' : `${PRO_LINK_TTL_DAYS} days`;

const INVITATION_GETS = [
  'Countdown, plan of the day, directions and replies',
  'Change the date or venue any time',
  `Share with all your guests for ${paidLinkLasts}`,
];

type Entry = Omit<PricingChoice, 'price' | 'regular' | 'note'> & {
  offer: keyof typeof LAUNCH_PRICES;
};

// The app in the stores still gives one link for a wedding purchase, so the five-link kit is not
// promised here until the release that gives it is live.
const ENTRIES: Entry[] = [
  {
    id: 'wedding',
    offer: 'wedding',
    name: 'Wedding',
    pipSays: 'A wedding. Pip is already dressed.',
    forWhat: 'Mehendi to reception, all in one plan',
    gets: INVITATION_GETS,
    sample: '/c/demo-invite-wedding-palace-nophoto-example',
  },
  {
    id: 'ceremony',
    offer: 'invitation',
    name: 'Engagement or anniversary',
    pipSays: 'Two names and one date. Lovely.',
    forWhat: 'For the ring and the milestones',
    gets: INVITATION_GETS,
    sample: '/c/demo-invite-engagement-sage-example',
  },
  {
    id: 'gathering',
    offer: 'invitation',
    name: 'Birthday or party',
    pipSays: 'Cake first, questions later.',
    forWhat: 'Also baby shower, housewarming and graduation',
    gets: INVITATION_GETS,
    sample: '/c/demo-invite-birthday-example',
  },
  {
    id: 'wish',
    offer: 'wish',
    name: 'Wish card',
    pipSays: 'A wish they open like a present.',
    forWhat: 'One person, one card, made by you',
    gets: [
      'Opens like a present on any phone',
      `One card, link works for ${FREE_LINK_TTL_DAYS} days`,
    ],
    sample: '/c/demo-mom-abc123',
  },
];

const FINE_PRINT: string[] = [
  'Prices in India. The app shows your exact price before you pay.',
  `Your first card or invitation is free, with a link for ${FREE_LINK_TTL_DAYS} days. It needs a Google or Apple sign-in. A wedding is always paid.`,
  'A free invitation ends with an Occasio line. A paid one does not.',
  'One purchase makes one link, and the names on it stay the same.',
  'Guests and the people you wish need no app.',
];

export type Pricing = {
  choices: PricingChoice[];
  /** Said under the tiles before anything is picked. Null once the launch is over. */
  note: string | null;
  finePrint: string[];
  /** For the page's preview when the link is shared. */
  description: string;
};

/** Launch prices until 31 January, then the regular ones with nothing crossed out. */
export function pricingAt(now: Date): Pricing {
  const launching = now.getTime() < LAUNCH_ENDS_AT;
  const priceOf = (offer: keyof typeof LAUNCH_PRICES) =>
    `₹${LAUNCH_PRICES[offer][launching ? 'launch' : 'regular']}`;

  return {
    choices: ENTRIES.map(({ offer, ...entry }) => {
      const regular = launching ? `₹${LAUNCH_PRICES[offer].regular}` : null;
      return {
        ...entry,
        price: priceOf(offer),
        regular,
        note: regular ? `Launch price until 31 January. ${regular} from 1 February.` : null,
      };
    }),
    note: launching ? 'Launch prices until 31 January. Crossed prices start on 1 February.' : null,
    finePrint: FINE_PRINT,
    description: `One link for every guest. Invitations from ${priceOf('invitation')}, weddings ${priceOf('wedding')}. Your first one is free.`,
  };
}

/** The store listings, tagged so the Play Console shows installs that came from this page. */
export const PRICING_STORES = {
  play: `${contact.playStore}&referrer=${encodeURIComponent('utm_source=pricing&utm_medium=web')}`,
  apple: contact.appStore,
};
