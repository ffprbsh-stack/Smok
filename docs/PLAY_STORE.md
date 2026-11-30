# Publishing Breavo on Google Play

## 1. Before you start
- **Developer account:** create one at play.google.com/console (one-time US$25 fee, identity check). New *personal* accounts must run a **closed test** with a group of testers for a set period before going to production. Check the current rules in Play Console when you sign up.
- **Merchant account:** Google Play does **not** currently support merchant registration for developers based in Nepal, so publish Breavo as a **free** app. Sell Plus outside Google Play (eSewa/Khalti checkout and license keys), or through a partner/company in a supported country.
- **Upload key:** create it once and keep a backup (see README → "Play Store bundle"). Add it as repository secrets, and every build then publishes `Breavo-playstore.aab`.

## 2. Store listing (English)
**App name:** Breavo: Quit Smoking Tracker
**Short description (80 chars):** Track cigarettes, beat cravings, save money and quit smoking step by step.

**Full description:**
Breavo helps you smoke less and quit for good, at your own pace.

• Log in one tap: cigarettes, cravings you beat and packs you buy (khulla or packet)
• Personal plan: a 6-question dependence test sets how fast you cut down
• Craving SOS: breathing, urge surfing and a 10-minute delay challenge
• If-then coping plans for your own triggers: chiya, stress, after meals, friends
• See your patterns: riskiest hours, top triggers, mood and stress links
• Money saved in rupees, plus what your habit costs over 5 and 10 years
• Body recovery timeline from 20 minutes to 10 years
• Offline coach that understands “I smoked 2 after lunch” in English or Nepali
• Home-screen widget with a live smoke-free timer
• Missions, badges and a garden that grows with every smoke-free day
• Private by design: no account, no ads, no tracking. Your data stays on your phone.

Breavo Plus (optional) adds PDF/Excel reports, the what-if simulator, advanced insights and more.
Breavo gives general information, not medical advice. In Nepal, call the free quit-tobacco hotline 1132.

## 3. Store listing (Nepali, have a native speaker check it)
**छोटो विवरण:** चुरोट गन्नुहोस्, तलतल जित्नुहोस्, पैसा बचाउनुहोस् र बिस्तारै चुरोट छोड्नुहोस्।

**विवरण:**
Breavo ले तपाईंलाई आफ्नै गतिमा चुरोट घटाउन र छोड्न मद्दत गर्छ।
• एक ट्यापमा लग: चुरोट, जितेका तलतल, किनेका प्याकेट (खुल्ला वा प्याकेट)
• तपाईंको लागि योजना: ६ प्रश्नको परीक्षणले घटाउने गति तय गर्छ
• तलतल SOS: सास फेर्ने अभ्यास, “अर्ज सर्फिङ” र १० मिनेट पर्खने चुनौती
• चिया, तनाव, खाना पछि, साथीहरूसँग: तपाईंका ट्रिगरका लागि “यदि–भने” योजना
• रुपैयाँमा बचत, र ५/१० वर्षमा चुरोटको खर्च
• खाता छैन, विज्ञापन छैन, ट्र्याकिङ छैन: तपाईंको डाटा तपाईंकै फोनमा

## 4. Keywords to use naturally in the listing
quit smoking, stop smoking, smoke tracker, cigarette counter, nicotine, craving, smoke free, quit tobacco, Nepal, churot chhodne, चुरोट छोड्ने

## 5. Data safety form (answers for this version)
| Question | Answer |
|---|---|
| Does the app collect or share user data? | **No.** All data stays on the device; nothing is sent to the developer or third parties. |
| Is data encrypted in transit? | Not applicable (no data transmitted). Exported backups can be password-encrypted by the user. |
| Can users request deletion? | Yes, in Settings → Delete data, or by uninstalling. |
| Permissions | Notifications (reminders), Microphone (optional voice input, on tap only), Biometric (optional app lock) |
| Ads | No ads |

Privacy policy URL: link to `PRIVACY.md` on GitHub (or host it on a simple page).

## 6. Content and policy notes
- **Category:** Health & Fitness. **Content rating:** answer the questionnaire honestly (no violence; it mentions tobacco in a cessation context).
- **Tobacco:** Breavo helps people stop smoking. Brand names are used only so users can pick what they smoke; no logos, no promotion and no sale of tobacco.
- **Health claims:** keep wording general ("can help", "general information"). Don't promise results.
- **Screenshots (phone, 1080×1920 or similar):** Home, Craving SOS, Insights, Coping plans, Money, Widget. Add a short caption on each.

## 7. Closed testing checklist
- [ ] Install on 3–5 different phones, including a low-end one
- [ ] Notifications arrive and the "I beat a craving" button logs correctly
- [ ] Widget timer, buttons and resizing
- [ ] Voice input in English and Nepali
- [ ] Fingerprint lock, backup/restore, PDF/Excel export
- [ ] TalkBack (screen reader) can reach every button
- [ ] Reviewer: ask a doctor or tobacco-control worker to read the Health, Treatment and Coping text
