# Store guide: Habit Garden

Everything in the app is ready for review: icons, splash screen, permissions (only notifications and vibration), Apple's privacy manifest, the export-compliance answer, and no background modes. These are the steps only you can do, because they need your accounts and payment.

## 1. Accounts (one time)

| Account | Cost | Link |
|---|---|---|
| Expo | Free | https://expo.dev/signup |
| Apple Developer Program | $99 per year | https://developer.apple.com/programs/enroll/ |
| Google Play Console | $25 one time | https://play.google.com/console/signup |

Apple and Google may take a day or more to verify a new developer account.

## 2. Link the project to Expo

From the project folder:

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest init
```

`init` adds an `extra.eas.projectId` to `app.json`. Keep that change.

## 3. Build the store versions

```bash
npx eas-cli@latest build --platform all --profile production
```

The first iOS build asks you to sign in with your Apple ID and lets EAS create the signing certificate and provisioning profile. Answer **yes** to let EAS manage them. Android signing keys are created and stored by EAS automatically. Build numbers go up by themselves (`autoIncrement` in `eas.json`).

## 4. Submit

**iPhone (App Store Connect)**

1. Create the app at https://appstoreconnect.apple.com → Apps → + → New App. Use bundle ID `com.drrexie.habitgarden` and the name Habit Garden. If the name is taken, try "Habit Garden: Daily Bloom".
2. Upload: `npx eas-cli@latest submit --platform ios --latest`
3. Fill in the listing from STORE_LISTING.md, add screenshots, and answer **App Privacy → Data Not Collected**.
4. Test it in TestFlight first, then send it for review.

**Android (Google Play Console)**

1. Create the app in Play Console (free app, category Productivity).
2. Google requires the **first** upload to be done by hand: download the `.aab` from the EAS build page and upload it under Testing → Internal testing → Create release.
3. Complete App content: **Data safety → no data collected or shared**, Ads → no ads, Target audience 18+ (or all ages), Content rating questionnaire.
4. Later releases can be uploaded with `npx eas-cli@latest submit --platform android --latest` after you add a Google service account key (EAS walks you through it).
5. A **personal** Play account created after 13 November 2023 must run a closed test with at least 12 testers, opted in for 14 days in a row, before it can apply for Production. **Organization** accounts are exempt, so registering the Play account under a business (for example Strategic eHealth Solutions, which needs a D-U-N-S number) skips this wait.

## 5. Things the stores will ask for

- **Privacy policy URL** (both stores require one even when no data is collected). A short page saying "Habit Garden collects no data; everything stays on your device" is enough. It could live at drrexacheampong.com/habit-garden-privacy.
- **Support URL or email**: for example, the contact page on drrexacheampong.com.
- **Screenshots**: iPhone 6.9-inch display and Android phone. Take them from a development or TestFlight build, or a simulator.
- **Age rating**: 4+ (Apple) / Everyone (Google). No user content, no ads, no purchases.

## 6. Releasing updates

1. Make your change, then run `npm test && npm run typecheck && npm run lint`.
2. Bump `version` in `app.json` (for example 1.0.1).
3. Build and submit again (steps 3 and 4).
