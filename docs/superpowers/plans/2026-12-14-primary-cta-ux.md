# Primary continue CTA + press-lock — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every primary continue action obvious (sticky footer on form/flow screens), show a plain hint when disabled, and stop double-firing presses on `Button` / `ScreenHeaderAction`.

**Architecture:** Add a small `ScreenFooterCta` that composes primary `Button` + muted hint. Add in-component press-lock to `Button` and `ScreenHeaderAction`. Migrate invite/create form screens from header Next to `Screen` `footer`. Tap-to-choose and multi-action result screens only get press-lock via shared `Button`.

**Tech Stack:** React Native, Jest + `react-test-renderer`, existing `Screen` / `Button` / tokens.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-14-primary-cta-ux.md`
- Tokens only; one primary CTA per screen; calm Occasio copy (no hype)
- Reuse existing validation strings (`detailsProblem`, etc.) — no new rules
- `npm run arch:check` must stay green
- No commits unless the user asks
- Do not dual-mount header Next and footer Next

---

## File map

| File | Role |
|---|---|
| Create: `src/shared/ui/ScreenFooterCta.tsx` | Footer primary + optional hint |
| Create: `__tests__/shared/screenFooterCta.test.tsx` | Hint + disabled wiring |
| Modify: `src/shared/ui/Button.tsx` | Press-lock |
| Modify: `src/shared/ui/ScreenHeaderAction.tsx` | Press-lock |
| Create: `__tests__/shared/pressLock.test.tsx` | Double-press ignored |
| Modify: `src/shared/ui/Screen.tsx` | Comment: prefer sticky footer for form continue |
| Modify: invite Design/Details/Plan/Reply screens | Footer CTA; drop header Next |
| Modify: `AddPhotosScreen`, `DetailsScreen`, `PreviewScreen` | Footer CTA where continue is primary |
| Modify: `__tests__/create/inviteScreens.test.tsx` | Find footer `Button` Next instead of `ScreenHeaderAction` |

---

### Task 1: `ScreenFooterCta`

**Files:**
- Create: `src/shared/ui/ScreenFooterCta.tsx`
- Test: `__tests__/shared/screenFooterCta.test.tsx`

**Interfaces:**
- Produces: `ScreenFooterCta({ label, onPress, disabled?, loading?, hint? })` → primary `Button` + optional muted hint `Text` when `hint` is a non-empty string

- [ ] **Step 1: Write the failing test**

```tsx
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Button } from '../../src/shared/ui/Button';
import { ScreenFooterCta } from '../../src/shared/ui/ScreenFooterCta';

const render = async (ui: React.ReactElement) => {
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(ui);
  });
  return renderer;
};

describe('ScreenFooterCta', () => {
  it('renders the primary button and shows the hint when provided', async () => {
    const onPress = jest.fn();
    const tree = await render(
      <ScreenFooterCta label="Next" onPress={onPress} disabled hint="Add both names" />,
    );
    const button = tree.root.findByType(Button);
    expect(button.props.label).toBe('Next');
    expect(button.props.disabled).toBe(true);
    expect(JSON.stringify(tree.toJSON())).toContain('Add both names');
  });

  it('omits the hint when none is given', async () => {
    const tree = await render(<ScreenFooterCta label="Next" onPress={() => {}} />);
    expect(JSON.stringify(tree.toJSON())).not.toContain('Add both names');
  });
});
```

- [ ] **Step 2: Run test — expect fail**

Run: `npm test -- --testPathPattern=screenFooterCta --no-coverage --watchman=false --forceExit`  
Expected: FAIL — module not found

- [ ] **Step 3: Implement**

```tsx
import { StyleSheet, View } from 'react-native';
import { colors, spacing, typography } from '../theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  /** Plain reason when the primary is disabled — omit when ready. */
  hint?: string | null;
};

/** Sticky-footer primary continue: one accent button + optional muted why-disabled line. */
export function ScreenFooterCta({ label, onPress, disabled, loading, hint }: Props) {
  const showHint = Boolean(hint && disabled);
  return (
    <View style={styles.root}>
      {showHint ? (
        <Text style={styles.hint} accessibilityLiveRegion="polite">
          {hint}
        </Text>
      ) : null}
      <Button label={label} onPress={onPress} disabled={disabled} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  hint: {
    fontSize: typography.sizeSm,
    lineHeight: typography.sizeSm * 1.4,
    color: colors.muted,
    textAlign: 'center',
  },
});
```

- [ ] **Step 4: Run test — expect pass**

Run: same command as Step 2 — PASS

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 2: Press-lock on `Button` and `ScreenHeaderAction`

**Files:**
- Modify: `src/shared/ui/Button.tsx`
- Modify: `src/shared/ui/ScreenHeaderAction.tsx`
- Test: `__tests__/shared/pressLock.test.tsx`

**Interfaces:**
- Consumes: existing `onPress` / `loading` / `disabled`
- Produces: second press ignored while first `onPress` is in flight; sync handlers get a ~400ms lock

- [ ] **Step 1: Write the failing test**

```tsx
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Button } from '../../src/shared/ui/Button';
import { ScreenHeaderAction } from '../../src/shared/ui/ScreenHeaderAction';

describe('press lock', () => {
  it('ignores a second Button press while the first async onPress is pending', async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const onPress = jest.fn(() => pending);
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<Button label="Go" onPress={onPress} />);
    });
    const pressable = renderer.root.findByProps({ accessibilityRole: 'button' });
    await act(async () => {
      pressable.props.onPress();
    });
    await act(async () => {
      pressable.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => {
      release();
    });
  });

  it('ignores a second ScreenHeaderAction press while the first async onPress is pending', async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const onPress = jest.fn(() => pending);
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<ScreenHeaderAction label="Next" onPress={onPress} />);
    });
    const pressable = renderer.root.findByProps({ accessibilityRole: 'button' });
    await act(async () => {
      pressable.props.onPress();
    });
    await act(async () => {
      pressable.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    await act(async () => {
      release();
    });
  });
});
```

Note: `Button` must set `accessibilityRole="button"` if not already present so the test can find it (add if missing — also good for a11y).

- [ ] **Step 2: Run — expect fail** (double call or missing role)

Run: `npm test -- --testPathPattern=pressLock --no-coverage --watchman=false --forceExit`

- [ ] **Step 3: Implement press-lock**

In both components, wrap press handling (sketch for `Button`; mirror in `ScreenHeaderAction`):

```tsx
import { useRef } from 'react';
// ...
const locked = useRef(false);

const handlePress: PressableProps['onPress'] = (event) => {
  if (isDisabled || locked.current) return;
  locked.current = true;
  const result = typeof rest.onPress === 'function' ? rest.onPress(event) : undefined;
  Promise.resolve(result)
    .catch(() => undefined)
    .then(() => {
      // Sync navigations settle immediately — keep a short lock against double-tap.
      return new Promise<void>((r) => setTimeout(r, 400));
    })
    .finally(() => {
      locked.current = false;
    });
};

// Pass handlePress to Pressable; do not spread raw onPress from rest onto Pressable.
```

For `Button`, destructure `onPress` out of props explicitly so it is not double-bound via `...rest`. Same for `ScreenHeaderAction` (already takes `onPress` as a named prop).

- [ ] **Step 4: Run pressLock tests — PASS**; also run `emailAuthForm` smoke if Button API changed

Run: `npm test -- --testPathPattern='pressLock|emailAuthForm' --no-coverage --watchman=false --forceExit`

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 3: Invite form screens → sticky footer

**Files:**
- Modify: `src/features/create/ui/screens/InviteDesignScreen.tsx`
- Modify: `src/features/create/ui/screens/InviteDetailsScreen.tsx`
- Modify: `src/features/create/ui/screens/InvitePlanScreen.tsx`
- Modify: `src/features/create/ui/screens/InviteReplyScreen.tsx`
- Modify: `__tests__/create/inviteScreens.test.tsx`
- Modify: `src/shared/ui/Screen.tsx` (comment only: prefer sticky footer for form continue)

**Interfaces:**
- Consumes: `ScreenFooterCta` from Task 1
- Produces: each invite form screen uses `footer={<ScreenFooterCta .../>}`; no `headerAction` Next

- [ ] **Step 1: Update inviteScreens test helper first**

Replace:

```ts
import { ScreenHeaderAction } from '../../src/shared/ui/ScreenHeaderAction';
const nextAction = (root: ReactTestInstance) => root.findByType(ScreenHeaderAction);
```

With:

```ts
import { Button } from '../../src/shared/ui/Button';
const nextAction = (root: ReactTestInstance) =>
  root.findAllByType(Button).find((node) => node.props.label === 'Next')!;
```

Keep assertions on `.props.disabled` / `.props.onPress` / `.props.label`.

For the design test that asserts no Continue and presses Next, keep the same expectations against the footer `Button`.

Where a disabled Next should show a hint, add (example for empty names on Details):

```ts
expect(textOf(tree.root)).toContain('Add both names'); // or the exact detailsProblem string
```

Only add hint assertions where a problem string is already expected by the flow.

- [ ] **Step 2: Run inviteScreens — expect fail** (header Next gone / Button not found)

Run: `npm test -- --testPathPattern=inviteScreens --no-coverage --watchman=false --forceExit`

- [ ] **Step 3: Migrate screens**

Pattern for each (example `InviteDesignScreen`):

```tsx
import { ScreenFooterCta } from '../../../../shared/ui/ScreenFooterCta';

<Screen
  title="Choose a design"
  subtitle={...}
  onBack={() => navigation.goBack()}
  footer={
    <ScreenFooterCta
      label="Next"
      onPress={() => navigation.navigate('InviteDetails')}
    />
  }
>
  {/* cards + note — no ScreenHeaderAction */}
</Screen>
```

`InviteDetailsScreen` / `InvitePlanScreen` / `InviteReplyScreen`:

```tsx
footer={
  <ScreenFooterCta
    label="Next"
    disabled={problem !== null}
    hint={problem}
    onPress={onNext /* or navigate */}
  />
}
```

Remove `headerAction={<ScreenHeaderAction .../>}` from those screens. Remove unused `ScreenHeaderAction` imports.

Update `Screen.tsx` comment from “Prefer headerAction…” to: prefer sticky `footer` + `ScreenFooterCta` for form continue; use `headerAction` for compact list actions (e.g. Vault Add).

- [ ] **Step 4: Run inviteScreens — PASS**

- [ ] **Step 5: Commit** (only if user asked)

---

### Task 4: Create flow continue screens → sticky footer

**Files:**
- Modify: `src/features/create/ui/screens/AddPhotosScreen.tsx`
- Modify: `src/features/create/ui/screens/DetailsScreen.tsx`
- Modify: `src/features/create/ui/screens/PreviewScreen.tsx`
- Tests: update any create tests that look for `ScreenHeaderAction` Preview/Next (grep and fix)

**Interfaces:**
- Consumes: `ScreenFooterCta`
- Produces: Photos / Your words / Preview primary continue in footer; hints when disabled

- [ ] **Step 1: Grep and update tests**

```bash
rg -n "ScreenHeaderAction|label === 'Preview'|label === 'Next'" __tests__/create
```

Point continue presses at footer `Button` labels (`Next`, `Preview`, or Preview’s `primaryLabel`).

- [ ] **Step 2: `AddPhotosScreen`**

Remove header Next. Add:

```tsx
footer={
  <ScreenFooterCta
    label="Next"
    disabled={(draft.photoUris.length < 1 && !isInvitation) || picking}
    hint={
      draft.photoUris.length < 1 && !isInvitation
        ? 'Add at least one photo'
        : undefined
    }
    loading={picking}
    onPress={() => { /* existing navigate logic */ }}
  />
}
```

- [ ] **Step 3: `DetailsScreen`**

```tsx
footer={
  <ScreenFooterCta
    label="Preview"
    disabled={!draft.recipientName.trim()}
    hint={!draft.recipientName.trim() ? 'Add their name' : undefined}
    onPress={() => navigation.navigate('Preview')}
  />
}
```

Remove `headerAction`.

- [ ] **Step 4: `PreviewScreen`**

Move primary generate `Button` from `ScreenActions` into `footer`:

```tsx
footer={
  <ScreenFooterCta
    label={primaryLabel}
    disabled={isLoading || photosShort > 0}
    loading={isLoading}
    hint={photosShort > 0 ? framePhotosMessage(photosShort, photoSlots) : undefined}
    onPress={handleGenerate}
  />
}
```

Keep secondary copy/hints in the scroll body; one primary only in the footer.

- [ ] **Step 5: Run create-related tests**

Run: `npm test -- --testPathPattern='inviteScreens|detailsWishes|AddPhotos|Preview|DetailsScreen' --no-coverage --watchman=false --forceExit`  
(Adjust pattern to whatever tests exist for those screens.)

Expected: PASS

- [ ] **Step 6: Commit** (only if user asked)

---

### Task 5: Final verification

**Files:** none new

- [ ] **Step 1:** `npm test -- --testPathPattern='screenFooterCta|pressLock|inviteScreens|emailAuthForm' --no-coverage --watchman=false --forceExit` — PASS  
- [ ] **Step 2:** `npx tsc --noEmit` — clean  
- [ ] **Step 3:** `npm run arch:check` — green  
- [ ] **Step 4:** Manual smoke (when Simulator/device available): invite Details with empty names → footer Next disabled + “Add both names”; fill fields → Next works; double-tap Next once; create Photos without photo → hint; Preview generate press-lock while loading  

---

## Spec coverage (self-review)

| Spec item | Task |
|---|---|
| Sticky footer primary on form/flow | 3, 4 |
| Hint when disabled | 1, 3, 4 |
| Press-lock Button + ScreenHeaderAction | 2 |
| Remove header Next on migrated forms | 3, 4 |
| Tap-to-choose unchanged | (no task — leave alone) |
| Result screens press-lock only | 2 (via Button) |
| Tokens / one CTA / arch | 1–5 |
