// Breavo engines. Pure functions computed on the device from the user's own data.
// Tracking → Intelligence → Behaviour change.

export const DAY = 86400e3, HOUR = 3600e3, MIN = 60e3;

// ---------- reference data ----------
export const BRANDS = [
  { id: 'surya-red', name: 'Surya Red', sub: 'Filter Kings', color: '#C8202F', ring: '#F0646E', solid: '#B91C2C' },
  { id: 'surya-blue', name: 'Surya Blue', sub: 'Lights', color: '#1F4E9C', ring: '#7DA6F0', solid: '#1F4E9C' },
  { id: 'shikhar-ice', name: 'Shikhar Ice', sub: 'Menthol', color: '#138A7E', ring: '#3FC7B5', solid: '#0F766B' },
  { id: 'surya-24', name: 'Surya 24 Carat', sub: 'Premium', color: '#9C7430', ring: '#E2B560', solid: '#8A6420' },
  { id: 'khukri', name: 'Khukri', sub: 'Regular', color: '#6B3E26', ring: '#D99A6C', solid: '#7A4526' },
  { id: 'other', name: 'Other brand', sub: 'Any brand', color: '#15201A', ring: '#7FD1AE', solid: '#1E6B57' }
];
export const brandOf = (id) => BRANDS.find((b) => b.id === id) || BRANDS[2];
export const brandName = (p) => (p.brand === 'other' && p.customBrand ? p.customBrand : brandOf(p.brand).name);

// Unlockable themes (by level). Each overrides the brand colours.
export const THEMES = [
  { id: null, name: 'Your brand', level: 1 },
  { id: 'himalaya', name: 'Himalaya', level: 2, color: '#2F5D8A', ring: '#9CC7F0', solid: '#2F5D8A' },
  { id: 'rhodo', name: 'Rhododendron', level: 3, color: '#B3264F', ring: '#F27A9B', solid: '#A61E46' },
  { id: 'sunrise', name: 'Sunrise', level: 5, color: '#C2621B', ring: '#F5A65B', solid: '#A9520F' },
  { id: 'forest', name: 'Forest', level: 7, color: '#2E6B2F', ring: '#8FD18F', solid: '#2E6B2F' },
  { id: 'midnight', name: 'Midnight', level: 10, color: '#3B3F8F', ring: '#A3A8F5', solid: '#3B3F8F' }
];
export const AVATARS = [
  { name: 'Leaf', level: 1, path: 'M5 19C5 10 11 5 19 5c0 8-5 14-14 14zM5 19l7-7' },
  { name: 'Mountain', level: 2, path: 'M3 19l6-10 4 6 3-4 5 8z' },
  { name: 'Sun', level: 4, path: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5' },
  { name: 'Yak', level: 6, path: 'M4 9c0-3 3-4 4-4M20 9c0-3-3-4-4-4M7 8h10l1 6-3 4H9l-3-4z' },
  { name: 'Lungs', level: 8, path: 'M12 4v8M12 12c-2 0-3-2-5-2-2 0-3 3-3 6 0 2 1 3 3 3s4-2 5-4M12 12c2 0 3-2 5-2 2 0 3 3 3 6 0 2-1 3-3 3s-4-2-5-4' },
  { name: 'Crown', level: 12, path: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z' }
];

export const TRIGGERS = ['Stress', 'Chiya break', 'After dal bhat', 'Friends & gaff', 'Alcohol', 'Boredom', 'Work break', 'Driving', 'Coffee', 'Waking up'];
export const MOODS = [['Calm', '#1E6B57'], ['Okay', '#7FA88F'], ['Bored', '#B8B29A'], ['Anxious', '#E3A04E'], ['Low', '#C9613D']];
export const PLACES = ['Home', 'Work', 'Outside', 'Tea shop', 'With friends', 'Vehicle'];

export const CURRENCIES = {
  NPR: { sym: 'Rs ', name: 'Nepali rupee', locale: 'en-IN' }, INR: { sym: '₹', name: 'Indian rupee', locale: 'en-IN' },
  USD: { sym: '$', name: 'US dollar', locale: 'en-US' }, EUR: { sym: '€', name: 'Euro', locale: 'de-DE' },
  GBP: { sym: '£', name: 'British pound', locale: 'en-GB' }, AED: { sym: 'AED ', name: 'UAE dirham', locale: 'en-US' },
  QAR: { sym: 'QAR ', name: 'Qatari riyal', locale: 'en-US' }, MYR: { sym: 'RM ', name: 'Malaysian ringgit', locale: 'en-US' },
  BDT: { sym: '৳', name: 'Bangladeshi taka', locale: 'en-IN' }, LKR: { sym: 'Rs ', name: 'Sri Lankan rupee', locale: 'en-IN' },
  AUD: { sym: 'A$', name: 'Australian dollar', locale: 'en-AU' }, JPY: { sym: '¥', name: 'Japanese yen', locale: 'ja-JP' }
};
let CUR = 'NPR';
export const setCurrency = (c) => { CUR = CURRENCIES[c] ? c : 'NPR'; };
export function money(n, privacy = false) {
  if (privacy) return CURRENCIES[CUR].sym + '•••';
  const c = CURRENCIES[CUR];
  return (n < 0 ? '−' : '') + c.sym + Math.round(Math.abs(n)).toLocaleString(c.locale);
}
export const rs = (n) => money(n);

// Evidence-based recovery milestones (general population estimates, not guarantees).
export const MILESTONES = [
  [20 * MIN, '20 minutes', 'Heart rate and blood pressure start to drop'],
  [12 * HOUR, '12 hours', 'Carbon monoxide in your blood falls to normal'],
  [48 * HOUR, '48 hours', 'Taste and smell start to come back'],
  [72 * HOUR, '72 hours', 'Breathing often feels easier'],
  [14 * DAY, '2 weeks', 'Circulation and lung function begin to improve'],
  [30 * DAY, '1 month', 'Less coughing and shortness of breath'],
  [365 * DAY, '1 year', 'Heart disease risk about half that of a smoker'],
  [5 * 365 * DAY, '5 years', 'Stroke risk keeps falling'],
  [10 * 365 * DAY, '10 years', 'Lung cancer risk about half that of a smoker']
];
export const EDUCATION = [
  { title: 'Carbon monoxide', body: 'Cigarette smoke contains carbon monoxide, which takes the place of oxygen in your blood. Within about half a day of your last cigarette, levels usually return to normal, so your heart and muscles get more oxygen.' },
  { title: 'Heart and circulation', body: 'Nicotine raises heart rate and narrows blood vessels. Heart rate and blood pressure begin to settle within minutes of stopping, and circulation keeps improving over the following weeks.' },
  { title: 'Lungs', body: 'Tiny hairs in your airways (cilia) start to recover after you stop, helping clear mucus. Coughing can increase for a while at first. That is often a sign of the lungs cleaning themselves.' },
  { title: 'Withdrawal', body: 'Irritability, poor sleep and strong cravings are common in the first two to four weeks and usually ease with time. Each craving tends to peak and pass within a few minutes.' },
  { title: 'Getting help', body: 'Counselling and nicotine replacement (gum, patches) raise the chance of quitting. In Nepal you can call the national quit-tobacco hotline 1132. Talk to a doctor before starting any medicine.' }
];

export const STREAK_BADGES = [[1, '24 hours'], [3, '3 days'], [7, '1 week'], [14, '2 weeks'], [30, '1 month'], [90, '3 months'], [180, '6 months'], [365, '1 year']];
export const MONEY_MILESTONES = [1000, 5000, 10000, 25000, 50000, 100000, 250000];

// ---------- basics ----------
export const sticks = (l) => (l.type !== 'smoke' ? 0 : l.unit === 'pack' ? l.qty * (l.packSize || 20) : l.qty || 1);
export function packPrice(p) { const v = Number(p.prices[p.brand]); return v > 0 ? v : 350; }
export const costPerCig = (p) => packPrice(p) / (p.packSize || 20);
export const startTs = (data) => (data.profile.startDate ? new Date(data.profile.startDate + 'T00:00:00').getTime() : Date.now());
export const smokes = (data) => data.logs.filter((l) => l.type === 'smoke');
export const cravings = (data) => data.logs.filter((l) => l.type === 'craving');
export const urgeLogs = (data) => data.logs.filter((l) => l.type === 'smoke' || l.type === 'craving');
export function dayStart(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
export const dayKey = (ts) => new Date(dayStart(ts)).toISOString().slice(0, 10);
export const ymd = (ts) => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export function inRange(data, from, to) { return data.logs.filter((l) => l.ts >= from && l.ts < to); }
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const avg = (a) => (a.length ? sum(a) / a.length : 0);

export function smokedBetween(data, from, to) { let n = 0; for (const l of data.logs) if (l.type === 'smoke' && l.ts >= from && l.ts < to) n += sticks(l); return n; }
// Per-day totals are cached and rebuilt only when the logs change (keeps big histories fast).
let _dm = { sig: null, map: null };
let _frameId = 0;
function dayMap(data) {
  if (_dm.frame === _frameId && _dm.ref === data && _frameId) return _dm.map;
  let sig = data.logs.length; for (const l of data.logs) sig = (sig * 31 + (l.ts % 1000003) + (l.qty || 0) * 7 + (l.type === 'smoke' ? 1 : 2)) % 2147483647;
  if (_dm.sig === sig && _dm.ref === data) { _dm.frame = _frameId; return _dm.map; }
  const map = new Map(); for (const l of data.logs) if (l.type === 'smoke') { const k = dayStart(l.ts); map.set(k, (map.get(k) || 0) + sticks(l)); }
  _dm = { sig, map, ref: data, frame: _frameId }; return map;
}
export function smokedOn(data, ts) { return dayMap(data).get(dayStart(ts)) || 0; }
export function spentBetween(data, from, to) { let n = 0; for (const l of data.logs) if ((l.type === 'smoke' || l.type === 'buy') && l.ts >= from && l.ts < to) n += l.cost || 0; return n; }

export function lastSmokeTs(data, now = Date.now()) {
  const start = startTs(data);
  const s = smokes(data).filter((l) => l.ts >= start && l.ts <= now);
  return Math.min(s.length ? Math.max(...s.map((l) => l.ts)) : start, now);
}
export function splitDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// ---------- plan & targets ----------
export function baseLimit(data, now = Date.now()) {
  const p = data.profile;
  if (p.goal === 'stop') return now >= startTs(data) ? 0 : p.perDay;
  const weeks = p.taperWeeks || 6;
  const week = Math.floor((now - startTs(data)) / (7 * DAY));
  return Math.max(0, Math.round(p.perDay * (1 - (week + 1) / weeks)));
}
// Dynamic target: if the user went over on 3+ of the last 7 days, ease the target so it stays achievable.
export function struggle(data, now = Date.now()) {
  let over = 0;
  for (let i = 1; i <= 7; i++) { const ts = now - i * DAY; if (ts < startTs(data)) break; if (smokedOn(data, ts) > baseLimit(data, ts)) over++; }
  return over;
}
export function dailyLimit(data, now = Date.now()) {
  const b = baseLimit(data, now);
  if (data.profile.goal === 'stop') return b;
  return struggle(data, now) >= 3 ? Math.min(data.profile.perDay, b + 1) : b;
}
export function roadmap(data) {
  const p = data.profile; const s = startTs(data);
  if (p.goal === 'stop') return [
    { when: 'Before quit day', title: 'Prepare', text: 'Tell one person, remove lighters and spare packs, plan what you will do at your riskiest times.' },
    { when: 'Quit day', title: 'Stop completely', text: 'Use SOS breathing for every craving. Log each craving you beat.', date: s },
    { when: 'Days 1–3', title: 'Hardest stretch', text: 'Cravings peak. Drink water, avoid alcohol, keep your hands busy.', date: s },
    { when: 'Week 1–2', title: 'Break the links', text: 'Change your chiya and after-meal routines. Expect sleep and mood to be up and down.', date: s + 1 * DAY },
    { when: 'Week 3–4', title: 'Getting easier', text: 'Cravings get less frequent. Watch out for overconfidence: "just one" is the biggest risk.', date: s + 14 * DAY },
    { when: 'Month 2–3', title: 'New normal', text: 'Keep logging the occasional craving and spend your savings on something you want.', date: s + 30 * DAY }
  ];
  const W = p.taperWeeks || 6;
  return Array.from({ length: W }, (_, w) => ({ when: 'Week ' + (w + 1), title: Math.max(0, Math.round(p.perDay * (1 - (w + 1) / W))) + ' a day', text: w === W - 1 ? 'Your quit week. Zero cigarettes.' : 'Daily limit for this week.', date: s + w * 7 * DAY }));
}

// ---------- clinical: Fagerström Test for Nicotine Dependence (FTND) ----------
export const FTND = [
  { q: 'How soon after waking do you smoke your first cigarette?', a: [['Within 5 minutes', 3], ['6–30 minutes', 2], ['31–60 minutes', 1], ['After 60 minutes', 0]] },
  { q: 'Is it hard to not smoke where it is forbidden (temple, hospital, bus, cinema)?', a: [['Yes', 1], ['No', 0]] },
  { q: 'Which cigarette would you hate most to give up?', a: [['The first one in the morning', 1], ['Any other', 0]] },
  { q: 'How many cigarettes a day do you smoke?', a: [['10 or fewer', 0], ['11–20', 1], ['21–30', 2], ['31 or more', 3]] },
  { q: 'Do you smoke more in the first hours after waking than the rest of the day?', a: [['Yes', 1], ['No', 0]] },
  { q: 'Do you smoke even when you are so ill you are in bed most of the day?', a: [['Yes', 1], ['No', 0]] }
];
export function ftndLevel(score) {
  if (score === null || score === undefined) return null;
  if (score <= 2) return { label: 'Very low', weeks: 4, note: 'Your body is only lightly dependent. Habits and triggers matter most, so coping plans will be your strongest tool.' };
  if (score <= 4) return { label: 'Low', weeks: 5, note: 'Mild physical dependence. A steady 5-week taper plus coping plans should work well.' };
  if (score === 5) return { label: 'Moderate', weeks: 6, note: 'Moderate dependence. Expect some withdrawal; a 6-week taper and daily SOS practice help.' };
  if (score <= 7) return { label: 'High', weeks: 8, note: 'High dependence. A slower 8-week taper is gentler. Nicotine replacement (gum or patches) can improve your chances, so talk to a doctor.' };
  return { label: 'Very high', weeks: 10, note: 'Very high dependence. Use a slow 10-week plan and please talk to a doctor about nicotine replacement or other treatment; you deserve that support.' };
}

// ---------- if-then coping plans (implementation intentions) ----------
export const PLAN_IDEAS = {
  'Stress': 'take 6 slow breaths and step outside for 2 minutes', 'Chiya break': 'hold the cup in my smoking hand and drink it somewhere new',
  'After dal bhat': 'brush my teeth or chew saunf straight away', 'Friends & gaff': 'keep a drink in my hand and tell them I’m quitting',
  'Alcohol': 'stick to one drink and keep my hands busy', 'Boredom': 'open the Breavo SOS or text a friend', 'Work break': 'take a short walk instead of going to the smoking spot',
  'Driving': 'chew gum and play music', 'Coffee': 'switch to tea for this week', 'Waking up': 'drink a glass of water and shower before anything else'
};
export const planFor = (data, trigger) => (data.plans || []).find((x) => x.trigger === trigger) || null;

// ---------- pack tracking & buying patterns ----------
export function inventory(data) {
  let bought = 0, used = 0; const buys = [];
  for (const l of data.logs) {
    if (l.type === 'buy') { bought += (l.qty || 1) * (l.packSize || 20); buys.push(l.ts); }
    else if (l.type === 'smoke' && l.source === 'pack') used += sticks(l);
  }
  const gaps = []; for (let i = 1; i < buys.length; i++) gaps.push(buys[i] - buys[i - 1]);
  const last = buys.length ? buys[buys.length - 1] : null;
  return { left: Math.max(0, bought - used), bought, used, buys: buys.length, everyDays: gaps.length ? Math.round((avg(gaps) / DAY) * 10) / 10 : null, lastBuy: last };
}

// ---------- outcome check-ins (week 1, 4, 12) ----------
export const OUTCOME_WEEKS = [1, 4, 12];
export function outcomeDue(data, now = Date.now()) {
  const done = new Set((data.outcomes || []).map((o) => o.week));
  for (const w of [...OUTCOME_WEEKS].reverse()) if (now >= startTs(data) + w * 7 * DAY && !done.has(w)) return w;
  return null;
}

// ---------- tracking stats ----------
export function stats(data, now = Date.now()) {
  const p = data.profile; const start = startTs(data);
  const days = Math.max(0, (now - start) / DAY);
  const smokedSince = smokedBetween(data, start, now + 1);
  const notSmoked = Math.max(0, Math.floor(p.perDay * days - smokedSince));
  const saved = Math.round(notSmoked * costPerCig(p));
  const beaten = cravings(data).filter((l) => l.ts >= start).length;
  const urges = beaten + smokes(data).filter((l) => l.ts >= start).length;
  const freeMs = now - lastSmokeTs(data, now);
  const perDaySaved = Math.round(p.perDay * costPerCig(p));
  const avgNow = days >= 1 ? smokedSince / days : smokedSince;
  const reduction = p.perDay ? Math.round((1 - avgNow / p.perDay) * 100) : 0;
  return { days, notSmoked, saved, beaten, urges, freeMs, perDaySaved, smokedSince, reduction, avgNow };
}
export function nextMilestone(freeMs) {
  const steps = STREAK_BADGES.map(([d, l]) => [d * DAY, l]);
  const n = steps.find(([ms]) => ms > freeMs) || steps[steps.length - 1];
  const prev = [...steps].reverse().find(([ms]) => ms <= freeMs);
  const from = prev ? prev[0] : 0;
  return { label: n[1], leftMs: Math.max(0, n[0] - freeMs), progress: Math.min(1, (freeMs - from) / (n[0] - from)) };
}
// Smoke-free runs: gaps between cigarettes (and from plan start).
export function runs(data, now = Date.now()) {
  const start = Math.min(startTs(data), now);
  const ts = smokes(data).filter((l) => l.ts >= start).map((l) => l.ts).sort((a, b) => a - b);
  const pts = [start, ...ts, now]; const out = [];
  for (let i = 1; i < pts.length; i++) out.push({ from: pts[i - 1], to: pts[i], ms: pts[i] - pts[i - 1], current: i === pts.length - 1 });
  return out;
}
export function smokeFreeDays(data, now = Date.now()) {
  let n = 0; const s = dayStart(startTs(data));
  for (let d = s; d < dayStart(now); d += DAY) if (smokedOn(data, d) === 0) n++;
  return n;
}
export function freeHoursToday(data, now = Date.now()) {
  const s = dayStart(now);
  const ts = smokes(data).filter((l) => l.ts >= s && l.ts <= now).map((l) => l.ts).sort((a, b) => a - b);
  const pts = [s, ...ts, now]; let longest = 0;
  for (let i = 1; i < pts.length; i++) longest = Math.max(longest, pts[i] - pts[i - 1]);
  return { longestH: longest / HOUR, sinceLastH: (now - (ts.length ? ts[ts.length - 1] : s)) / HOUR };
}

// ---------- intelligence engine ----------
export function heatmap(data, type = 'smoke') {
  const g = Array.from({ length: 7 }, () => new Array(24).fill(0));
  data.logs.filter((l) => l.type === type).forEach((l) => { const d = new Date(l.ts); g[d.getDay()][d.getHours()] += type === 'smoke' ? sticks(l) : 1; });
  return g;
}
export function hourHistogram(data) { const h = new Array(24).fill(0); urgeLogs(data).forEach((l) => (h[new Date(l.ts).getHours()] += 1)); return h; }
export function weekdayHistogram(data) { const h = new Array(7).fill(0); smokes(data).forEach((l) => (h[new Date(l.ts).getDay()] += sticks(l))); return h; }
export function monthHistogram(data) { const h = new Array(12).fill(0); smokes(data).forEach((l) => (h[new Date(l.ts).getMonth()] += sticks(l))); return h; }
export function patterns(data) {
  const s = smokes(data); if (s.length < 3) return null;
  const h = new Array(24).fill(0); s.forEach((l) => (h[new Date(l.ts).getHours()] += sticks(l)));
  const peakHour = h.indexOf(Math.max(...h));
  const w = weekdayHistogram(data); const peakDay = w.indexOf(Math.max(...w));
  // Busiest 3-hour window
  let best = 0, bi = 0; for (let i = 0; i < 24; i++) { const v = h[i] + h[(i + 1) % 24] + h[(i + 2) % 24]; if (v > best) { best = v; bi = i; } }
  const total = sum(h);
  return { peakHour, peakDay, window: [bi, (bi + 3) % 24], windowShare: total ? Math.round((best / total) * 100) : 0 };
}
export function triggerCounts(data, type, from = 0, to = Infinity) {
  const counts = {};
  urgeLogs(data).filter((l) => (!type || l.type === type) && l.ts >= from && l.ts < to).forEach((l) => (l.triggers || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
  const total = sum(Object.values(counts));
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n, pct: total ? Math.round((n / total) * 100) : 0 }));
}
export function intervals(data, from = 0) {
  const ts = smokes(data).filter((l) => l.ts >= from).map((l) => l.ts).sort((a, b) => a - b);
  const gaps = [];
  for (let i = 1; i < ts.length; i++) if (dayKey(ts[i]) === dayKey(ts[i - 1])) gaps.push(ts[i] - ts[i - 1]);
  const fast = gaps.filter((g) => g < 30 * MIN).length;
  return { avgMin: gaps.length ? Math.round(avg(gaps) / MIN) : null, shortestMin: gaps.length ? Math.round(Math.min(...gaps) / MIN) : null, fast, count: gaps.length };
}
// Smoking velocity: cigarettes in the last 2 hours compared with your normal 2-hour rate.
export function velocity(data, now = Date.now()) {
  const recent = smokedBetween(data, now - 2 * HOUR, now + 1);
  const days = Math.max(1, Math.min(30, (now - startTs(data)) / DAY));
  const normal = (smokedBetween(data, now - days * DAY, now + 1) / (days * 16)) * 2; // over ~16 waking hours
  return { recent, normal: Math.round(normal * 10) / 10, high: recent >= 3 && recent > normal * 2 };
}
export function firstCigarette(data, days = 14, now = Date.now()) {
  const wake = data.profile.wakeHour ?? 7; const out = [];
  for (let i = 0; i < days; i++) {
    const s = dayStart(now - i * DAY);
    const first = smokes(data).filter((l) => l.ts >= s && l.ts < s + DAY).map((l) => l.ts).sort((a, b) => a - b)[0];
    if (first) out.push(Math.max(0, (first - (s + wake * HOUR)) / MIN));
  }
  return { avgMin: out.length ? Math.round(avg(out)) : null, days: out.length, within30: out.filter((m) => m <= 30).length };
}
export function consistency(data, days = 14, now = Date.now()) {
  let ok = 0, n = 0;
  for (let i = 1; i <= days; i++) { const ts = now - i * DAY; if (ts < startTs(data)) break; n++; if (smokedOn(data, ts) <= baseLimit(data, ts)) ok++; }
  return n ? Math.round((ok / n) * 100) : null;
}
export function weekCompare(data, now = Date.now()) {
  const a = now - 7 * DAY, b = now - 14 * DAY;
  const m = (f, t) => ({
    smoked: smokedBetween(data, f, t), spent: spentBetween(data, f, t),
    beaten: cravings(data).filter((l) => l.ts >= f && l.ts < t).length,
    topTrigger: (triggerCounts(data, 'smoke', f, t)[0] || {}).name || '—'
  });
  const cur = m(a, now + 1), prev = m(b, a);
  const change = prev.smoked ? Math.round(((cur.smoked - prev.smoked) / prev.smoked) * 100) : null;
  return { cur, prev, change };
}
export function riskAlert(data, now = Date.now()) {
  const w = weekCompare(data, now); const v = velocity(data, now);
  if (v.high) return { level: 'high', text: `You've had ${v.recent} cigarettes in the last 2 hours, faster than usual. Try a 10-minute delay before the next one.` };
  if (w.change !== null && w.change >= 20 && w.cur.smoked >= 5) return { level: 'warn', text: `You smoked ${w.change}% more this week than last week. Let's look at what changed.` };
  const today = smokedOn(data, now), lim = dailyLimit(data, now);
  if (data.profile.goal === 'cut' && today > lim) return { level: 'warn', text: `You're ${today - lim} over today's limit of ${lim}. Tomorrow is a fresh start.` };
  return null;
}
export function forecast(data, now = Date.now()) {
  if (urgeLogs(data).length < 3) return null;
  const h = hourHistogram(data); const max = Math.max(...h); if (max < 2) return null;
  const top0 = new Date(now); top0.setMinutes(0, 0, 0);
  for (let i = 0; i < 24; i++) {
    const hour = (new Date(now).getHours() + i) % 24;
    if (h[hour] >= Math.max(2, max * 0.6)) {
      const top = triggerCounts(data)[0];
      return { hour, inMin: i === 0 ? 0 : Math.round((top0.getTime() + i * HOUR - now) / MIN), trigger: top ? top.name : null };
    }
  }
  return null;
}
export function riskHours(data, n = 3) {
  const h = hourHistogram(data); const max = Math.max(...h);
  if (max < 2) return [];
  return h.map((v, i) => [i, v]).filter(([, v]) => v >= Math.max(2, max * 0.5)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([i]) => i);
}
export function pattern(data) {
  const s = smokes(data); if (s.length < 3) return null;
  const t = triggerCounts(data, 'smoke')[0]; if (!t) return null;
  return { trigger: t.name, share: Math.round((s.filter((l) => (l.triggers || []).includes(t.name)).length / s.length) * 100) };
}
export function correlation(data, key, values) {
  return values.map((v) => {
    const logs = urgeLogs(data).filter((l) => (key === 'trigger' ? (l.triggers || []).includes(v) : l[key] === v));
    const sm = logs.filter((l) => l.type === 'smoke').length, cr = logs.filter((l) => l.type === 'craving').length;
    return { value: v, smoked: sm, resisted: cr, resistRate: sm + cr ? Math.round((cr / (sm + cr)) * 100) : null, intensity: logs.length ? Math.round(avg(logs.map((l) => l.intensity || 0)) * 10) / 10 : null };
  }).filter((r) => r.smoked + r.resisted > 0);
}
export function stressLink(data) {
  const stressed = (l) => (l.triggers || []).includes('Stress') || l.mood === 'Anxious' || l.mood === 'Low';
  const all = urgeLogs(data); const a = all.filter(stressed), b = all.filter((l) => !stressed(l));
  const rate = (arr) => (arr.length ? Math.round((arr.filter((l) => l.type === 'smoke').length / arr.length) * 100) : null);
  return { stressedRate: rate(a), calmRate: rate(b), n: all.length };
}
export function anomalies(data, now = Date.now()) {
  const days = []; for (let i = 0; i < 30; i++) { const ts = dayStart(now - i * DAY); days.push({ ts, spent: spentBetween(data, ts, ts + DAY), smoked: smokedOn(data, ts) }); }
  const base = avg(days.filter((d) => d.smoked > 0).map((d) => d.spent));
  return days.filter((d) => base > 0 && d.spent > base * 2 && d.spent > 0).map((d) => ({ ...d, times: Math.round((d.spent / base) * 10) / 10 }));
}

// ---------- financial engine ----------
export function finance(data, now = Date.now()) {
  const p = data.profile; const cpc = costPerCig(p); const st = stats(data, now);
  const spend = (ms) => spentBetween(data, now - ms, now + 1);
  const logged = spentBetween(data, 0, now + 1);
  const lifetimeBefore = (p.yearsSmoked || 0) * 365 * p.perDay * cpc;
  const sessions = smokes(data).filter((l) => l.cost > 0);
  const avgDaily = st.days >= 1 ? spentBetween(data, startTs(data), now + 1) / st.days : p.perDay * cpc;
  const futureYear = (st.days >= 3 ? avgDaily : p.perDay * cpc) * 365;
  const inf = (p.inflation || 0) / 100;
  const project = (years, perYear) => { let t = 0; for (let y = 0; y < years; y++) t += perYear * Math.pow(1 + inf, y); return t; };
  const sinceQuit = (st.freeMs / DAY) * p.perDay * cpc;
  const hist = (p.priceHistory || []).filter((h) => h.brand === p.brand);
  const priceChange = hist.length >= 2 ? Math.round(((hist[hist.length - 1].price - hist[0].price) / hist[0].price) * 100) : null;
  return {
    cpc, packPrice: packPrice(p), lifetime: lifetimeBefore + logged, lifetimeBefore, logged,
    day: spend(DAY), week: spend(7 * DAY), month: spend(30 * DAY), year: spend(365 * DAY),
    perSession: sessions.length ? avg(sessions.map((l) => l.cost)) : null,
    saved: st.saved, sinceQuit, avgDaily, futureYear,
    proj5: project(5, p.perDay * cpc * 365), proj10: project(10, p.perDay * cpc * 365),
    projNow5: project(5, futureYear), projNow10: project(10, futureYear),
    virtual: Math.max(0, st.saved - (data.transferred || 0)), priceChange, priceHistory: hist
  };
}
// What-if simulator / digital twin projection.
export function simulate({ perDay, target, startInDays = 0, taperWeeks = 0, cpc, months = 12, inflation = 0 }) {
  const days = Math.round(months * 30.4); let smoked = 0, baseline = 0, spent = 0, base$ = 0; const series = [];
  for (let d = 0; d < days; d++) {
    const f = Math.pow(1 + inflation / 100, d / 365);
    let rate = perDay;
    if (d >= startInDays) {
      const t = d - startInDays;
      rate = taperWeeks > 0 ? Math.max(target, perDay - ((perDay - target) * Math.min(1, (t + 1) / (taperWeeks * 7)))) : target;
    }
    smoked += rate; baseline += perDay; spent += rate * cpc * f; base$ += perDay * cpc * f;
    if (d % 7 === 0) series.push(Math.round(rate * 10) / 10);
  }
  return { smoked: Math.round(smoked), avoided: Math.round(baseline - smoked), spent, saved: base$ - spent, series };
}
export function twin(data) {
  // A behavioural model: expected cigarettes per hour on this weekday, from the last 28 days.
  const now = Date.now(); const from = now - 28 * DAY;
  const wd = new Date(now + DAY).getDay(); const h = new Array(24).fill(0); let n = 0;
  for (let s = dayStart(from); s < dayStart(now); s += DAY) {
    if (new Date(s).getDay() !== wd || s + DAY <= startTs(data)) continue; n++;
    smokes(data).filter((l) => l.ts >= s && l.ts < s + DAY).forEach((l) => (h[new Date(l.ts).getHours()] += sticks(l)));
  }
  if (!n) { // fall back to all days
    let days = 0;
    for (let s = dayStart(from); s < dayStart(now); s += DAY) { if (s + DAY <= startTs(data)) continue; days++; smokes(data).filter((l) => l.ts >= s && l.ts < s + DAY).forEach((l) => (h[new Date(l.ts).getHours()] += sticks(l))); }
    n = days;
  }
  const exp = h.map((v) => (n ? v / n : 0));
  const total = sum(exp); const peak = exp.indexOf(Math.max(...exp));
  return { weekday: wd, hours: exp, total: Math.round(total * 10) / 10, peak, samples: n, withoutPeak: Math.round((total - exp[peak] - exp[(peak + 1) % 24]) * 10) / 10 };
}

// ---------- gamification engine ----------
export function xp(data, now = Date.now()) {
  const st = stats(data, now);
  const parts = {
    logs: urgeLogs(data).length * 10, cravings: cravings(data).length * 25,
    smokeFree: Math.min(2000, Math.floor(sum(runs(data, now).map((r) => r.ms)) / HOUR) * 2),
    challenges: Object.keys(data.challengesDone || {}).length * 50,
    journal: data.journal.length * 15, breathing: data.breathing.length * 10,
    reduction: Math.max(0, st.notSmoked) * 3,
    games: Math.min(500, ((data.games && data.games.plays) || 0) * 5)
  };
  for (const k of Object.keys(parts)) parts[k] = Math.max(0, parts[k] || 0);
  const total = sum(Object.values(parts));
  const level = Math.floor(Math.sqrt(total / 120)) + 1;
  const cur = 120 * Math.pow(level - 1, 2), next = 120 * Math.pow(level, 2);
  return { total, level, progress: (total - cur) / (next - cur), toNext: next - total, parts };
}
const seeded = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
export function challenges(data, now = Date.now()) {
  const today = ymd(now); const d0 = dayStart(now);
  const wkStart = d0 - ((new Date(now).getDay() + 6) % 7) * DAY; const wk = ymd(wkStart);
  const mo = ymd(now).slice(0, 7); const moStart = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), 1).getTime();
  const crav = (f) => cravings(data).filter((l) => l.ts >= f).length;
  const br = (f) => data.breathing.filter((b) => b.ts >= f).length;
  const first = firstCigToday(data, now);
  const daily = [
    { id: 'd-crave2', title: 'Beat 2 cravings today', done: crav(d0) >= 2, xp: 50 },
    { id: 'd-breathe', title: 'Do one breathing session', done: br(d0) >= 1, xp: 50 },
    { id: 'd-limit', title: 'Stay within today’s limit', done: now - d0 > 20 * HOUR && smokedOn(data, now) <= dailyLimit(data, now), xp: 50, manual: true },
    { id: 'd-delay', title: 'Delay your first cigarette by 1 hour', done: first !== null ? first >= 60 : false, xp: 50 },
    { id: 'd-journal', title: 'Fill in your daily check-in', done: data.journal.some((j) => j.date === today), xp: 50 },
    { id: 'd-free4', title: 'Go 4 hours without smoking', done: freeHoursToday(data, now).longestH >= 4, xp: 50 }
  ];
  const pick = seeded(today) % daily.length;
  const todays = [daily[pick], daily[(pick + 2) % daily.length], daily[(pick + 4) % daily.length]];
  const weekly = [
    { id: 'w-crave10', title: 'Beat 10 cravings this week', done: crav(wkStart) >= 10, xp: 50 },
    { id: 'w-breathe5', title: '5 breathing sessions this week', done: br(wkStart) >= 5, xp: 50 },
    { id: 'w-less', title: 'Smoke less than last week', done: weekCompare(data, now).change !== null && weekCompare(data, now).change < 0, xp: 50 }
  ];
  const monthly = [
    { id: 'm-free3', title: '3 smoke-free days this month', done: countFreeDaysSince(data, moStart, now) >= 3, xp: 50 },
    { id: 'm-save', title: 'Save ' + money(costPerCig(data.profile) * data.profile.perDay * 10) + ' this month', done: stats(data, now).saved >= costPerCig(data.profile) * data.profile.perDay * 10, xp: 50 }
  ];
  const tag = (arr, period) => arr.map((c) => ({ ...c, key: c.id + ':' + period, claimed: !!(data.challengesDone || {})[c.id + ':' + period] }));
  return { daily: tag(todays, today), weekly: tag(weekly, wk), monthly: tag(monthly, mo) };
}
function countFreeDaysSince(data, from, now) { let n = 0; for (let d = dayStart(Math.max(from, startTs(data))); d < dayStart(now); d += DAY) if (smokedOn(data, d) === 0) n++; return n; }
export function firstCigToday(data, now = Date.now()) {
  const s = dayStart(now); const wake = s + (data.profile.wakeHour ?? 7) * HOUR;
  const f = smokes(data).filter((l) => l.ts >= s).map((l) => l.ts).sort((a, b) => a - b)[0];
  if (!f) return now - wake >= HOUR ? 60 : null;
  return Math.round((f - wake) / MIN);
}
export function badges(data, now = Date.now()) {
  const st = stats(data, now); const longest = Math.max(0, ...runs(data, now).map((r) => r.ms)) / DAY;
  const f = finance(data, now); const lv = xp(data, now).level;
  const comeback = smokes(data).some((s) => cravings(data).some((c) => c.ts > s.ts && c.ts - s.ts < DAY));
  const list = [
    ...STREAK_BADGES.map(([d, l]) => ({ id: 'streak-' + d, name: l + ' smoke-free', got: longest >= d, group: 'Streaks' })),
    ...MONEY_MILESTONES.map((m) => ({ id: 'money-' + m, name: money(m) + ' saved', got: f.saved >= m, group: 'Money' })),
    ...[10, 50, 100, 500].map((n) => ({ id: 'crave-' + n, name: n + ' cravings beaten', got: st.beaten >= n, group: 'Cravings' })),
    ...[100, 500, 1000, 5000].map((n) => ({ id: 'avoid-' + n, name: n + ' cigarettes avoided', got: st.notSmoked >= n, group: 'Avoided' })),
    { id: 'first-log', name: 'First log', got: data.logs.length > 0, group: 'Journey' },
    { id: 'breath-10', name: '10 breathing sessions', got: data.breathing.length >= 10, group: 'Journey' },
    { id: 'journal-7', name: '7 check-ins', got: data.journal.length >= 7, group: 'Journey' },
    { id: 'comeback', name: 'Comeback: beat a craving within a day of a slip', got: comeback, group: 'Journey' },
    { id: 'level-5', name: 'Reached level 5', got: lv >= 5, group: 'Journey' }
  ];
  return list;
}
export function bests(data, now = Date.now()) {
  const longest = Math.max(0, ...runs(data, now).map((r) => r.ms));
  const beatenBy = new Map(); for (const l of data.logs) if (l.type === 'craving') { const k = dayStart(l.ts); beatenBy.set(k, (beatenBy.get(k) || 0) + 1); }
  const s = startTs(data); let lowest = null, mostBeaten = 0;
  for (let d = dayStart(s); d < dayStart(now); d += DAY) {
    const v = smokedOn(data, d); lowest = lowest === null ? v : Math.min(lowest, v);
    mostBeaten = Math.max(mostBeaten, beatenBy.get(d) || 0);
  }
  return { longest, lowest, mostBeaten, freeDays: smokeFreeDays(data, now) };
}
export function garden(data, now = Date.now()) {
  // One plant per smoke-free day (max 24 shown); current run grows the newest plant.
  const free = smokeFreeDays(data, now); const cur = stats(data, now).freeMs / DAY;
  return { plants: Math.min(24, free), growing: Math.min(1, cur < 1 ? cur : cur % 1), free };
}
export function calendar(data, year, month) {
  const first = new Date(year, month, 1); const days = new Date(year, month + 1, 0).getDate();
  const out = [];
  for (let i = 1; i <= days; i++) {
    const ts = new Date(year, month, i).getTime();
    const before = ts + DAY <= startTs(data), future = ts > Date.now();
    const v = smokedOn(data, ts); const lim = baseLimit(data, ts);
    out.push({ day: i, ts, state: future || before ? 'none' : v === 0 ? 'free' : v <= lim ? 'ok' : 'over', v });
  }
  return { offset: (first.getDay() + 6) % 7, days: out };
}
export function passport(data, now = Date.now()) {
  const r = runs(data, now).filter((x) => x.ms >= DAY || x.current);
  const b = badges(data, now).filter((x) => x.got);
  return { start: startTs(data), attempts: r, badges: b, logs: data.logs.length };
}

// ---------- formatting ----------
export function fmtHour(h) { const am = h < 12; const v = h % 12 || 12; return v + (am ? ' am' : ' pm'); }
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function last7(data, now = Date.now()) {
  const out = [];
  for (let i = 6; i >= 0; i--) { const ts = now - i * DAY; out.push({ ts, label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][new Date(ts).getDay()], v: smokedOn(data, ts) }); }
  return out;
}
export function lastWeeks(data, n = 7, now = Date.now()) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const end = now - i * 7 * DAY, begin = end - 7 * DAY; out.push({ label: 'W' + (n - i), v: Math.round((smokedBetween(data, begin, end) / 7) * 10) / 10 }); }
  return out;
}
export function series(data, from, to) {
  const days = Math.max(1, Math.round((to - from) / DAY)); const out = [];
  const step = days > 60 ? 30 : days > 14 ? 7 : 1;
  for (let d = dayStart(from); d < to; d += step * DAY) out.push({ ts: d, label: step === 30 ? new Date(d).toLocaleString('en', { month: 'short' }) : step === 7 ? 'W' + (out.length + 1) : new Date(d).getDate(), v: Math.round((smokedBetween(data, d, Math.min(to, d + step * DAY)) / step) * 10) / 10 });
  return out;
}

// ---------- per-render memo ----------
// Heavy engines are computed once per screen render instead of several times.
const _memo = new Map();
export function frame() { _memo.clear(); _frameId++; }
function memo(name, fn) {
  return (data, ...args) => {
    const key = name + '|' + args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : a)).join('|');
    if (_memo.has(key)) return _memo.get(key);
    const v = fn(data, ...args); _memo.set(key, v); return v;
  };
}
runs = memo('runs', runs); xp = memo('xp', xp); badges = memo('badges', badges); bests = memo('bests', bests);
finance = memo('finance', finance); weekCompare = memo('weekCompare', weekCompare); smokeFreeDays = memo('smokeFreeDays', smokeFreeDays);
challenges = memo('challenges', challenges); patterns = memo('patterns', patterns); consistency = memo('consistency', consistency);
