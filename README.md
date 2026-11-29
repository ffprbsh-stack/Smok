# Clear — AI smoke tracker (Android)

A quit-smoking app for Nepal. It tracks Surya, Shikhar, Khukri and other brands, loose (khulla) or pack buys, shows prices in rupees, and works in English and नेपाली.
All data stays **on the phone**. Nothing is sent to a server.

## What's inside

| Screen | What it does |
|---|---|
| Onboarding | Goal (stop on a day / cut down over 6 weeks), brand + pack price, cigarettes a day, your reasons and name |
| Home | Live smoke-free timer, money saved, cigarettes not smoked, cravings beaten, today's limit, craving forecast, body recovery |
| Quick log (+) | "I beat a craving" or "I smoked", intensity, local triggers (chiya break, after dal bhat, friends & gaff…), mood, khulla or pack count |
| Coach | 1-minute SOS breathing, offline coach replies based on your own logs, voice input (English or Nepali), distractions |
| Insights | Cigarettes per day (week / 7 weeks), top triggers, pattern found, milestone badges |
| Health timeline | 9 recovery milestones from 20 minutes to 10 years |
| Savings goals | Savings jar with earbuds, Poon Hill trek, Dashain gifts, or your own goal |
| Slip-up | No-shame screen that keeps your progress and gives a tip for next time |
| Share | Milestone card in three styles, shared through any app |
| Profile | Language, dark mode, reminders, loose-cigarette price, export data, delete all data |

Other features:
- The brand you pick colours the whole app, and dark mode follows it.
- An evening check-in notification, plus a heads-up 10 minutes before your usual high-risk time. Both are scheduled on the phone.

## Where data is stored

`src/store.js` saves everything as one JSON record with `@capacitor/preferences`, which is Android's private **SharedPreferences** for the app. Other apps can't read it, and it survives app restarts and updates. Uninstalling the app removes it.
In a desktop browser (`npm run dev`) the same code uses `localStorage`.

## Build the APK

**Option A: GitHub (no Android Studio needed)**
1. Push this folder to a GitHub repo on the `main` branch.
2. Open **Actions → Build Android APK**. It runs on every push, or you can start it by hand with *Run workflow*.
3. Download `clear-debug-apk` from the finished run, unzip it, and install `app-debug.apk` on your phone. Allow "install unknown apps" when asked.

**Option B: your computer**
Requirements: Node 22+, JDK 21, Android Studio (SDK 36).
```bash
npm install
npm run android      # builds, syncs and opens Android Studio → press Run
# or, from the command line:
npm run apk          # APK at android/app/build/outputs/apk/debug/app-debug.apk
```

## Develop
```bash
npm run dev          # http://localhost:5173 (use the phone view in DevTools)
npm run sync         # after changing web code, copy it into the Android project
```

## Notes
- The coach runs offline with rules built from your own logs. To use a real AI model later, replace `coachReply()` in `src/logic.js` with an API call.
- Pack prices, the Rs 20 loose-cigarette price and brand colours are editable defaults.
- Health milestones are general public-health guidance, not medical advice.
- For a Play Store release, create a signing key and run `./gradlew bundleRelease` in `android/`.
