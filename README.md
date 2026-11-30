# Breavo: your personal smoking intelligence

**Track. Understand. Reduce. Quit. Breathe better. Live better.**

Breavo is an offline-first Android app built for Nepal and beyond. It supports Surya, Shikhar, Khukri and custom brands, loose (khulla) or pack logging, 12 currencies, and English or नेपाली. All data stays on the phone.

## Architecture: three engines

| Engine | Code | What it does |
|---|---|---|
| Tracking | `src/store.js`, `src/views/home.js` | Logs cigarettes, cravings, triggers, mood, place, spend, journal; multi-profile on-device storage |
| Intelligence | `src/logic.js`, `src/coach.js` | Patterns, heatmap, intervals, first-cigarette, velocity, consistency, risk alerts, forecasts, digital twin, finance projections |
| Behaviour change | `src/notify.js`, `src/views/*` | Adaptive targets, just-in-time notifications, SOS, delay challenge, XP/missions/garden, relapse recovery |

## Features by area
1. **Smoking intelligence:** pattern detection (hour/day/3-hour window), trigger analysis, craving prediction, weekday × hour heatmap, interval analysis, first-cigarette tracking, smoking velocity, consistency score, risk alerts, week-over-week comparison.
2. **AI coach (offline):** 24/7 chat, natural-language logging ("I smoked 2 after lunch"), voice logging (English/Nepali), recommendations, craving help, relapse analysis, strategy, daily and weekly reports, conversation memory ("remember that…"), encouragement based on your progress.
3. **Reduce & quit:** gradual 6-week program or cold turkey, custom quit date, daily limits, weekly targets, targets that ease automatically when you struggle, cigarette-free hours and days, relapse recovery mode, slips that keep your history, craving countdown, delay-a-cigarette challenge, emergency support mode, roadmap.
4. **Money:** lifetime spend, day/week/month/year spend, cost per cigarette and per session, saved by reducing or quitting, 1/5/10-year projections with inflation, price tracker, custom brands and pack sizes, 12 currencies, comparisons with real purchases, multiple savings goals, money milestones, opportunity cost, anomaly detection, virtual savings balance.
5. **Health:** smoke-free counter, recovery timeline, CO recovery, education on heart, lungs and withdrawal, breathing tracker, daily journal (cough, breathlessness, energy, sleep, exercise, resting heart rate), milestone notifications, weekly health summary.
6. **Smart notifications:** morning report, evening summary, high-risk time alerts, stress check-ins, reduction reminders, streak protection, missed-log detection, milestone alerts, unusual-frequency alerts, quiet hours, low/normal/high frequency, automatic slow-down after 3 days away.
7. **Motivation:** XP and levels, daily/weekly/monthly challenges, streaks, badges, money and avoided-cigarette achievements, a garden that grows with smoke-free days, unlockable themes and avatars, comeback badge, personal bests, journey calendar, private sharing, friend and group challenges.
8. **Support:** accountability partner, family invitations, emergency contacts with one-tap calling, Nepal quit-tobacco hotline **1132**, local and expert resources.
9. **Reports:** day/week/month/year/custom ranges, trends, time-of-day, weekday, distribution, mood/stress/place correlations, before-vs-now, success rate, **PDF, CSV and Excel export**.
10. **Platform:** offline-first, encrypted backups (AES-GCM + PBKDF2), automatic daily snapshots, Android Auto Backup, JSON export, delete data, PIN and fingerprint lock, privacy mode, multiple profiles, customizable dashboard, feature flags (Labs), English/Nepali, text size and reduce-motion, local error log.
11. **Differentiators:** smoking digital twin, what-if simulator, life impact dashboard, adaptive personalization, recovery passport.

**Needs a server, marked "Coming soon" in the app:** anonymous community and discussion groups, quit-buddy matching, leaderboards, success stories, multi-device cloud sync, Health Connect and wearables, location-based alerts, subscriptions, remote config, crash and usage analytics, and a cloud LLM coach. All of these need accounts and a backend, so they are planned for a future update rather than faked.

## New in 2.6

- **Games** (More → Games, SOS, Delay, Coach): 12 offline distraction games — Snake, Blocks, 2048, Whack-a-Cig, Flappy Leaf, Breakout, Memory, Tic-tac-toe, Minesweeper, Simon, 15 Puzzle, Bubble Pop. Best scores saved, +5 XP per game, and a one-tap "craving gone? log the win".

## New in 2.5
- **Clinical layer:** Fagerström nicotine-dependence test (onboarding and Plan), taper length set from the score (4–10 weeks), if-then coping plans per trigger (shown in Home, SOS, logs and notifications), guided urge surfing, treatment and nicotine-replacement guide.
- **Effortless logging:** pack purchases and stock countdown, "from my pack" cigarettes not charged twice, buying patterns, Android home-screen widget (live timer + two buttons), buttons on notifications, `breavo://log/craving`, `breavo://log/smoke`, `breavo://sos` links.
- **Outcomes:** week 1/4/12 "smoke-free for 7 days?" check-ins and a Results page.
- **Breavo Plus:** 7-day trial and offline license keys (see below).
- **Quality:** unit tests (`npm test`) run on every build; `docs/PLAY_STORE.md` and `docs/MARKETING.md`.

## Breavo Plus license keys
Keys are signed with an Ed25519 private key that only you hold, and the app checks them offline with the matching public key in `src/plus.js`.
```bash
node scripts/make-license.mjs --key /safe/place/breavo-license-private-key.pem --name "Customer name" --plan yearly
# plans: monthly | yearly | lifetime | days:N
```
Send the printed `BRV1.…` key to the customer; they paste it in More → Breavo Plus. **Never commit the private key.** If it's ever leaked, create a new key pair, put the new public key in `src/plus.js`, and ship an update.
When your eSewa/Khalti checkout page is live, set `CHECKOUT_URL` in `src/plus.js`.

## Storage
One JSON record per profile, kept in Android's private **SharedPreferences** via `@capacitor/preferences`. Older "Clear" data is migrated automatically. The app also keeps 7 days of snapshots in its private storage, and Android Auto Backup backs up the app to your Google account. Encrypted `.breavo` backup files can be saved anywhere and restored on any phone.

## Build the APK
Every push to `main` builds an optimised **release** APK on GitHub and publishes **Breavo.apk** on the repo's Releases page.

### Play Store bundle (AAB)
Add these repository secrets (Settings → Secrets and variables → Actions) and every build will also publish **Breavo-playstore.aab**, signed with your private upload key:
- `UPLOAD_KEYSTORE_BASE64`: your `.jks` upload keystore, base64-encoded
- `UPLOAD_KEYSTORE_PASSWORD`
- `UPLOAD_KEY_ALIAS` (default `upload`), `UPLOAD_KEY_PASSWORD` (defaults to the keystore password)

Create the key once with `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`, and keep a safe backup of it. See `PRIVACY.md` for the store's privacy policy.
On your own computer you need Node 22+, JDK 21 and the Android SDK. Then run `npm install` and `npm run apk`.

All builds are signed with `android/app/debug.keystore`, so each new APK installs as an update over the last. That key is public: for a Play Store release, make your own private keystore.

## Develop
```bash
npm install
npm run dev        # http://localhost:5173 in a phone-sized window
npm run sync       # copy web changes into the Android project
```

Health information is general population guidance, not medical advice.
