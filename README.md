# Habit Garden

A daily habit tracker for iPhone and Android, made for DrRexie. Each habit is a plant that grows one stage for every consecutive day you tick it (seed → sprout → bud → flower). When every habit is done for the day, the whole garden blooms.

Built with **Expo SDK 58** (React Native 0.88, TypeScript, Expo Router). It runs on iPhone, Android and the web (deployed on Vercel). It works fully offline without an account; signing in with Google backs your garden up to Supabase and keeps every device in sync.

## Features

- One-screen garden with a plant, stage and streak per habit, and a gold ring for today's progress
- Full-bloom celebration (petals, sway, haptic and chime) when every habit is done
- Add, rename, reorder and remove habits (remove has Undo)
- History per habit: month calendar, current and best streak, total days; tap a past day to fix a missed tick
- Daily reminder at a time you choose. It names what's left today and skips itself once everything is done. Scheduled on the phone, so no push server.
- Haptics and sounds (each can be switched off; sounds follow the silent switch and never interrupt your music)
- **Monthly dashboard**: completion rate versus last month, perfect days, ticks, best run, a bar for every day, each habit's month at a glance, and your strongest weekday
- **Sign in with Google** (optional) and **cloud sync** through Supabase. Local-first: ticks happen instantly on the device, then sync. For each habit the most recent change wins, and removals sync too.
- Light and dark mode, Dynamic Type limits, VoiceOver/TalkBack labels, Reduce Motion support

## Project layout

```
src/app/            screens (Expo Router)
  _layout.tsx       fonts, splash screen, navigation
  index.tsx         the garden
  history/[id].tsx  calendar and streaks for one habit
  settings.tsx      reminder, haptics, sounds, privacy note
src/components/     PlantArt, PlantCard, ProgressRing, Celebration, Toast, Pattern
  dashboard.tsx     monthly dashboard
  auth-callback.tsx finishes Google sign-in
src/lib/            dates, garden logic, storage, reminders, haptics and sound,
                    supabase client, auth, cloud sync (merge.ts), monthly stats
src/lib/__tests__/  unit tests: streaks, stages, editing, migration, sync merge, monthly stats
assets/             icons, splash, fonts (SIL Open Font License), sounds
```

The rules for growth and streaks live in `src/lib/garden.ts` as pure functions with tests. Saved data is checked and repaired on load (`migrate`), and it also accepts the web version's saved format.

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
npm test            # unit tests
npm run typecheck   # TypeScript
npm run lint        # ESLint
npx expo-doctor     # dependency and config health check
```

To try it on your phone, the easiest path is a **development build** (the app includes native modules such as notifications):

```bash
npx eas-cli@latest login                                  # free Expo account
npx eas-cli@latest init                                   # links this project to your account (adds projectId)
npx eas-cli@latest build --profile development --platform android   # or ios
npx expo start                                            # then open the installed dev build
```

For a quick look without building, `npx expo start --go` opens it in the Expo Go app (reminders work best in a real build).

## Cloud sync (Supabase)

Data lives in the `hg_habits` table of the **rex-console** Supabase project: one row per habit per user, with the ticked days as a `date[]`. Row-level security lets each signed-in person read and write only their own rows. Removed habits are kept as `deleted = true` rows so the removal reaches other devices.

The project URL and publishable key are public by design and are built in (`src/lib/supabase.ts`). Override them with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` if needed.

### Turning on Google sign-in (one-time setup)

1. **Google Cloud Console** → APIs & Services → OAuth consent screen: app name *Habit Garden*, your support email, scopes `email`, `profile`, `openid`. Publish it ("In production").
2. Credentials → Create credentials → **OAuth client ID** → *Web application*.
   - Authorized JavaScript origins: `https://habit-garden-tau.vercel.app`
   - Authorized redirect URI: `https://xkjkajxqnagdaxwyicfn.supabase.co/auth/v1/callback`
3. **Supabase** → rex-console → Authentication → Sign In / Providers → **Google**: turn it on and paste the Client ID and Client Secret.
4. Supabase → Authentication → **URL Configuration** → Redirect URLs, add:
   - `https://habit-garden-tau.vercel.app/auth-callback`
   - `habitgarden://auth-callback` (the iPhone and Android app)
   - `exp://**` (only while testing in Expo Go)

## Web version (Vercel)

Live at **https://habit-garden-tau.vercel.app**. `vercel.json` builds the web app with `npx expo export --platform web` and serves `dist/` as a single-page app. Every push to `main` deploys automatically.

## Publish to the App Store and Google Play

See **STORE_GUIDE.md** for the step-by-step checklist, and **STORE_LISTING.md** for ready-to-paste store text.

Identifiers already set in `app.json`:

| | iOS | Android |
|---|---|---|
| App ID | `com.drrexie.habitgarden` | `com.drrexie.habitgarden` |
| Version | 1.0.0 (build numbers are managed by EAS) | 1.0.0 |

Change the app ID before your first build if you prefer a different one. It can't be changed after the app is in a store.
