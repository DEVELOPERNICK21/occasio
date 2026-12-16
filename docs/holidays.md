# Festivals and holidays

Every festival and holiday Occasio can make a card for: 51 of them, from Diwali, Holi and Eid to
Halloween, Christmas and New Year. Picking one starts a normal card (photo, frame, words, share link) with the
festival's greeting, colours, celebration effect and opening lines already set.

## What a person sees

- **Home** puts the festivals coming up under the greeting, compactly: one festival as a single row (drawing, name,
  "In 11 days · Fri 25 Dec", and a button), with a row of small chips beneath, soonest first, up to six. A chip swaps
  the row; "All" opens the whole list. The button says "Wish Mom" when the Vault has someone for it, with other people
  as pills beside it, so a wish starts in one tap. The row shows the next festival, unless one within two weeks has
  saved people to wish. With nothing coming up it is just a "Festivals and holidays" link.
- **The design step** ("Pick a design") offers the next three festivals as chips beside the everyday moments, with
  "All festivals" for the full list, and keeps who the card is for.
- **Festivals and holidays** (the full list) opens from "See all". It leads with *Coming up* (every festival in
  the next 60 days, not only the well-known ones) and then lists all of them in groups, each with its date.
- **The card** says "Happy Diwali" on the frame, offers that festival's opening lines in *Say it your way*, and
  on the recipient's page shows "Happy Diwali," above the name, in the festival's colours, with its own effect
  and song. It opens as the interactive story like every other moment (gate, balloons, gift, photos and
  reasons, letter, finale), with the festival's name where the story would say "birthday".
- **Link previews** read "Happy Diwali" over the name, in the festival's colours. The share-your-reaction picture
  uses them too.

A festival is a card type, like `birthday`, so it is stored, searched in History ("new year" finds it), edited
and re-shared the same way, and keeps working after the day has passed.

### Ready wishes (Christmas, New Year's Eve, New Year)

These three are sent to the most people at once, so besides the three openers they offer complete wishes under
*Your words*: "Or send a ready wish." Each has a short tag for who it suits (family, a friend, a partner, someone far
away, colleagues, plus a blessing or a short one, and one in Hinglish for Christmas and New Year). One tap puts the
whole wish in the message box to change as the sender likes. The row stays on show while the text is still an
unchanged wish, so another can be tried, and goes away once the sender has made it their own.

The wishes are in `src/features/create/domain/festivalWishes.ts`, keyed by card id, so another festival gets
wishes by adding its id there. They do not say "Merry Christmas" or the name (the card already does), stay under
220 characters (the box holds 280) and keep the calm voice: no emoji, no exclamation marks. The tests in
`__tests__/create/festivalWishes.test.ts` hold all of that. The app has to be released for them to reach people;
the recipient page is not involved, since the wish is stored in the card.

## The list

### Hindu festivals

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Maha Shivratri | `maha_shivratri` | Happy Maha Shivratri | Follows the moon (listed 2026 to 2030) | - |
| Holi | `holi` | Happy Holi | Follows the moon (listed 2026 to 2030) | yes |
| Ram Navami | `ram_navami` | Happy Ram Navami | Follows the moon (listed 2026 to 2030) | - |
| Hanuman Jayanti | `hanuman_jayanti` | Happy Hanuman Jayanti | Follows the moon (listed 2026 to 2030) | - |
| Raksha Bandhan | `raksha_bandhan` | Happy Raksha Bandhan | Follows the moon (listed 2026 to 2030) | yes |
| Janmashtami | `janmashtami` | Happy Janmashtami | Follows the moon (listed 2026 to 2030) | yes |
| Ganesh Chaturthi | `ganesh_chaturthi` | Happy Ganesh Chaturthi | Follows the moon (listed 2026 to 2030) | yes |
| Navratri | `navratri` | Happy Navratri | Follows the moon (listed 2026 to 2030) | yes |
| Durga Puja | `durga_puja` | Happy Durga Puja | Follows the moon (listed 2026 to 2030) | yes |
| Dussehra | `dussehra` | Happy Dussehra | Follows the moon (listed 2026 to 2030) | yes |
| Karwa Chauth | `karwa_chauth` | Happy Karwa Chauth | Follows the moon (listed 2026 to 2030) | yes |
| Diwali | `diwali` | Happy Diwali | Follows the moon (listed 2026 to 2030) | yes |
| Bhai Dooj | `bhai_dooj` | Happy Bhai Dooj | Follows the moon (listed 2026 to 2030) | yes |
| Chhath Puja | `chhath_puja` | Happy Chhath Puja | Follows the moon (listed 2026 to 2030) | - |
| Guru Purnima | `guru_purnima` | Happy Guru Purnima | Follows the moon (listed 2026 to 2030) | - |

### New years and harvest

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Lohri | `lohri` | Happy Lohri | 13 Jan, every year | yes |
| Makar Sankranti | `makar_sankranti` | Happy Makar Sankranti | Follows the moon (listed 2026 to 2030) | yes |
| Pongal | `pongal` | Happy Pongal | Follows the moon (listed 2026 to 2030) | yes |
| Basant Panchami | `basant_panchami` | Happy Basant Panchami | Follows the moon (listed 2026 to 2030) | - |
| Ugadi | `ugadi` | Happy Ugadi | Follows the moon (listed 2026 to 2030) | - |
| Gudi Padwa | `gudi_padwa` | Happy Gudi Padwa | Follows the moon (listed 2026 to 2030) | - |
| Vishu | `vishu` | Happy Vishu | Follows the moon (listed 2026 to 2030) | - |
| Puthandu | `puthandu` | Happy Tamil New Year | 14 Apr, every year | - |
| Pohela Boishakh | `pohela_boishakh` | Happy Bengali New Year | Follows the moon (listed 2026 to 2030) | - |
| Baisakhi | `baisakhi` | Happy Baisakhi | Follows the moon (listed 2026 to 2030) | yes |
| Onam | `onam` | Happy Onam | Follows the moon (listed 2026 to 2030) | yes |
| Gujarati New Year | `gujarati_new_year` | Saal Mubarak | Follows the moon (listed 2026 to 2030) | - |

### National days

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Republic Day | `republic_day` | Happy Republic Day | 26 Jan, every year | yes |
| Independence Day | `independence_day` | Happy Independence Day | 15 Aug, every year | yes |
| Teachers' Day | `teachers_day` | Happy Teachers' Day | 5 Sep, every year | yes |
| Children's Day | `childrens_day` | Happy Children's Day | 14 Nov, every year | - |

### Eid and Ramadan

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Ramadan | `ramadan` | Ramadan Mubarak | Follows the moon (listed 2026 to 2030) | yes |
| Eid al-Fitr | `eid_al_fitr` | Eid Mubarak | Follows the moon (listed 2026 to 2030) | yes |
| Eid al-Adha | `eid_al_adha` | Eid Mubarak | Follows the moon (listed 2026 to 2030) | yes |

### Christian

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Easter | `easter` | Happy Easter | Western Easter (worked out) | - |
| Christmas | `christmas` | Merry Christmas | 25 Dec, every year | yes |

### Sikh, Buddhist and Jain

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Guru Nanak Jayanti | `guru_nanak_jayanti` | Happy Gurpurab | Follows the moon (listed 2026 to 2030) | yes |
| Buddha Purnima | `buddha_purnima` | Happy Buddha Purnima | Follows the moon (listed 2026 to 2030) | - |
| Mahavir Jayanti | `mahavir_jayanti` | Happy Mahavir Jayanti | Follows the moon (listed 2026 to 2030) | - |

### Around the world

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| New Year | `new_year` | Happy New Year | 1 Jan, every year | yes |
| Valentine's Day | `valentines_day` | Happy Valentine's Day | 14 Feb, every year | yes |
| Women's Day | `womens_day` | Happy Women's Day | 8 Mar, every year | - |
| Mother's Day | `mothers_day` | Happy Mother's Day | 2nd Sunday of May | yes |
| Father's Day | `fathers_day` | Happy Father's Day | 3rd Sunday of Jun | yes |
| Friendship Day | `friendship_day` | Happy Friendship Day | 1st Sunday of Aug | yes |
| Halloween | `halloween` | Happy Halloween | 31 Oct, every year | yes |
| Thanksgiving | `thanksgiving` | Happy Thanksgiving | 4th Thursday of Nov | - |
| New Year's Eve | `new_years_eve` | Happy New Year's Eve | 31 Dec, every year | yes |
| Lunar New Year | `lunar_new_year` | Happy Lunar New Year | Follows the moon (listed 2026 to 2030) | - |

### Jewish

| Festival | Card id | Greeting | When | On Home |
|---|---|---|---|---|
| Hanukkah | `hanukkah` | Happy Hanukkah | Follows the moon (listed 2026 to 2030) | - |
| Rosh Hashanah | `rosh_hashanah` | Shana Tova | Follows the moon (listed 2026 to 2030) | - |

Dates are shown to the person as the next time it falls (for example "Thu 29 Oct 2027" once this year's has gone).

## Where it lives

| What | Where |
|---|---|
| The list: names, greetings, groups, colours, effects, icons, opening lines | `src/features/create/domain/holidays.ts` |
| Date rules and the moon-festival lists | `src/features/create/domain/holidayDates.ts` |
| Colour families (15, five colours each) and the festival themes | `src/features/create/domain/templateTheme.ts` |
| Card type, label, greeting, headline, effect, story default, openers | `types.ts`, `templates.ts`, `audienceOccasion.ts`, `occasionEffects.ts`, `experienceMode.ts`, `messageStarters.ts` |
| Starting a card | `useCreateDraft.startFromHoliday` |
| Screens | `HolidaysScreen`, `HolidayRow`, and `UpcomingHolidays` (the block at the top of `CreateHomeScreen`); the chips on `TemplateRecommendScreen` use `comingUpHolidays` too |
| The recipient's page | `docs-site/src/lib/holidays.ts` (twin of the list), `recipientCard.ts`, `templateThemes.ts`, `occasionEffects.ts`, `experience/momentTheme.ts` (story look built from the colour family), `storyCopy.ts`, `resolveExperience.ts` |

The recipient's page cannot import from the app, so it keeps a copy of the table.
`__tests__/create/holidayParity.test.ts` fails when the two differ (names, greetings, colours, effects, story
default), so a change to one that is not made to the other cannot ship.

## Adding a festival

1. Add one entry to `DEFS` in `holidays.ts` (label, group, colour family, frame occasion, effect, icon, date rule,
   cue, opener). A moon festival lists 2026 to 2030 in order.
2. Add its twin line to `WEB_HOLIDAYS` in `docs-site/src/lib/holidays.ts`. The parity test names what is missing.
3. Run the tests. Nothing else needs to change: the list, Home, the card, the story and the preview pick it up.

A new colour family is a line in `templateTheme.ts` (`LOOKS`) and the same line, plus its story look
(effect, backdrop, costume, pattern), in `docs-site/src/lib/holidays.ts` (`HOLIDAY_LOOKS`).

## Dates: what is worked out and what is listed

- **Worked out:** fixed days (Christmas, Independence Day), nth weekdays (Mother's Day, Father's Day, Friendship
  Day, Thanksgiving) and Western Easter. These are right for any year.
- **Listed:** festivals that follow the moon (Diwali, Holi, Raksha Bandhan, Eid, Navratri, Lunar New Year,
  Hanukkah and the rest). No formula gives the day people keep, so each has a written list for 2026 to 2030.
  They are the India calendar days from the open-source `holidays` data (vacanza/holidays, MIT), checked
  against other published calendars. Most agree. Janmashtami 2027 is written as 25 Aug, and some calendars give
  24 Aug (a rule about midnight). A moon festival can fall a day apart depending on where someone lives, so the
  list says so under the last row.
- **Running out:** after 2030 a moon festival has no day; it shows "Date to be added" and Home stops suggesting
  it, but its card still works. `holidays.test.ts` fails once the lists no longer cover next year, which is the
  reminder to extend them (add a year to each `listed(...)` and raise `LISTED_LAST_YEAR`).
- Hanukkah and Rosh Hashanah are the first full day, not the evening before.

## Looking at one without making a card

The recipient's page has a sample for each festival, with no account or network:

```
/c/demo-diwali-maya-abc123
/c/demo-halloween-maya-abc123
/c/demo-eid_al_fitr-maya-abc123
```

and the link preview at `/c/demo-diwali-maya-abc123/opengraph-image`.

## Not done yet

- **Festival artwork** is now built (diyas, crackers, Santa and a tree, pumpkins and more for all 51; see
  [festival-art-and-coach.md](festival-art-and-coach.md)). Still plain: the 3D gift wrap, the link-preview image and Pip's face.
- **Region.** Everyone sees the same list. Home suggests only the widely celebrated festivals, so an Indian
  account is not told about Thanksgiving, but a US account is not told about Diwali either. A region or language
  setting would let Home choose better.
- **Saved people.** The Vault's reminders and auto-send are for birthdays and anniversaries. Sending a festival
  wish to everyone saved (with the same consent and yearly cap as WhatsApp) is the natural next step.
- **Festival frames.** The 18 photo frames are the same for every moment. A few festival-specific frames
  (a diya border, a rangoli corner) would make the cards look more particular.
- **Other languages.** Greetings are English, with the well-known native ones where the festival is known by
  them (Eid Mubarak, Ramadan Mubarak, Shana Tova, Saal Mubarak).
- **Not seen on a phone.** The new Home card and list were type-checked, tested and exercised in tests, but not
  looked at on a device: the dev build cannot sign in on the simulator until it is rebuilt. The recipient's
  pages and previews were looked at in the browser.
