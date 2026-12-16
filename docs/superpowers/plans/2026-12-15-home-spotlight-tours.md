# Home Spotlight Tours (Wish + Invites) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one-time spotlight guides on Wish Home and Invite Home so first-time users see where to start, without new packages or changing create/share/billing flows.

**Architecture:** Domain step lists + AsyncStorage “seen” flags in `create/`; a reusable `TourAnchor` + `SpotlightTour` overlay in `shared/ui/` (measure + scrim cutout + tooltip); `useHomeTour` orchestrates start/next/skip. Wire only `CreateHomeScreen` and `InviteHomeScreen`.

**Tech Stack:** React Native 0.86 (New Arch), Reanimated, react-native-svg, AsyncStorage, Jest. No new npm dependencies.

**Spec:** `docs/superpowers/specs/2026-12-15-home-spotlight-tours-design.md`

## Global Constraints

- No new tour npm packages (reject Tribefy / copilot / guideway for v1)
- No hardcoded colors — `tokens.ts` / `overlay.scrim` only
- `shared` must not import features; feature copy lives in `create/domain`
- UI does not import Firebase/AsyncStorage directly — storage only in `create/data`
- Do not change create-flow screens beyond home wiring, paywall, onboarding funnel, or festival coach logic
- Analytics omitted in v1
- Device-local seen flags only (`occasio.homeTour.v1`)
- Commits: only when the user explicitly asks (repo rule); plan commit steps are optional checkpoints

## File map

| File | Role |
|---|---|
| `src/features/create/domain/homeTour.ts` | Tour ids, steps, filter missing anchors, mark done helpers |
| `src/features/create/data/homeTourStorage.ts` | Read/write AsyncStorage |
| `src/features/create/application/useHomeTour.ts` | Load seen, auto-start when ready, next/skip/complete |
| `src/shared/ui/tour/TourAnchor.tsx` | Wrap view; register measure by id |
| `src/shared/ui/tour/TourRegistry.tsx` | Tiny context: register / unregister / measure |
| `src/shared/ui/tour/SpotlightTour.tsx` | Modal overlay, cutout, tooltip, Next/Skip/Done |
| `src/shared/ui/tour/index.ts` | Barrel |
| `CreateHomeScreen.tsx` / `InviteHomeScreen.tsx` | Anchors + hook + overlay |
| `__tests__/create/homeTour.test.ts` | Domain tests |
| `__tests__/create/homeTourStorage.test.ts` | Storage tests (AsyncStorage mock) |

---

### Task 1: Domain — tour steps and pure helpers

**Files:**
- Create: `src/features/create/domain/homeTour.ts`
- Test: `__tests__/create/homeTour.test.ts`

**Interfaces:**
- Produces:
  - `export type HomeTourId = 'wish' | 'invites'`
  - `export type HomeTourStep = { id: string; body: string }`
  - `export type HomeTourState = { wish?: 'done'; invites?: 'done' }`
  - `export const EMPTY_HOME_TOUR_STATE: HomeTourState`
  - `export const WISH_HOME_TOUR: HomeTourStep[]`
  - `export const INVITES_HOME_TOUR: HomeTourStep[]`
  - `export function stepsFor(tourId: HomeTourId): HomeTourStep[]`
  - `export function isTourDone(state: HomeTourState, tourId: HomeTourId): boolean`
  - `export function markTourDone(state: HomeTourState, tourId: HomeTourId): HomeTourState`
  - `export function filterAvailableSteps(steps: HomeTourStep[], availableIds: ReadonlySet<string>): HomeTourStep[]`

- [ ] **Step 1: Write the failing test**

```ts
import {
  EMPTY_HOME_TOUR_STATE,
  INVITES_HOME_TOUR,
  WISH_HOME_TOUR,
  filterAvailableSteps,
  isTourDone,
  markTourDone,
  stepsFor,
} from '../../src/features/create/domain/homeTour';

describe('homeTour', () => {
  it('lists wish and invites steps with stable ids', () => {
    expect(stepsFor('wish').map((s) => s.id)).toEqual(['create_pill', 'festivals', 'who']);
    expect(stepsFor('invites').map((s) => s.id)).toEqual(['invite_occasions', 'invite_guest_note']);
    expect(WISH_HOME_TOUR[0]!.body).toContain('quick wish');
    expect(INVITES_HOME_TOUR[0]!.body).toContain('inviting');
  });

  it('tracks done per tour independently', () => {
    expect(isTourDone(EMPTY_HOME_TOUR_STATE, 'wish')).toBe(false);
    const afterWish = markTourDone(EMPTY_HOME_TOUR_STATE, 'wish');
    expect(isTourDone(afterWish, 'wish')).toBe(true);
    expect(isTourDone(afterWish, 'invites')).toBe(false);
  });

  it('drops steps whose anchors are missing', () => {
    const available = new Set(['create_pill', 'who']);
    expect(filterAvailableSteps(WISH_HOME_TOUR, available).map((s) => s.id)).toEqual([
      'create_pill',
      'who',
    ]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=homeTour.test --no-coverage`  
Expected: FAIL (module not found)

- [ ] **Step 3: Write minimal implementation**

```ts
// src/features/create/domain/homeTour.ts
export type HomeTourId = 'wish' | 'invites';

export type HomeTourStep = {
  id: string;
  body: string;
};

export type HomeTourState = {
  wish?: 'done';
  invites?: 'done';
};

export const EMPTY_HOME_TOUR_STATE: HomeTourState = {};

export const WISH_HOME_TOUR: HomeTourStep[] = [
  { id: 'create_pill', body: 'Start a quick wish from here.' },
  { id: 'festivals', body: 'Festivals and dates worth sending for.' },
  { id: 'who', body: 'Or pick who it’s for and build from there.' },
];

export const INVITES_HOME_TOUR: HomeTourStep[] = [
  { id: 'invite_occasions', body: 'Pick what you’re inviting people to.' },
  { id: 'invite_guest_note', body: 'Guests get one link with the plan and a reply.' },
];

export function stepsFor(tourId: HomeTourId): HomeTourStep[] {
  return tourId === 'wish' ? WISH_HOME_TOUR : INVITES_HOME_TOUR;
}

export function isTourDone(state: HomeTourState, tourId: HomeTourId): boolean {
  return state[tourId] === 'done';
}

export function markTourDone(state: HomeTourState, tourId: HomeTourId): HomeTourState {
  return { ...state, [tourId]: 'done' };
}

export function filterAvailableSteps(
  steps: HomeTourStep[],
  availableIds: ReadonlySet<string>,
): HomeTourStep[] {
  return steps.filter((step) => availableIds.has(step.id));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --testPathPattern=homeTour.test --no-coverage`  
Expected: PASS

- [ ] **Step 5: Commit (only if user asked)**

```bash
git add src/features/create/domain/homeTour.ts __tests__/create/homeTour.test.ts
git commit -m "$(cat <<'EOF'
Add home tour domain steps for Wish and Invites spotlights.

EOF
)"
```

---

### Task 2: Data — AsyncStorage persistence

**Files:**
- Create: `src/features/create/data/homeTourStorage.ts`
- Test: `__tests__/create/homeTourStorage.test.ts`

**Interfaces:**
- Consumes: `HomeTourState`, `EMPTY_HOME_TOUR_STATE` from domain
- Produces:
  - `export const HOME_TOUR_STORAGE_KEY = 'occasio.homeTour.v1'`
  - `export async function readHomeTourState(): Promise<HomeTourState>`
  - `export async function writeHomeTourState(state: HomeTourState): Promise<void>`

- [ ] **Step 1: Write the failing test**

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  HOME_TOUR_STORAGE_KEY,
  readHomeTourState,
  writeHomeTourState,
} from '../../src/features/create/data/homeTourStorage';
import { EMPTY_HOME_TOUR_STATE, markTourDone } from '../../src/features/create/domain/homeTour';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('homeTourStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns empty state when nothing stored', async () => {
    await expect(readHomeTourState()).resolves.toEqual(EMPTY_HOME_TOUR_STATE);
  });

  it('round-trips wish done without inventing invites', async () => {
    await writeHomeTourState(markTourDone(EMPTY_HOME_TOUR_STATE, 'wish'));
    const raw = await AsyncStorage.getItem(HOME_TOUR_STORAGE_KEY);
    expect(raw).toContain('wish');
    await expect(readHomeTourState()).resolves.toEqual({ wish: 'done' });
  });

  it('ignores corrupt JSON', async () => {
    await AsyncStorage.setItem(HOME_TOUR_STORAGE_KEY, '{not-json');
    await expect(readHomeTourState()).resolves.toEqual(EMPTY_HOME_TOUR_STATE);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=homeTourStorage.test --no-coverage`  
Expected: FAIL (module not found)

- [ ] **Step 3: Write minimal implementation**

Match `festivalCoachStorage.ts` style: parse only `'done'` for `wish` / `invites`; on any parse failure return `EMPTY_HOME_TOUR_STATE`.

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EMPTY_HOME_TOUR_STATE, type HomeTourState } from '../domain/homeTour';

export const HOME_TOUR_STORAGE_KEY = 'occasio.homeTour.v1';

function parse(raw: string | null): HomeTourState {
  if (!raw) return EMPTY_HOME_TOUR_STATE;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const out: HomeTourState = {};
    if (value.wish === 'done') out.wish = 'done';
    if (value.invites === 'done') out.invites = 'done';
    return out;
  } catch {
    return EMPTY_HOME_TOUR_STATE;
  }
}

export async function readHomeTourState(): Promise<HomeTourState> {
  return parse(await AsyncStorage.getItem(HOME_TOUR_STORAGE_KEY));
}

export async function writeHomeTourState(state: HomeTourState): Promise<void> {
  await AsyncStorage.setItem(HOME_TOUR_STORAGE_KEY, JSON.stringify(state));
}
```

- [ ] **Step 4: Run tests**

Run: `npm test -- --testPathPattern=homeTourStorage.test --no-coverage`  
Expected: PASS

- [ ] **Step 5: Commit (only if user asked)**

```bash
git add src/features/create/data/homeTourStorage.ts __tests__/create/homeTourStorage.test.ts
git commit -m "$(cat <<'EOF'
Persist home tour seen flags in AsyncStorage.

EOF
)"
```

---

### Task 3: Application — `useHomeTour`

**Files:**
- Create: `src/features/create/application/useHomeTour.ts`
- Test: `__tests__/create/useHomeTour.test.tsx` (follow patterns in `__tests__/create/badgeCelebration.test.tsx` / draft hooks — renderHook + act)

**Interfaces:**
- Consumes: domain helpers + `readHomeTourState` / `writeHomeTourState`
- Produces hook API:

```ts
type Args = {
  tourId: HomeTourId;
  /** Anchors currently mounted and measurable. */
  availableIds: ReadonlySet<string>;
  /** Screen focused. */
  enabled: boolean;
  /** Spec blockers cleared (plan ready, no draft resume, no celebration, no offer sheet). */
  canStart: boolean;
};

type Result = {
  active: boolean;
  step: HomeTourStep | null;
  stepIndex: number;
  stepCount: number;
  next: () => void;
  skip: () => void;
  /** Call when overlay unmounts mid-tour (tab blur) — does not mark done. */
  hide: () => void;
};
```

Behavior:
1. On mount, `readHomeTourState()`; if `isTourDone`, never auto-start.
2. When `enabled && canStart && loaded && !done`, wait **400ms**, then set `active` with `filterAvailableSteps(stepsFor(tourId), availableIds)`. If filtered list empty → `markTourDone` + write + stay inactive.
3. `next`: advance index; on last step → mark done + write + deactivate.
4. `skip`: mark done + write + deactivate.
5. `hide`: `active = false` only (for blur); do not write.
6. Re-evaluate available steps when `availableIds` changes while inactive before first start; once active, keep the filtered list from start time (stable).
7. Guard double-start with a ref so the 400ms timer only fires once per “eligible” window.

- [ ] **Step 1: Write failing hook tests** covering: does not start when already done; starts after canStart + delay with filtered steps; skip persists done; next on last marks done.

Use fake timers:

```ts
jest.useFakeTimers();
// after render with canStart true:
act(() => {
  jest.advanceTimersByTime(400);
});
```

Mock `../data/homeTourStorage` with in-memory state.

- [ ] **Step 2: Run test — expect FAIL**

Run: `npm test -- --testPathPattern=useHomeTour.test --no-coverage`

- [ ] **Step 3: Implement `useHomeTour.ts`**

Keep it under ~120 lines. No analytics. No React Navigation imports inside the hook — caller passes `enabled` / `canStart`.

- [ ] **Step 4: Run tests — expect PASS**

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 4: Shared UI — registry, anchor, spotlight overlay

**Files:**
- Create: `src/shared/ui/tour/TourRegistry.tsx`
- Create: `src/shared/ui/tour/TourAnchor.tsx`
- Create: `src/shared/ui/tour/SpotlightTour.tsx`
- Create: `src/shared/ui/tour/index.ts`

**Interfaces:**
- Produces:
  - `TourProvider` — wraps screen content (children + optional overlay sibling)
  - `TourAnchor({ id, children })` — `View` with `collapsable={false}`, registers `ref` on mount
  - `SpotlightTour({ visible, step, stepIndex, stepCount, onNext, onSkip, scrollRef? })`

**SpotlightTour visuals (match BusyOverlay / tokens):**
- `Modal` transparent, `statusBarTranslucent`, `animationType="fade"`
- Full-screen scrim using `overlay.scrim`
- Cutout: measure target with `measureInWindow`; draw hole via SVG even-odd path (`react-native-svg` `Path` + full-screen rect) OR four Views around the hole — prefer SVG even-odd for one paint
- Padding ~8 around measured rect; `radius.lg` corner feel (rounded rect in path)
- Tooltip card below or above cutout (flip if near bottom): `colors.surface`, `colors.border`, body `Text`, buttons via shared `Button` — primary **Next** or **Done** on last step, ghost **Skip tour**
- `onRequestClose` → `onSkip` (Android back)
- Press on scrim does **not** advance (only buttons); cutout is non-interactive (pointerEvents box-none on hole so underlying CTA does not fire — cover cutout with transparent Pressable that no-ops, or keep Modal above and do not pass through)

**Scroll:** if `scrollRef` provided and target `pageY` is outside the visible window (roughly below 70% of height or above safe area), call `scrollRef.current?.scrollTo({ y: Math.max(0, pageY - 120), animated: true })` then re-measure after ~250ms.

- [ ] **Step 1: Implement registry + TourAnchor**

```tsx
// TourRegistry — Map<string, RefObject<View | null>>
// register(id, ref) / unregister(id) / get(id)
```

`TourProvider` holds the map in a ref + forces re-render sparingly via version counter when registrations change (so Spotlight can wait for anchors).

- [ ] **Step 2: Implement SpotlightTour**

Keep styles in StyleSheet; import `colors`, `overlay`, `radius`, `spacing`, `typography` from tokens. Copy for buttons: `Next`, `Done`, `Skip tour` — hardcoded English strings in shared UI is OK for chrome; **step body** comes from props (feature owns copy).

- [ ] **Step 3: Export barrel**

```ts
export { TourProvider, useTourRegistry } from './TourRegistry';
export { TourAnchor } from './TourAnchor';
export { SpotlightTour } from './SpotlightTour';
```

- [ ] **Step 4: Smoke — TypeScript**

Run: `npx tsc --noEmit`  
Expected: no errors from new files

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 5: Wire Wish Home (`CreateHomeScreen`)

**Files:**
- Modify: `src/features/create/ui/screens/CreateHomeScreen.tsx`
- Modify: `src/features/create/ui/components/CreateWishPill.tsx` (optional: accept optional `anchor` wrapper from parent instead — prefer wrapping in the screen so the pill stays dumb)

**Interfaces:**
- Consumes: `useHomeTour`, `TourProvider`, `TourAnchor`, `SpotlightTour`, `WISH_HOME_TOUR` ids

- [ ] **Step 1: Wrap screen body in `TourProvider`**

- [ ] **Step 2: Wrap anchors**

```tsx
<TourAnchor id="create_pill">
  <CreateWishPill ... />
</TourAnchor>
<TourAnchor id="festivals">
  <UpcomingHolidays ... />
</TourAnchor>
<TourAnchor id="who">
  <View>...</View>
</TourAnchor>
```

Only wrap when that block is actually rendered in `blocks` / plan (anchor must mount for id to be available).

- [ ] **Step 3: Build `availableIds` from currently rendered plan blocks** that are tour targets (`create_pill`, `festivals`, `who` ∩ plan).

- [ ] **Step 4: `canStart`**

```ts
const canStart =
  planReady &&
  drafts.length === 0 &&
  celebrating === null &&
  wishOffer.copy === null &&
  isFocused;
```

- [ ] **Step 5: Hook + overlay**

```ts
const tour = useHomeTour({
  tourId: 'wish',
  availableIds,
  enabled: isFocused,
  canStart,
});
// ...
<SpotlightTour
  visible={tour.active}
  step={tour.step}
  stepIndex={tour.stepIndex}
  stepCount={tour.stepCount}
  onNext={tour.next}
  onSkip={tour.skip}
  scrollRef={scrollRef}
/>
```

On blur (`!isFocused`), call `tour.hide()` in an effect.

- [ ] **Step 6: Manual check**

Clear storage: in Metro console / debugger, or temporarily:

```ts
AsyncStorage.removeItem('occasio.homeTour.v1')
```

Cold open Create tab as guest with no drafts → see 3-step (or fewer if a block missing) tour; Skip → never again. Confirm quick wish / audience still work after Done.

- [ ] **Step 7: Run existing home tests**

Run: `npm test -- --testPathPattern='homeBlocks|festivalCoachUi' --no-coverage`  
Expected: PASS (update snapshots only if unavoidable; prefer not changing copy of non-tour UI)

- [ ] **Step 8: Commit (only if user asked)**

---

### Task 6: Wire Invite Home (`InviteHomeScreen`)

**Files:**
- Modify: `src/features/create/ui/screens/InviteHomeScreen.tsx`

**Interfaces:**
- Same tour UI + `useHomeTour({ tourId: 'invites', ... })`

- [ ] **Step 1: Add `useIsFocused`, `TourProvider`, anchors**

```tsx
<TourAnchor id="invite_occasions">
  <View style={styles.grid}>...</View>
</TourAnchor>
<TourAnchor id="invite_guest_note">
  <Text style={styles.note}>...</Text>
</TourAnchor>
```

- [ ] **Step 2: `canStart`**

```ts
const canStart = isFocused && unfinished === null;
```

`availableIds = new Set(['invite_occasions', 'invite_guest_note'])` when both mounted (always on this screen when no early return).

- [ ] **Step 3: Overlay + hide on blur**

- [ ] **Step 4: Manual check** — first open Invites tab → 2 steps; with unfinished resume card → no auto-start; after Skip, no return.

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 7: Verification gate

**Files:** none new

- [ ] **Step 1:** `npx tsc --noEmit` — clean
- [ ] **Step 2:** `npm run arch:check` — green (no illegal `shared` → feature imports; create → shared UI OK)
- [ ] **Step 3:** `npm test -- --testPathPattern='homeTour|useHomeTour|homeBlocks' --no-coverage` — pass
- [ ] **Step 4:** Device smoke — Wish tour + Invites tour + create a wish after tour (no modal stuck)

---

## Spec coverage checklist

| Spec requirement | Task |
|---|---|
| Wish 3 steps / Invites 2 steps + copy | 1, 5, 6 |
| One-time device storage | 2, 3 |
| Blockers: drafts, celebration, offer, invite resume | 5, 6 |
| Skip / Next / Done / Android back | 3, 4 |
| Missing anchors filtered | 1, 3 |
| In-house overlay, no new deps | 4 |
| No tab-bar step | 6 |
| Analytics omit | — (none) |
| arch:check / tests | 7 |

## Self-review notes

- No TBD placeholders.
- Hook API names (`next` / `skip` / `hide`) consistent across Tasks 3–6.
- Storage key `occasio.homeTour.v1` matches spec.
- Leaving tab mid-tour: `hide` without mark done → Task 3 + blur effects in 5/6.
