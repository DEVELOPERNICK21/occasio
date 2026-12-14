# Invitations

One link for many guests: a wedding, mehendi, sangeet, engagement, anniversary, birthday, baby shower, housewarming,
graduation or any party. It is a card with a different job, so it shares the card pipeline (upload, allowance, paywall, share link) and
differs only in what the host fills in and what a guest opens.

What a guest sees is in [`recipient-experience.md`](./recipient-experience.md#invitations-templatetype-invitation). The
API shape is in `docs-site/content/api-contracts.md` (`templateType: "invitation"`).

## In the app: the Invites tab

A fifth tab, **Invites**, with its own steps. The last three screens are the ones cards use, so an invitation is paid for,
uploaded and shared by exactly the same code.

| Step | Screen | What it asks |
|---|---|---|
| Home | `InviteHomeScreen` | Which occasion. Carry on with one that was started, or start over |
| Design | `InviteDesignScreen` | Only for a wedding, engagement or anniversary: Regal Indian, Sage minimal or Palace pastel, each with a swatch, what it does on opening and a live "See an example" link. The next screen has a Change row |
| 1 The day | `InviteDetailsScreen` | Name (two for a couple, each with an optional line under it for the parents: "Son of …"), a line under the names, the day, the venue and address |
| 2 The plan | `InvitePlanScreen` | Up to 6 events (name, day, time, place), one-tap suggestions for the occasion, a dress code |
| 3 Replies | `InviteReplyScreen` | WhatsApp number with country code, reply-by day, the line above the names (where family names go: "Together with the Sharma and Mehta families"), a blessing and which line it opens with (॥ श्री गणेशाय नमः ॥ or ॐ श्री महागणपतये नमः), a note for guests |
| 4 Photos | `AddPhotosScreen` | Shared with cards. The first photo is the portrait |
| 5 Review | `PreviewScreen` | Shared with cards. Shows `InvitationSummary`, then "Create the link" |
| Done | `ShareSuccessScreen` | Shared with cards |

Every step after the first only needs what is required (names, day, venue); everything else is optional.

**Answering, not filling in (1 Dec 2026).** The steps read as a short conversation with a reward for each answer:

- **The card at the top** (`InviteLiveCard`) is the invitation in small, in the design's colours (`inviteArt` in
  `tokens.ts`). Empty pieces are dashed slots ("Your names", "The day", "The venue") that fill in as the host types: the
  names in the invitation's serif, the day with "In 84 days", the venue, a small picture for each event, the blessing
  line at the top. Three flowers bloom as the names, day and venue go in ("2 of 3 in place", then "All in place"), and
  each optional extra counts as a touch. Once the couple is named they ride in on the scooter (`std-couple`); a one-name
  occasion gets Pip instead. A light tap of the phone marks each new piece, a firmer one the last of the three.
- **One question at a time** (`InviteQuestion`, rules in `domain/inviteJourney.ts`): "Who is getting married?" (worded
  for each occasion), then "Which day?", then "Where is it?" ("Which town or city?" for Save the date). The next opens
  when the last is answered; Pip asks the waiting one and a tick replaces each number. A draft opened for editing shows
  them all.
- **The day is a calendar page** (`InviteDayTile`) and is picked on a month view on iPhone (`DateField` `calendar`).
- **Extras are one tap** (`InviteTouch`): parents' names and the line under the names after the three questions, the
  dress code on the plan.
- **The plan is picked by picture:** each suggestion is a tile with the couple picture its page uses (Sangeet: dancing,
  Haldi: cheering, Wedding: the mandap) or an icon for the other occasions; added events join a timeline with their
  picture. Event day and time are compact chips ("Tue 23 Feb", "6:30 PM").
- **Replies** keep their four optional questions in the same cards, each ticked when answered.
- The pictures load from the website (`invitationArtUrl`), so the app carries none of them.
- The three steps use `Screen keyboardAware`, so on iPhone the field being typed in can be scrolled above the keyboard.

**Save the date is shorter (1 Dec 2026).** Its card shows only the names, the month with the day circled and the town, so
the first step asks for the two names, the day and a "Town or city" (sent as `venueName`, with no address), and Next goes
straight to Review: no plan, replies, blessing, parents' lines or photos, and the progress bar counts two steps. What was
typed for another design before switching is not sent (`toInvitationPayload` blanks it; `draftToSend` drops photos and the
note). The rules are `isSaveTheDate`, `inviteStages` and `needsPhotos` in the create domain.

## Where the code is

Invitations live in the **create** feature, not a new one, because publishing is the same job as for a card and a second
feature would have had to copy or reach into create's data layer.

| What | File |
|---|---|
| Occasions, the draft, checks for each step, the server payload, reading it back for editing | `src/features/create/domain/invitation.ts` |
| `CreationDraft.invitation`, the `invitation` card type | `src/features/create/domain/types.ts` |
| Start, update (keeps the recipient name in step with the names), edit hydration | `src/features/create/application/useCreateDraft.ts` |
| Saved drafts survive a restart | `src/features/create/data/createDraftStorage.ts` |
| The request body carries `invitation` | `src/features/create/data/sparkCreationRepository.ts` |
| Screens and pieces | `src/features/create/ui/screens/Invite*Screen.tsx`, `ui/components/Invit*.tsx` |
| The tab and its stack | `src/app/navigation/InvitesNavigator.tsx`, `MainTabNavigator.tsx`, `shared/navigation/{types,FloatingTabBar}.ts(x)` |
| Date and time picking (the shared date field gained a `time` mode and a minimum day) | `src/shared/ui/DateField.tsx` |

The rules are written twice, once for the app and once for the server (`docs-site/src/lib/invitation.ts`), because they
are two packages. The API contract is the source for both; the limits (36 characters per name, 6 events, and so on) must
match.

## Behaviour worth knowing

- **One draft.** The create draft is shared, so starting an invitation replaces a half-made card, and the other way round.
  The Invites home offers "Carry on" or "Start over" for an invitation in progress.
- **Editing.** History opens an invitation's own steps (not the card photos) and saves with a PATCH, so the link stays the
  same.
- **The number is optional.** Without one, the invitation page shows no reply pass.
- **Nothing a guest types is stored.** A reply is a WhatsApp message from the guest's phone to the host's number.
- **Photos are optional (1 Dec 2026).** Without one, a couple's page shows our drawing of the bride and groom where the
  first photo would be (the review shows it too), and any other occasion shows the initials. Save the date shows none and
  is sent with none. The server accepts no photo for an invitation from 1 Dec 2026; an older server answers
  "Add 1–5 photos", so the website goes out before an app build with this.
- **Paid once per event (1 Dec 2026).** At "Create the link" a pass already bought is used without asking. Otherwise one
  sheet offers the event (₹499 wedding, ₹299 engagement or anniversary, ₹99 anything else; the store's own price is
  shown) and, while it is there, the free card, saying when a free link would stop working and whether that is before the
  day. A paid invitation lasts a year and ends without "Make an invitation like this". Pro and single wishes do not pay
  for invitations. Details in `docs-site/content/api-contracts.md`.
- **Guests become hosts.** "Make an invitation like this" opens `/make` on the website with the same occasion and design,
  and from there the app on that invitation (`occasio://invite/new?occasion=…&design=…`). An invitation already under way
  is never replaced from a link.

## The three designs

A ceremony is told in one of three scenes, chosen on the Design step and stored as `invitation.design` (`regal` by
default). They share the data, the reply pass, the venue and the photos; each has its own entrance, story and game, so
they are three different invitations, not three colour schemes. The full description is in
[`recipient-experience.md`](./recipient-experience.md#invitations-templatetype-invitation).

| Design (`design`) | Name in the app | Opening | The story | The game |
|---|---|---|---|---|
| `regal` | Baraat road | Honk the horn on a photograph of a wedding car | An ivory sheet with the photograph printed on it; each celebration is a stop on the road | Honk at stops, hang marigolds over the print |
| `sage` | Garden doors | Tap the brass boss: golden doors, then satin curtains | Walk into a photographed garden towards a fountain | Scratch a foil heart, turn cards |
| `palace` | Pink City palace | Pull a door ring | The arch fills with plum satin, a monogram draws itself, the host's photograph rests at its foot | Open the windows |

## Mehendi and sangeet (Dec 2026)

Each is an occasion of its own, not a design of the wedding, so a family can send it to its own guest list and the page
says "mehendi of" and not "wedding of". Each has one look and skips the Design step. Both are one scene,
`scenes/prewedding/`, in its own colours, with its own entrance:

| Occasion | Entrance | What a guest collects |
|---|---|---|
| `mehendi` | Press and hold (or tap three times) on the bride's hands: the henna deepens and the couple's initials come up in the palms | Bangles |
| `sangeet` | Tap the dhol three times: each beat brings up more of the stage lights | Beats |

Samples: `/c/demo-invite-mehendi-example`, `/c/demo-invite-sangeet-example`. They are priced as any other invitation
(the `gathering` pass) and a wedding-kit link covers them.

**QR code.** Any invitation link with `/qr` added is a page to download its QR code for a printed card
(`docs-site/src/app/c/[slug]/qr/`). The app opens it from the share screen and from History.

Live samples, which the app's "See an example" opens: `/c/demo-invite-wedding-regal-example`,
`/c/demo-invite-wedding-sage-example`, `/c/demo-invite-wedding-palace-example` (also `engagement` and `anniversary`).
Every other occasion has one look: `/c/demo-invite-birthday-example`.

## Adding an occasion

1. Add it to `OCCASIONS` and `OCCASION_INFO` in `docs-site/src/lib/invitation.ts` (label, how it reads in a sentence,
   whether it is a couple, the line above the names, the line between).
2. Give it a palette and a family in `docs-site/src/lib/invitationTheme.ts`, and a demo in `DEMO_PLANS`. A new design is a new
   scene: a folder in `docs-site/src/components/invitation/scenes/` with its entrance, art, stylesheet and game, a theme
   in `DESIGN_THEMES`, a line in `SCENES` (`InvitationPlayer.tsx`) and its name in both `DESIGN_INFO` tables.
3. Mirror it in `INVITATION_OCCASIONS` and `OCCASION_INFO` in the app, its question in `inviteJourney.ts` and its tile
   picture in `ui/components/inviteArt.ts`.
4. The tests check that every occasion has a theme, a demo, a readable palette and a tile.
