// Breavo offline AI coach: natural-language logging, personalised coaching, reports and memory.
// Runs entirely on the phone. Swap `reply()` for an LLM call later if you add a backend.
import * as L from './logic.js';

const NUM_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, couple: 2, few: 3, ek: 1, dui: 2, tin: 3, char: 4, panch: 5, 'एक': 1, 'दुई': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5 };
const NE_DIGITS = { '०': 0, '१': 1, '२': 2, '३': 3, '४': 4, '५': 5, '६': 6, '७': 7, '८': 8, '९': 9 };
const TRIGGER_WORDS = [
  [/chiya|tea|चिया/, 'Chiya break'], [/coffee|कफी/, 'Coffee'], [/stress|tension|pressure|angry|तनाव/, 'Stress'],
  [/friend|gaff|guff|party|साथी|गफ/, 'Friends & gaff'], [/alcohol|beer|drink|raksi|wine|whisky|रक्सी|बियर/, 'Alcohol'],
  [/bored|boring|nothing to do|दिक्क/, 'Boredom'], [/driv|bike|scooter|bus|traffic/, 'Driving'],
  [/lunch|dinner|breakfast|dal ?bhat|meal|khana|खाना|भात/, 'After dal bhat'], [/woke|waking|wake up|morning cig/, 'Waking up'], [/break|office|work/, 'Work break']
];
const PLACE_WORDS = [[/home|ghar|घर/, 'Home'], [/office|work/, 'Work'], [/tea shop|chiya pasal/, 'Tea shop'], [/outside|street|road/, 'Outside'], [/car|bike|bus|vehicle/, 'Vehicle']];

export function parseLog(text, now = Date.now()) {
  const raw = text.trim(); let t = raw.toLowerCase().replace(/[०-९]/g, (d) => NE_DIGITS[d]);
  if (/\b(bought|buy|purchased|kine|kinen|kinyo)\b|किनें|किने/.test(t) && /\bpack(et)?s?\b|\bbox(es)?\b|प्याकेट|पाकेट/.test(t)) {
    const mm = t.match(/(\d+)/); return { type: 'buy', qty: mm ? Math.max(1, Math.min(20, +mm[1])) : /\btwo\b|dui/.test(t) ? 2 : 1, triggers: [], ts: now, note: raw.slice(0, 200), via: 'coach' };
  }
  const smokeWord = /\b(smoked|smoke|had|lit|light(ed)? up|puffed|took)\b|पिएँ|पिए|खाएँ|चुरोट|cigarette|cig|sutta|churot|pie\b|piye/.test(t);
  const cravingWord = /crav|urge|resist|didn'?t smoke|did not smoke|skipped|beat (a|the|my)|तलतल|मन लाग/.test(t);
  if (!smokeWord && !cravingWord) return null;
  if (/\?$/.test(raw) || /^(how|what|why|should|can|will|is|do)\b/.test(t)) return null;
  const type = cravingWord && !/\b(smoked|had|lit)\b/.test(t) ? 'craving' : 'smoke';
  let qty = 1;
  const m = t.match(/(\d+)\s*(cig|cigarette|stick|sutta|churot|चुरोट|pack|packet|ota|वटा)/) || t.match(/(?<!at\s)\b(\d+)\b(?!\s*(am|pm|:|min|minute|hour|hr))/);
  if (m) qty = Math.max(1, Math.min(40, parseInt(m[1], 10)));
  else for (const [w, n] of Object.entries(NUM_WORDS)) if (new RegExp('(^|\\s)' + w + '(\\s|$)').test(t)) { qty = n; break; }
  const unit = /\b(pack|packet|पाकेट|प्याकेट)\b/.test(t) ? 'pack' : 'khulla';
  const triggers = TRIGGER_WORDS.filter(([re]) => re.test(t)).map(([, n]) => n);
  const place = (PLACE_WORDS.find(([re]) => re.test(t)) || [])[1] || null;
  const mood = /stress|anxious|tense|worried|तनाव/.test(t) ? 'Anxious' : /sad|low|down|upset/.test(t) ? 'Low' : /bored/.test(t) ? 'Bored' : /calm|relaxed|happy/.test(t) ? 'Calm' : 'Okay';
  // When?
  let ts = now; const d = new Date(now);
  const at = t.match(/\bat (\d{1,2})(?::(\d{2}))?\s*(am|pm)?/) || t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
  const ago = t.match(/(\d+|an|a|one|two)\s*(min|minute|hour|hr)s?\s*ago/);
  if (ago) { const n = isNaN(+ago[1]) ? NUM_WORDS[ago[1]] || 1 : +ago[1]; ts = now - n * (/h/.test(ago[2]) ? L.HOUR : L.MIN); }
  else if (at) { let h = +at[1]; const mm = +(at[2] || 0); if (at[3] === 'pm' && h < 12) h += 12; if (at[3] === 'am' && h === 12) h = 0; d.setHours(h, mm, 0, 0); ts = d.getTime(); }
  else if (/after lunch|lunch/.test(t)) { d.setHours(13, 30, 0, 0); ts = d.getTime(); }
  else if (/after dinner|dinner|tonight/.test(t)) { d.setHours(20, 0, 0, 0); ts = d.getTime(); }
  else if (/this morning|morning|बिहान/.test(t)) { d.setHours(8, 0, 0, 0); ts = d.getTime(); }
  else if (/afternoon|दिउँसो/.test(t)) { d.setHours(15, 0, 0, 0); ts = d.getTime(); }
  else if (/evening|साँझ/.test(t)) { d.setHours(18, 30, 0, 0); ts = d.getTime(); }
  if (/yesterday|हिजो/.test(t)) ts -= L.DAY;
  if (ts > now) ts -= L.DAY;
  return { type, qty: type === 'smoke' ? qty : 0, unit, triggers, place, mood, ts, intensity: 6, note: raw.slice(0, 200), via: 'coach' };
}

export function describeLog(l) {
  if (l.type === 'buy') return `Logged ${l.qty} pack${l.qty > 1 ? 's' : ''} bought (${L.money(l.cost)}). Cigarettes you smoke from it won't be charged twice.`;
  const when = new Date(l.ts).toLocaleString([], { weekday: L.dayKey(l.ts) === L.dayKey(Date.now()) ? undefined : 'short', hour: 'numeric', minute: '2-digit' });
  if (l.type === 'craving') return `Logged a craving you beat at ${when}` + (l.triggers.length ? ` (${l.triggers.join(', ').toLowerCase()})` : '') + '. Nice work.';
  const what = l.unit === 'pack' ? `${l.qty} pack${l.qty > 1 ? 's' : ''}` : `${l.qty} cigarette${l.qty > 1 ? 's' : ''}`;
  return `Logged ${what} at ${when}` + (l.triggers.length ? `, trigger: ${l.triggers.join(', ').toLowerCase()}` : '') + '. No judgement. Every log makes your plan smarter.';
}

// ---------- personalised analysis ----------
export function recommendations(data) {
  const out = []; const p = data.profile;
  const pat = L.patterns(data); const trig = L.triggerCounts(data, 'smoke')[0];
  const fc = L.firstCigarette(data); const iv = L.intervals(data, Date.now() - 14 * L.DAY);
  const sl = L.stressLink(data); const cons = L.consistency(data); const st = L.stats(data);
  if (pat) out.push(`Your riskiest window is ${L.fmtHour(pat.window[0])}–${L.fmtHour(pat.window[1])} (${pat.windowShare}% of cigarettes). Plan a walk, call or snack for that time.`);
  if (trig) out.push(`“${trig.name}” comes up most. Change one thing about it this week: a new place, a different hand, or a 10-minute delay.`);
  if (fc.avgMin !== null && fc.avgMin <= 30) out.push(`You usually smoke within ${fc.avgMin} min of waking. Push the first cigarette back by 15 minutes each day.`);
  if (iv.avgMin !== null && iv.avgMin < 60) out.push(`Your cigarettes are about ${iv.avgMin} minutes apart. Try stretching every gap by 10 minutes.`);
  if (sl.stressedRate !== null && sl.calmRate !== null && sl.stressedRate - sl.calmRate >= 15) out.push(`When stressed you smoke ${sl.stressedRate}% of the time vs ${sl.calmRate}% when calm. Use SOS breathing first when stress hits.`);
  if (cons !== null && cons < 50 && p.goal === 'cut') out.push(`You met your limit on ${cons}% of recent days, so I eased today’s target slightly. Small wins first.`);
  if (st.beaten >= 5) out.push(`You've beaten ${st.beaten} cravings. Your success rate is ${Math.round((st.beaten / Math.max(1, st.urges)) * 100)}%. Keep going.`);
  if (!out.length) out.push('Log every craving and cigarette for a few days, and I will build tips from your own patterns.');
  return out;
}
export function dailyReport(data, now = Date.now()) {
  const y = now - L.DAY; const sm = L.smokedOn(data, y), lim = L.baseLimit(data, y);
  const s0 = L.dayStart(y); const beat = L.cravings(data).filter((l) => l.ts >= s0 && l.ts < s0 + L.DAY).length;
  const spent = L.spentBetween(data, s0, s0 + L.DAY); const top = L.triggerCounts(data, null, s0, s0 + L.DAY)[0];
  return `Yesterday: ${sm} cigarette${sm === 1 ? '' : 's'}${data.profile.goal === 'cut' ? ` (limit ${lim})` : ''}, ${beat} craving${beat === 1 ? '' : 's'} beaten, ${L.money(spent)} spent.` + (top ? ` Main trigger: ${top.name.toLowerCase()}.` : '') + ` Today's limit: ${L.dailyLimit(data, now)}.`;
}
export function weeklyAssessment(data, now = Date.now()) {
  const w = L.weekCompare(data, now); const cons = L.consistency(data, 7, now); const fc = L.firstCigarette(data, 7, now);
  const parts = [`This week: ${w.cur.smoked} cigarettes, ${w.cur.beaten} cravings beaten, ${L.money(w.cur.spent)} spent.`];
  if (w.change !== null) parts.push(w.change <= 0 ? `That's ${Math.abs(w.change)}% less than last week.` : `That's ${w.change}% more than last week.`);
  if (cons !== null) parts.push(`You hit your daily target on ${cons}% of days.`);
  if (fc.avgMin !== null) parts.push(`First cigarette: on average ${fc.avgMin} min after waking.`);
  parts.push('Focus for next week: ' + recommendations(data)[0]);
  return parts.join(' ');
}
export function strategy(data) {
  const p = data.profile; const pat = L.patterns(data); const trig = L.triggerCounts(data)[0];
  const lines = [p.goal === 'cut' ? `Plan: cut from ${p.perDay} a day to zero over 6 weeks. Today's limit is ${L.dailyLimit(data)}.` : `Plan: stop completely from ${new Date(L.startTs(data)).toDateString()}.`];
  if (pat) lines.push(`Protect ${L.fmtHour(pat.window[0])}–${L.fmtHour(pat.window[1])}: that is when you smoke most.`);
  if (trig) lines.push(`Main trigger to break: ${trig.name.toLowerCase()}.`);
  for (const x of (data.plans || []).slice(0, 3)) lines.push(`If ${x.trigger.toLowerCase()}, then ${x.then}.`);
  lines.push('For every craving: SOS breathing or urge surfing → water → 10-minute delay → log it.');
  if (p.why) lines.push(`Remember why: “${p.why}”`);
  return lines.join('\n');
}
export function relapseAnalysis(data, now = Date.now()) {
  const r = L.runs(data, now).filter((x) => !x.current && x.ms >= 12 * L.HOUR).pop();
  if (!r) return 'No relapse to analyse yet. A relapse here means smoking after at least 12 smoke-free hours.';
  const l = L.smokes(data).find((s) => s.ts === r.to) || {};
  const h = new Date(r.to).getHours();
  return `Your last slip came after ${Math.round(r.ms / L.HOUR)} smoke-free hours, at ${L.fmtHour(h)}` + (l.triggers && l.triggers.length ? `, with ${l.triggers.join(', ').toLowerCase()}` : '') + (l.mood ? `, feeling ${l.mood.toLowerCase()}` : '') + (l.place ? `, at ${l.place.toLowerCase()}` : '') + `. Next time around ${L.fmtHour(h)}, have a plan ready: SOS breathing, leave the spot, or text your partner.`;
}
export function encouragement(data) {
  const st = L.stats(data); const lv = L.xp(data).level;
  if (st.freeMs > 7 * L.DAY) return `Over a week smoke-free. You're level ${lv}. Your body is already healing.`;
  if (st.freeMs > L.DAY) return `More than ${Math.floor(st.freeMs / L.DAY)} day(s) without a cigarette. That's real progress.`;
  if (st.reduction > 0) return `You're smoking ${st.reduction}% less than when you started, and you've saved ${L.money(st.saved)}.`;
  return 'Every craving you log teaches me something. You are not starting from zero.';
}

const DISTRACT = ['Name 5 things you can see, 4 you can hear, 3 you can touch.', 'Drink a full glass of cold water, slowly.', 'Walk to the end of the street and back.', 'Text a friend something kind.', 'Chew a clove (laung) or some saunf.', 'Do 15 squats right now.', 'Wash your face with cold water.', 'Brush your teeth. Cigarettes taste bad after.', 'Play a quick game: tap “Play a game” below, or open More → Games.'];

export function reply(text, data) {
  const t = text.toLowerCase(); const st = L.stats(data); const top = L.triggerCounts(data)[0];
  const mem = data.memory || [];
  const rem = text.match(/^remember (that )?(.+)/i);
  if (rem) { mem.push({ ts: Date.now(), text: rem[2].slice(0, 160) }); data.memory = mem.slice(-30); return `Got it, I'll remember: “${rem[2]}”.`; }
  if (/what do you (remember|know)|my goals?/.test(t)) return ['Here is what I keep in mind:', `• Goal: ${data.profile.goal === 'cut' ? 'cut down to zero' : 'stop completely'}${data.profile.why ? ` because “${data.profile.why}”` : ''}`, `• Progress: ${st.notSmoked} cigarettes avoided, ${L.money(st.saved)} saved`, ...mem.slice(-5).map((m) => '• ' + m.text)].join('\n');
  if (text === 'Distract me' || /distract/.test(t)) return DISTRACT[Math.floor(Math.random() * DISTRACT.length)];
  if (/daily report|today report|how did i do|report/.test(t) && !/week/.test(t)) return dailyReport(data);
  if (/week|assessment|progress/.test(t)) return weeklyAssessment(data);
  if (/my plans?|coping|if.?then/.test(t)) { const pl = data.plans || []; return pl.length ? 'Your if-then plans:\n' + pl.map((x) => `• If ${x.trigger.toLowerCase()}, then ${x.then}.`).join('\n') : 'You have no if-then plans yet. Open More → Coping plans and add one for your top trigger.'; }
  if (/strategy|plan|roadmap/.test(t)) return strategy(data);
  if (/why did i (slip|smoke|relapse)|relapse|analy/.test(t)) return relapseAnalysis(data);
  if (/tip|advice|recommend|help me/.test(t)) return recommendations(data).slice(0, 3).map((r) => '• ' + r).join('\n');
  if (/target|limit/.test(t)) return `Today's limit is ${L.dailyLimit(data)}${L.struggle(data) >= 3 ? ' (eased a little because the last week was hard)' : ''}. You've had ${L.smokedOn(data, Date.now())} so far.`;
  if (/slip|failed|gave in/.test(t)) return `One slip is not starting over. You've still saved ${L.money(st.saved)}. ` + relapseAnalysis(data);
  if (/crav|want|urge|need one|तलतल/.test(t)) return 'Cravings peak and pass within a few minutes. Start SOS breathing with me now' + (data.profile.why ? `, and remember: “${data.profile.why}”` : '.') + ' Or tap “Delay challenge” for a 10-minute delay.';
  if (/stress|tension|angry|anxious/.test(t)) return `Stress is real. Try 4 slow breaths, then a short walk or cold water. You've beaten ${st.beaten} cravings so far. You can beat this one.`;
  if (/chiya|tea|coffee/.test(t)) return 'Chiya and a cigarette often go together. Hold the cup in your smoking hand, or drink it somewhere new this week.';
  if (/friend|gaff|party|alcohol|drink/.test(t)) return 'Social moments are hard. Tell one friend you are quitting, and keep your hands busy with a drink or your phone.';
  if (/money|save|paisa|cost/.test(t)) { const f = L.finance(data); return `Saved so far: ${L.money(st.saved)}. At your old rate you'd spend ${L.money(f.proj5)} in 5 years.`; }
  if (/thank|dhanyabad|धन्यवाद|ok|good|great/.test(t)) return encouragement(data);
  return 'I hear you.' + (top ? ` Your top trigger is ${top.name.toLowerCase()}.` : '') + ' You can tell me things like “I smoked 2 after lunch”, “I beat a craving”, “weekly report”, “give me tips” or “remember that…”.';
}
