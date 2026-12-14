import { DEFAULT_DESIGN, offersDesigns, type InvitationDesign, type Occasion } from './invitation';

/**
 * How each occasion looks and what its small games are called. Pure data, shared by the invitation
 * page, the link-preview image and their tests, so a wedding is never a birthday by accident.
 *
 * Two families share one engine: `regal` (doors, marigolds, lamps) for the ceremonies, and `party`
 * (balloons, confetti, stars) for everything lighter.
 */

export type Family = 'regal' | 'party';

/**
 * Which set of artwork and which entrance an invitation uses. `party` is the one look of every
 * non-ceremony; a mehendi and a sangeet each have their own.
 */
export type Look = InvitationDesign | 'party' | 'mehendi' | 'sangeet';

export type Palette = {
  /** The page. */
  bg: string;
  /** Cards and the pass. */
  paper: string;
  /** Buttons and headings: carries white text. */
  primary: string;
  primaryDeep: string;
  /** Rules and borders. */
  accent: string;
  accentSoft: string;
  /** The bright note: flowers, flames, the second colour. */
  pop: string;
  alert: string;
  ink: string;
  muted: string;
  confetti: string[];
};

export type Copy = {
  gateEyebrow: string;
  gateHint: string;
  /** "lamp" or "star": what a guest collects, one per event. */
  token: string;
  tokens: string;
  /** What the guest does to it, and how they take it back: "Light" and "Put out". */
  tokenDo: string;
  tokenUndo: string;
  tokenIntro: string;
  tokenDone: string;
  showerHint: string;
  passTitle: string;
};

export type InvitationTheme = {
  family: Family;
  look: Look;
  palette: Palette;
  copy: Copy;
};

const REGAL_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Honk to start the baraat',
  token: 'garland',
  tokens: 'garlands',
  tokenDo: 'Hang',
  tokenUndo: 'Take down',
  tokenIntro: 'Honk at each stop to hang its garland',
  tokenDone: 'Every stop has its garland. Thank you for being part of this.',
  showerHint: 'Tap the car to honk',
  passTitle: 'Baraat pass',
};

const PARTY_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Tap the balloon',
  token: 'star',
  tokens: 'stars',
  tokenDo: 'Collect',
  tokenUndo: 'Return',
  tokenIntro: 'Collect a star for each plan',
  tokenDone: 'Every star is yours. See you there.',
  showerHint: 'Tap the photo for confetti',
  passTitle: 'Party pass',
};

const MARIGOLD_CONFETTI = ['#F29A1F', '#F6C945', '#E36F8F', '#A3231B', '#FFF3D6'];

const MEHENDI_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Press and hold to deepen the mehendi',
  token: 'bangle',
  tokens: 'bangles',
  tokenDo: 'Slip on',
  tokenUndo: 'Take off',
  tokenIntro: 'Slip on a bangle for each part of the day',
  tokenDone: 'Your wrist is full. See you in the courtyard.',
  showerHint: 'Tap the bangles as you read the plan',
  passTitle: 'Mehendi pass',
};

const SANGEET_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Play the dhol three times',
  token: 'beat',
  tokens: 'beats',
  tokenDo: 'Add',
  tokenUndo: 'Remove',
  tokenIntro: 'Add a beat for each part of the night',
  tokenDone: 'The rhythm is complete. Bring your dancing shoes.',
  showerHint: 'Tap the beats as you read the plan',
  passTitle: 'Dance pass',
};

export const THEMES: Record<Occasion, InvitationTheme> = {
  wedding: {
    family: 'regal',
    look: 'regal',
    copy: REGAL_COPY,
    palette: {
      bg: '#fbf4e4',
      paper: '#fffbf1',
      primary: '#1f4d3a',
      primaryDeep: '#123626',
      accent: '#bf9335',
      accentSoft: '#e7d3a0',
      pop: '#f29a1f',
      alert: '#a3231b',
      ink: '#2b2118',
      muted: '#6e6250',
      confetti: MARIGOLD_CONFETTI,
    },
  },
  // Henna afternoon: leaf green and marigold on cream.
  mehendi: {
    family: 'regal',
    look: 'mehendi',
    copy: MEHENDI_COPY,
    palette: {
      bg: '#fbf6e3',
      paper: '#fffcef',
      primary: '#3f5e1f',
      primaryDeep: '#27400f',
      accent: '#b8902f',
      accentSoft: '#eedd9f',
      pop: '#e8941a',
      alert: '#8c3b1e',
      ink: '#2a2110',
      muted: '#665a3c',
      confetti: ['#E8941A', '#F6C945', '#7A9A2E', '#8C3B1E', '#FFF3D6'],
    },
  },
  // A night of music: deep plum and magenta, lit by gold.
  sangeet: {
    family: 'regal',
    look: 'sangeet',
    copy: SANGEET_COPY,
    palette: {
      bg: '#fbf1f6',
      paper: '#fffafc',
      primary: '#5b1e6e',
      primaryDeep: '#2c1250',
      accent: '#c79a3e',
      accentSoft: '#f0dcae',
      pop: '#d6246e',
      alert: '#a3231b',
      ink: '#24143a',
      muted: '#6a5778',
      confetti: ['#D6246E', '#F6C445', '#7B3FB0', '#F29A1F', '#FFF3FA'],
    },
  },
  engagement: {
    family: 'regal',
    look: 'regal',
    copy: REGAL_COPY,
    palette: {
      bg: '#fcf1e6',
      paper: '#fffaf3',
      primary: '#7a2230',
      primaryDeep: '#4d1320',
      accent: '#bf9335',
      accentSoft: '#ecd5b0',
      pop: '#e9822b',
      alert: '#a3231b',
      ink: '#2e1c1a',
      muted: '#735d58',
      confetti: ['#E9822B', '#F6C945', '#E36F8F', '#7A2230', '#FFF3D6'],
    },
  },
  anniversary: {
    family: 'regal',
    look: 'regal',
    copy: REGAL_COPY,
    palette: {
      bg: '#f4f1ea',
      paper: '#fcfaf5',
      primary: '#1f3a5f',
      primaryDeep: '#12253f',
      accent: '#b8934a',
      accentSoft: '#e4d4ae',
      pop: '#e0a030',
      alert: '#9c2f2f',
      ink: '#1f2430',
      muted: '#5f6573',
      confetti: ['#E0A030', '#F3DFA0', '#B8934A', '#1F3A5F', '#FFFFFF'],
    },
  },
  birthday: {
    family: 'party',
    look: 'party',
    copy: PARTY_COPY,
    palette: {
      bg: '#fff1e8',
      paper: '#fffaf5',
      primary: '#a3304d',
      primaryDeep: '#6a1c33',
      accent: '#e0a458',
      accentSoft: '#f7dcc0',
      pop: '#f26d5b',
      alert: '#c9344a',
      ink: '#2b1620',
      muted: '#6b4f5a',
      confetti: ['#F26D5B', '#E0A458', '#F4B6C2', '#C9576F', '#FFE3B8'],
    },
  },
  baby_shower: {
    family: 'party',
    look: 'party',
    copy: PARTY_COPY,
    palette: {
      bg: '#fbf1f1',
      paper: '#fffafa',
      primary: '#8a4f73',
      primaryDeep: '#55304a',
      accent: '#e8b78a',
      accentSoft: '#f6dfd0',
      pop: '#8fb09a',
      alert: '#c4566a',
      ink: '#2a1c26',
      muted: '#6a5561',
      confetti: ['#E8B78A', '#F2C4CE', '#8FB09A', '#C9B6E4', '#FFF3E6'],
    },
  },
  housewarming: {
    family: 'party',
    look: 'party',
    copy: PARTY_COPY,
    palette: {
      bg: '#fbefe2',
      paper: '#fff8ef',
      primary: '#9b4426',
      primaryDeep: '#5f2412',
      accent: '#e6a23c',
      accentSoft: '#f6d9a4',
      pop: '#6b8f6a',
      alert: '#b0382a',
      ink: '#2d1a10',
      muted: '#6e5443',
      confetti: ['#E6A23C', '#C4683A', '#6B8F6A', '#F6D9A4', '#FFF3DC'],
    },
  },
  graduation: {
    family: 'party',
    look: 'party',
    copy: PARTY_COPY,
    palette: {
      bg: '#f4efe6',
      paper: '#fffdf8',
      primary: '#26335f',
      primaryDeep: '#121a3a',
      accent: '#d8a94a',
      accentSoft: '#f2dfaa',
      pop: '#d9654e',
      alert: '#d9654e',
      ink: '#1a2030',
      muted: '#586070',
      confetti: ['#D8A94A', '#D9654E', '#5A6FB0', '#F2DFAA', '#FFFFFF'],
    },
  },
  party: {
    family: 'party',
    look: 'party',
    copy: PARTY_COPY,
    palette: {
      bg: '#fdf0ee',
      paper: '#fffaf8',
      primary: '#7c2a5e',
      primaryDeep: '#451237',
      accent: '#f0a24a',
      accentSoft: '#fadcb4',
      pop: '#e8625a',
      alert: '#e8625a',
      ink: '#25141f',
      muted: '#66505e',
      confetti: ['#E8625A', '#F0A24A', '#B04A8A', '#F4B6C2', '#FFE3B8'],
    },
  },
};

const SAGE_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Tap the seal to open',
  token: 'card',
  tokens: 'cards',
  tokenDo: 'Turn',
  tokenUndo: 'Turn back',
  tokenIntro: 'Turn each card to see the plan',
  tokenDone: 'Every card is turned. Thank you for being part of this.',
  showerHint: 'Tap the portrait for a shower of leaves',
  passTitle: 'Guest pass',
};

const PALACE_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Pull a ring to open the doors',
  token: 'window',
  tokens: 'windows',
  tokenDo: 'Open',
  tokenUndo: 'Close',
  tokenIntro: 'Open each window to see the plan',
  tokenDone: 'Every window is open. Thank you for being part of this.',
  showerHint: 'Tap the photo for a shower of petals',
  passTitle: 'Palace pass',
};

const MANDIR_COPY: Copy = {
  gateEyebrow: 'You are invited',
  gateHint: 'Tap the bell to open the doors',
  token: 'lamp',
  tokens: 'lamps',
  tokenDo: 'Light',
  tokenUndo: 'Put out',
  tokenIntro: 'Light a lamp for each celebration you will come to',
  tokenDone: 'Every lamp is lit. Thank you for being part of this.',
  showerHint: 'Tap their names to shower akshata',
  passTitle: 'Guest pass',
};

const CALENDAR_COPY: Copy = {
  gateEyebrow: 'Save the Date',
  gateHint: 'Tap the calendar to find our date again',
  token: 'heart',
  tokens: 'hearts',
  tokenDo: 'Add',
  tokenUndo: 'Take back',
  tokenIntro: 'Watch the heart find our date',
  tokenDone: 'See you there.',
  showerHint: 'Tap the calendar to find our date again',
  passTitle: 'Guest pass',
};

/** The other designs of a ceremony. They share their colours across wedding, engagement and anniversary. */
export const DESIGN_THEMES: Record<Exclude<InvitationDesign, 'regal'>, InvitationTheme> = {
  sage: {
    family: 'regal',
    look: 'sage',
    copy: SAGE_COPY,
    palette: {
      bg: '#f6f4ea',
      paper: '#fffef8',
      primary: '#4d6b57',
      primaryDeep: '#33493b',
      accent: '#b59a55',
      accentSoft: '#e5dcbc',
      pop: '#6f8a5f',
      alert: '#a85a4a',
      ink: '#26302a',
      muted: '#5d675f',
      confetti: ['#8AA37B', '#B59A55', '#E5DCBC', '#C8D5B9', '#FFFFFF'],
    },
  },
  palace: {
    family: 'regal',
    look: 'palace',
    copy: PALACE_COPY,
    palette: {
      bg: '#eef3f7',
      paper: '#fbfdff',
      primary: '#6a3f7a',
      primaryDeep: '#472a55',
      accent: '#b8923f',
      accentSoft: '#efe0b8',
      pop: '#d9768a',
      alert: '#a4515c',
      ink: '#262230',
      muted: '#5b5d6e',
      confetti: ['#F2A3B0', '#E8C776', '#CFE0E9', '#C9A8D6', '#FFFFFF'],
    },
  },
  // Temple at dusk: carved teak, brass, kumkum red and marigold, on the cream of a temple courtyard.
  mandir: {
    family: 'regal',
    look: 'mandir',
    copy: MANDIR_COPY,
    palette: {
      bg: '#fbf3e4',
      paper: '#fffaf0',
      primary: '#8c2f1b',
      primaryDeep: '#5e1d10',
      accent: '#b8862b',
      accentSoft: '#f1dfb0',
      pop: '#e8891c',
      alert: '#b03a2e',
      ink: '#2b1a12',
      muted: '#6b5546',
      confetti: ['#E8891C', '#F6C445', '#C8102E', '#F1DFB0', '#FFFFFF'],
    },
  },
  // A single floral card: peach paper, watercolour roses, a mint patch for the month, a red heart.
  calendar: {
    family: 'regal',
    look: 'calendar',
    copy: CALENDAR_COPY,
    palette: {
      bg: '#fbeee4',
      paper: '#fff8f2',
      primary: '#a8323f',
      primaryDeep: '#74202c',
      accent: '#c59a6d',
      accentSoft: '#f2d8c5',
      pop: '#e05a6b',
      alert: '#b03a2e',
      ink: '#2c3a2b',
      muted: '#6b5d54',
      confetti: ['#E8A0A8', '#F6C4B0', '#9FD3C1', '#C0392B', '#FFFFFF'],
    },
  },
};

/**
 * The look of an invitation. A ceremony can be dressed in any of the designs; every other
 * occasion has the one look it was made with, whatever design is asked for.
 */
export function themeFor(occasion: Occasion, design: InvitationDesign = DEFAULT_DESIGN): InvitationTheme {
  if (!offersDesigns(occasion) || design === 'regal') return THEMES[occasion];
  return DESIGN_THEMES[design];
}

/** The palette as CSS custom properties, set once on the page so every part reads the same colours. */
export function themeVars(palette: Palette): Record<string, string> {
  return {
    '--bg': palette.bg,
    '--paper': palette.paper,
    '--primary': palette.primary,
    '--primary-deep': palette.primaryDeep,
    '--accent': palette.accent,
    '--accent-soft': palette.accentSoft,
    '--pop': palette.pop,
    '--alert': palette.alert,
    '--ink': palette.ink,
    '--muted': palette.muted,
  };
}

/** Which small picture stands for an event, from the words of its title. */
export type EventKind = 'henna' | 'music' | 'turmeric' | 'ceremony' | 'dinner' | 'cake' | 'games' | 'ring' | 'puja' | 'drinks' | 'other';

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

export function eventKind(title: string): EventKind {
  for (const [kind, pattern] of EVENT_WORDS) {
    if (pattern.test(title)) return kind;
  }
  // The wedding itself, whatever it is called, is a ceremony.
  if (/wedding|marriage|vivah|nikah|shaadi|shadi/i.test(title)) return 'ceremony';
  return 'other';
}
