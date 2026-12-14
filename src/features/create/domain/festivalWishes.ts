import { holidayById, type HolidayId } from './holidays';
import type { TemplateType } from './types';

/**
 * Complete wishes for the festivals people send to the most people at once, so the page is never
 * blank on the busiest nights of the year. Each is a whole message the sender can send as it is or
 * change. The card already says "Merry Christmas" and the recipient's name above, so a wish does
 * neither. Calm on purpose, like every other line in the app: no emoji, no exclamation marks.
 */
export type ReadyWish = {
  /** Who it suits, shown above the text: "For family". */
  readonly for: string;
  readonly text: string;
};

const WISHES: Partial<Record<HolidayId, readonly ReadyWish[]>> = {
  christmas: [
    {
      for: 'For family',
      text: 'Wherever you are this Christmas, I hope the house is full of warmth, good food and the people you love. Thank you for being the reason home feels like home.',
    },
    {
      for: 'For a friend',
      text: 'Another year, and you are still one of the best parts of it. I hope this Christmas gives you rest, good laughs and a very full plate.',
    },
    {
      for: 'For someone far away',
      text: 'I wish I could be at your table this Christmas. Until we are in the same room again, know that you are on my mind today and every other day.',
    },
    {
      for: 'For a partner',
      text: 'This Christmas, I am most grateful for you. Thank you for the quiet moments and the loud ones. Here is to many more together.',
    },
    {
      for: 'For colleagues',
      text: 'Thank you for the good work and the good company this year. I hope Christmas brings you a proper break and time with the people who matter most.',
    },
    {
      for: 'With a blessing',
      text: 'May the peace of Christmas settle in your home and your heart. Wishing you and your family a blessed Christmas and a hopeful year ahead.',
    },
    {
      for: 'In Hinglish',
      text: 'Aapko aur aapke parivaar ko Christmas ki dher saari shubhkamnayein. Aapke ghar mein khushiyan aur pyaar hamesha bana rahe.',
    },
  ],
  new_years_eve: [
    {
      for: 'For family',
      text: 'As this year closes, I am grateful for every ordinary day we shared. I hope the new one is kind to all of us, and that we keep making room for each other.',
    },
    {
      for: 'For a friend',
      text: 'This year had its hard days, and you were part of why I got through them. Here is to a calmer year and many more evenings like the good ones.',
    },
    {
      for: 'For a partner',
      text: 'Before this year ends, I want you to know it was better because you were in it. I cannot wait to see what the next one holds for us.',
    },
    {
      for: 'For someone far away',
      text: 'Another year is closing and you are still on my mind tonight. I hope the next one brings us a long overdue evening in the same room.',
    },
    {
      for: 'For colleagues',
      text: 'Thank you for a year of good work and good company. I hope its last days are slow, and that the new year starts well for you and your family.',
    },
    {
      for: 'A short one',
      text: 'Thank you for being part of my year. I hope the next one is gentler, brighter and full of good news.',
    },
  ],
  new_year: [
    {
      for: 'For family',
      text: 'A new year, a clean page. I hope it brings you health, good news and plenty of reasons for all of us to get together.',
    },
    {
      for: 'For a friend',
      text: 'Here is to a year with more laughter, fewer worries and a lot more time together. I am glad you are in mine.',
    },
    {
      for: 'For a partner',
      text: 'Whatever this year brings, I would like to face it with you. Thank you for the last one, and here is to the next.',
    },
    {
      for: 'For someone far away',
      text: 'A new year, and the same wish: that the distance between us feels smaller. Thinking of you today, and hoping we see each other soon.',
    },
    {
      for: 'For colleagues',
      text: 'Thank you for the support and the good work last year. I hope this one brings you growth, rest and good news.',
    },
    {
      for: 'A kind wish',
      text: 'May this year be kinder to you than the last. I hope you get the rest you need, the chances you deserve and the time to enjoy them.',
    },
    {
      for: 'In Hinglish',
      text: 'Naya saal aapke liye khushiyan, sehat aur naye mauke lekar aaye. Saal bhar aap muskuraate rahein, yahi dua hai.',
    },
  ],
};

/** The ready wishes for a card type, or none when it has not got any. */
export function readyWishes(templateType: TemplateType | null): readonly ReadyWish[] {
  const holiday = holidayById(templateType);
  return holiday ? (WISHES[holiday.id] ?? []) : [];
}
