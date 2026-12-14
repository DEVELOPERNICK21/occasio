# Release and pricing guide

Written 9 December 2026, updated 10 December 2026. Do the steps in order. Tick each box when it is done.

**Done by Claude on 10 December:** Step 1 (RevenueCat), the version change in Step 3 and Step 4, the Android
bundle, Google Play Pro plans switched off, the wish description saved on Apple. Boxes below that are
already done are ticked.

This replaces the Pro descriptions and plan prices in `04-listing.md`.

## Prices (for reference)

India only. Nothing to change in any store today.

| Product ID | What it is | Now | From 1 February 2027 |
|---|---|---|---|
| `occasio_wish_single` | Wish card, one link, 30 days | ₹49 | ₹149 |
| `occasio_event_gathering` | Invitation, one link, 1 year | ₹99 | ₹399 |
| `occasio_event_ceremony` | Engagement or anniversary invitation, 1 year | ₹99 | ₹399 |
| `occasio_event_wedding` | Wedding, 5 links after the new app, 1 year | ₹299 | ₹799 |

Pro monthly and yearly are no longer sold. Do not delete them in any store.
Google Play: both Pro plans are **Inactive** since 10 December (to undo: open the plan, press Activate).
Apple: Pro is still listed. Remove it from sale only after the new iPhone app is live, because Apple then
stops renewals for old subscribers too (RevenueCat shows none today).

---

## Step 1. Fix RevenueCat (do this first)

- [x] **Disconnect the Android wish from Pro.** (done 10 Dec) Right now one ₹49 wish on Android unlocks Pro for ever.
  RevenueCat, project occasio → Product catalog → Entitlements → `occasio_pro` → row **One wish,
  `occasio_wish_single`, Occasio (Play Store)** → **Detach**.
  Detach only this row. Leave all the Pro monthly and yearly rows.
- [x] **Add the three invitation products.** (done 10 Dec, both stores, Consumable) They are not in RevenueCat yet.
  Product catalog → Products → under **Occasio (Play Store)** press Import (or New product), and under
  **Occasio (App Store)** press New product. Add these IDs to both:
  `occasio_event_gathering`, `occasio_event_ceremony`, `occasio_event_wedding`.
  Type: **Consumable**. Do **not** attach them to an entitlement. Do **not** add them to the offering.
- [x] Leave the offering `default` as it is (only `single_wish`). Leave the paywall detached.

## Step 2. Two checks (do these today)

- [ ] **Google Play payments warning.** Play Console → Notifications → **Fix issue**.
- [ ] **Server key on Vercel.** Vercel → website project → Settings → Environment Variables.
  `REVENUECAT_SECRET_KEY` must be there for Production.
  If it is missing: RevenueCat → API keys → copy the secret key `occasio-server` → add it in Vercel →
  redeploy. Never paste this key in code or in a chat.
  Without it, a buyer pays and gets no link.

## Step 3. Android build

- [ ] Get the latest code: `git pull`.
- [x] `android/app/build.gradle` is set to `versionCode 24` and `versionName "1.0.4"` (done). Never go lower.
- [x] Build (done 10 Dec, 46.5 MB). To build again:

```bash
cd /Users/nick/Development/Learning/MobileApp/ReactNative/Occasio/Occasio/android && ./gradlew bundleRelease
```

- [x] The file is `android/app/build/outputs/bundle/release/app-release.aab`.
- [ ] Play Console → Test and release → Testing → **Internal testing** → Create new release → upload the file.
- [ ] Play Console (account level) → Settings → **License testing** → add the Gmail you will test with.
  Test purchases then cost nothing.

## Step 4. iPhone build

- [x] Version `1.0.4` and Build `3` are set for both targets (done).
- [ ] Install pods:

```bash
cd /Users/nick/Development/Learning/MobileApp/ReactNative/Occasio/Occasio/ios && LANG=en_US.UTF-8 pod install
```

- [ ] Xcode → Any iOS Device → Product → **Archive** → Distribute App → App Store Connect.
- [ ] Wait for the build in **TestFlight**. Purchases in TestFlight cost nothing.

## Step 5. Test purchases (both phones)

Use a sign-in that has never used Occasio, and that is **not** in `OCCASIO_UNLIMITED_UIDS` on Vercel.
Tester accounts are never asked to pay.

- [ ] First card is free. The second one asks for ₹49.
- [ ] On a new account, a wedding invitation does **not** offer the free card. It asks for the ₹299 kit.
  A birthday invitation still offers the free card.
- [ ] Buy a wish. The link is made. Buy a second wish. It works again.
- [ ] After buying a wish, the account does **not** show Pro.
- [ ] Buy a birthday invitation. The link is made.
- [ ] Buy the wedding. Make 5 wedding links without paying again. The 6th asks to pay.
- [ ] The crossed prices and "from 1 February" line show correctly.
- [ ] The buy sheet shows the price, a short list of what you get, a big **Buy** button, and
  "One payment. Not a subscription. Nothing renews." under it.
- [ ] On a fresh install, onboarding has a new third step, "How did you hear about Occasio?". Continue works
  without picking. A pick shows later in Firebase Analytics as `onboarding_source_picked` (only if the
  person allowed analytics).
- [ ] RevenueCat → Overview → turn on **Sandbox data**. The purchases are listed.

Stop here if any box fails.

## Step 6. Send for review

### Apple

- [ ] App Store Connect → Occasio → add version **1.0.4**.
- [ ] Paste the Apple texts below. Choose the TestFlight build.
- [ ] Update the in-app purchase names and descriptions (table below). Send them in the same submission
  as the version. The wish description is already saved and only needs to be sent.
- [ ] Remove the old subscription paragraph (the new description below has none).
- [ ] Choose **Manually release this version**. Submit. Release as soon as it is approved.

### Google Play

- [ ] Promote the tested release from Internal testing to **Production**. Add the release notes.
- [ ] Store listing → paste the new short and full descriptions. Send for review.
- [ ] **After the new app is live**, change the in-app product names and descriptions (table below).
  Play shows these changes at once, so do not do it earlier.

Screenshots: no change is needed for price. Neither store shows a plan or price picture.

## Step 7. After both apps are live

- [ ] Tell Claude. The website price page then gets the "5 wedding links" lines.
- [ ] Share the price picture `docs/marketing/pricing/occasio-pricing.png`.
- [ ] Update the ad kit, posts and landing page.
- [ ] Update the Terms page. Its payment section only talks about subscriptions.

## Step 8. 1 February 2027

- [ ] **Google Play, by hand.** Occasio → Monetize with Play → Products → One-time products → open the
  product → purchase option (`default` for the wish, `buy` for the others) → India price → Save.
  Wish 149, gathering 399, ceremony 399, wedding 799.
- [ ] Apple changes by itself. Check the App Store page.
- [ ] The website and the app drop the crossed prices by themselves.
- [ ] Make a new price picture without launch prices.

---

# Texts to paste

No prices are written in these, so nothing needs editing on 1 February.

## Apple App Store

**Subtitle** (30 max)

```text
Invitations and wish cards
```

**Promotional text** (170 max; can be changed at any time)

```text
Make a wedding or birthday invitation your guests open and play, or a wish card for one person. Your first wish or invitation is free (a wedding is always paid). Guests need no app.
```

**Keywords** (100 max)

```text
wedding,shaadi,invite,savethedate,birthday,greeting,rsvp,anniversary,engagement,mehendi,festival
```

**Description** (4000 max)

```text
Invitations and wish cards that people love to open.

Make a wedding, engagement or birthday invitation, or a wish card for one person. Share a private link. It opens on any phone, with no app and no account needed.

INVITATIONS
- Wedding, engagement, anniversary, birthday, baby shower, housewarming, graduation and party
- Countdown, plan of the day and directions
- Replies from your guests, if you want them
- Save the date, which can also be saved as a video
- Change the date or venue any time. The names on a link stay the same

WISH CARDS
- Birthday, anniversary, thank you, congratulations, just because and festivals
- Add up to 5 photos and your own words
- They pop balloons, blow out candles, unwrap a gift and read your letter
- Change the card after sharing. The name stays the same

REMEMBER THE DATES
Save up to 5 people with their birthdays and anniversaries. See who is coming up in the app and in a home screen widget.

WHAT IT COSTS
Your first card or invitation is free, except a wedding, which is always paid. Sign in with Google or Apple. Its link works for 30 days, and a free invitation ends with an Occasio line.
After that you pay once. There is no subscription.
- Wish card: one link for 30 days
- Invitation: one link for 1 year
- Wedding kit: 5 wedding links, 1 year each
The app shows the price before you pay.

PRIVATE BY DESIGN
- Links are unlisted and not searchable
- Add a 4-digit passcode to a wish card
- Delete your account and everything in it from inside the app

Terms of Use: https://occasio-greetings.vercel.app/terms
Privacy Policy: https://occasio-greetings.vercel.app/privacy
Support: developernick1@gmail.com
```

**What's New**

```text
• Pay once for each card or invitation. No subscription.
• Wedding kit: one purchase gives 5 wedding links.
• Save up to 5 people for free.
• New pictures to choose who and what you are celebrating.
```

## Google Play

**Short description** (80 max)

```text
Wedding and birthday invitations, and wish cards people love to open.
```

**Full description** (4000 max)

```text
Invitations and wish cards that people love to open.

Make a wedding, engagement or birthday invitation, or a wish card for one person. Share a private link. It opens on any phone, with no app and no account needed.

INVITATIONS
- Wedding, engagement, anniversary, birthday, baby shower, housewarming, graduation and party
- Countdown, plan of the day and directions
- Replies from your guests, if you want them
- Save the date, which can also be saved as a video
- Change the date or venue any time. The names on a link stay the same

WISH CARDS
- Birthday, anniversary, thank you, congratulations, just because and festivals
- Add up to 5 photos and your own words
- They pop balloons, blow out candles, unwrap a gift and read your letter
- Change the card after sharing. The name stays the same

REMEMBER THE DATES
Save up to 5 people with their birthdays and anniversaries. See who is coming up in the app and in a home screen widget.

WHAT IT COSTS
Your first card or invitation is free, except a wedding, which is always paid. Sign in with Google. Its link works for 30 days, and a free invitation ends with an Occasio line.
After that you pay once. There is no subscription.
- Wish card: one link for 30 days
- Invitation: one link for 1 year
- Wedding kit: 5 wedding links, 1 year each
The app shows the price before you pay.

PRIVATE BY DESIGN
- Links are unlisted and not searchable
- Add a 4-digit passcode to a wish card
- Delete your account and everything in it from inside the app

Terms: https://occasio-greetings.vercel.app/terms
Privacy: https://occasio-greetings.vercel.app/privacy
Support: developernick1@gmail.com
```

**Release notes** (500 max)

```text
<en-US>
• Pay once for each card or invitation. No subscription.
• Wedding kit: one purchase gives 5 wedding links.
• Save up to 5 people for free.
• New pictures to choose who and what you are celebrating.
</en-US>
```

## In-app purchase names and descriptions

**Apple** (description 45 max)

| Product ID | Display name | Description |
|---|---|---|
| `occasio_wish_single` | `One Extra Wish` | `One more card. Its link works for 30 days.` |
| `occasio_event_gathering` | `Invitation` | `One invitation link, live for 1 year.` |
| `occasio_event_ceremony` | `Engagement or anniversary invite` | `One invitation link, live for 1 year.` |
| `occasio_event_wedding` | `Wedding kit` | `5 wedding invitation links, 1 year each.` |

**Google Play** (name 55 max, description 200 max)

| Product ID | Name | Description |
|---|---|---|
| `occasio_wish_single` | `One Extra Wish` | `One more greeting card for someone special. Its link works for 30 days.` |
| `occasio_event_gathering` | `Invitation` | `One invitation link for a birthday, baby shower, housewarming, graduation or party. It works for 1 year.` |
| `occasio_event_ceremony` | `Engagement or anniversary invitation` | `One invitation link for an engagement or anniversary. It works for 1 year.` |
| `occasio_event_wedding` | `Wedding kit` | `5 wedding invitation links, such as save the date, invitation, mehendi and reception. Each works for 1 year.` |
