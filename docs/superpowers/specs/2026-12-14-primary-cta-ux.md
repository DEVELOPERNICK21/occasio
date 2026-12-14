# Primary continue CTA + press-lock + form hints (design)

Approved approach 1: sticky footer primary on multi-step/form screens; shared press-lock; plain validation hints. Scope: every primary continue action app-wide, calm Occasio look.

## Goals

1. Anyone can see **what to do next** without hunting.
2. Accidental double taps do not fire the action twice.
3. Disabled continue always says **why**, in short plain words.

## 1. Shared controls

### Press-lock

Apply in:

- `src/shared/ui/Button.tsx`
- `src/shared/ui/ScreenHeaderAction.tsx`

Behavior:

- While `loading` is true → already disabled (keep).
- On press: ignore further presses until the current `onPress` settles (async await if it returns a Promise; otherwise a short in-flight lock for sync navigations).
- Do not invent a new shared “debounce utility” folder — keep the lock inside the components.

### Footer CTA + hint

Prefer `Screen`’s sticky `footer` for the primary continue on form/flow screens.

- Primary: full-width `Button` (`Next` / `Preview` / `Continue` / existing screen label).
- When `disabled`, show one muted line under (or above) the button: the existing problem string (e.g. “Add both names”, “Pick the day”).
- Tokens only (`accent`, `muted`, `sizeSm`). No new chrome, purple, or emoji.

Optional thin helper (only if it reduces duplication): a small `ScreenFooterCta` in `shared/ui` that composes `Button` + hint. Do not add if a local footer composition stays clearer.

## 2. Where continue lives

| Screen type | Pattern |
|---|---|
| Multi-step / form (invite Design, Details, Plan, Reply; create Photos, Your words; age gate Continue; auth primary submit where it is the screen’s continue) | Sticky footer primary; **remove** header `ScreenHeaderAction` Next/Preview on those screens so there is only one place to look |
| Tap-to-choose (Who for, Occasion, Holidays, template/design cards) | Unchanged — the row/card is the action |
| Result / multi-action (Share success, History detail, Vault person actions) | Keep existing primary `Button`s in content/`ScreenActions`; add press-lock only; do not force a second footer |

One primary CTA per screen remains the rule.

## 3. Validation

- Reuse existing domain/UI checks (`detailsProblem`, `planProblem`, `replyProblem`, recipient name required, photo required, etc.).
- Footer: `disabled={problem !== null}` (or equivalent) **and** `hint={problem ?? undefined}`.
- No silent disable. No new validation rules beyond wiring what already exists into the visible hint.
- Auth / age / vault: keep their current required-field rules; surface the same plain reason next to the primary when disabled.

## 4. Look & copy

- Calm trust: cream/green tokens; one accent primary.
- Labels stay short: **Next**, **Preview**, **Continue**, or the screen’s existing verb.
- Hints: existing strings; no hype (“Almost there!”).

## 5. Out of scope

- Redesigning pickers, paywalls, or soft-auth sheets.
- New form fields or API changes.
- Sticky footer on every list/home tab root.
- Dual header + footer continue (rejected).

## Success criteria

- On invite/create form steps, the primary continue is always visible in the sticky footer without scrolling past content.
- Disabled continue shows a one-line reason.
- Rapid double-tap on primary `Button` / header action does not double-fire.
- Tap-to-choose screens unchanged.
- `npm run arch:check` green; tokens only; one primary CTA per screen.
