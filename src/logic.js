// Pure functions: stats, patterns, forecasts. Everything is computed on the device from the user's own logs.

export const BRANDS = [
  { id: 'surya-red', name: 'Surya Red', sub: 'Filter Kings', color: '#C8202F', ring: '#F0646E', solid: '#B91C2C' },
  { id: 'surya-blue', name: 'Surya Blue', sub: 'Lights', color: '#1F4E9C', ring: '#7DA6F0', solid: '#1F4E9C' },
  { id: 'shikhar-ice', name: 'Shikhar Ice', sub: 'Menthol', color: '#138A7E', ring: '#3FC7B5', solid: '#0F766B' },
  { id: 'surya-24', name: 'Surya 24 Carat', sub: 'Premium', color: '#9C7430', ring: '#E2B560', solid: '#8A6420' },
  { id: 'khukri', name: 'Khukri', sub: 'Regular', color: '#6B3E26', ring: '#D99A6C', solid: '#7A4526' },
  { id: 'other', name: 'Other brand', sub: 'Any brand', color: '#15201A', ring: '#7FD1AE', solid: '#1E6B57' }
];
export const brandOf = (id) => BRANDS.find((b) => b.id === id) || BRANDS[2];

export const TRIGGERS = ['Stress', 'Chiya break', 'After dal bhat', 'Friends & gaff', 'Alcohol', 'Boredom', 'Work break', 'Driving'];
export const MOODS = [['Calm', '#1E6B57'], ['Okay', '#7FA88F'], ['Bored', '#B8B29A'], ['Anxious', '#E3A04E'], ['Low', '#C9613D']];

export const MILESTONES = [
  [20 * 60e3, '20 minutes', 'Heart rate and blood pressure drop'],
  [12 * 3600e3, '12 hours', 'Carbon monoxide in your blood back to normal'],
  [48 * 3600e3, '48 hours', 'Taste and smell start to come back'],
  [72 * 3600e3, '72 hours', 'Breathing feels easier'],
  [14 * 86400e3, '2 weeks', 'Circulation and lung function improve'],
  [30 * 86400e3, '1 month', 'Less coughing and shortness of breath'],
  [365 * 86400e3, '1 year', 'Heart disease risk about half a smoker’s'],
  [5 * 365 * 86400e3, '5 years', 'Stroke risk keeps falling'],
  [10 * 365 * 86400e3, '10 years', 'Lung cancer risk about half a smoker’s']
];

export const STREAK_BADGES = [[1, '24 hours'], [3, '3 days'], [7, '1 week'], [14, '2 weeks'], [30, '1 month'], [90, '3 months'], [365, '1 year']];

export const SAVINGS_GOALS = [
  { name: 'New earbuds', price: 3500 },
  { name: 'Trek to Poon Hill', price: 15000 },
  { name: 'Dashain gifts for family', price: 10000 }
];

export function packPrice(p) {
  const v = Number(p.prices[p.brand]);
  return v > 0 ? v : 350;
}
export const costPerCig = (p) => packPrice(p) / 20;

export function startTs(data) {
  return data.profile.startDate ? new Date(data.profile.startDate).getTime() : Date.now();
}

export function smokes(data) { return data.logs.filter((l) => l.type === 'smoke'); }
export function cravings(data) { return data.logs.filter((l) => l.type === 'craving'); }
const sticks = (l) => (l.unit === 'pack' ? l.qty * 20 : l.qty || 1);

// When did the current smoke-free run begin?
export function lastSmokeTs(data, now = Date.now()) {
  const start = startTs(data);
  const s = smokes(data).filter((l) => l.ts >= start);
  const last = s.length ? Math.max(...s.map((l) => l.ts)) : start;
  return Math.min(last, now);
}

export function splitDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// The plan's daily limit (cut-down plans taper to zero over 6 weeks).
export function dailyLimit(data, now = Date.now()) {
  const p = data.profile;
  if (p.goal === 'stop') return 0;
  const week = Math.floor((now - startTs(data)) / (7 * 86400e3));
  return Math.max(0, Math.round(p.perDay * (1 - (week + 1) / 6)));
}

const dayKey = (ts) => { const d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };

export function smokedOn(data, ts) {
  const k = dayKey(ts);
  return smokes(data).filter((l) => dayKey(l.ts) === k).reduce((a, l) => a + sticks(l), 0);
}

export function stats(data, now = Date.now()) {
  const p = data.profile;
  const start = startTs(data);
  const days = Math.max(0, (now - start) / 86400e3);
  const smokedSince = smokes(data).filter((l) => l.ts >= start).reduce((a, l) => a + sticks(l), 0);
  const expected = p.perDay * days;
  const notSmoked = Math.max(0, Math.floor(expected - smokedSince));
  const saved = Math.round(notSmoked * costPerCig(p));
  const beaten = cravings(data).filter((l) => l.ts >= start).length;
  const urges = beaten + smokes(data).filter((l) => l.ts >= start).length;
  const freeMs = now - lastSmokeTs(data, now);
  const perDaySaved = Math.round(p.perDay * costPerCig(p));
  const avgNow = days >= 1 ? smokedSince / days : smokedSince;
  const reduction = p.perDay ? Math.round((1 - avgNow / p.perDay) * 100) : 0;
  return { days, notSmoked, saved, beaten, urges, freeMs, perDaySaved, smokedSince, reduction };
}

export function nextMilestone(freeMs) {
  const steps = [[86400e3, '24 hours'], [3 * 86400e3, '3 days'], [7 * 86400e3, '1 week'], [14 * 86400e3, '2 weeks'], [30 * 86400e3, '1 month'], [90 * 86400e3, '3 months'], [365 * 86400e3, '1 year']];
  const n = steps.find(([ms]) => ms > freeMs) || steps[steps.length - 1];
  const prev = [...steps].reverse().find(([ms]) => ms <= freeMs);
  const from = prev ? prev[0] : 0;
  return { label: n[1], leftMs: Math.max(0, n[0] - freeMs), progress: Math.min(1, (freeMs - from) / (n[0] - from)) };
}

export function triggerCounts(data, type) {
  const counts = {};
  data.logs.filter((l) => !type || l.type === type).forEach((l) => (l.triggers || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n, pct: total ? Math.round((n / total) * 100) : 0 }));
}

export function hourHistogram(data) {
  const h = new Array(24).fill(0);
  data.logs.forEach((l) => (h[new Date(l.ts).getHours()] += 1));
  return h;
}

// Find the user's riskiest hour and say how far away it is.
export function forecast(data, now = Date.now()) {
  if (data.logs.length < 3) return null;
  const h = hourHistogram(data);
  const max = Math.max(...h);
  if (max < 2) return null;
  const top0 = new Date(now); top0.setMinutes(0, 0, 0);
  let best = null;
  for (let i = 0; i < 24; i++) {
    const hour = (new Date(now).getHours() + i) % 24;
    if (h[hour] >= Math.max(2, max * 0.6)) {
      best = { hour, inMin: i === 0 ? 0 : Math.round((top0.getTime() + i * 3600e3 - now) / 60e3) };
      break;
    }
  }
  const top = triggerCounts(data)[0];
  return best ? { ...best, trigger: top ? top.name : null } : null;
}

export function pattern(data) {
  const s = smokes(data);
  if (s.length < 3) return null;
  const t = triggerCounts(data, 'smoke')[0];
  if (!t) return null;
  const share = Math.round((s.filter((l) => (l.triggers || []).includes(t.name)).length / s.length) * 100);
  return { trigger: t.name, share };
}

export function fmtHour(h) {
  const am = h < 12; const v = h % 12 || 12;
  return v + (am ? ' am' : ' pm');
}

export const rs = (n) => 'Rs ' + Math.round(n).toLocaleString('en-IN');

export function last7(data, now = Date.now()) {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const ts = now - i * 86400e3;
    out.push({ ts, label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][new Date(ts).getDay()], v: smokedOn(data, ts) });
  }
  return out;
}

export function lastWeeks(data, n = 7, now = Date.now()) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const end = now - i * 7 * 86400e3, begin = end - 7 * 86400e3;
    const v = smokes(data).filter((l) => l.ts > begin && l.ts <= end).reduce((a, l) => a + sticks(l), 0);
    out.push({ label: 'W' + (n - i), v: Math.round((v / 7) * 10) / 10 });
  }
  return out;
}

// Offline coach: rule-based replies built from the user's own data.
export function coachReply(text, data) {
  const t = text.toLowerCase();
  const st = stats(data);
  const top = triggerCounts(data)[0];
  const why = data.profile.why;
  if (/slip|smoked|relapse|failed|piye|pie/.test(t)) return 'One slip is not starting over. You have still saved ' + rs(st.saved) + '. What was happening just before? Tap "I slipped" and we will adjust your plan.';
  if (/crav|want|urge|need one|tal/.test(t)) return 'Cravings peak and pass within a few minutes. Start the SOS breathing above with me' + (why ? '. Remember: "' + why + '"' : '.') ;
  if (/stress|work|tension/.test(t)) return 'Stress is real. Try 4 slow breaths, then a short walk or a glass of cold water. You have beaten ' + st.beaten + ' cravings so far.';
  if (/chiya|tea|coffee/.test(t)) return 'Chiya and a cigarette often go together. Try holding the cup in your smoking hand, or switch to a new spot for your chiya this week.';
  if (/friend|gaff|party|alcohol|drink/.test(t)) return 'Social moments are hard. Tell one friend you are quitting, and keep something in your hands, like a drink or phone.';
  if (/money|save|paisa|rs/.test(t)) return 'You have saved ' + rs(st.saved) + ' so far, about ' + rs(st.perDaySaved) + ' every smoke-free day. Check Savings goals to put it toward something.';
  if (/thank|dhanyabad|ok|good/.test(t)) return 'I am proud of you. Keep logging, every log makes my advice sharper.';
  return 'I hear you.' + (top ? ' Your top trigger is ' + top.name.toLowerCase() + '.' : '') + ' Want to try one minute of breathing, or should I give you a distraction?';
}
