# Tab bar immersion + invite design Next (design)

Approved: hide the floating tab bar on nested screens (option B); put **Next** in the invite design header like other invite steps (option A).

## 1. Tab bar visibility

**Rule:** show the floating tab bar only on each tab’s root screen. Hide it everywhere else so flows feel immersive and the bar does not compete with in-flow CTAs.

| Tab | Root (bar visible) | Nested (bar hidden) |
|---|---|---|
| Create | `CreateHome` | WhoFor, Occasion, Holidays, TemplateRecommend, AddPhotos, Details, Preview, ShareSuccess, Badges, … |
| Invites | `InviteHome` | InviteDesign, InviteDetails, InvitePlan, InviteReply, AddPhotos, Preview, ShareSuccess |
| Vault | `VaultList` | AddPerson, PersonDetail, ScheduledSendReview |
| History | `HistoryList` | HistoryDetail |
| Account | signed-in account home | unchanged: guest login / session boot already hides the bar |

**Implementation (approach 1):** centralize in `MainTabNavigator` using the focused child route name per tab (`getFocusedRouteNameFromRoute` / stack state). When not on that tab’s root:

- `tabBarStyle: { display: 'none' }` (same signal `FloatingTabBar` already respects)
- `sceneStyle.paddingBottom: 0` so content is not left with empty space reserved for the floating bar

When on root again, restore default options (`tabBarStyle` unset, `paddingBottom: FLOATING_TAB_BAR_HEIGHT`).

Account guest/login immersive hide stays as today and must not fight this rule (nested vs root still applies when signed in).

**Out of scope:** redesigning tab icons/labels, changing which tabs exist, sticky footers elsewhere.

## 2. Invite design screen CTA

**Screen:** `InviteDesignScreen` (“Choose a design”).

**Change:** match Invite Details / Plan / Reply:

- Header `ScreenHeaderAction` labeled **Next** → navigate to `InviteDetails`
- **Next** always enabled: invitation drafts always have a default design
- Remove bottom `ScreenActions` + **Continue**
- Keep the short note that design can be changed on the next screen

**Out of scope:** auto-advance on card tap, sticky footer Continue, redesign of `InviteDesignCard`.

## Success criteria

- From Create / Invites / Vault / History roots, push a nested screen → tab bar gone; back to root → tab bar returns
- On Choose a design, **Next** is always visible in the header; no bottom Continue
- `npm run arch:check` stays green; no hardcoded colors; match existing invite header CTA pattern
