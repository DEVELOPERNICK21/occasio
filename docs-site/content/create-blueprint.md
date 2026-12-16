---
title: Feature blueprint — Create
description: Phase 4 mini-PRD, entities, acceptance criteria, and analytics for the create flow.
phase: Phase 4 — Build
status: In progress
updated: 2026-09-07
---

## Goal

Guest or signed-in user makes a card or an invitation in **four steps: Design → Photos → Details → Share**. Every
step shows the same milestone bar (`CreateProgress`): the four names, a tick on each one finished (the current step
ticks as soon as it has what it needs) and one line on what comes next. Save the date has no photos, so it has three.

"Who is it for" is a tap on Home and the moment is a row of chips on the design step; neither is a step.

## Screens (implemented)

| Step | Screen | Route | Notes |
|---|---|---|---|
| (start) | Create home | `CreateHome` | a person or festival goes to the design step |
| 1 Design | Pick a design | `TemplateRecommend` | moment and festival chips; frames shown with sample pictures and their photo count |
| 2 Photos | Photos | `AddPhotos` | asks for the design's `photoSlots`; "Change" returns to the design step; quick wish starts here |
| 3 Details | Your words | `Details` | name needed; passcode and the story extras are folded under "More options" |
| 4 Share | Preview, then link | `Preview`, `ShareSuccess` | all four ticked once the link is made |

**Invitations:** `InviteHome` + `InviteDesign` (step 1) → `AddPhotos` (optional) → `InviteDetails` (names, day, venue)
→ `Preview`. The plan of the day, WhatsApp replies and the photos are optional rows on the details step
(`InvitePlan`, `InviteReply`), each returning there with "Done".

### Adjusting a photo (inside step 2)

Tapping a filled photo opens a sheet (`AdjustPhotoSheet`): drag, pinch or − / +, tap a face to centre it, "Show
whole photo", "Reset", "Change photo", and the real design underneath. It is not a step of its own.

The photo is stored uncut. Each one carries a frame `{ x, y, zoom, whole? }` (`photoFrames`, same order as the
photos), and each shape works out its own crop: `domain/photoFrame.ts` in the app, `lib/photoFrame.ts` on the web
(a test holds the two together). Cards made without frames look as before. **Deploy the website before releasing an
app that sends frames**, or recipients see the default crop.

### Drafts (leaving and coming back)

A card becomes a draft at the first real effort: **a photo added, or words typed** (the message, or the names on an
invitation). Choosing a person, moment or design does not: each is one tap to do again. Editing a sent card is never
a draft.

The latest 5 are kept on the phone, guests included (`domain/drafts.ts`; one AsyncStorage key each, photos inside).
Home shows the newest under "Continue where you left off", with "All drafts" (`Drafts`) when there are more.
"Continue" opens the first step still missing something, with the earlier steps behind it for Back. A draft leaves
the list when its link is made, on "Start over", or when removed.

## Domain

- `CreationDraft`, `Creation`, `TemplateType` — `src/features/create/domain/`
- `useCreateDraft` — `application/`

## Data (next slices)

| Layer | File | Todo |
|---|---|---|
| `data` | `creationRepository.ts` | Spark Firestore + optional Functions |
| `data` | `photoRefs.ts`, `sparkCreationRepository.ts` | base64 inline (Spark) or Storage (Blaze) |
| `data` | `uploadService.ts` | presign when on Blaze + Functions |
| `application` | `usePhotoPicker.ts` | gallery + camera orchestration |
| `domain` | `quota.ts` | free tier 1 card per account; Pro 24 per rolling year (server-enforced) |

## Analytics

| Event | When |
|---|---|
| `create_started` | Template picker open |
| `template_selected` | Occasion chosen |
| `photos_added` | ≥1 photo |
| `preview_opened` | Preview screen |
| `card_shared` | Share success + link generated |
| `upload_failed` | Upload error |

## Slug strategy

| Mode | Format | Example | Where generated |
|---|---|---|---|
| **Production** | 8-char random `a-z0-9` | `6agd6sg9` | Server only (`creationsServer.ts`) |
| **Mock / demo** | `demo-{name}-{id}` | `demo-mom-abc123` | App mock only (`useMockApi: true`) |

Production slugs use `crypto.randomBytes` (not `Math.random`) with collision retry. Unlisted — not guessable like name-based slugs.

## Acceptance criteria

- [x] Guest can complete flow without sign-in
- [x] 1 photo (Spark base64) or 1–3 (Storage when Blaze)
- [x] Generate saves via Vercel API — real `shareUrl`
- [x] Share sheet + copy link
- [x] Paywall modal on free quota
- [x] Expired link page on recipient web
- [x] Analytics stub events
- [x] Vault save CTA → soft auth (vault data deferred)
- [x] Unit tests: quota, shareSlug, base64 rules
- [x] Sender can move, zoom or show the whole of each photo; app preview and web card keep the choice
- [ ] Adjusting checked on Android and on a real phone
- [x] An unfinished card survives closing the app and can be continued; starting another does not overwrite it
- [ ] Drafts checked on Android and on a real phone, including a draft leaving the list after its link is made

## Code map

```
src/features/create/
  domain/
  application/
  ui/screens/
  data/          ← next
```

RN entry: `App.tsx` → `AppNavigator` → tabs → `CreateNavigator`
