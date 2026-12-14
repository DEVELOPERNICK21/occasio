# Tab bar immersion + invite design Next — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hide the floating tab bar on every nested stack screen (show it only on each tab’s root), and put **Next** in the invite design screen header like the other invite steps.

**Architecture:** Pure helper in `shared/navigation` decides whether a tab’s focused child is its root; `MainTabNavigator` applies `tabBarStyle` / `sceneStyle` per tab (same hide signal `FloatingTabBar` already respects). Account guest/login immersion stays in `AccountTab` and is not overridden. Invite design CTA moves to `ScreenHeaderAction`.

**Tech Stack:** React Native, `@react-navigation/bottom-tabs`, `@react-navigation/native` (`getFocusedRouteNameFromRoute`), Jest + `react-test-renderer`.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-14-tab-bar-invite-design-ux.md`
- UI: tokens only; one primary CTA; match invite header pattern (`ScreenHeaderAction`)
- Navigation shell lives in `src/app/navigation/`; tab helpers in `src/shared/navigation/`
- `npm run arch:check` must stay green
- No commits unless the user asks
- Do not change Account guest login hide behavior

---

## File map

| File | Role |
|---|---|
| Create: `src/shared/navigation/tabImmersion.ts` | Pure: root route names + hide decision + options payload |
| Create: `__tests__/shared/tabImmersion.test.ts` | Unit tests for hide decision |
| Modify: `src/app/navigation/MainTabNavigator.tsx` | Wire Create / Invites / Vault / History options from helper |
| Modify: `src/features/create/ui/screens/InviteDesignScreen.tsx` | Header Next; remove bottom Continue |
| Modify: `__tests__/create/inviteScreens.test.tsx` | Assert Next via `ScreenHeaderAction`, not Continue |

---

### Task 1: Tab immersion helper (pure)

**Files:**
- Create: `src/shared/navigation/tabImmersion.ts`
- Test: `__tests__/shared/tabImmersion.test.ts`

**Interfaces:**
- Produces:
  - `TAB_ROOT_BY_TAB` — map of tab name → root stack route name
  - `shouldHideTabBar(tabName, focusedChildRouteName): boolean`
  - `tabImmersionScreenOptions(hide: boolean): { tabBarStyle; sceneStyle }`

- [ ] **Step 1: Write the failing test**

Create `__tests__/shared/tabImmersion.test.ts`:

```ts
import {
  TAB_ROOT_BY_TAB,
  shouldHideTabBar,
  tabImmersionScreenOptions,
} from '../../src/shared/navigation/tabImmersion';
import { FLOATING_TAB_BAR_HEIGHT } from '../../src/shared/navigation/tabBarConstants';

describe('tabImmersion', () => {
  it('names each stack tab’s root screen', () => {
    expect(TAB_ROOT_BY_TAB).toEqual({
      CreateTab: 'CreateHome',
      InvitesTab: 'InviteHome',
      VaultTab: 'VaultList',
      HistoryTab: 'HistoryList',
    });
  });

  it('shows the bar on the root (including when child name is still undefined)', () => {
    expect(shouldHideTabBar('CreateTab', undefined)).toBe(false);
    expect(shouldHideTabBar('CreateTab', 'CreateHome')).toBe(false);
    expect(shouldHideTabBar('InvitesTab', 'InviteHome')).toBe(false);
    expect(shouldHideTabBar('VaultTab', 'VaultList')).toBe(false);
    expect(shouldHideTabBar('HistoryTab', 'HistoryList')).toBe(false);
  });

  it('hides the bar on nested screens', () => {
    expect(shouldHideTabBar('CreateTab', 'Details')).toBe(true);
    expect(shouldHideTabBar('InvitesTab', 'InviteDesign')).toBe(true);
    expect(shouldHideTabBar('VaultTab', 'PersonDetail')).toBe(true);
    expect(shouldHideTabBar('HistoryTab', 'HistoryDetail')).toBe(true);
  });

  it('builds the same hide options FloatingTabBar already understands', () => {
    expect(tabImmersionScreenOptions(true)).toEqual({
      tabBarStyle: { display: 'none' },
      sceneStyle: { paddingBottom: 0 },
    });
    expect(tabImmersionScreenOptions(false)).toEqual({
      tabBarStyle: undefined,
      sceneStyle: { paddingBottom: FLOATING_TAB_BAR_HEIGHT },
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --testPathPattern=tabImmersion --no-coverage`

Expected: FAIL — module `tabImmersion` not found / cannot resolve

- [ ] **Step 3: Write minimal implementation**

Create `src/shared/navigation/tabImmersion.ts`:

```ts
import { FLOATING_TAB_BAR_HEIGHT } from './tabBarConstants';

/** Stack tabs that hide the floating bar when not on their root screen. Account is handled separately. */
export const TAB_ROOT_BY_TAB = {
  CreateTab: 'CreateHome',
  InvitesTab: 'InviteHome',
  VaultTab: 'VaultList',
  HistoryTab: 'HistoryList',
} as const;

export type ImmersiveTabName = keyof typeof TAB_ROOT_BY_TAB;

/**
 * Whether the floating tab bar should hide for this tab.
 * When the nested stack has not reported a focused route yet, treat it as the root.
 */
export function shouldHideTabBar(
  tabName: ImmersiveTabName,
  focusedChildRouteName: string | undefined,
): boolean {
  const root = TAB_ROOT_BY_TAB[tabName];
  const focused = focusedChildRouteName ?? root;
  return focused !== root;
}

/** Options for a tab screen: hide bar + drop reserved bottom padding when immersed. */
export function tabImmersionScreenOptions(hide: boolean): {
  tabBarStyle: { display: 'none' } | undefined;
  sceneStyle: { paddingBottom: number };
} {
  return {
    tabBarStyle: hide ? { display: 'none' } : undefined,
    sceneStyle: { paddingBottom: hide ? 0 : FLOATING_TAB_BAR_HEIGHT },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --testPathPattern=tabImmersion --no-coverage`

Expected: PASS (all 4 tests)

- [ ] **Step 5: Commit** (only if the user asked for commits)

```bash
git add src/shared/navigation/tabImmersion.ts __tests__/shared/tabImmersion.test.ts
git commit -m "$(cat <<'EOF'
Add pure helper for hiding the tab bar off each tab root.

EOF
)"
```

---

### Task 2: Wire MainTabNavigator

**Files:**
- Modify: `src/app/navigation/MainTabNavigator.tsx`
- Reference: `src/app/navigation/AccountTab.tsx` (do not change immersion logic)
- Reference: `src/shared/navigation/FloatingTabBar.tsx` (already returns `null` when `tabBarStyle.display === 'none'`)

**Interfaces:**
- Consumes: `shouldHideTabBar`, `tabImmersionScreenOptions`, `ImmersiveTabName` from Task 1; `getFocusedRouteNameFromRoute` from `@react-navigation/native`
- Produces: Create / Invites / Vault / History tabs set immersion options from focused child route; AccountTab unchanged

- [ ] **Step 1: Add helper + imports in MainTabNavigator**

At top of `src/app/navigation/MainTabNavigator.tsx`, add:

```ts
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import {
  shouldHideTabBar,
  tabImmersionScreenOptions,
  type ImmersiveTabName,
} from '../../shared/navigation/tabImmersion';
```

Remove the unused default `sceneStyle` from the navigator-wide `screenOptions` **or** keep keyboard hide and override per tab — preferred shape:

```ts
function immersionOptions(
  tabName: ImmersiveTabName,
  route: RouteProp<MainTabParamList, ImmersiveTabName>,
) {
  const focused = getFocusedRouteNameFromRoute(route);
  return tabImmersionScreenOptions(shouldHideTabBar(tabName, focused));
}
```

- [ ] **Step 2: Apply options on the four stack tabs**

Change each stack `Tab.Screen` to pass dynamic options. Example for Create (keep existing `listeners`):

```tsx
<Tab.Screen
  name="CreateTab"
  component={CreateNavigator}
  options={({ route }) => immersionOptions('CreateTab', route)}
  listeners={({ navigation }) => ({
    tabPress: () => {
      const tabsState = navigation.getState();
      const createRoute = tabsState.routes.find((r) => r.name === 'CreateTab');
      const stackIndex =
        createRoute?.state && 'index' in createRoute.state
          ? (createRoute.state.index ?? 0)
          : 0;
      if (stackIndex > 0) {
        navigation.navigate('CreateTab', { screen: 'CreateHome' });
      }
    },
  })}
/>
<Tab.Screen
  name="InvitesTab"
  component={InvitesNavigator}
  options={({ route }) => immersionOptions('InvitesTab', route)}
/>
<Tab.Screen
  name="VaultTab"
  component={VaultNavigator}
  options={({ route }) => ({
    ...immersionOptions('VaultTab', route),
    tabBarBadge: comingUp > 0 ? comingUp : undefined,
  })}
/>
<Tab.Screen
  name="HistoryTab"
  component={HistoryNavigator}
  options={({ route }) => immersionOptions('HistoryTab', route)}
/>
<Tab.Screen name="AccountTab" component={AccountTab} />
```

Navigator-wide `screenOptions` should keep `headerShown: false` and `tabBarHideOnKeyboard: true`, but **remove** the global `sceneStyle.paddingBottom: FLOATING_TAB_BAR_HEIGHT` so roots get padding only from `tabImmersionScreenOptions(false)` and AccountTab keeps setting its own `sceneStyle` via `setOptions`.

For Account when signed in, `AccountTab` already sets `sceneStyle: { paddingBottom: FLOATING_TAB_BAR_HEIGHT }`. When loading/guest it sets `0`. Do not add competing `options` on `AccountTab` here.

- [ ] **Step 3: Run AccountTab + floating tab bar tests (regression)**

Run: `npm test -- --testPathPattern='accountTab|floatingTabBar|tabImmersion' --no-coverage`

Expected: PASS

- [ ] **Step 4: Typecheck / arch**

Run: `npx tsc --noEmit && npm run arch:check`

Expected: no errors; arch green

- [ ] **Step 5: Manual smoke (device/simulator)**

1. Open Create home → tab bar visible  
2. Start a wish / open nested create screen → tab bar gone; full height used  
3. Back to Create home → tab bar returns  
4. Invites → Choose a design → bar gone; back to Invite home → bar returns  
5. Vault person detail / History detail → bar gone on nested, visible on list  
6. Guest Account → bar still hidden; signed-in Account → bar visible

- [ ] **Step 6: Commit** (only if the user asked for commits)

```bash
git add src/app/navigation/MainTabNavigator.tsx
git commit -m "$(cat <<'EOF'
Hide the floating tab bar on nested screens in each stack tab.

EOF
)"
```

---

### Task 3: Invite design header Next

**Files:**
- Modify: `src/features/create/ui/screens/InviteDesignScreen.tsx`
- Modify: `__tests__/create/inviteScreens.test.tsx` (the test that presses `Continue`)

**Interfaces:**
- Consumes: `ScreenHeaderAction` (same as InviteDetails / InvitePlan / InviteReply)
- Produces: Header **Next** navigates to `InviteDetails`; no bottom Continue button

- [ ] **Step 1: Update the failing assertion first**

In `__tests__/create/inviteScreens.test.tsx`, the test `'offers a live example of each design, and goes on to the details'` currently does:

```ts
await act(async () => tree.root.findAll((node) => node.props.label === 'Continue')[0]!.props.onPress());
```

Change it to use the existing helper at the top of that file:

```ts
await act(async () => nextAction(tree.root).props.onPress());
```

(`nextAction` is already defined as `root.findByType(ScreenHeaderAction)`.)

Also assert there is no Continue button:

```ts
expect(tree.root.findAll((node) => node.props.label === 'Continue')).toHaveLength(0);
expect(nextAction(tree.root).props.label).toBe('Next');
```

- [ ] **Step 2: Run the invite design tests — expect fail**

Run: `npm test -- --testPathPattern=inviteScreens --no-coverage`

Expected: FAIL on design tests looking for `ScreenHeaderAction` / Next (Continue still present)

- [ ] **Step 3: Update InviteDesignScreen**

Replace bottom actions with header Next. Full screen return (success path) should look like:

```tsx
import { ScreenHeaderAction } from '../../../../shared/ui/ScreenHeaderAction';
// remove ScreenActions and Button imports if unused

return (
  <Screen
    title="Choose a design"
    subtitle={`Guests get the same plan for your ${OCCASION_INFO[invitation.occasion].label.toLowerCase()} in the look you pick. Open an example to see it move.`}
    onBack={() => navigation.goBack()}
    headerAction={
      <ScreenHeaderAction
        label="Next"
        onPress={() => navigation.navigate('InviteDetails')}
      />
    }
  >
    <View style={styles.list} accessibilityRole="radiogroup">
      {INVITATION_DESIGNS.map((design) => (
        <InviteDesignCard
          key={design}
          design={design}
          occasion={invitation.occasion}
          selected={invitation.design === design}
          onSelect={() => updateInvitation({ design })}
        />
      ))}
    </View>
    <Text style={styles.note}>You can change the design later from the next screen.</Text>
  </Screen>
);
```

Remove the `ScreenActions` / `Button` block. Keep `styles.note` (may need a little top margin — existing `marginTop: spacing.md` is fine without `ScreenActions`).

- [ ] **Step 4: Run invite screen tests**

Run: `npm test -- --testPathPattern=inviteScreens --no-coverage`

Expected: PASS

- [ ] **Step 5: Commit** (only if the user asked for commits)

```bash
git add src/features/create/ui/screens/InviteDesignScreen.tsx __tests__/create/inviteScreens.test.tsx
git commit -m "$(cat <<'EOF'
Put Next in the invite design header to match other invite steps.

EOF
)"
```

---

### Task 4: Final verification

**Files:** none new — run checks only

- [ ] **Step 1:** `npm test -- --testPathPattern='tabImmersion|accountTab|floatingTabBar|inviteScreens' --no-coverage` — PASS  
- [ ] **Step 2:** `npx tsc --noEmit` — clean  
- [ ] **Step 3:** `npm run arch:check` — green  
- [ ] **Step 4:** Confirm spec success criteria manually (tab bar + header Next)

---

## Spec coverage (self-review)

| Spec requirement | Task |
|---|---|
| Hide bar off CreateHome / InviteHome / VaultList / HistoryList | Task 1 + 2 |
| Restore bar on root; drop padding when hidden | Task 1 `tabImmersionScreenOptions` + Task 2 |
| Account guest/login hide unchanged | Task 2 leaves AccountTab alone |
| Invite design header Next; remove Continue | Task 3 |
| arch:check / pattern match | Task 2–4 |
