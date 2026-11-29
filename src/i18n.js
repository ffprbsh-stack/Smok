// English + Nepali strings. Missing Nepali keys fall back to English.
const en = {
  home: 'Home', insights: 'Insights', coach: 'Coach', profile: 'Profile',
  greetMorning: 'Good morning', greetAfternoon: 'Good afternoon', greetEvening: 'Good evening',
  dayN: 'Day {n}, still going', dayZero: 'Your journey starts today',
  smokeFreeFor: 'SMOKE-FREE FOR', nextMilestone: 'Next: {label} · {left} left',
  moneySaved: 'money saved', notSmoked: 'not smoked', cravingsBeaten: 'cravings beaten',
  forecast: 'CRAVING FORECAST', forecastSoon: 'High-risk time in {min} min{why}. Want a plan?', forecastNow: 'This is usually a high-risk hour{why}. Stay with me.',
  forecastLater: 'Your riskiest time is around {hour}{why}.', makePlan: 'Make a plan', insight: 'AI INSIGHT', insightEmpty: 'Log a few cravings and cigarettes. I will start spotting your patterns.',
  bodyRecovery: 'Body recovery', seeAll: 'See all', done: 'Done', todayLimit: 'Today: {n} of {limit} allowed',
  logMoment: 'Log a moment', beatCraving: 'I beat a craving', smoked: 'I smoked', howStrong: 'How strong is it?', mild: 'Mild', intense: 'Intense',
  whatTriggered: 'What triggered it?', feeling: 'How are you feeling?', khulla: 'Khulla', pack: 'Pack', note: 'Note (optional)',
  saveWin: 'Save win', saveLog: 'Save log, no judgement', sos: 'Get craving SOS from Coach',
  breatheReady: 'Ready when you are', breatheIn: 'Breathe in…', hold: 'Hold…', breatheOut: 'Breathe out slowly', start: 'Start breathing', stop: 'Stop',
  cravingSos: 'CRAVING SOS', sosText: 'Most cravings fade within a few minutes. Ride it out with me.', talk: 'Talk or type to Coach…', listening: 'Listening…',
  itPassed: 'It passed', distract: 'Distract me', slipped: 'I slipped',
  settings: 'Settings', language: 'Language', darkMode: 'Dark mode', reminders: 'Evening check-in', exportData: 'Export my data', resetData: 'Delete all data', editPlan: 'Edit plan', onTrack: 'On track', overLimit: 'Over limit'
};
const ne = {
  home: 'गृह', insights: 'विश्लेषण', coach: 'कोच', profile: 'प्रोफाइल',
  greetMorning: 'शुभ प्रभात', greetAfternoon: 'नमस्कार', greetEvening: 'शुभ साँझ',
  dayN: 'दिन {n}, जारी छ', dayZero: 'तपाईंको यात्रा आज सुरु हुन्छ',
  smokeFreeFor: 'धूम्रपान-मुक्त', nextMilestone: 'अर्को: {label} · {left} बाँकी',
  moneySaved: 'बचत', notSmoked: 'नपिएको', cravingsBeaten: 'जितिएका तलतल',
  forecast: 'तलतल पूर्वानुमान', forecastSoon: '{min} मिनेटमा जोखिमको समय{why}। योजना बनाउने?', forecastNow: 'यो प्रायः जोखिमको समय हो{why}। मसँगै रहनुहोस्।',
  forecastLater: 'तपाईंको सबैभन्दा जोखिमको समय {hour} तिर हो{why}।', makePlan: 'योजना बनाउनुहोस्', insight: 'AI सुझाव', insightEmpty: 'केही तलतल र चुरोट लग गर्नुहोस्। म तपाईंको बानी पत्ता लगाउन थाल्छु।',
  bodyRecovery: 'शरीरको सुधार', seeAll: 'सबै हेर्नुहोस्', done: 'पूरा', todayLimit: 'आज: {limit} मध्ये {n}',
  logMoment: 'लग गर्नुहोस्', beatCraving: 'तलतल जितें', smoked: 'चुरोट पिएँ', howStrong: 'कति बलियो छ?', mild: 'हल्का', intense: 'धेरै',
  whatTriggered: 'केले उक्सायो?', feeling: 'कस्तो महसुस भइरहेको छ?', khulla: 'खुल्ला', pack: 'प्याकेट', note: 'टिप्पणी (वैकल्पिक)',
  saveWin: 'जित सेभ गर्नुहोस्', saveLog: 'सेभ गर्नुहोस्', sos: 'कोचबाट मद्दत लिनुहोस्',
  breatheReady: 'तयार हुँदा थिच्नुहोस्', breatheIn: 'सास लिनुहोस्…', hold: 'रोक्नुहोस्…', breatheOut: 'बिस्तारै सास फाल्नुहोस्', start: 'सुरु गर्नुहोस्', stop: 'रोक्नुहोस्',
  cravingSos: 'तलतल SOS', sosText: 'धेरैजसो तलतल केही मिनेटमै हराउँछ। मसँगै पार गर्नुहोस्।', talk: 'कोचसँग बोल्नुहोस् वा लेख्नुहोस्…', listening: 'सुन्दैछु…',
  itPassed: 'हरायो', distract: 'मन बहलाऊ', slipped: 'चुरोट पिएँ',
  settings: 'सेटिङ', language: 'भाषा', darkMode: 'डार्क मोड', reminders: 'साँझको जाँच', exportData: 'डाटा निर्यात', resetData: 'सबै डाटा मेटाउनुहोस्', editPlan: 'योजना बदल्नुहोस्', onTrack: 'ठिक बाटोमा', overLimit: 'सीमा नाघ्यो'
};
const NE_DIGITS = '०१२३४५६७८९';
let lang = 'en';
export function setLang(l) { lang = l === 'ne' ? 'ne' : 'en'; document.documentElement.lang = lang; }
export function getLang() { return lang; }
export function num(v) { const s = String(v); return lang === 'ne' ? s.replace(/[0-9]/g, (d) => NE_DIGITS[d]) : s; }
export function t(key, vars = {}) {
  const dict = lang === 'ne' ? ne : en;
  let s = dict[key] ?? en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replace('{' + k + '}', v);
  return s;
}
