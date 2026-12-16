# Home spotlight tours — Wish + Invites (design)

Approved direction: short **one-time spotlight** guides on Wish Home and Invite Home (approach A + in-house UI). Do **not** add `react-native-interactive-walkthrough` (Tribefy) or other tour packages — last Tribefy release is 2022 / RN 0.63-era; Occasio runs RN 0.86 with New Architecture.

## 1. Goal

Teach where to start on the two create homes without blocking create, without stacking on the existing first-run onboarding funnel, and without permanent tip banners.

## 2. Behavior

### When it runs

- After the home has laid out: Wish waits for `planReady`; Invites after the occasion grid is on screen.
- Short settle delay (~400ms) after layout so `measureInWindow` is stable.
- Only if that tour has not been completed or skipped on this device.
- Do **not** auto-start while a blocking surface is up:
  - Wish: any saved draft on home (`drafts.length > 0`), badge celebration open, or wish-offer sheet open.
  - Invites: unfinished invitation resume card visible.
- Separate seen flags for Wish vs Invites.

### Wish Home (`CreateHomeScreen`) — 3 steps

| # | Anchor id | Copy |
|---|---|---|
| 1 | `create_pill` | Start a quick wish from here. |
| 2 | `festivals` | Festivals and dates worth sending for. |
| 3 | `who` | Or pick who it’s for and build from there. |

### Invites Home (`InviteHomeScreen`) — 2 steps

| # | Anchor id | Copy |
|---|---|---|
| 1 | `invite_occasions` | Pick what you’re inviting people to. |
| 2 | `invite_guest_note` | Guests get one link with the plan and a reply. |

No tab-bar step (avoids changing `FloatingTabBar` / navigation).

### Controls

- **Next** / **Skip tour** / **Done** on the last step.
- Skip or Done marks that tour seen forever on this device.
- No auto-advance.
- Overlay absorbs presses on the highlighted target during the tour (does not fire the real CTA mid-guide).
- Android back = Skip for the active tour.

### Missing anchors

If a planned block is not in this user’s `planHome` (or measure fails), skip that step. If no steps remain, mark the tour done.

### Leaving the tab mid-tour

Hide the overlay. If not yet marked done, a later visit may start again from step 0 (no mid-step resume). If already done/skipped, never auto-show again.

## 3. Architecture

| Layer | Responsibility |
|---|---|
| `src/shared/ui/` | `SpotlightTour` overlay + `TourAnchor` (id + measure). Tokens only. No feature copy, no storage. |
| `create/domain/` | Pure step lists (`wishHomeTour`, `inviteHomeTour`), ids, “can start?” / filter-missing-steps helpers. |
| `create/data/` | AsyncStorage key `occasio.homeTour.v1` → `{ wish?: 'done', invites?: 'done' }`. |
| `create/application/` | `useHomeTour(tourId)` — load seen, start when ready, next / skip / complete. |
| `create/ui/` | Wire anchors + start only in `CreateHomeScreen` and `InviteHomeScreen`. |

- Local to those screens (or a thin create-level provider). **No** app-root walkthrough provider.
- Cutout + tooltip use existing Reanimated + SVG; cream/green tokens; calm copy (no hype, no emoji UI).
- Scroll the home `ScrollView` so the active anchor is visible before highlighting when needed.

## 4. Library decision

| Option | Verdict |
|---|---|
| Tribefy `react-native-interactive-walkthrough` | Reject — inactive since 2022, not New-Arch safe |
| Older copilot / spotlight packages | Reject — Fabric measurement issues common |
| Fabric-first npm (`guideway`, etc.) | Not for v1 — extra dep + token fight; revisit only if in-house overlay fails |
| In-house spotlight | **Chosen** — matches tokens, app-size rules, minimal blast radius |

## 5. Analytics

v1: **omit** unless existing analytics helpers make `home_tour_*` trivial. Prefer shipping the guide over new event plumbing. If added later: `started` / `step` / `completed` / `skipped` with `{ tour: 'wish' \| 'invites', stepId? }`.

## 6. Testing

- Domain: seen flags per tour; skip missing steps; wish/invites independent.
- Storage/hook: Skip persists; second mount does not auto-start.
- No e2e required for v1.
- `npm run arch:check` stays green; no hardcoded colors outside `tokens.ts`.

## 7. Out of scope

- Create-flow step tips (photos / details / preview)
- Paywall, Vault, Account, History tours
- Tab-bar highlights
- Redesign of home blocks
- Per-account sync of “seen” (device-local only)
- Dev reset UI (clear AsyncStorage key manually while testing)
- New npm tour packages

## 8. Success criteria

- First visit to Wish Home (when plan is ready and no blocking sheet): 3-step spotlight; Skip/Done never shows again on that device.
- First visit to Invite Home: 2-step spotlight; same persistence.
- Existing create, invite, billing, onboarding, and festival-coach behavior unchanged when the tour is inactive or already done.
- No new dependencies; arch check and unit tests green.
