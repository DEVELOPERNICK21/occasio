# Google Play removal, 20 November 2026: "Unresponsive UI elements"

Google Play removed the app on 20 Nov 2026 under the **Broken Functionality** policy: "Unresponsive UI elements, such as buttons or icons". The evidence was two screenshots from the in-app experience: the Vault's **Add person** form filled in (name "Test", relationship Partner, a birthday and an anniversary) with the **Save** button, then the Vault still empty ("Add your first person"). Google's own words: the issue "may also be found in other locations", and a minor violation is fixed by resubmitting a new version (no appeal needed).

## What was found

The reviewer did what a person does: filled the form and tapped Save. Nothing visibly happened. Three things in the code made that possible:

1. **A save can be refused, and the app said nothing anyone could see.** The error text sat at the very bottom of a long scrolling form. A refused or failed save therefore looked like a button that does nothing.
2. **Every save may have been refused by the deployed Firestore rules.** Until the WhatsApp change of 9 Nov (`d209179`), `firestore.rules` allowed `deliveryConsent` to hold `email` and nothing else. From that change on the app wrote `deliveryConsent: { email, whatsapp }` for **every** person, with `whatsapp: false` for people with no number. If the rules published in Firebase are the older ones, every new person is denied (`permission-denied`), for every user. **This is the likely cause but not proven: the deployed rules could not be read from here.** Check it (below).
3. **Controls that did nothing when tapped.** On the same screen the "They agreed to get cards on WhatsApp / by email" and "Arm birthday / anniversary auto-send" switches were dimmed and silent when unavailable (always, for the free plan). Save itself was disabled at the one-person free limit, with only a small line at the top. A Save that cannot be pressed and does not say why reads as broken.

Checked and **not** the cause: touches on the release build. The release APK (R8 on, gesture-handler removed) was tapped through on an emulator: a tile selects and enables Continue, Continue moves on.

## What changed in the app

- `deliveryConsentFor` (`vault/domain/personRules.ts`): writes `email` always and `whatsapp` only for someone who has a number, so a person with no WhatsApp number writes exactly what the older rules accept.
- A refused write now says "Occasio could not save this right now. Please update the app, then try again." instead of "Check your connection" (`vaultSaveError`).
- The error is a banner **above** the form, with Dismiss, not under the last switch.
- Save is always tappable (while not already saving). At the plan limit, tapping it says so.
- A dimmed switch answers a tap with the reason ("Add their WhatsApp number first...", "Auto-send is part of Occasio Pro. You can still save them and send cards yourself.").
- Save stops spinning after 12 seconds and says so. The person gets an id made on the device, so tapping Save again writes the same document and cannot add them twice.
- A failed save sends `vault_person_save_failed` (`code`, `detail` such as `permission-denied` or `timeout`), so a problem like this shows up in analytics before it shows up in a review.

Tests: `__tests__/vault/personSave.test.tsx` (payload keys against the older rules, error wording, retry and timeout, and the screen itself: banner outside the scroll area, Save tappable at the limit, every unavailable switch answering). The full suite passes.

## What still has to be done (not done by this change)

1. **Check the published rules.** Firebase console > Firestore Database > Rules. If the `validPerson` function says `d.deliveryConsent.keys().hasOnly(['email'])`, that was the cause. Deploy the current file whatever you find, before shipping WhatsApp consent: `npm run firestore:deploy` (needs `firebase login`). See also `docs/whatsapp-delivery.md` and `docs/production-readiness.md` (P0-2).
2. **Build and upload a new version.** `versionCode` in `android/app/build.gradle` is 19 (`1.0.1`): raise it above the highest code in Play Console (Release > App bundle explorer), build the AAB, upload to production and resubmit from the Issue details page.
3. **Give reviewers a way in.** The Vault needs a Google sign-in. In Play Console > App content > App access, say how to reach it (a test Google account, or the steps), so a reviewer does not stop at the sign-in step.
4. **Test it as a stranger would, on a clean device**, with a fresh Google account on a build from the Play internal test track: add a person, with and without a WhatsApp number, then add a second (the free plan holds one, so the second should say so).
5. Watch **Android Vitals** and the **Pre-launch report** in Play Console after the upload, as Google suggests.

## Other disabled controls (reviewed, not changed)

Disabled-until-complete buttons elsewhere (onboarding Continue, age check, Details Next, Add photos Continue, Preview, invitation steps) are dimmed until their step is filled in, which reads as "not yet", not "broken". If Google names another location, start with those.
