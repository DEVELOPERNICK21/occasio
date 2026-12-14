# Recipient experience (docs-site `/c/[slug]`)

What the person who **receives** a card sees. Product code lives in
`docs-site/src/components/story/`, shared logic in `docs-site/src/lib/experience/`.

## Flow

`gate → balloons → candle (birthday, anniversary) → gift → contract (just because) → hub → finale`

- **gate** — "Do you want to see it?" with Pip. The first "No" is a joke (Pip gasps) and the button turns into "Not now". "Not now" is a real answer: Pip cries a little with a tiny violin, the card closes, and nothing opens until the person taps "Yes" or "Open it after all". A decline never opens the card (rules in `lib/experience/gateFlow.ts`).
- **hub** — camera (photos), jar (reasons), envelope (letter), opened in any order. Photos are a swipe deck
  (birthday, anniversary) or a clothesline with a note on the back (other moments).
- **finale** — one choreographed show, then tap-for-more. Sticker pack, reaction, replay, "make one back".

Scene order is decided in `resolveExperience.ts`; add or remove a scene there and in `StoryPlayer.tsx`.

## One file per moment's look

`lib/experience/momentTheme.ts` holds palette, backdrop, celebration preset, mascot costume, gift wrap,
cake style and the gate's jokes. A new moment is a new entry, not new CSS.

## Look and feel

Every moment is a light, crisp scene: flat colour, hard-edged decorations, solid white chips and cards. No
frosted glass (`backdrop-filter`), no blurred bokeh or glows behind content, no dark themes. Celebrations use
normal blending (never additive) so they stay visible on light backgrounds.

The one exception is the **floating balloons** behind the scenes (`components/story/fx/BalloonArt.tsx`): they are drawn as
translucent, shaded latex on purpose, because flat ones read as stickers. The middle lets the page show through, the
rim is deeper in colour, a window reflection sits top left, and the neck ends in a knot with a curling string, so two
balloons that overlap show through each other. It is done with gradients and opacity only, no blur, glow or
`backdrop-filter`. Small balloons read as farther away and sit a little fainter (`balloonOpacity` in `MomentBackdrop.tsx`).
The balloons of the pop game (`BalloonPopScene.tsx`) are a separate drawing.

## 3D scenes

The gift and the cake use three.js, loaded lazily (`gift3d/`). If WebGL is unavailable, or the GPU context is
lost, the scene falls back to the flat SVG version. Entry-level phones get a smaller pixel ratio and shadow map.

The cake is chocolate outside and cream sponge with strawberry layers inside (birthday), so the cut face reads
at a glance against it. Each moment's `CakeStyle` in `momentTheme.ts` must keep the sponge visibly different from
the cake's side; the cut slice slides out far enough to show both cut faces, and the faces glow slightly.

## Opening the gift: tap or shake

Three taps open the gift, and so do three shakes of the phone; they count the same and can be mixed.
`lib/experience/shake.ts` detects a shake from accelerometer readings (pure and tested). Android sends motion
events freely, so shake works there with nothing asked.

**The page never asks for a permission.** iPhones only send motion after a prompt, and that prompt popped up in
the middle of the gift and blocked it, so it was removed: on an iPhone the gift opens by tap (or drag to turn it)
and the hint says so. `shakeSupport()` reports iPhones as unsupported on purpose; a test holds it there. Do not
add `DeviceMotionEvent.requestPermission` back.

## What comes out of the gift

When the box opens, the wish springs out as bunting: bold white capitals on coloured flags, a flag at a time
(`GiftWishBanner`, with the words and layout in `lib/experience/giftWish.ts`: "HAPPY BIRTHDAY", "THANK YOU",
"CONGRATS", "JUST BECAUSE", "HAPPY ANNIVERSARY"). It is real text laid over the 3D scene, so it stays crisp, large
and readable, and works the same on the flat fallback gift. Flag colours per moment keep white letters at 3:1 or
better (tested). Reduce Motion turns the pop and sway into a fade.

The gift tag that rises shows the name big, with "from {sender}" under it (the wish itself when the sender is not
known). The scene title above becomes a bold, non-repeating line ("Surprise, Maya"), so the wish is only said once
in words. Screen readers hear the wish from a hidden live region, and the flags are hidden from them.

## Photos: tap and slide

Both photo scenes answer to a tap and to a slide, decided by `lib/experience/gesture.ts` (pure and tested: a finger
always moves a little during a tap; a short quick flick counts as a slide).

- **The deck** (birthday, anniversary): tap the photo, or slide it either way, to go to the next one. Arrow keys and
  Enter do the same, and the "Next photo" button stays as the plain alternative.
- **The line** (thank you, congratulations, just because): tap a photo, or slide a finger across it, to turn it over
  and read the note. A slide flips it once; the click that follows it is ignored. Sideways slides reach the photo
  while up and down still scroll the page (`touch-action: pan-y`).

## Invitations (`templateType: invitation`)

An invitation is not a story for one person: it is one link a host sends to every guest, for a wedding, engagement,
anniversary, birthday, baby shower, housewarming, graduation or any party. `RecipientCardView` hands it to
`components/invitation/InvitationPlayer.tsx`, which owns what every look shares (the theme, the game state, the confetti
and the report link) and picks a **scene** (`SCENES` in that file). **A scene is a story, not a colour scheme**: each owns
its entrance, its art, the order of its page and its own small game, so no two feel alike.

A wedding, engagement or anniversary is told in one of **four scenes** the host chooses (`invitation.design`); every
other occasion has the party scene. Each was made after a different reference: what its *idea* was (a wedding car,
doors that open on curtains and a garden, a palace gate, a temple door), never its artwork. Three are built on
**free-licence photographs** and the temple on **generated pictures** (both below), cut and animated in CSS.

| Scene (`design`) | Entrance | The story | The small game |
|---|---|---|---|
| **Baraat road** (`regal`) | A photograph of a dressed classic car under marigold arches at dusk, the two names in its sky. Tap the horn button: it sounds (synthesised), the headlights flash, petals fly and the view drives forward | The same photograph as the head of the page with the invocation, names and days on it; a countdown; then each celebration a stop with its own photograph and its day, time and place in view. The road ends at a marigold toran where the two ride in on their scooter, then the venue, photos, reply and farewell | Honk at a stop and a marigold toran drops over its photograph, up to five. |
| **Garden doors** (`sage`) | A photograph of the green gate at the City Palace in Jaipur, the names over its arch and a wax seal with their initials on the doors. Tap the seal: the golden doors swing open on ivory satin curtains, which draw back on the garden, and the front moves towards it | A garden with a fountain you walk into, one card holding the invocation, names and families. Then the foil heart on the same garden out of focus, and a photograph card for each celebration with its day and time on it | Scratch the foil heart (a real canvas) to find the date; turn each card to see its day, time and place |
| **Pink City palace** (`palace`) | A photograph of the lotus gate at the City Palace, the names and date on a plum plaque. Pull a gold ring and the doors swing open on a hall dressed with flowers; the front then comes towards you | One screen holds the invitation: a plum satin arch with the invocation, names, days, place and the host's first photograph, above the marble steps. Then the shloka and families, a countdown in brass, and the celebrations as arched windows two to a row | Each window's gold shutters stand ajar on its photograph; tap and they swing right open and the frame glows |
| **Temple bells** (`mandir`) | A picture of carved teak doors in a sandstone arch under a marigold toran, cut into layers: the wall with the doorway open, the two leaves behind it, and the toran, which stays in front when they open. A brass seal with the initials sits on the seam; the two standing lamps flicker. **Ring the temple bell** that hangs from the crest (you ring one on the way into a temple): each ring swings it, sounds it (synthesised, no audio file) and opens the doors a crack more, light showing down the seam; the third swings them open, and through the doorway is the page itself, the aisle you are about to walk | A picture of a marble aisle at dusk lined with brass lamps, leading to a mandap with the sacred fire and a temple behind. As you scroll the camera walks in towards the fire, the dusk lifts from your feet and **each pair of lamps catches** as you reach it, with sparks rising; the invocation and names sit in the sky. Then the families' words under a real kalash, the names to tap for a **shower of akshata** (rice), the couple's photo in a gold arch, a countdown under a small brass bell that swings each second, and the events down a thread of gold, each with Directions to its own place and Save the date | **Tie the gathbandhan**: drag the two pictured silks (her chunri, his uparna) together, or tap, and they become one knot, rice flies and the date unfolds; **light a lamp** on each event you will come to, which carries onto the reply |
| **Save the date** (`calendar`) | None: the card is the whole invitation, shown at once | One floral card after a reel the owner liked (Nov 2026), in our own artwork: "Save the Date" writes itself into a ribbon, "For Our Wedding Ceremony" arcs in letter by letter, the month and year appear over a calendar on a mint watercolour patch, the couple ride in on a scooter, then the names, the day and the town, and Add to calendar. No plan, venue card or reply | A hand-drawn red heart hops from date to date, redrawing itself each time, and settles on theirs with a heartbeat; a tap on the calendar sends it looking again |
| **Party** (every other occasion) | A bunch of balloons. Pop any for confetti; pop the big one and the screen lifts away | A pinned hero that assembles as you scroll, a countdown, the plan, the venue | Collect a star for each event |

The ceremony scenes live in `components/invitation/scenes/{baraat,garden,palace,mandir}/`, each with its own stylesheet;
`invitationTheme.ts` holds every colour and phrase and tests that each pairing reads clearly.

### Photographs

The images are in `docs-site/public/invitation/`, cropped and compressed (WebP) from the originals, which are not kept.
The doors of the two gates are cut from the same image as the wall, as clip-paths in box units, so they match when shut
and swing as arches. All are free for commercial use and need no credit; they are listed so they can be found again.

| File | What it is | Source and licence |
|---|---|---|
| `palace-gate.webp` | The lotus gate, City Palace, Jaipur | [Pexels 19149579](https://www.pexels.com/photo/door-in-the-city-palace-jaipur-india-19149579/), AXP Photography, Pexels licence |
| `garden-gate.webp` | The green gate, City Palace, Jaipur | [Pexels 16738852](https://www.pexels.com/photo/entrance-to-the-city-palace-jaipur-india-16738852/), AXP Photography, Pexels licence |
| `garden-fountain.webp` | A garden with a fountain | [Pexels 38843961](https://www.pexels.com/photo/charming-garden-with-central-fountain-and-colorful-flowers-38843961/), Karen F, Pexels licence |

None shows a person's face. The host's own photographs are used where people belong (the palace arch and the photo stack).

**Mehendi and sangeet (13 Dec 2026).** Four pictures generated for Occasio with vidIQ's image tool (GPT Image 2.6) from
our own prompts, so they copy no one's photograph and show no face. The same originals make the two app tiles
(`src/features/create/assets/invites/mehendi.jpg`, `sangeet.jpg`).

| File | What it is |
|---|---|
| `mehendi-courtyard.webp` | A swing with cushions in a marigold courtyard: the backdrop and the link preview |
| `mehendi-hands.webp` | Two hands with henna and bangles, cut out, with a clear round in each palm for an initial |
| `sangeet-stage.webp` | A stage with drapes, lights and a mirrored floor: the backdrop and the link preview |
| `sangeet-dhol.webp` | A dhol with marigolds and sticks, cut out |

**Baraat road and the celebration cards (14 Dec 2026).** Three pictures generated for Occasio with vidIQ's image tool
from our own prompts (kept in `docs/invitation-picture-prompts.md`). `event-sangeet.webp` is the two dressed sides of
`sangeet-stage.webp` joined, without its empty middle, for the small cards.

| File | What it is |
|---|---|
| `baraat-road.webp` | A dressed classic car under marigold arches, a sandstone gateway behind (`-soft` is its blurred copy) |
| `event-haldi.webp` | Bowls of turmeric, marigolds and mango leaves: the haldi card |
| `event-reception.webp` | A floral arch with chandeliers: reception, dinner and the other cards, and behind the palace doors |

`ceremony/art.ts` `EVENT_PHOTO` says which photograph each kind of celebration gets in these three designs.
`baraat-car.webp`, `satin.webp` and `signpost.webp` are no longer used by any page.

**Party stickers (4 Dec 2026).** The party look (birthday, baby shower, housewarming, graduation, party) uses 15 small
drawings in `public/invitation/`, 1.9 to 22 KB each (about 140 KB in all), cut one by one from two sticker sheets the
owner made with an image tool: `party-*.webp` (balloons, star, two hats, popper, cake, gifts, cupcake, bunting, jar with
flowers, lanterns) and `occasion-*.webp` (baby shower, housewarming, graduation, party). They are cut at the sheets'
own size with a soft edge (no halo on any background). `scenes/partyArt.ts` says where each goes: the occasion picture sits
in the round hero frame when the host sends no photo (a birthday keeps the monogram), balloons, a star and, for a
birthday or party, a hat ride the frame, a hat and a popper sit by the countdown, bunting divides the parts, balloons and
gifts sit above the reply, and each event card has a sticker by its kind (cake for the cake, gifts for games, a popper for
music, lanterns for dinner, a cupcake for drinks or tea, flowers for a puja or any ceremony). `partyArt.test.ts` checks that
every picture exists and stays under 30 KB. **The terms of the owner's image tool for commercial use are not confirmed:
check them before the sheets are used in anything the app sells.** The sheets are not kept in the repository.

**A brighter party look (4 Dec 2026).** The owner found the first version flat. All of it is scoped to
`.root[data-family='party']` at the end of `invitation.module.css`, so the ceremony looks are untouched. The page now has a
colour wash that deepens down it and a fixed field of dots (one layer, drawn once); the hero sunburst is bold with a soft
light behind the portrait; the countdown and the photos sit on colour bands with scalloped edges (`partyBand` in
`PartyScene.tsx`), the tiles are paper on the band and the RSVP button is the accent colour; event cards are fat, tilted
a little and tinted, with a larger sticker. To play with: balloons drift up the edges of the hero and pop for confetti
(`HeroBalloons.tsx`; they return after 4.5 s, and the portrait does the same for anyone who prefers not to chase them);
every sticker springs when tapped and throws a small burst (`scenes/Sticker.tsx`); the gifts above the reply say
"Surprise!"; the pop count under the portrait adds a kind word at 10 and 25. Balloons, stickers and bursts are hidden or
still under `prefers-reduced-motion`, and none is in the reading or tab order. Checked at 375 px for birthday, baby shower
and graduation and at 1100 px for graduation, not on a phone. Also fixed here: two `@keyframes rise` in the stylesheet
(the later one, the ember, hid the hero once it had run); the ember is now `emberRise`.

**Evening colours and real balloons (4 Dec 2026).** The owner asked for more emotional colour and more realistic
balloons. The five party palettes in `lib/invitationTheme.ts` are now "golden hour": birthday rose and wine with gold,
baby shower dusky mauve with peach, housewarming terracotta with amber, graduation navy with gold, party plum with warm
amber. All keep the theme test's contrast floors (white on primary 4.5, ink on page 7). The party hero is a deep dusk
(page colour into the primary's deep shade) with a gold ring and glow round the portrait, and it runs on into the
countdown band so there is no seam; the pages below stay light blush, and the photo band is tinted with the occasion's
accent. The balloons that drift up the hero are no longer drawn: they are the glossy bunches and the heart from the
owner's sheets (`party-balloons`, `party-bunch-gold`, `party-heart`), confetti tumbles with a sheen, and bunting hangs
from the top corners as a real strand. **Not changed:** the single balloons on the gate are still drawn in code
(`BalloonArt`): see-through latex looks dull on the dark gate and no picture of one balloon exists yet. The prompt for
that picture is in `docs/art-prompts-realistic-balloons.md`. Seen in the Browser pane at 375 px for birthday, baby
shower, housewarming and graduation, not on a phone.

**Lighter pages (1 Dec 2026).** The out-of-focus copies behind the pages (`baraat-car-soft`, `garden-fountain-soft`,
`palace-gate-soft`, `mandir-aisle-soft`, 1.5 to 26 KB) are blurred and dimmed once by `node scripts/art/soft-backdrops.mjs`;
the stylesheets no longer blur them live, which a phone had to redo on every frame of the scroll. Run the script again
after changing one of those photographs. `garden-fountain` (2200 to 1320 wide, 575 to 250 KB), `baraat-car` (2000 to 1400,
131 to 84 KB) and `mandir-photo-kalash` (1400 to 1200, 127 to 85 KB) were made smaller. The pinned scroll scenes are
shorter (party 235 to 185svh, garden 300 to 210, palace 340 to 240, Temple bells walk 260 to 190), the reply form shows the
celebrations two to a row, and the Temple bells dusk slides away instead of being masked. Report and Copyright are one small
line in each invitation's footer (Save the date, which has no footer, keeps the small corner chip; cards keep it too, now
without the frosted blur). A shared cue (`components/invitation/ScrollGuide.tsx`) waits at the bottom of the first screen
("Scroll down", with the bride and groom for a couple) until the guest scrolls; then, for a couple, the two of them travel
down a thin line at the edge with the page. Each design's own small "Scroll" hint is hidden while it shows.

**No photo (1 Dec 2026).** An invitation may be sent without a photo. A couple's page then shows our drawing of the bride
and groom (`couple-standing.webp`) where the first photo would be: in the Temple bells and palace arches, and on the paper in
Baraat and garden. Any other occasion shows the initials, as before. `/c/demo-invite-<occasion>[-<design>]-nophoto-example`
shows a sample without photos.

**The Ganesha** (`ganesh.webp`, about 18 KB) that heads an invitation opening with a blessing (`components/invitation/Invocation.tsx`)
is cut from a photograph of a seated copper Ganesha on a lotus base, Tamil Nadu, late 12th to 13th century, in the
Metropolitan Museum of Art: [MET DT8682 on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:MET_DT8682.jpg),
CC0 (the Met's Open Access), downloaded 26 Nov 2026. The grey backdrop was removed by colour (the copper is far more
saturated), including the pockets between the arms and the head. With a blessing, Temple bells repeats the Ganesha and the
line at the head of the gate, the walk-in and every part after it; the other designs show it once at the top. The host's
note sits under the names in Temple bells (`MomentsBlock withNote={false}`), and the line under each name
(`parentsOne`, `parentsTwo`) shows there too; Baraat shows it under the names, Palace and Garden just after the opening
scene, where their hand-placed layouts have room.

**No blessing on party looks (4 Dec 2026).** The owner asked for the Ganesha and the religious line to go from the party
look. `PartyScene` no longer draws `Invocation`; the app no longer offers "Begin with a blessing" for a baby shower or a
housewarming (`offersBlessing: false` in `domain/invitation.ts`, which also makes the sent invitation say `none`, so an
old draft or link cannot bring it back); the housewarming sample no longer sets one. The blessing stays an opt-in for a
wedding and an engagement, where the ceremony designs use it. A host can still name an event "Puja" or write their own
words: those are theirs.

**Temple bells, after the first look (26 Nov 2026).** Nobody knew to tap the bell, so until the first ring it pulses
(spreading rings), swings now and then, and says "Tap the bell" right under it; a tap anywhere on the gate rings it, and the
hint counts down ("Two more rings", "One more ring") beside three dots that fill. The gate stays dark until the wall, the
leaves and the bell have loaded (or 2.5 s pass), so a slow phone never shows half a door. The photo stack is gone from this
design (only the first photo shows, in the arch); the drawn map is replaced by a venue card under the kalash (no picture of a
place, since none of ours is the venue); two wedding photographs run across the page between parts (`PhotoBand`:
`mandir-photo-kalash.webp` after the knot, `mandir-photo-hands.webp` after the celebrations), and the page closes on the
mandap at dusk with the names (`Farewell`). The wedding photographs were supplied by the owner (see `public/demo/README.md`);
a ceremony's sample now shows two of them instead of the friends photos the other samples use.

**Temple bells, second look (26 Nov 2026).** One ring opens the doors (three was a chore; `RINGS_TO_OPEN = 1`). The opening was
rebuilt to read as real: the leaves swing slowly to about 80 degrees and stay visible, a blade of light runs down the seam,
lamplight spills across the floor (`.spill`), the inside light blooms and settles, and then the camera walks through the
doorway until it fills the screen (`mdWalkThrough`, 1 s + 1.9 s = `WALK_THROUGH_MS`); since the doorway is a hole onto the
page, the aisle is simply there, with no fade or zoomed photo. Lighting a lamp throws `embers` (glowing sparks over a bloom of
light, from the diya) instead of flat dots and confetti; the shared petals now have light and shade and turn over as they fall.
Rose and marigold petals shower down as you come through (`SHOWER`), a gleam of gold foil crosses the names once, and embers
drift up through the closing scene. The tied knot is centred by flex layout (`.knotStage`) rather than a percentage
`translate`, which a guest saw fail.

**Calendar, petals and lamplight (26 Nov 2026).** Save the date was a 404 on the samples: the calendar route refused any
link longer than 32 characters, and a sample's (`demo-invite-wedding-mandir-example`) is 34. Samples may now be up to 64
(real links are 12). On Android, whose calendar cannot open an `.ics`, Save the date now opens Google Calendar's add-event
page with the same times and place (`googleCalendarUrl`, chosen in the browser by `calendarLink` in the scene context); iPhones
and computers keep the file. The shower petals are small drawings with shade and veins (`public/invitation/petal-*.svg`:
rose, marigold, gold) that fall swaying while they tumble and catch the light. Lamplight is used more: a glow breathes
behind every small Ganesha (all designs), the countdown bell flares with each second, the kalash on the venue card sits in
light, the gold thread glows beside each event whose lamp is lit, a "Joyfully accept" in the temple throws embers and warms
the page, and a tap anywhere on the temple page that is not a control lights a small glow with a few embers.

**The Save the date card** lives in `scenes/savedate/` (rules in `calendar.ts`: the month grid, Sunday first, and the
heart's fixed path, with tests). Its pictures: `std-frame.webp`, the owner's frame of flowers (30 Nov 2026; it came with
a grey checkerboard painted in where it should have been see-through, removed by colour, with the soft glow smoothed so no
square shows; 1080 by 1920); `std-couple.webp` (the couple on a scooter, the owner's, 720 px wide); `std-rose.webp`, the
mint watercolour patch behind the calendar, painted by script with a ghost of a rose from the frame; and `std-petal-*.webp`,
two petals, a blossom and a leaf cut from the frame, which drift down over the card. Until a picture is there the card
draws a plain stand-in. Its link preview is still the marigold garland. The ribbon behind "Save the Date" is drawn (the
frame has none). Its timings live in `timeline.ts` (the styles use the same numbers); the scooter now takes 3.6 seconds to
ride in, with small bumps, and the couple rides in as slowly on the other designs.

**Save as video.** A button on the card (`SaveVideo.tsx`) makes a 1080 by 1920 video of it on the phone, about ten
seconds, no sound: `video.ts` draws the card again on a canvas frame by frame from the same layout, timings, pictures and
fonts (read from the page), and the browser records the canvas (MediaRecorder: MP4 in Safari and recent Chrome, WebM
otherwise; about 11 MB). It plays in real time, so the page has to stay open; leaving it stops the video with a message.
Then "Share or save" opens the phone's share sheet (WhatsApp, Save to Photos) where it can share files, and "Download"
always works. Browsers that cannot record show no button. Nothing is sent to the server.

**The ceremony finish (30 Nov 2026).** The owner found Baraat road, Garden doors and Pink City palace cartoonish next to
Temple bells, so all three now share its finish, from `scenes/ceremony/`: the temple's lettering (Cormorant Garamond and
Pinyon Script, switched on by `ceremonyFonts` + `mandirFonts` on the design's outer element, which repoint the font names
the designs' own styles already use); a venue card with the place in an arched window instead of the drawn map
(`PictureVenue`); the host's photos across the page (`HostPhotos`, `PhotoBand`) instead of the stack to swipe; and a
farewell over the design's own photograph (`Farewell`). The couple on the scooter (`CoupleRide`, `std-couple.webp`) rides
in when reached: at "You have arrived" in the baraat and in the farewell of the other three, Temple bells included. Within
the designs: the baraat's names are printed between gold rules (not on a green block), its countdown is ivory enamel
plates, its stops are framed cards, and the "Pom pom" bubble is gone; the garden's scratch foil is painted gold leaf and
its cards are handmade paper; the palace windows' shutters are the two halves of the gate photograph's own carved doors
(`.shutter` in `palace.module.css`, measured in `cqw`). The venue cards use each design's own photographs until there is
a venue picture for each. Party designs keep the drawn map and the stack (`Closing.tsx`).

**The redesign (14 Dec 2026).** The owner called Baraat road, Garden doors and Pink City palace poor. Cartoon pictures on
photographs, the same venue card picture and couple at the end of all three, long empty scrolls and hard-to-read gold
lettering went. Now: photographs on the celebration cards (`EventPhoto`), a venue card with a drawn pin arch in these
three (`PictureVenue` without a picture), the scooter couple kept only at the end of the baraat road, and a first screen
that says who, when and where. This replaces the parts of the two paragraphs around this one that speak of these three;
Temple bells, Mehendi and Sangeet keep them.

**The owner's sheet of pictures (30 Nov 2026).** A sheet in the scooter couple's style, transparent, cut into one file each
(`couple-sitting`, `couple-dance`, `couple-cheer`, `couple-proposal`, `couple-toast`, `couple-standing`, `mandap`,
`marigold-cluster`, `marigold-string`, `signpost`; 4 to 50 KB, about 200 to 300 px, so they are shown small). Each
celebration's card in the four ceremony designs shows the two of them as they will be there (`EventArt`, chosen by
`eventKind` in `ceremony/art.ts` `EVENT_ART`), in place of the line icons: in the baraat's stops, on the garden's cards,
inside the palace windows once opened, and at the right of each temple card. The baraat's marigolds are these strings,
hung over the car's print as the guest honks and as a toran at the end of the road (`Marigolds` in `BaraatArt.tsx`; the
drawn strings are gone). The signpost stands over the garden's "The celebrations". Not used yet from the sheet: the taxi,
the flower cart, the flower arch, the couple lifted and seen from behind; a second sheet in a lighter, sketchier style
(white background) was left out so the pictures stay one style.

**The temple's pictures** (`mandir-*.webp`) were generated for Occasio on 26 Nov 2026 with the owner's vidIQ account
(GPT Image model), as one set in one style, then cut and compressed: the gate picture became `mandir-gate-wall` (the
doorway made transparent), `mandir-gate-leaf-left` and `-right` (the wood under the toran filled from below) and
`mandir-gate-toran` (only the marigolds and mango leaves, picked out by colour), so the layers match exactly when the
doors are shut. The others are `mandir-aisle` (the walk-in, and the link preview), `mandir-bell`, `mandir-kalash`,
`mandir-chunri` and `mandir-uparna` (one picture split at the gap) and `mandir-knot`, on transparent backgrounds. About
1 MB in all; the gate, its bell and the aisle load first, the rest lazily. Commercial use follows vidIQ's terms for the
plan they were made on. The lettering is Cormorant Garamond and Pinyon Script (Google Fonts, through `next/font`, loaded
only on this design).

**Shared pieces.** The reply pass, the venue, the photo stack and the footer are shared (`scenes/Closing.tsx`) and take
the look of the scene through a `variant` (an arched map and arched prints for the palace, leafy corners for the
garden, a gold-edged paper frame for the baraat). Dates read the way an invitation writes them (`scenes/dates.ts`: "23rd - 27th
February 2027"), and a long pair of names is sized to fit (`scenes/typography.ts`).

**How it moves.** `scroll.ts` runs one animation-frame loop that writes each scene's progress into a CSS custom property
(`--p`, and `--page` for the whole page); the stylesheet turns those into transforms and opacity, so scrolling never
re-renders React and only compositor-friendly properties animate. Pulling a door open uses `useOpenGesture`, which drives
`--open` from the finger and finishes by itself past a third of the way. Reveals use one shared `IntersectionObserver` and
are only hidden once the script has run, so a page whose script fails still shows everything. With reduced motion the
entrances still open, but everything else sits in its finished place and nothing drifts, turns or flies. The scratch
heart has a button to reveal the date without scratching, and is shown straight away with reduced motion.

**Replies go to the host on WhatsApp.** The pass builds a `wa.me/<number>?text=...` link from the guest's name, yes or no,
party size (1 to 10), which events and an optional note. **Nothing a guest types is sent to or stored by Occasio.** There is
no guest list, no response count and no account. With no number the page shows no reply pass, no RSVP button and no floating
RSVP pill, and no line in their place (5 Dec 2026: it used to say "Please let the family know you are coming", which asked
for a reply it gave no way to send).

**Save the date** is `GET /api/v1/cards/<slug>/calendar` (an `.ics`, see the API contracts). **Directions** to an
event held somewhere other than the main venue search for that place (`eventMapsUrl` in `lib/invitation.ts`); at the main
venue they use its address.

**The temple's rules** (three rings, how far the doors open, when each lamp lights, the knot) are pure functions in
`scenes/mandir/temple.ts`, tested in `temple.test.ts`. With reduced motion one ring opens the doors, the knot starts tied
and nothing swings or drifts; a plain "Open the doors" appears after a few seconds for anyone who would rather not ring.
Its link preview is the aisle picture in a gold arch on a dusk ground (the palace's layout). Where each lamp's flame is
in the aisle picture is listed in `MandirScene.tsx` (`FLAMES`), and the cut of the gate in `mandir.module.css`; a new
picture would need both measured again.

**Rules live in one file**, `lib/invitation.ts` (occasions, validation, formatting, the RSVP message, the `.ics`), with
tests in `invitation.test.ts`. The server and the page share it; the app keeps a mirror in
`src/features/create/domain/invitation.ts` and the API contract is the source for both.

**Demos** (dated ahead of today, so a countdown always has something to count): a ceremony names its design after the
occasion: `/c/demo-invite-wedding-regal-example` (baraat road), `/c/demo-invite-wedding-sage-example` (garden doors),
`/c/demo-invite-wedding-palace-example` (Pink City palace), `/c/demo-invite-wedding-mandir-example` (temple bells), also
for `engagement` and `anniversary`. Every other occasion
has one look: `/c/demo-invite-birthday-example`, `/c/demo-invite-baby_shower-example`. The older
`/c/demo-wedding-<anything>` still works, with or without a design. The app's "See an example" opens the same links.

The floating "Report this card" and "Copyright" links stay on this page (App Store guideline 1.2), on a pill that matches
the look so they stay readable over the text.

## The link preview (WhatsApp, Instagram, Messages, X)

A shared card link shows a picture, a title and a line before anyone opens it. It is a **teaser, never a spoiler**:

- **The image** (`app/c/[slug]/opengraph-image.tsx`, drawn by `lib/og/surpriseImage.tsx`) is a sealed gift with a "?" seal
  and Pip peeking over it, in the moment's own colours, with the name, who it is from, and "Tap to open the surprise".
- **Photos are never shown.** The preview is copied onto the chat service's own servers, so the real photo must not go
  into it. When a card has photos, a tilted tile shows only a heavily blurred wash of the first one
  (`lib/og/blurredPhoto.ts`: shrunk to 24x30 pixels, then softened, so every face and detail is gone for good). It
  reads only data URLs, our own storage and (for demo cards) `public/demo`, never any other address, and goes without
  the tile if anything is unexpected or `sharp` is not available.
- **The message is never used.** A locked card shows no name, no sender and no photo at all.
- **An invitation has its own preview**, in the look of its design. A wedding, engagement or anniversary shows **its
  design's own photograph** (`lib/og/invitationPhotoImage.tsx`, the photographs from the table below, cut by
  `lib/og/designPhoto.ts`): the palace gate in an arch on plum, the garden under a card of names, the dressed car as a
  print under a marigold garland. Any other occasion keeps balloons and confetti (`lib/og/invitationImage.tsx`, which is
  also the fallback if `sharp` is missing). All show the names, the day and "Tap to open the invitation".
  Because an invitation is meant to be passed around, it does name the host and the day; **a photograph the host
  uploaded never appears**, nor does the venue or the note, and a locked invitation is as blank as any other card. The
  photographed previews are reduced to a palette (`slimPng`) so they stay around 85 to 140 KB.
  Which kind of preview a card gets is decided in one place, `lib/og/cardTeaser.ts`, for both the title and the image.
- The title and description come from the same function as the image text (`lib/og/teaser.ts`), so they can never
  disagree. Card pages are `noindex` so search engines skip them. This is a page tag, not a `robots.txt` rule:
  Facebook and Twitter read `robots.txt` before building a preview, and would show nothing.
- Keep the image under about 300 KB: WhatsApp drops larger ones. It is about 180 KB now. The image uses the renderer's
  built-in font (one weight) and thickens big text with a stroke, because a font fetched at request time would send each
  recipient's name to a font server.
- Chat apps keep a preview for a long time and cannot be told to refresh. The CDN keeps the image for an hour only.

## Share to your story (the recipient's frame)

The person who receives a card is the best sharer: they have just been surprised, it costs them nothing, and every post
puts the link in front of someone new. The finale has a **Share to your story** button (not shown inside the landing
page's live sample). It opens a sheet with the picture, one switch and **Share**.

- **The picture** (`GET /api/story-frame`, drawn by `lib/og/storyFrameImage.tsx`) is 1080x1920. Pip (the real one, in
  the moment's costume) stands on a half-open card. A photo is tucked into its corner, the first words of the message
  fade out on the paper, and the sender's name signs it ("With love, Aarav"). The headline says who made it ("Aarav made
  me a birthday surprise"), chips say what is inside ("5 photos", "6 reasons", "5 of 6 stars found"), and a
  button-shaped "Make one for someone" is where the person lays their link sticker. Everything that matters sits between
  the strips Instagram covers (the top 250 px and bottom 340 px).
- **One Pip everywhere.** The drawing lives in `components/story/fx/pipParts.tsx` and is used by the live page
  (`Pip.tsx`), this picture and the link preview, so they cannot drift apart. They are plain functions, not
  components, because the image renderer cannot expand a component inside an svg (and cannot take a fragment, so the
  figure is one `<g>`).
- **What goes public, and who decides.** The picture shows a peek at the card only through the card's own `slug`, which
  is already the secret that opens it, so it reveals nothing the link does not. The switch **Show a peek of what they
  wrote** (on by default) lets the person see the picture first and turn the peek off, which gives the plain picture:
  "Someone made me a birthday wish", lines where the words would be, and only the star score.
  - The photo is only ever the blurred wash (`lib/og/blurredPhoto.ts`), never the photo.
  - The excerpt is the first 72 characters, cut at a word, and is dropped if it looks private (a link, an email address,
    a run of six or more digits). Only the first name is used.
  - A locked or missing card gets the plain picture. Nobody is named and nothing is quoted unless the card could be read.
- **Cache.** The plain picture takes only the occasion and the score, so it is cached for good, which means a redesign
  needs a new address: **bump `STORY_FRAME_VERSION`** in `lib/experience/storyShare.ts` whenever the design changes. A peek
  is held for an hour only, because a card can be edited or revoked.
- **Sharing** (`components/story/StoryShareButton.tsx`, `lib/experience/storyShareFlow.ts`): the picture is fetched ahead
  of the tap so the share sheet can open straight from it, which some browsers insist on. The share sheet (Instagram,
  WhatsApp Status, anything) gets the picture and the caption. A browser that cannot share files downloads it instead.
  The caption is copied either way, and the hint only says so when the clipboard accepted it.
- **The link sticker**: Instagram does not let a page place one, so the person lays their own over the button shape, and
  the caption carries the link too. Adding it in one tap needs Meta's "Share to Stories" API (a Meta developer app ID
  and a native module), which is a later step in the app.
- **The link points at the public landing page** with `?ref=<slug>`, never at the private card. `story_share` counts
  taps on **Share**, next to `opened`, `finished`, `replayed` and `cta`, so shares per finished card, and the people each
  one brings, can be measured.
- Words are calm: no exclamation marks, no emoji (tested), with or without the peek.

**Invitation music.** Once a guest opens it, a wedding, engagement, anniversary, mehendi or sangeet invitation plays
`public/sounds/wedding.mp3` on a loop (56 s of shehnai, flute and santoor, generated for Occasio on 14 Dec 2026 with
vidIQ's Lyria 3 Pro, so no one else's recording is used; re-encoded to 96 kbps with fades, 680 KB). A birthday plays the
birthday song. The sound switch at the top right turns it off (`invitationSongType` in `occasionSongs.ts`).

## Music under the message and the finale

`lib/experience/occasionMusic.ts` plays the moment's song (`public/sounds/*.mp3`, chosen in `occasionSongs.ts`)
once the story reaches the message (hub) and keeps it going through the finale. It stops when Replay starts and
fades back in at the message.

- Browsers only allow sound after a tap, and iPhones need each audio element started from a tap before it may be
  started later. The first tap anywhere in the story calls `unlockMusic` (the gate's "Yes" is normally that tap).
- It is a normal `<audio>` element, not Web Audio, so it keeps playing on an iPhone whose ring switch is on silent.
  iPhones ignore the volume setting and play at the phone's own volume.
- The sound switch (top right, also on the finale) stops it and brings it back. If a browser still refuses to
  play, the story carries on silently.

## The birthday entrance

Only a birthday has a party behind its balloons (`PartyGateDecor.tsx`): slow rays and soft lights, two far-off
bunches, falling confetti, and a table with the cake, presents and a popper, all from the owner's pictures. The
balloons spring up from below on arrival. A tapped small balloon pops with a sound (silent when the page is muted),
torn rubber and confetti, and floats back after a few seconds. The other party entrances are as before.

## Music on a birthday invitation

A birthday invitation plays the birthday cards' song (`invitationSongType` in `occasionSongs.ts`); the other
invitations are quiet. It starts on the tap that pops the big balloon, loops while the page is open, and pauses
when the page goes out of sight (a guest switching to WhatsApp), then carries on when they come back.

`SoundSwitch.tsx` sits top right from the entrance on, so sound can be turned off before it starts. It is the same
remembered switch as on the greeting cards: muting one mutes the other.

## The front page (14 Dec 2026)

`/` is built to sell: a visitor should find their thing and its price in one tap.

- **First screen:** four picture tiles with their prices (wedding, birthday or party, engagement or anniversary, a wish),
  and a plain line when Christmas or New Year is within three weeks.
- **Tap a tile:** that one's real samples (each opens the live `/c/demo-…` card), the price, what it includes and the
  store button for the phone in hand. `/#wedding`, `/#birthday`, `/#engagement` and `/#wish` open straight on one; use
  them in ads and posts.
- Then every price, how it works, questions and a last way to the app. A small bar with the price follows on a phone.
- **Data:** `lib/landing.ts`. Prices and fine print come from `lib/pricing.ts`, the same as `/pricing`.
- **`NEW_APP_LIVE`** in `lib/landing.ts` is off. Turn it on once the app with the five-link kit, mehendi and sangeet is
  live in **both** stores; that adds the two samples and the kit line. Add the kit to `pricing.ts` at the same time.
- **Pictures** in `public/landing/designs` are phone screenshots of the samples (360x640 WebP); `tile-party.webp` is
  composed from the party photos and `share.jpg` from four designs. Retake them when a design changes.
- Google Play links carry `utm_source=landing` and `utm_campaign=<tile>`, so Play Console shows which offer an install
  came from. The App Store link is untagged.

## How fast a link opens (8 Dec 2026)

- **The website runs in Mumbai** (`vercel.json` `regions: ["bom1"]`), beside the database (`asia-south1`). It ran in the
  US, so every open crossed to America and the database call crossed back. If the database ever moves, move this too.
- **Photos are not inside the page.** They are stored as `data:` text in the card, and were written into the page twice.
  The page now names each by address (`lib/cardPhotos.ts`, `/c/[slug]/photo/[index]`). A measured Temple bells card with
  one photo was 297,000 characters of page, 261,000 of them that photo.
- **One database read per open** for the title and the page (it was one each).
- **The entrance picture is asked for first** (`FIRST_PICTURE` in `InvitationPlayer.tsx`); add a line there when a new
  look opens on a big picture. Pictures further down should be `loading="lazy"`.
- **Pictures and music are kept by the phone for a day** (`next.config.ts`).
- Not done: every invitation still downloads the code and styles of all six looks, and the gate photographs (430 to
  490 KB) were left alone, because re-encoding them saved only about 5%.

## Behavior-design rules (do not break these)

Persuasive design is welcome; deceptive design is not.

| Do | Don't |
|---|---|
| Show progress and celebrate finishing (goal gradient, peak-end) | Hide or lock content behind stars or stickers |
| Give a small surprise reward (lucky star, sticker rarity) | Use countdowns, fake scarcity or "only N left" |
| Let the recipient choose the order (hub) | Shame the "No" or skip button ("are you sure you don't love her?") |
| Offer "make one back" at the emotional high | Make sharing a condition of seeing the card |
| Keep Skip, Mute and "just tap to agree" always available | Farm rewards on replay (awards are idempotent per action) |
| Ask for the microphone only when the recipient taps for it | Collect analytics beyond the four anonymous funnel counters |

The "No" gag is safe because the joke is Pip's reaction and never the person's answer: nothing is ever turned into "Yes" for them. "Not now" closes the card, the page says plainly that the surprise will keep, and the way back ("Open it after all") is offered but only opens on their own tap. `gateFlow.test.ts` fails if a decline can ever open the card, or if the closed state pushes, guilts or hurries.

## Reviewing a scene quickly

Demo cards (`demo-<moment>-<name>-<code>`) accept `?scene=<id>` and, for the hub, `&room=photos|reasons|letter`.
Example: `/c/demo-birthday-aanya-a1?scene=gift`. Real cards ignore these parameters.
