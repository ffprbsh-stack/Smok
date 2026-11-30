import * as L from '../logic.js';
import { S, A, render, persist, persistNow, tap, register, onInput, toast, go, back, tabs, M, priv, celebrate } from '../app.js';
import { esc, ic, fmtDur, fmtSub, fmtLeft, svgPath } from '../ui.js';
import { t, getLang, num } from '../i18n.js';
import { now as notifyNow, schedule } from '../notify.js';
import { closeQuick } from '../gestures.js';
import { planLine } from './care.js';
import { updateWidget } from '../widget.js';

const d = () => S.data; const p = () => S.data.profile;

const pad2 = (v) => String(v).padStart(2, '0');
export const toLocalInput = (ts) => { const d0 = new Date(ts); return `${d0.getFullYear()}-${pad2(d0.getMonth() + 1)}-${pad2(d0.getDate())}T${pad2(d0.getHours())}:${pad2(d0.getMinutes())}`; };
export function whenLabel(ts) {
  const now = Date.now(); const day = L.dayStart(ts); const time = new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (day === L.dayStart(now)) return 'Today, ' + time; if (day === L.dayStart(now - L.DAY)) return 'Yesterday, ' + time;
  return new Date(ts).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + time;
}

export function gardenSvg(g, w = 320, h = 120) {
  const cols = 8, rows = Math.ceil(Math.max(g.plants + 1, 8) / cols);
  const cw = w / cols, rh = Math.min(60, h / Math.max(1, rows));
  const plant = (x, y, s, i) => { const c = ['#2E8B57', '#3FA66B', '#58B87F', '#1E6B57'][i % 4]; const fl = ['#F27A9B', '#F5C04A', '#9CC7F0', '#F5A65B'][i % 4];
    return `<g transform="translate(${x},${y}) scale(${s})"><g class="sway s${(i % 3) + 1}"><path d="M0 0 C0 -12 0 -20 0 -28" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 -12 C-10 -14 -14 -22 -12 -26 C-4 -24 0 -18 0 -12z" fill="${c}"/><path d="M0 -18 C10 -20 14 -28 12 -32 C4 -30 0 -24 0 -18z" fill="${c}"/>${s >= 0.99 ? `<circle cx="0" cy="-31" r="5" fill="${fl}"/>` : ''}</g></g>`; };
  let out = '';
  for (let i = 0; i < g.plants; i++) out += plant(cw * (i % cols) + cw / 2, rh * (Math.floor(i / cols) + 1) - 4, 1, i);
  const gi = g.plants; out += plant(cw * (gi % cols) + cw / 2, rh * (Math.floor(gi / cols) + 1) - 4, 0.25 + 0.74 * g.growing, gi);
  const H = rh * rows + 6;
  return `<svg viewBox="0 0 ${w} ${H}" width="100%" height="${H}" role="img" aria-label="Your garden: ${g.plants} plants, one for each smoke-free day"><rect x="0" y="${H - 6}" width="${w}" height="6" rx="3" fill="#C9B58F" opacity=".5"/>${out}</svg>`;
}

function recoveryMode(data, now = Date.now()) {
  const r = L.runs(data, now); const last = r[r.length - 1]; const prev = r[r.length - 2];
  return prev && prev.ms >= L.DAY && last.ms < 48 * L.HOUR;
}

function home() {
  const data = d(); const pr = p(); const now = Date.now();
  const st = L.stats(data, now); const ms = L.nextMilestone(st.freeMs);
  const hr = new Date().getHours();
  const greet = hr < 12 ? t('greetMorning') : hr < 17 ? t('greetAfternoon') : t('greetEvening');
  const dayN = Math.floor(st.days) + 1;
  const alert = pr.riskAlerts ? L.riskAlert(data, now) : null;
  const cards = {
    timer: () => `<section class="hero" style="display:flex;flex-direction:column;align-items:center;gap:10px">
      <span class="eyebrow">${[t('smokeFreeFor'), 'MONEY SAVED', 'CIGARETTES AVOIDED'][S.ui.ringMode || 0]}</span>
      <div class="ring"><svg width="176" height="176" viewBox="0 0 176 176" aria-hidden="true"><circle cx="88" cy="88" r="78" fill="none" stroke="#2A3830" stroke-width="10"/>
        <circle cx="88" cy="88" r="78" fill="none" stroke="var(--ring)" stroke-width="10" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="${490 - 490 * ms.progress}" transform="rotate(-90 88 88)" class="ringarc"/></svg>
        <button class="center ringbtn" data-a="ringCycle" aria-label="Show another stat" data-bump="ring">${(() => { const m = S.ui.ringMode || 0;
          if (m === 1) return `<span class="time">${M(st.saved)}</span><span class="muted" style="font-size:13px">saved · tap</span>`;
          if (m === 2) return `<span class="time">${priv() ? '•••' : num(st.notSmoked)}</span><span class="muted" style="font-size:13px">not smoked · tap</span>`;
          return `<span class="time" data-live="dur">${fmtDur(st.freeMs)}</span><span class="muted" style="font-size:13px" data-live="sub">${fmtSub(st.freeMs)}</span>`; })()}</button></div>
      <span class="chip-dark"><span class="dot"></span>${t('nextMilestone', { label: ms.label, left: fmtLeft(ms.leftMs) })}</span>
      <div class="row" style="gap:8px"><button class="btn-sm" style="background:#fff;color:#15201A" data-a="go" data-v="sos">${ic('sos', 16)} Craving SOS</button><button class="btn-sm" style="background:var(--heroChip);color:#fff" data-a="startDelay">${ic('timer', 16)} Delay 10 min</button></div>
    </section>`,
    stats: () => `<div class="grid3">
      <button class="card" data-a="go" data-v="money" style="border:none;text-align:left;padding:12px 14px"><div class="big" data-count>${M(st.saved)}</div><div class="small" style="font-weight:500">${t('moneySaved')}</div></button>
      <div class="card" style="padding:12px 14px"><div class="big" data-count>${priv() ? '•••' : num(st.notSmoked)}</div><div class="small" style="font-weight:500">${t('notSmoked')}</div></div>
      <button class="card" data-a="go" data-v="insights" style="border:none;text-align:left;padding:12px 14px"><div class="big" data-count>${num(st.beaten)}</div><div class="small" style="font-weight:500">${t('cravingsBeaten')}${st.urges > st.beaten ? ` · ${num(Math.round((st.beaten / st.urges) * 100))}%` : ''}</div></button></div>`,
    limit: () => { if (pr.goal !== 'cut') return ''; const lim = L.dailyLimit(data, now), today = L.smokedOn(data, now), eased = L.struggle(data, now) >= 3;
      return `<button class="card" data-a="go" data-v="history" style="border:none;text-align:left;padding:12px 16px;width:100%"><div class="between"><span style="font-size:14px;font-weight:700">${t('todayLimit', { n: num(today), limit: num(lim) })}</span><span class="small">${today > lim ? t('overLimit') : t('onTrack')}</span></div>
      <div class="bar" style="margin-top:8px"><i style="width:${lim ? Math.min(100, (today / lim) * 100) : today ? 100 : 0}%;background:${today > lim ? 'var(--warn)' : 'var(--accent)'}"></i></div>${eased ? '<span class="small" style="display:block;margin-top:6px;font-weight:500">Target eased a little after a hard week.</span>' : ''}${L.inventory(data).buys ? `<span class="small" style="display:block;margin-top:6px;font-weight:500">${L.inventory(data).left} cigarettes left in your pack</span>` : ''}</button>`; },
    forecast: () => {
      if (alert) return `<section class="soft alertc ${alert.level}" role="alert"><div class="row" style="align-items:flex-start"><span class="badge-ico" style="background:var(--warn)">${ic('pulse', 18)}</span><div class="col"><span class="eyebrow" style="color:var(--warn)">Risk alert</span><span style="font-size:14px;line-height:1.45;font-weight:600">${esc(alert.text)}</span></div></div><button class="btn-sm" style="align-self:flex-end" data-a="startDelay">Start a delay</button></section>`;
      const fc = L.forecast(data, now);
      const why = fc && fc.trigger ? (getLang() === 'ne' ? ` (${fc.trigger})` : `, usually ${fc.trigger.toLowerCase()}`) : '';
      const txt = !fc ? t('insightEmpty') : fc.inMin === 0 ? t('forecastNow', { why }) : fc.inMin <= 120 ? t('forecastSoon', { min: num(fc.inMin), why }) : t('forecastLater', { hour: L.fmtHour(fc.hour), why });
      return `<section class="soft" style="display:flex;flex-direction:column;gap:10px"><div class="row" style="align-items:flex-start"><span class="badge-ico">${ic(fc ? 'clock' : 'spark', 18)}</span>
        <div class="col"><span class="eyebrow">${fc ? t('forecast') : t('insight')}</span><span style="font-size:14px;line-height:1.45;font-weight:600">${esc(txt)}</span></div></div>
        ${fc ? planLine(data, fc.trigger) || `<button class="chiplink" style="align-self:flex-start;padding:0" data-a="go" data-v="plans">Make an if-then plan for ${esc((fc.trigger || 'this').toLowerCase())} →</button>` : ''}
        ${fc ? `<button class="btn-sm" style="align-self:flex-end" data-a="go" data-v="coach">${t('makePlan')}</button>` : ''}</section>`;
    },
    challenge: () => { if (!pr.features.game) return ''; const c = L.challenges(data, now).daily; const x = L.xp(data, now);
      return `<section class="card col" style="gap:10px"><div class="between"><span class="h3">Today’s missions</span><button class="chiplink" data-a="go" data-v="rewards">Level ${x.level} · ${x.total} XP</button></div>
      ${c.map((m) => `<div class="mission ${m.done ? 'done' : ''}"><span class="tick">${m.done ? ic('check', 14, 3) : ''}</span><span class="grow">${esc(m.title)}</span>${m.done && !m.claimed ? `<button class="btn-sm" data-a="claim" data-v="${m.key}">+${m.xp} XP</button>` : m.claimed ? '<span class="small">Claimed</span>' : ''}</div>`).join('')}</section>`; },
    recovery: () => { const free = st.freeMs; const rec = L.MILESTONES.slice(1, 5).map(([at, , text]) => ({ text, pct: Math.min(100, Math.round((free / at) * 100)) }));
      const next = rec.find((r) => r.pct < 100) || rec[rec.length - 1]; const done = [...rec].reverse().find((r) => r.pct >= 100);
      return `<section class="card" style="display:flex;flex-direction:column;gap:10px"><div class="between"><h2 class="h3">${t('bodyRecovery')}</h2><button class="chiplink" data-a="go" data-v="health">${t('seeAll')}</button></div>
      ${[done, next].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map((r) => `<div class="col" style="gap:6px"><div class="between" style="font-size:13px"><span style="font-weight:600">${r.text}</span><span style="font-weight:700;color:${r.pct >= 100 ? 'var(--accent)' : 'var(--muted)'}">${r.pct >= 100 ? t('done') : num(r.pct) + '%'}</span></div><div class="bar"><i style="width:${r.pct}%"></i></div></div>`).join('')}</section>`; },
    garden: () => { if (!pr.features.garden) return ''; const g = L.garden(data, now);
      return `<button class="card col" data-a="go" data-v="rewards" style="border:none;text-align:left;gap:6px;width:100%"><div class="between" style="width:100%"><span class="h3">Your garden</span><span class="small">${g.plants} plant${g.plants === 1 ? '' : 's'}</span></div>${gardenSvg(g)}<span class="small" style="font-weight:500">A new plant grows for every smoke-free day.</span></button>`; }
  };
  const order = (pr.homeCards || Object.keys(cards)).filter((k) => cards[k] && !(pr.hiddenCards || []).includes(k));
  return `<main class="screen with-nav">
    <div class="between"><div class="col" style="gap:2px"><span class="small" style="font-weight:500">${greet}${pr.name ? ', ' + esc(pr.name) : ''}</span>
      <h1 class="h2">${st.days < 1 && !L.smokes(data).length ? t('dayZero') : t('dayN', { n: num(dayN) })}</h1></div>
      <div class="row" style="gap:8px"><button class="pill-btn" data-a="toggleLang" aria-label="Switch language">${getLang() === 'ne' ? 'EN' : 'नेपाली'}</button><button class="icon-btn" data-a="togglePrivacy" aria-label="${priv() ? 'Show numbers' : 'Hide numbers'}" aria-pressed="${priv()}">${ic('eye', 18)}</button></div></div>
    ${(() => { const w = L.outcomeDue(data, now); if (!w) return ''; const avg7 = (L.smokedBetween(data, now - 7 * L.DAY, now + 1) / 7).toFixed(1);
      return `<section class="card col outcome" style="gap:10px"><span class="eyebrow">Week ${w} check-in</span><b style="font-size:16px;line-height:1.4">Have you smoked at all in the last 7 days, even a puff?</b>
        <span class="small" style="font-weight:500">Your honest answer helps measure what works. Your logs show about ${avg7} a day this week.</span>
        <div class="grid2"><button class="btn-sm" style="height:44px" data-a="outcome" data-v="${w}:0">Not even a puff</button><button class="btn-sm" style="height:44px;background:var(--heroChip);color:var(--ink)" data-a="outcome" data-v="${w}:1">Yes, I smoked</button></div></section>`; })()}
    ${recoveryMode(data, now) ? `<button class="card recov" data-a="go" data-v="slip"><b>Recovery mode is on</b><span class="small" style="font-weight:500">You slipped after a smoke-free stretch. Extra support for the next 48 hours. Your history is safe.</span></button>` : ''}
    ${order.map((k) => cards[k]()).join('')}
    <div class="row" style="justify-content:center;gap:18px"><button class="chiplink" data-a="go" data-v="history">${ic('clock', 16)} History & undo</button><button class="chiplink" data-a="go" data-v="dashboard">Customize dashboard</button></div>
  </main>${tabs('home')}`;
}

// ---------- quick log ----------
export function newDraft(type = 'craving') { return { type, intensity: 6, triggers: [], mood: 'Okay', place: null, unit: 'khulla', qty: 1, note: '' }; }
function log() {
  const dr = S.ui.draft || (S.ui.draft = newDraft()); const pr = p();
  const inv = L.inventory(d());
  const type = dr.type; const isWin = type === 'craving', isBuy = type === 'buy', isSmoke = type === 'smoke'; const editing = !!dr.editId;
  if (isSmoke && !dr.source) dr.source = inv.left > 0 ? 'pack' : 'loose';
  const cost = isBuy ? dr.qty * L.packPrice(pr) : dr.source === 'pack' ? 0 : dr.unit === 'pack' ? dr.qty * L.packPrice(pr) : dr.qty * pr.stickPrice;
  const lvColor = (n) => (n <= dr.intensity ? (n > 7 ? '#C9613D' : n > 4 ? '#E3A04E' : '#1E6B57') : 'var(--track)');
  const seg = (v, label) => `<button class="${type === v ? 'on' : ''}" data-a="draftType" data-v="${v}">${label}</button>`;
  const when = `<div class="col" style="gap:10px"><div class="between"><span class="h3">When?</span><span class="small whenlbl" data-bump="when">${whenLabel(dr.ts || Date.now())}</span></div>
      <div class="wrap">${[[0, 'Now'], [15, '15 min ago'], [60, '1 hour ago'], [180, '3 hours ago']].map(([m, l]) => { const on = m === 0 ? !dr.ts : dr.ts && dr.whenMin === m; return `<button class="chip ${on ? 'on' : ''}" data-a="draftWhen" data-v="${m}">${l}</button>`; }).join('')}
      <label class="chip timepick ${dr.ts && !dr.whenMin ? 'on' : ''}">${ic('cal', 16)}<span>Pick date & time</span><input type="datetime-local" id="logtime" data-ch="draftTime" value="${toLocalInput(dr.ts || Date.now())}" max="${toLocalInput(Date.now())}" aria-label="Date and time of this entry"></label></div></div>`;
  const stepper = (label) => `<div class="stepper"><button data-a="draftQty" data-v="-1" aria-label="Fewer">−</button><b style="min-width:64px;text-align:center;font-size:15px;display:inline-block" data-bump="qty">${label}</b><button class="plus" data-a="draftQty" data-v="1" aria-label="More">+</button></div>`;
  let body;
  if (isBuy) {
    body = `<section class="card col" style="gap:12px"><div class="between"><span class="h3">Packs bought</span>${stepper(dr.qty + ' pack' + (dr.qty > 1 ? 's' : ''))}</div>
      <span class="small" style="font-weight:500">${esc(L.brandName(pr))} · pack of ${pr.packSize || 20} · ${M(L.packPrice(pr))} each</span>
      <span style="font-size:14px">Total: <b data-bump="qty">${M(cost)}</b>. Cigarettes you smoke from it won’t be charged again.</span></section>
      ${inv.everyDays ? `<div class="soft small" style="font-weight:600">You usually buy a pack every ${inv.everyDays} days. ${inv.left ? inv.left + ' cigarettes still left.' : ''}</div>` : ''}`;
  } else {
    body = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="between"><span class="h3">${t('howStrong')}</span><span id="intensityVal" style="font-size:26px;font-weight:800;color:var(--accent);display:inline-block">${dr.intensity}<span class="small"> / 10</span></span></div>
      <div class="levels">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button data-a="draftLevel" data-v="${n}" aria-label="Intensity ${n}" style="background:${lvColor(n)}"></button>`).join('')}</div>
      <div class="between small"><span>${t('mild')}</span><span style="font-weight:500">Tap or drag</span><span>${t('intense')}</span></div></div>
    <div class="col" style="gap:10px"><span class="h3">${t('whatTriggered')}</span><div class="wrap">${L.TRIGGERS.map((x) => `<button class="chip ${dr.triggers.includes(x) ? 'on' : ''}" data-a="draftTrig" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
    ${dr.triggers.length ? dr.triggers.map((tr) => planLine(d(), tr)).join('') : ''}
    <div class="col" style="gap:10px"><span class="h3">${t('feeling')}</span><div class="moods">${L.MOODS.map(([m, c]) => `<button class="${dr.mood === m ? 'on' : ''}" data-a="draftMood" data-v="${m}"><i style="background:${c}"></i>${m}</button>`).join('')}</div></div>
    <div class="col" style="gap:10px"><span class="h3">Where are you? <span class="small">(optional)</span></span><div class="wrap">${L.PLACES.map((x) => `<button class="chip ${dr.place === x ? 'on' : ''}" data-a="draftPlace" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
    ${isSmoke ? `<section class="card col" style="gap:10px">
      <div class="seg" style="padding:3px;border-radius:12px"><button class="${dr.source === 'pack' ? 'on' : ''}" data-a="draftSource" data-v="pack" style="height:38px">From my pack${inv.left ? ' (' + inv.left + ' left)' : ''}</button><button class="${dr.source !== 'pack' ? 'on' : ''}" data-a="draftSource" data-v="loose" style="height:38px">Bought it now</button></div>
      <div class="between"><div class="seg" style="padding:3px;border-radius:12px"><button class="${dr.unit === 'khulla' ? 'on' : ''}" data-a="draftUnit" data-v="khulla" style="height:38px">${t('khulla')}</button><button class="${dr.unit === 'pack' ? 'on' : ''}" data-a="draftUnit" data-v="pack" style="height:38px">${t('pack')}</button></div>
      ${stepper(dr.qty + ' ' + (dr.unit === 'pack' ? (dr.qty === 1 ? 'pack' : 'packs') : dr.qty === 1 ? 'stick' : 'sticks'))}</div>
      <span class="small" style="font-weight:500">${dr.source === 'pack' ? (inv.left ? 'Already paid for when you bought the pack.' : 'No pack logged yet. Log “Bought a pack” first, or choose “Bought it now”.') : `About ${M(cost)} spent · ${M(L.costPerCig(pr))} per cigarette`}</span></section>` : ''}`;
  }
  return `<main class="screen" style="gap:14px">
    <div class="between"><button class="icon-btn" data-a="back" aria-label="Close">${ic('close', 18, 2)}</button><span class="h3" style="font-size:16px">${editing ? 'Edit entry' : t('logMoment')}</span><span class="small" style="width:44px;text-align:right">${editing ? '' : new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div>
    <div class="seg">${seg('craving', t('beatCraving'))}${seg('smoke', t('smoked'))}${seg('buy', 'Bought pack')}</div>
    ${body}
    ${when}
    <div class="col" style="gap:6px"><label class="lbl" for="note">${t('note')}</label><input id="note" class="field" data-in="note" value="${esc(dr.note)}" placeholder="${isBuy ? 'Where did you buy it?' : 'What happened? What helped?'}"></div>
    <div class="col mt-auto" style="gap:10px">${editing || isBuy ? '' : isWin ? `<button class="btn softbtn" data-a="saveAndSos">${ic('spark', 18)}${t('sos')}</button>` : `<button class="btn softbtn" data-a="startDelay">${ic('timer', 18)} Try a 10-minute delay first</button>`}
      <button class="btn" data-a="saveLog">${editing ? 'Save changes' : isWin ? t('saveWin') : isBuy ? 'Save purchase' : t('saveLog')}</button>${editing ? `<button class="btn ghost" style="color:var(--warn)" data-a="deleteDraft">${ic('trash', 18)} Delete this entry</button>` : ''}</div>
  </main>`;
}
export function commitLog(entry) {
  const pr = p(); const e = entry || S.ui.draft;
  const cost = e.type === 'buy' ? (e.qty || 1) * L.packPrice(pr) : e.type === 'smoke' ? (e.source === 'pack' ? 0 : e.unit === 'pack' ? e.qty * L.packPrice(pr) : e.qty * pr.stickPrice) : 0;
  const rec = { id: (crypto.randomUUID && crypto.randomUUID()) || String(Date.now() + Math.random()), ts: e.ts || Date.now(), type: e.type, intensity: e.intensity ?? 6, triggers: e.triggers || [], mood: e.mood || 'Okay', place: e.place || null, unit: e.unit || 'khulla', qty: e.type === 'smoke' || e.type === 'buy' ? e.qty || 1 : 0, source: e.type === 'smoke' ? e.source || 'loose' : undefined, packSize: pr.packSize || 20, cost, note: e.note || '', via: e.via || 'log' };
  d().logs.push(rec); d().logs.sort((a, b) => a.ts - b.ts); L.frame(); tap(); persistNow();
  if (rec.type === 'smoke') { const v = L.velocity(d()); const lim = L.dailyLimit(d()); const today = L.smokedOn(d(), Date.now());
    if (v.high) notifyNow('Smoking faster than usual', `${v.recent} cigarettes in 2 hours. Try a 10-minute delay before the next one.`);
    else if (pr.goal === 'cut' && today === lim + 1) notifyNow('Over today’s limit', 'Tomorrow is a fresh start. Log cravings you beat tonight.'); }
  checkMoneyMilestones(); schedule(d()); updateWidget(d());
  return rec;
}
export function checkMoneyMilestones() {
  const s = L.stats(d()).saved; const done = d().celebrated || [];
  const hit = L.MONEY_MILESTONES.filter((m) => s >= m && !done.includes(m));
  if (hit.length) { d().celebrated = done.concat(hit); persist(); setTimeout(() => { celebrate(L.money(hit[hit.length - 1]) + ' saved!'); toast(`Milestone: you've saved ${L.money(hit[hit.length - 1])}!`, 3200); }, 400); }
}

// ---------- slip / relapse recovery ----------
const SLIP = {
  'Stress at work': 'Stress slips cluster at certain hours. Your riskiest time is flagged on Home, so you can plan a 2-minute reset.',
  'With friends': 'Tell one friend you are quitting. Hold a chiya or water in your hand when the group lights up.',
  'Drank alcohol': 'Alcohol lowers your guard. On nights out, decide in advance and keep your hands busy.',
  'Just a craving': 'Cravings peak and fade within minutes. Open SOS the moment it starts, before reaching for a pack.',
  'Something else': 'Tell your coach what happened in your own words, and we will adjust from there.'
};
function slip() {
  const st = L.stats(d()); const b = L.bests(d());
  return `<main class="screen slip-bg" style="gap:12px">
    <button class="icon-btn" style="align-self:flex-end" data-a="back" aria-label="Close">${ic('close', 18, 2)}</button>
    <div class="col" style="gap:8px"><h1 class="h1" style="font-size:27px">One slip isn't starting over.</h1><span class="sub" style="font-size:15px">Most people who quit for good slipped along the way. Your history and achievements are kept.</span></div>
    <section class="card" style="border-radius:24px;display:flex;flex-direction:column;gap:12px"><span class="eyebrow">Your progress is safe</span>
      <div class="grid3" style="gap:8px"><div class="col" style="gap:2px"><b style="font-size:18px">${fmtDur(b.longest)}</b><span class="small" style="font-weight:500">best streak kept</span></div>
      <div class="col" style="gap:2px"><b style="font-size:18px">${M(st.saved)}</b><span class="small" style="font-weight:500">still saved</span></div>
      <div class="col" style="gap:2px"><b style="font-size:18px">${st.reduction >= 0 ? '−' : '+'}${Math.abs(st.reduction)}%</b><span class="small" style="font-weight:500">vs. when you started</span></div></div></section>
    <div class="col" style="gap:10px"><span class="h3">What happened?</span><div class="wrap">${Object.keys(SLIP).map((c) => `<button class="chip ${S.ui.slipCause === c ? 'on' : ''}" data-a="slipCause" data-v="${c}">${c}</button>`).join('')}</div></div>
    <section class="hero row" style="align-items:flex-start;border-radius:22px;padding:16px"><span class="badge-ico" style="background:var(--ring);color:#15201A">${ic('spark', 18)}</span><div class="col"><span class="eyebrow">Next time</span><span style="font-size:14px;line-height:1.45">${SLIP[S.ui.slipCause]}</span></div></section>
    <span class="small" style="font-weight:500">Beat a craving within 24 hours to earn the Comeback badge.</span>
    <div class="col mt-auto" style="gap:10px"><button class="btn" data-a="logSlip">Log it and keep going</button><button class="btn ghost" data-a="go" data-v="coach">Talk it through with your coach</button></div>
  </main>`;
}

// ---------- emergency craving support ----------
const SOS = [['breatheReady', '1:00', 56], ['breatheIn', 4, 120], ['hold', 4, 120], ['breatheOut', 6, 52]];
function sos() {
  const s = S.ui.sos; const step = SOS[s.step]; const pr = p();
  const elapsed = s.timer ? Math.floor((Date.now() - s.startedAt) / 1000) : 0; const left = Math.max(0, 300 - elapsed);
  const contacts = [...(pr.partner.phone ? [{ name: pr.partner.name || 'Partner', phone: pr.partner.phone }] : []), ...(pr.emergency || [])];
  return `<main class="screen sosbg" style="gap:16px">
    <div class="between"><button class="icon-btn" data-a="sosClose" aria-label="Close">${ic('close', 18, 2)}</button><span class="eyebrow" style="color:var(--ring)">Emergency craving support</span><span style="width:44px"></span></div>
    <div class="col" style="align-items:center;gap:14px;padding:10px 0">
      <div class="orb-wrap big"><div class="bg"></div><div class="orb" style="width:${step[2] * 1.4}px;height:${step[2] * 1.4}px;transition-duration:${typeof step[1] === 'number' ? step[1] : 1}s"></div><span>${s.step === 0 ? step[1] : num(s.count)}</span></div>
      <span style="font-size:22px;font-weight:800;color:#fff">${t(step[0])}</span>
      <span class="muted" style="font-size:13px;text-align:center;max-width:280px">${t('sosText')}${s.timer ? ` Craving countdown: <b data-live="sosleft">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b>` : ''}</span>
      <button class="btn-sm" style="background:#fff;color:#15201A;height:48px;padding:0 24px" data-a="sos">${s.timer ? t('stop') : t('start')}</button>
    </div>
    ${pr.why ? `<div class="bubble reason" style="max-width:100%;align-self:stretch"><div class="eyebrow" style="margin-bottom:4px">Your reason</div><b>“${esc(pr.why)}”</b></div>` : ''}
    <div class="grid2"><button class="btn ghost" data-a="startDelay">${ic('timer', 18)} Delay 10 min</button><button class="btn ghost" data-a="go" data-v="surf">${ic('wave', 18)} Urge surfing</button></div>
    <div class="grid2"><button class="btn ghost" data-a="openGames">${ic('game', 18)} Play a game</button><button class="btn ghost" data-a="distract">${ic('spark', 18)} Distract me</button></div>
    ${(() => { const tops = L.triggerCounts(d()).slice(0, 3).map((x) => x.name).filter((tr) => L.planFor(d(), tr)); return tops.length ? `<div class="col" style="gap:8px">${tops.map((tr) => planLine(d(), tr)).join('')}</div>` : ''; })()}
    <div class="list">${contacts.map((c) => `<a class="item" href="tel:${esc(c.phone)}">${ic('phone', 18)} Call ${esc(c.name)}<span class="small">${esc(c.phone)}</span></a>`).join('')}
      <a class="item" href="tel:1132">${ic('phone', 18)} Nepal quit-tobacco hotline<span class="small">1132</span></a>
      <button class="item" data-a="go" data-v="support">Add someone to call ${ic('chev', 18)}</button></div>
    <button class="btn" data-a="cravingPassed">The craving passed. Log the win</button>
  </main>`;
}
export function sosToggle() {
  const s = S.ui.sos;
  if (s.timer) { clearInterval(s.timer); s.timer = null; const secs = Math.round((Date.now() - s.startedAt) / 1000); if (secs >= 30) { d().breathing.push({ ts: Date.now(), seconds: secs }); persist(); toast(`Breathing session saved (${secs}s)`); } s.step = 0; render(); return; }
  s.step = 1; s.count = SOS[1][1]; s.startedAt = Date.now(); tap();
  s.timer = setInterval(() => {
    s.count -= 1; if (s.count <= 0) { s.step = s.step === 3 ? 1 : s.step + 1; s.count = SOS[s.step][1]; tap(); }
    if (S.ui.route === 'sos' || S.ui.route === 'coach') render(); else { clearInterval(s.timer); s.timer = null; s.step = 0; }
  }, 1000);
  render();
}

// ---------- delay-a-cigarette challenge ----------
function delay() {
  const dl = S.ui.delay; const left = dl ? Math.max(0, dl.end - Date.now()) : 600000; const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  const done = dl && left === 0;
  return `<main class="screen" style="gap:16px;align-items:stretch">
    ${'<div class="row"><button class="icon-btn" data-a="delayQuit" aria-label="Close">' + ic('close', 18, 2) + '</button><h1 class="h2 grow" style="font-size:20px">Delay challenge</h1></div>'}
    <div class="hero col" style="align-items:center;gap:10px;padding:30px 20px"><span class="eyebrow">${done ? 'You did it' : 'Wait before you smoke'}</span>
      <span style="font-size:64px;font-weight:800;letter-spacing:-2px" data-live="delay">${m}:${String(s).padStart(2, '0')}</span>
      <div class="bar" style="width:80%;background:#2A3830"><i style="width:${100 - (left / 600000) * 100}%;background:var(--ring);animation:none"></i></div>
      <span class="muted" style="font-size:13px;text-align:center">${done ? 'The urge usually fades by now. Log the win, or take another 10.' : 'Most cravings pass in under 10 minutes. Drink water and keep your hands busy.'}</span></div>
    ${done ? '<button class="btn" data-a="delayWin">I didn’t smoke. Log the win (+25 XP)</button><button class="btn ghost" data-a="startDelay">Another 10 minutes</button>' : '<button class="btn ghost" data-a="go" data-v="sos">Breathe with me</button><button class="btn ghost" data-a="go" data-v="games">Play a game while you wait</button>'}
    <button class="btn ghost" data-a="delaySmoke">I smoked anyway</button>
  </main>`;
}


// ---------- history: review, edit, delete ----------
function history() {
  setTimeout(() => { S.ui.flash = null; }, 0);
  const f = S.ui.histFilter || 'all'; const days = S.ui.histDays || 7; const now = Date.now();
  const logs = d().logs.filter((l) => l.ts >= L.dayStart(now) - (days - 1) * L.DAY && (f === 'all' || l.type === f)).sort((a, b) => b.ts - a.ts);
  const groups = {}; logs.forEach((l) => { const k = L.dayStart(l.ts); (groups[k] = groups[k] || []).push(l); });
  const label = (ts) => (ts === L.dayStart(now) ? 'Today' : ts === L.dayStart(now - L.DAY) ? 'Yesterday' : new Date(ts).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' }));
  const row = (l) => { const smoke = l.type === 'smoke'; const buy = l.type === 'buy';
    return `<div class="hrow ${S.ui.flash === l.id ? 'flash' : ''}" data-id="${l.id}"><span class="hbg edit" aria-hidden="true">${ic('journal', 18)} Edit</span><span class="hbg del" aria-hidden="true">Delete ${ic('trash', 18)}</span><div class="hfront"><span class="hdot ${smoke ? 'smoke' : buy ? 'buy' : 'win'}" aria-hidden="true">${ic(smoke ? 'close' : buy ? 'money' : 'check', 14, 3)}</span>
      <button class="hmain" data-a="editLog" data-v="${l.id}" aria-label="Edit entry"><b>${buy ? `Bought ${l.qty} pack${l.qty > 1 ? 's' : ''}` : smoke ? (l.unit === 'pack' ? `${l.qty} pack${l.qty > 1 ? 's' : ''}` : `${l.qty} cigarette${l.qty > 1 ? 's' : ''}`) + (l.source === 'pack' ? ' · from pack' : '') : 'Craving beaten'}</b>
        <span class="small" style="font-weight:500">${new Date(l.ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}${(l.triggers || []).length ? ' · ' + esc(l.triggers.join(', ')) : ''}${(smoke || buy) && l.cost ? ' · ' + M(l.cost) : ''}</span></button>
      <button class="icon-btn" data-a="undoLog" data-v="${l.id}" aria-label="Delete entry">${ic('trash', 18)}</button></div></div>`; };
  return `<main class="screen"><div class="row"><button class="icon-btn" data-a="back" aria-label="Back">${ic('back', 18, 2)}</button><h1 class="h2 grow" style="font-size:20px">History</h1></div>
    <div class="seg"><button class="${f === 'all' ? 'on' : ''}" data-a="histFilter" data-v="all">All</button><button class="${f === 'smoke' ? 'on' : ''}" data-a="histFilter" data-v="smoke">Cigarettes</button><button class="${f === 'craving' ? 'on' : ''}" data-a="histFilter" data-v="craving">Cravings</button><button class="${f === 'buy' ? 'on' : ''}" data-a="histFilter" data-v="buy">Packs</button></div>
    <span class="small" style="font-weight:500">Tap an entry to edit it (including the time). Swipe right to edit, swipe left to delete. You can restore it right after.</span>
    ${Object.keys(groups).length ? Object.keys(groups).sort((a, b) => b - a).map((k) => `<section class="card col" style="gap:2px;padding:8px 14px"><div class="between" style="padding:6px 0"><span class="h3" style="font-size:14px">${label(+k)}</span><span class="small">${L.smokedOn(d(), +k)} smoked · ${groups[k].filter((l) => l.type === 'craving').length} beaten</span></div>${groups[k].map(row).join('')}</section>`).join('') : '<div class="card sub">Nothing logged in this period.</div>'}
    <button class="btn ghost" data-a="histMore">Show older entries</button>
  </main>`;
}

register({
  views: { home, log, slip, sos, delay, history },
  actions: {
    toggleLang() { p().lang = getLang() === 'ne' ? 'en' : 'ne'; persist(); render(); },
    togglePrivacy() { p().privacy = !p().privacy; persist(); render(); },
    openLog() { S.ui.draft = newDraft(); go('log'); },
    draftType(v) { const dr = S.ui.draft; dr.type = v; dr.qty = 1; if (v === 'smoke') dr.source = null; render(); },
    draftSource(v) { S.ui.draft.source = v; tap(); render(); },
    draftLevel(v) { S.ui.draft.intensity = Number(v); render(); },
    draftTrig(v) { const x = S.ui.draft; x.triggers = x.triggers.includes(v) ? x.triggers.filter((y) => y !== v) : x.triggers.concat(v); render(); },
    draftMood(v) { S.ui.draft.mood = v; render(); },
    draftPlace(v) { S.ui.draft.place = S.ui.draft.place === v ? null : v; render(); },
    draftUnit(v) { S.ui.draft.unit = v; S.ui.draft.qty = 1; render(); },
    draftQty(v) { S.ui.draft.qty = Math.min(40, Math.max(1, S.ui.draft.qty + Number(v))); S.ui.bump = 'qty'; tap(); render(); },
    saveLog() {
      const dr = S.ui.draft; const editing = dr && dr.editId;
      if (editing) { const old = d().logs.find((l) => l.id === dr.editId); d().logs = d().logs.filter((l) => l.id !== dr.editId); const r = commitLog({ ...dr, ts: dr.ts || (old ? old.ts : Date.now()) }); S.ui.draft = null; S.ui.flash = r.id; back(); return toast('Entry updated · ' + whenLabel(r.ts)); }
      const r = commitLog(); S.ui.route = 'home'; S.ui.history = []; S.ui.navDir = 'back'; window.scrollTo(0, 0); render();
      if (r.type === 'buy') return toast(`Pack logged · ${L.inventory(d()).left} cigarettes in stock`, 6000, { a: 'undoLog', v: r.id, label: 'Undo' });
      if (r.type === 'craving') celebrate('+25 XP'); toast((r.type === 'craving' ? 'Craving beaten. +25 XP' : 'Logged. No judgement.') + (Date.now() - r.ts > 5 * L.MIN ? ' · ' + whenLabel(r.ts) : ''), 6000, { a: 'undoLog', v: r.id, label: 'Undo' });
    },
    undoLog(id) { const l = d().logs.find((x) => x.id === id); if (!l) return; d().logs = d().logs.filter((x) => x.id !== id); S.ui.lastDeleted = l; persistNow(); schedule(d()); updateWidget(d()); toast('Removed', 5000, { a: 'restoreLog', label: 'Restore' }); },
    restoreLog() { const l = S.ui.lastDeleted; if (!l) return; d().logs.push(l); d().logs.sort((a, b) => a.ts - b.ts); S.ui.lastDeleted = null; persistNow(); schedule(d()); updateWidget(d()); toast('Restored'); },
    editLog(id) { const l = d().logs.find((x) => x.id === id); if (!l) return; S.ui.draft = { type: l.type, intensity: l.intensity ?? 6, triggers: [...(l.triggers || [])], mood: l.mood || 'Okay', place: l.place || null, unit: l.unit || 'khulla', qty: l.qty || 1, note: l.note || '', source: l.source || (l.type === 'smoke' ? 'loose' : undefined), editId: l.id, ts: l.ts, whenMin: 0 }; go('log'); },
    deleteDraft() { const id = S.ui.draft && S.ui.draft.editId; S.ui.draft = null; back(); if (id) A.undoLog(id); },
    draftWhen(v) { const m = Number(v); const dr = S.ui.draft; if (!m) { dr.ts = null; dr.whenMin = 0; } else { dr.ts = Date.now() - m * L.MIN; dr.whenMin = m; } S.ui.bump = 'when'; tap(); render(); },
    draftTime(v) { const dr = S.ui.draft; const ts = new Date(v).getTime(); if (!v || !isFinite(ts)) return; if (ts > Date.now()) { toast('That time is in the future. Using now.'); dr.ts = null; } else { dr.ts = ts; } dr.whenMin = 0; S.ui.bump = 'when'; render(); },
    outcome(v) { const [w, smoked] = v.split(':').map(Number); const data = d(); const now = Date.now();
      data.outcomes = (data.outcomes || []).filter((o) => o.week !== w).concat({ week: w, ts: now, abstinent7: !smoked, perDay: Math.round((L.smokedBetween(data, now - 7 * L.DAY, now + 1) / 7) * 10) / 10, baseline: data.profile.perDay });
      persistNow(); render(); if (!smoked) celebrate('7 days smoke-free!'); toast(smoked ? 'Thanks for being honest. That’s how progress is measured.' : 'Amazing. Saved to your results.', 4000, { a: 'go', v: 'impact', label: 'See results' }); },
    ringCycle() { S.ui.ringMode = ((S.ui.ringMode || 0) + 1) % 3; S.ui.bump = 'ring'; tap(); render(); },
    quickClose() { closeQuick(); },
    quickFull() { closeQuick(); A.openLog(); },
    quickBuy() { closeQuick(); S.ui.draft = { ...newDraft('buy'), qty: 1 }; go('log'); },
    quickCraving() { closeQuick(); const r = commitLog({ type: 'craving', intensity: 6, triggers: [], mood: 'Okay', note: '', via: 'quick' }); render(); celebrate('+25 XP'); toast('Craving beaten. +25 XP', 6000, { a: 'undoLog', v: r.id, label: 'Undo' }); },
    quickSmoke() { closeQuick(); const src = L.inventory(d()).left > 0 ? 'pack' : 'loose'; const r = commitLog({ type: 'smoke', qty: 1, unit: 'khulla', source: src, intensity: 6, triggers: [], mood: 'Okay', note: '', via: 'quick' }); render(); toast(src === 'pack' ? `Logged 1 · ${L.inventory(d()).left} left in your pack` : 'Logged 1 cigarette.', 6000, { a: 'undoLog', v: r.id, label: 'Undo' }); },
    histFilter(v) { S.ui.histFilter = v; render(); },
    histMore() { S.ui.histDays = (S.ui.histDays || 7) + 14; render(); },
    saveAndSos() { commitLog(); S.ui.route = 'sos'; S.ui.history = ['home']; render(); sosToggle(); },
    slipCause(v) { S.ui.slipCause = v; render(); },
    logSlip() { const c = S.ui.slipCause; S.ui.draft = { ...newDraft('smoke'), triggers: c === 'Stress at work' ? ['Stress'] : c === 'With friends' ? ['Friends & gaff'] : c === 'Drank alcohol' ? ['Alcohol'] : [] }; S.ui.route = 'log'; render(); },
    sos: () => sosToggle(),
    sosClose() { if (S.ui.sos.timer) sosToggle(); back(); },
    cravingPassed() { if (S.ui.sos.timer) sosToggle(); const r = commitLog({ type: 'craving', intensity: 6, triggers: [], mood: 'Okay', note: 'Beaten with SOS', via: 'sos' }); S.ui.route = 'home'; S.ui.history = []; render(); celebrate('+25 XP'); toast('Craving beaten. +25 XP', 6000, { a: 'undoLog', v: r.id, label: 'Undo' }); },
    distract() { const list = ['Name 5 things you can see, 4 you can hear, 3 you can touch.', 'Drink a full glass of cold water, slowly.', 'Walk to the end of the street and back.', 'Chew a clove (laung) or some saunf.', 'Do 15 squats right now.', 'Wash your face with cold water.']; toast(list[Math.floor(Math.random() * list.length)], 4500); },
    startDelay() { S.ui.delay = { end: Date.now() + 600000 }; clearInterval(S.ui.delayTimer); S.ui.delayTimer = setInterval(() => { if (S.ui.route !== 'delay') return; const left = S.ui.delay.end - Date.now(); if (left <= 0) { clearInterval(S.ui.delayTimer); tap(); render(); return; } const el = document.querySelector('[data-live=delay]'); if (el) { el.textContent = Math.floor(left / 60000) + ':' + String(Math.floor((left % 60000) / 1000)).padStart(2, '0'); const bar = el.parentElement.querySelector('.bar i'); if (bar) bar.style.width = 100 - (left / 600000) * 100 + '%'; } }, 1000); if (S.ui.route !== 'delay') go('delay'); else render(); },
    delayWin() { const r = commitLog({ type: 'craving', intensity: 6, triggers: [], note: 'Delay challenge', via: 'delay' }); S.ui.delay = null; S.ui.route = 'home'; S.ui.history = []; render(); celebrate('You did it!'); toast('Delay challenge won! +25 XP', 6000, { a: 'undoLog', v: r.id, label: 'Undo' }); },
    delaySmoke() { clearInterval(S.ui.delayTimer); S.ui.delay = null; S.ui.draft = newDraft('smoke'); S.ui.route = 'log'; render(); },
    delayQuit() { clearInterval(S.ui.delayTimer); S.ui.delay = null; back(); },
    claim(v) { d().challengesDone[v] = Date.now(); persist(); render(); celebrate('+50 XP'); }
  }
});
onInput('note', (v) => { if (S.ui.draft) S.ui.draft.note = v.slice(0, 200); });

// Live clock on Home.
setInterval(() => {
  if (!S.root || S.ui.route !== 'home' || !S.data.profile.onboarded) return;
  const ms = L.stats(S.data).freeMs; const a = document.querySelector('[data-live=dur]'), b = document.querySelector('[data-live=sub]');
  if (a) a.textContent = fmtDur(ms); if (b) b.textContent = fmtSub(ms);
}, 1000);
