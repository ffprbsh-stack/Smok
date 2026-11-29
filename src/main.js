import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/mukta/devanagari-500.css';
import '@fontsource/mukta/devanagari-700.css';
import './styles.css';

import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

import { load, save, saveNow, wipe, defaultData } from './store.js';
import { t, setLang, getLang, num } from './i18n.js';
import * as L from './logic.js';

const native = Capacitor.isNativePlatform();
const $app = document.getElementById('app');

let data = defaultData();
const ui = {
  route: 'home', history: [],
  onb: 0,
  draft: null,
  sos: { step: 0, count: 0, timer: null },
  mic: false,
  range: 'week',
  shareStyle: 0, shareMoney: true,
  slipCause: 'Stress at work',
  toast: null
};

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const persist = () => save(data);
const tap = () => { if (native) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); };
function toast(msg) {
  ui.toast = msg; render();
  clearTimeout(toast.t); toast.t = setTimeout(() => { ui.toast = null; render(); }, 2200);
}
function go(route) { if (route !== ui.route) { ui.history.push(ui.route); ui.route = route; } window.scrollTo(0, 0); render(); }
function back() { ui.route = ui.history.pop() || 'home'; window.scrollTo(0, 0); render(); }

const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>', chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', check: '<path d="M5 12l5 5 9-10"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>', share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
  family: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c.8-3 3-5 6-5s5.2 2 6 5M14 15.5c.6-.3 1.3-.5 2-.5 3 0 5.2 2 6 5"/>',
  money: '<path d="M3 7h18v12H3zM3 11h18M7 15h3"/>', run: '<path d="M13 4a2 2 0 1 0 0 .1M7 21l3-6 3 2 1 4M10 15l1-5 4 2 3-1M8 10l3-1"/>',
  wave: '<path d="M4 12c2-4 5-4 8 0s6 4 8 0M4 17c2-4 5-4 8 0s6 4 8 0M4 7c2-4 5-4 8 0s6 4 8 0"/>', star: '<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>',
  head: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"/>', mountain: '<path d="M3 20l6-10 4 6 3-4 5 8z"/>',
  gift: '<path d="M4 10h16v10H4zM2 7h20v3H2zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', chev: '<path d="M9 5l7 7-7 7"/>'
};
const ic = (n, size = 20, sw = 1.8) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const backBtn = (label = 'Back') => `<button class="icon-btn" data-a="back" aria-label="${label}">${ic('back', 18, 2)}</button>`;

function applyTheme() {
  const p = data.profile;
  const b = L.brandOf(p.brand);
  const root = document.documentElement;
  root.classList.toggle('dark', !!p.dark);
  root.style.setProperty('--ring', b.ring);
  root.style.setProperty('--brand', b.id === 'other' ? '#1E6B57' : b.color);
  if (!p.dark) root.style.setProperty('--accent', b.solid); else root.style.removeProperty('--accent');
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = p.dark ? '#0F1512' : '#F3F5F1';
  setLang(p.lang);
}

function fmtDur(ms) {
  const d = L.splitDuration(ms);
  if (getLang() === 'ne') return d.d ? `${num(d.d)}दि ${num(d.h)}घ` : `${num(d.h)}घ ${num(d.m)}मि`;
  return d.d ? `${d.d}d ${d.h}h` : `${d.h}h ${d.m}m`;
}
function fmtSub(ms) {
  const d = L.splitDuration(ms);
  const pad = (v) => String(v).padStart(2, '0');
  if (getLang() === 'ne') return d.d ? `${num(d.m)} मिनेट ${num(pad(d.s))} सेकेन्ड` : `${num(pad(d.s))} सेकेन्ड`;
  return d.d ? `${d.m} min ${pad(d.s)} s` : `${pad(d.s)} s`;
}
function fmtLeft(ms) {
  const d = L.splitDuration(ms);
  if (d.d) return num(d.d) + (getLang() === 'ne' ? ' दिन' : d.d === 1 ? ' day' : ' days');
  if (d.h) return num(d.h) + (getLang() === 'ne' ? ' घण्टा' : ' h');
  return num(d.m) + (getLang() === 'ne' ? ' मिनेट' : ' min');
}
const rsN = (n) => (getLang() === 'ne' ? 'रु ' + num(Math.round(n).toLocaleString('en-IN')) : L.rs(n));

// ---------- onboarding ----------
function viewOnboarding() {
  const p = data.profile;
  const step = ui.onb;
  const top = `<div class="row">${step > 0 ? `<button class="icon-btn" data-a="onbBack" aria-label="Back">${ic('back', 18, 2)}</button>` : '<b style="font-size:18px;letter-spacing:-.3px">Clear</b>'}
    <div class="progress-top"><i style="width:${((step + 1) / 3) * 100}%"></i></div><span class="small">${step + 1} of 3</span></div>`;

  if (step === 0) {
    const opt = (id, title, desc, cap, bars) => {
      const on = p.goal === id;
      return `<button data-a="setGoal" data-v="${id}" aria-pressed="${on}" class="card" style="border:${on ? '2px solid var(--ink)' : '1px solid var(--line)'};background:${on ? 'var(--hero)' : 'var(--card)'};color:${on ? '#fff' : 'var(--ink)'};text-align:left;display:flex;flex-direction:column;gap:8px;border-radius:24px">
        <div class="between" style="width:100%"><span style="font-size:18px;font-weight:800">${title}</span>
        <span style="width:24px;height:24px;border-radius:12px;border:2px solid ${on ? 'var(--ring)' : '#B8C2BC'};background:${on ? 'var(--ring)' : 'transparent'}"></span></div>
        <span style="font-size:13px;line-height:1.45;opacity:.85">${desc}</span>
        <div style="display:flex;align-items:flex-end;gap:6px;height:36px">${bars.map((h) => `<span style="flex:1;height:${h}px;border-radius:6px;background:${on ? 'var(--ring)' : '#D5DDD8'}"></span>`).join('')}</div>
        <span style="font-size:11px;font-weight:700;opacity:.8">${cap}</span></button>`;
    };
    const today = new Date(); const ymd = (d) => d.toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400e3);
    const sat = new Date(); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7 || 7));
    const chosen = p.startDate || ymd(today);
    const dates = [['Today', ymd(today)], ['Tomorrow', ymd(tomorrow)], ['This Saturday', ymd(sat)]];
    return `<main class="screen">${top}
      <div class="col"><h1 class="h1">How do you want to quit?</h1><span class="sub">Both work. You can switch any time.</span></div>
      ${opt('stop', 'Stop on a set day', 'Pick a quit day. Coach preps you and stays close for the first two weeks.', 'From your quit day: zero', [34, 34, 34, 4, 4, 4, 4, 4])}
      ${opt('cut', 'Cut down step by step', 'Your daily limit drops every week until you reach zero in six weeks.', 'Week 1 → Week 6: down to zero', [34, 29, 24, 19, 14, 9, 6, 4])}
      <div class="col" style="gap:10px"><span class="h3">${p.goal === 'stop' ? 'When is your quit day?' : 'When should the plan start?'}</span>
      <div class="wrap">${dates.map(([l, v]) => `<button class="chip ${chosen === v ? 'on' : ''}" data-a="setDate" data-v="${v}">${l}</button>`).join('')}
      <label class="chip" style="display:inline-flex;align-items:center;gap:6px">Pick<input type="date" data-in="date" value="${chosen}" style="border:none;background:none;font:inherit;width:118px"></label></div></div>
      <button class="btn mt-auto" data-a="onbNext">Continue</button></main>`;
  }
  if (step === 1) {
    const b = L.brandOf(p.brand);
    const price = p.prices[p.brand];
    const month = price ? Math.round(p.perDay * (price / 20) * 30) : 0;
    return `<main class="screen">${top}
      <div class="col"><h1 class="h1">What do you usually smoke?</h1><span class="sub">We use it to work out your real savings.</span></div>
      <div class="grid2">${L.BRANDS.map((x) => {
        const on = x.id === p.brand; const pr = p.prices[x.id];
        return `<button class="brand-card ${x.id === 'other' ? 'other' : ''} ${on ? 'on' : ''}" style="${x.id === 'other' ? '' : 'background:' + x.color}" data-a="setBrand" data-v="${x.id}" aria-pressed="${on}">
          <span style="position:relative;font-size:15px;font-weight:800">${x.name}</span>
          <span style="position:relative;font-size:11px;font-weight:700;opacity:.85">${x.sub} · ${pr ? 'Rs ' + pr : 'set price'}</span>
          ${on ? `<span class="check">${ic('check', 14, 3)}</span>` : ''}</button>`;
      }).join('')}</div>
      <div class="grid2">
        <div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span class="small">Cigarettes a day</span>
          <div class="stepper" style="justify-content:space-between"><button data-a="perDay" data-v="-1" aria-label="Fewer">−</button><b style="font-size:22px">${p.perDay}</b><button class="plus" data-a="perDay" data-v="1" aria-label="More">+</button></div></div>
        <div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><label class="small" for="price">${esc(b.name)} · pack of 20 (Rs)</label>
          <input id="price" class="field" inputmode="numeric" placeholder="Enter price" data-in="price" value="${price ?? ''}" style="height:44px;font-weight:800;font-size:18px;background:var(--bg)"></div>
      </div>
      <div class="hero row" style="border-radius:24px;padding:16px 18px;gap:14px">
        <div style="width:52px;height:52px;flex-shrink:0;border-radius:26px;border:5px solid var(--brand)"></div>
        <div class="col" style="gap:2px"><span class="muted" style="font-size:12px;font-weight:600">Quitting ${b.id === 'other' ? 'smoking' : esc(b.name)} saves you</span>
        <span id="month" style="font-size:24px;font-weight:800">${price ? L.rs(month) : 'Rs —'}<span class="muted" style="font-size:13px;font-weight:600"> / month</span></span>
        <span id="year" style="font-size:12px;color:var(--ring);font-weight:700">${price ? L.rs(month * 12) + ' a year' : 'Enter the price above'}</span></div></div>
      <button class="btn brand mt-auto" data-a="onbNext">Continue</button></main>`;
  }
  const reasons = [['Health', 'heart'], ['Family', 'family'], ['Money', 'money'], ['Fitness', 'run'], ['Fresh breath', 'wave'], ['Feel free', 'star']];
  return `<main class="screen">${top}
    <div class="col"><h1 class="h1">Why are you quitting?</h1><span class="sub">Coach shows you this when a craving hits.</span></div>
    <div class="grid3" style="gap:8px">${reasons.map(([r, i]) => { const on = p.reasons.includes(r);
      return `<button data-a="toggleReason" data-v="${r}" aria-pressed="${on}" style="height:84px;border-radius:18px;border:1px solid ${on ? 'var(--ink)' : 'var(--line)'};background:${on ? 'var(--ink)' : 'var(--card)'};color:${on ? 'var(--bg)' : 'var(--ink)'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:12px;font-weight:800">${ic(i, 22)}${r}</button>`; }).join('')}</div>
    <div class="col" style="gap:6px"><label class="lbl" for="name">Your name</label><input id="name" class="field" data-in="name" value="${esc(p.name)}" placeholder="What should Coach call you?"></div>
    <div class="col" style="gap:6px"><label class="lbl" for="why">In your own words</label><textarea id="why" class="field" rows="3" data-in="why" placeholder="I want to run with my kids without getting out of breath.">${esc(p.why)}</textarea></div>
    <button class="btn mt-auto" data-a="finishOnb">Start my journey</button></main>`;
}

// ---------- tabs ----------
function tabs(active) {
  const b = (r, icon, label) => `<button class="${active === r ? 'on' : ''}" data-a="go" data-v="${r}" aria-current="${active === r ? 'page' : 'false'}">${ic(icon, 22)}${label}</button>`;
  return `<nav class="tabs" aria-label="Main">${b('home', 'home', t('home'))}${b('insights', 'chart', t('insights'))}
    <button class="fab" data-a="openLog" aria-label="${t('logMoment')}">${ic('plus', 26, 2.2)}</button>${b('coach', 'chat', t('coach'))}${b('profile', 'user', t('profile'))}</nav>`;
}

// ---------- home ----------
function viewHome() {
  const p = data.profile; const now = Date.now();
  const st = L.stats(data, now);
  const ms = L.nextMilestone(st.freeMs);
  const hr = new Date().getHours();
  const greet = hr < 12 ? t('greetMorning') : hr < 17 ? t('greetAfternoon') : t('greetEvening');
  const dayN = Math.floor(st.days) + 1;
  const fc = L.forecast(data, now);
  const why = fc && fc.trigger ? (getLang() === 'ne' ? ` (${fc.trigger})` : `, usually ${fc.trigger.toLowerCase()}`) : '';
  let fcText;
  if (!fc) fcText = t('insightEmpty');
  else if (fc.inMin === 0) fcText = t('forecastNow', { why });
  else if (fc.inMin <= 120) fcText = t('forecastSoon', { min: num(fc.inMin), why });
  else fcText = t('forecastLater', { hour: L.fmtHour(fc.hour), why });
  const limit = L.dailyLimit(data, now); const today = L.smokedOn(data, now);
  const offset = 490 - 490 * ms.progress;
  const freeMs = st.freeMs;
  const recov = L.MILESTONES.slice(1, 4).map(([at, , text]) => ({ text, pct: Math.min(100, Math.round((freeMs / at) * 100)) }));
  const nextRec = recov.find((r) => r.pct < 100) || recov[recov.length - 1];
  const doneRec = [...recov].reverse().find((r) => r.pct >= 100);
  return `<main class="screen with-nav">
    <div class="between"><div class="col" style="gap:2px"><span class="small" style="font-weight:500">${greet}${p.name ? ', ' + esc(p.name) : ''}</span>
      <h1 class="h2">${st.days < 1 && !L.smokes(data).length ? t('dayZero') : t('dayN', { n: num(dayN) })}</h1></div>
      <div class="row" style="gap:8px"><button class="pill-btn" data-a="toggleLang" aria-label="Switch language">${getLang() === 'ne' ? 'EN' : 'नेपाली'}</button></div></div>

    <section class="hero" style="display:flex;flex-direction:column;align-items:center;gap:10px">
      <span class="eyebrow">${t('smokeFreeFor')}</span>
      <div class="ring"><svg width="176" height="176" viewBox="0 0 176 176" aria-hidden="true">
        <circle cx="88" cy="88" r="78" fill="none" stroke="#2A3830" stroke-width="10"/>
        <circle cx="88" cy="88" r="78" fill="none" stroke="var(--ring)" stroke-width="10" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="${offset}" transform="rotate(-90 88 88)" style="animation:ringIn 1.6s cubic-bezier(.2,.8,.2,1) both"/></svg>
        <div class="center"><span class="time" data-live="dur">${fmtDur(freeMs)}</span><span class="muted" style="font-size:13px" data-live="sub">${fmtSub(freeMs)}</span></div></div>
      <span class="chip-dark"><span class="dot"></span>${t('nextMilestone', { label: ms.label, left: fmtLeft(ms.leftMs) })}</span>
    </section>

    <div class="grid3">
      <button class="card" data-a="go" data-v="goals" style="border:none;text-align:left;padding:12px 14px"><div class="big">${rsN(st.saved)}</div><div class="small" style="font-weight:500">${t('moneySaved')}</div></button>
      <div class="card" style="padding:12px 14px"><div class="big">${num(st.notSmoked)}</div><div class="small" style="font-weight:500">${t('notSmoked')}</div></div>
      <div class="card" style="padding:12px 14px"><div class="big">${num(st.beaten)} / ${num(st.urges)}</div><div class="small" style="font-weight:500">${t('cravingsBeaten')}</div></div>
    </div>
    ${p.goal === 'cut' ? `<div class="card" style="padding:12px 16px"><div class="between"><span style="font-size:14px;font-weight:700">${t('todayLimit', { n: num(today), limit: num(limit) })}</span><span class="small">${today > limit ? t('overLimit') : t('onTrack')}</span></div>
      <div class="bar" style="margin-top:8px"><i style="width:${limit ? Math.min(100, (today / limit) * 100) : today ? 100 : 0}%;background:${today > limit ? 'var(--warn)' : 'var(--accent)'}"></i></div></div>` : ''}

    <section class="soft" style="display:flex;flex-direction:column;gap:10px">
      <div class="row" style="align-items:flex-start"><span class="badge-ico">${ic(fc ? 'clock' : 'spark', 18)}</span>
        <div class="col"><span class="eyebrow">${fc ? t('forecast') : t('insight')}</span><span style="font-size:14px;line-height:1.45;font-weight:600">${esc(fcText)}</span></div></div>
      ${fc ? `<button class="btn-sm" style="align-self:flex-end" data-a="go" data-v="coach">${t('makePlan')}</button>` : ''}
    </section>

    <section class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="between"><h2 class="h3">${t('bodyRecovery')}</h2><button data-a="go" data-v="health" style="background:none;border:none;color:var(--accent);font-weight:700;font-size:13px">${t('seeAll')}</button></div>
      ${[doneRec, nextRec].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map((r) => `<div class="col" style="gap:6px"><div class="between" style="font-size:13px"><span style="font-weight:600">${r.text}</span><span style="font-weight:700;color:${r.pct >= 100 ? 'var(--accent)' : 'var(--muted)'}">${r.pct >= 100 ? t('done') : num(r.pct) + '%'}</span></div><div class="bar"><i style="width:${r.pct}%"></i></div></div>`).join('')}
    </section>
  </main>${tabs('home')}`;
}

// ---------- log ----------
function newDraft(type = 'craving') { return { type, intensity: 6, triggers: [], mood: 'Okay', unit: 'khulla', qty: 1, note: '' }; }
function viewLog() {
  const d = ui.draft; const p = data.profile;
  const cost = d.unit === 'pack' ? d.qty * L.packPrice(p) : d.qty * p.stickPrice;
  const isWin = d.type === 'craving';
  const lvColor = (n) => n <= d.intensity ? (n > 7 ? '#C9613D' : n > 4 ? '#E3A04E' : '#1E6B57') : 'var(--track)';
  return `<main class="screen" style="gap:14px">
    <div class="between"><button class="icon-btn" data-a="back" aria-label="Close">${ic('close', 18, 2)}</button><span class="h3" style="font-size:16px">${t('logMoment')}</span>
      <span class="small" style="width:44px;text-align:right">${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div>
    <div class="seg"><button class="${isWin ? 'on' : ''}" data-a="draftType" data-v="craving">${t('beatCraving')}</button><button class="${!isWin ? 'on' : ''}" data-a="draftType" data-v="smoke">${t('smoked')}</button></div>
    <div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="between"><span class="h3">${t('howStrong')}</span><span style="font-size:26px;font-weight:800;color:var(--accent)">${num(d.intensity)}<span class="small"> / ${num(10)}</span></span></div>
      <div class="levels">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button data-a="draftLevel" data-v="${n}" aria-label="Intensity ${n}" style="background:${lvColor(n)}"></button>`).join('')}</div>
      <div class="between small"><span>${t('mild')}</span><span>${t('intense')}</span></div></div>
    <div class="col" style="gap:10px"><span class="h3">${t('whatTriggered')}</span>
      <div class="wrap">${L.TRIGGERS.map((x) => `<button class="chip ${d.triggers.includes(x) ? 'on' : ''}" data-a="draftTrig" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
    <div class="col" style="gap:10px"><span class="h3">${t('feeling')}</span>
      <div class="moods">${L.MOODS.map(([m, c]) => `<button class="${d.mood === m ? 'on' : ''}" data-a="draftMood" data-v="${m}"><i style="background:${c}"></i>${m}</button>`).join('')}</div></div>
    ${!isWin ? `<div class="card between" style="padding:12px 14px">
      <div class="seg" style="padding:3px;border-radius:12px"><button class="${d.unit === 'khulla' ? 'on' : ''}" data-a="draftUnit" data-v="khulla" style="height:38px">${t('khulla')}</button><button class="${d.unit === 'pack' ? 'on' : ''}" data-a="draftUnit" data-v="pack" style="height:38px">${t('pack')}</button></div>
      <div class="stepper"><button data-a="draftQty" data-v="-1" aria-label="Fewer">−</button><b style="min-width:58px;text-align:center;font-size:15px">${d.qty} ${d.unit === 'pack' ? (d.qty === 1 ? 'pack' : 'packs') : (d.qty === 1 ? 'stick' : 'sticks')}</b><button class="plus" data-a="draftQty" data-v="1" aria-label="More">+</button></div></div>
      <span class="small" style="margin-top:-6px">About ${L.rs(cost)} spent</span>` : ''}
    <div class="col" style="gap:6px"><label class="lbl" for="note">${t('note')}</label><input id="note" class="field" data-in="note" value="${esc(d.note)}" placeholder="Where were you? What helped?"></div>
    <div class="col mt-auto" style="gap:10px">${isWin ? `<button class="btn softbtn" data-a="saveAndSos">${ic('spark', 18)}${t('sos')}</button>` : ''}
      <button class="btn" data-a="saveLog">${isWin ? t('saveWin') : t('saveLog')}</button></div>
  </main>`;
}

// ---------- coach ----------
const SOS = [['breatheReady', '1:00', 56], ['breatheIn', 4, 104], ['hold', 4, 104], ['breatheOut', 6, 48]];
function viewCoach() {
  const s = ui.sos; const step = SOS[s.step];
  const why = data.profile.why;
  const chat = data.chat.slice(-30);
  return `<main class="screen" style="padding-bottom:calc(16px + var(--safe-bottom))">
    <div class="row">${backBtn()}<span class="badge-ico" style="width:44px;height:44px;border-radius:22px">${ic('spark', 20)}</span>
      <div class="col" style="gap:2px"><span class="h3" style="font-size:16px">${t('coach')}</span><span class="small" style="color:var(--accent)">Works offline · English / नेपाली</span></div></div>
    <section class="hero row" style="gap:16px;border-radius:26px">
      <div class="orb-wrap"><div class="bg"></div><div class="orb" style="width:${step[2]}px;height:${step[2]}px"></div><span>${s.step === 0 ? step[1] : num(s.count)}</span></div>
      <div class="col" style="gap:8px"><span class="eyebrow">${t('cravingSos')}</span><span style="font-size:18px;font-weight:800">${t(step[0])}</span>
        <span class="muted" style="font-size:12px;line-height:1.4">${t('sosText')}</span>
        <button class="btn-sm" style="align-self:flex-start;background:#fff;color:#15201A;height:44px" data-a="sos">${s.timer ? t('stop') : t('start')}</button></div>
    </section>
    <div class="chat">
      ${why ? `<div class="bubble reason"><div class="eyebrow" style="margin-bottom:4px">Your reason</div><b>“${esc(why)}”</b></div>` : ''}
      ${chat.length ? chat.map((m) => `<div class="bubble ${m.from}">${esc(m.text)}</div>`).join('') : `<div class="bubble coach">Hi${data.profile.name ? ' ' + esc(data.profile.name) : ''}. Tell me how you're feeling, or tap SOS when a craving hits.</div>`}
    </div>
    <div class="wrap"><button class="chip" data-a="quick" data-v="It passed">${t('itPassed')}</button><button class="chip" data-a="quick" data-v="Distract me">${t('distract')}</button><button class="chip" data-a="go" data-v="slip">${t('slipped')}</button></div>
    <form class="composer" data-form="chat">
      <button type="button" class="round ${ui.mic ? 'live' : ''}" data-a="mic" aria-label="Talk by voice" aria-pressed="${ui.mic}">${ic('mic', 20, 1.9)}</button>
      <label class="sr" for="msg">Message Coach</label><input id="msg" class="field" autocomplete="off" placeholder="${ui.mic ? t('listening') : t('talk')}">
      <button type="submit" class="round send" aria-label="Send">${ic('send', 20, 2)}</button></form>
  </main>`;
}
const DISTRACT = ['Name 5 things you can see, 4 you can hear, 3 you can touch.', 'Drink a full glass of cold water, slowly.', 'Walk to the end of the street and back.', 'Text a friend something kind.', 'Chew a clove (laung) or some saunf.', 'Do 15 squats right now.'];
function coachSay(text) {
  data.chat.push({ from: 'me', text, ts: Date.now() });
  let reply;
  if (text === 'Distract me') reply = DISTRACT[Math.floor(Math.random() * DISTRACT.length)];
  else if (text === 'It passed') { reply = 'Brilliant. That is one more craving beaten. I logged it for you.'; data.logs.push({ id: crypto.randomUUID?.() || String(Date.now()), ts: Date.now(), type: 'craving', intensity: 5, triggers: [], mood: 'Okay', unit: 'khulla', qty: 0, note: 'Passed in Coach' }); }
  else reply = L.coachReply(text, data);
  data.chat.push({ from: 'coach', text: reply, ts: Date.now() + 1 });
  persist(); render();
  setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30);
}
function sosToggle() {
  const s = ui.sos;
  if (s.timer) { clearInterval(s.timer); s.timer = null; s.step = 0; render(); return; }
  s.step = 1; s.count = SOS[1][1]; tap();
  s.timer = setInterval(() => {
    s.count -= 1;
    if (s.count <= 0) { s.step = s.step === 3 ? 1 : s.step + 1; s.count = SOS[s.step][1]; tap(); }
    if (ui.route === 'coach') render(); else { clearInterval(s.timer); s.timer = null; s.step = 0; }
  }, 1000);
  render();
}
async function micToggle() {
  if (ui.mic) { ui.mic = false; try { await SpeechRecognition.stop(); } catch (e) {} render(); return; }
  const lang = getLang() === 'ne' ? 'ne-NP' : 'en-US';
  try {
    if (native) {
      const { available } = await SpeechRecognition.available();
      if (!available) return toast('Voice input is not available on this phone');
      await SpeechRecognition.requestPermissions();
      ui.mic = true; render();
      const res = await SpeechRecognition.start({ language: lang, maxResults: 1, partialResults: false, popup: true, prompt: 'Talk to Coach' });
      ui.mic = false;
      const said = res?.matches?.[0];
      if (said) coachSay(said); else render();
    } else {
      const R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) return toast('Voice input is not supported in this browser');
      const r = new R(); r.lang = lang; ui.mic = true; render();
      r.onresult = (e) => { ui.mic = false; coachSay(e.results[0][0].transcript); };
      r.onerror = r.onend = () => { if (ui.mic) { ui.mic = false; render(); } };
      r.start();
    }
  } catch (e) { ui.mic = false; render(); toast('Could not start voice input'); }
}

// ---------- insights ----------
function viewInsights() {
  const st = L.stats(data);
  const series = ui.range === 'week' ? L.last7(data) : L.lastWeeks(data);
  const max = Math.max(data.profile.perDay, ...series.map((x) => x.v), 1);
  const avg = series.reduce((a, x) => a + x.v, 0) / series.length;
  const trig = L.triggerCounts(data).slice(0, 4);
  const pat = L.pattern(data);
  const free = st.freeMs / 86400e3;
  const bestDays = Math.max(free, ...[0]);
  return `<main class="screen with-nav">
    <div class="between"><h1 class="h2" style="font-size:24px">${t('insights')}</h1>
      <div class="seg" style="padding:3px;border-radius:14px"><button class="${ui.range === 'week' ? 'on' : ''}" data-a="range" data-v="week" style="height:38px">Week</button><button class="${ui.range === 'month' ? 'on' : ''}" data-a="range" data-v="month" style="height:38px">7 weeks</button></div></div>
    <section class="card" style="display:flex;flex-direction:column;gap:14px;border-radius:24px">
      <div class="between" style="align-items:flex-end"><div class="col" style="gap:2px"><span class="small">Cigarettes per day</span><span style="font-size:30px;font-weight:800;letter-spacing:-.6px">${avg.toFixed(1)} avg</span></div>
        <span style="background:var(--soft);color:var(--accent);font-size:12px;font-weight:800;padding:6px 10px;border-radius:999px">${st.reduction >= 0 ? '−' : '+'}${Math.abs(st.reduction)}% vs. start</span></div>
      <div class="chart">${series.map((x) => `<div class="b"><i class="${x.v === 0 ? 'zero' : ''}" style="height:${Math.max(6, Math.round((x.v / max) * 92))}px"></i><span>${x.label}</span></div>`).join('')}</div>
    </section>
    <section class="card" style="display:flex;flex-direction:column;gap:12px;border-radius:24px"><h2 class="h3">Top triggers</h2>
      ${trig.length ? trig.map((x, i) => `<div class="col" style="gap:6px"><div class="between" style="font-size:13px;font-weight:600"><span>${esc(x.name)}</span><span class="small">${x.pct}%</span></div><div class="bar" style="height:8px"><i style="width:${x.pct}%;background:${['var(--ink)', 'var(--accent)', 'var(--ring)', '#B8C2BC'][i]}"></i></div></div>`).join('') : '<span class="sub">Pick triggers when you log, and they will show up here.</span>'}
    </section>
    <section class="hero row" style="align-items:flex-start;border-radius:22px;padding:16px">
      <span class="badge-ico" style="background:var(--ring);color:#15201A">${ic('spark', 18)}</span>
      <div class="col"><span class="eyebrow">${pat ? 'Pattern found' : 'Learning your patterns'}</span>
      <span style="font-size:14px;line-height:1.45;font-weight:500">${pat ? `${pat.share}% of your cigarettes come with “${esc(pat.trigger.toLowerCase())}”. Plan a swap for that moment this week.` : 'After a few logs I will show what sets off your cravings, and when.'}</span></div></section>
    <div class="grid3">${L.STREAK_BADGES.slice(0, 3).map(([d, label]) => { const got = bestDays >= d;
      return `<button class="card" data-a="${got ? 'shareBadge' : 'noop'}" data-v="${label}" style="border:none;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px;opacity:${got ? 1 : .7}">
        <span style="width:30px;height:30px;border-radius:15px;${got ? 'background:var(--accent)' : 'border:2px dashed #B8C2BC'}"></span><span style="font-size:12px;font-weight:800">${label}${got ? ' · Share' : ''}</span></button>`; }).join('')}</div>
  </main>${tabs('insights')}`;
}

// ---------- health ----------
function viewHealth() {
  const free = L.stats(data).freeMs;
  const reached = L.MILESTONES.filter(([at]) => free >= at).length;
  return `<main class="screen">
    <div class="row">${backBtn()}<h1 class="h2" style="font-size:20px">Your body is healing</h1></div>
    <section class="hero between" style="border-radius:24px;padding:16px 18px"><div class="col"><span class="eyebrow">Milestones reached</span><span style="font-size:28px;font-weight:800">${reached} <span class="muted" style="font-size:15px;font-weight:600">of ${L.MILESTONES.length}</span></span></div>
      <div class="row" style="gap:5px">${L.MILESTONES.map(([at], i) => `<span style="width:8px;height:28px;border-radius:4px;background:${free >= at ? 'var(--ring)' : i === reached ? '#2C7F74' : '#2A3830'}"></span>`).join('')}</div></section>
    <div class="timeline">${L.MILESTONES.map(([at, time, text], i) => {
      const done = free >= at; const now = !done && i === reached; const last = i === L.MILESTONES.length - 1;
      return `<div class="step"><div class="rail"><span class="node ${done ? 'done' : now ? 'now' : ''}">${done ? ic('check', 12, 3.5) : ''}</span>${last ? '' : `<span class="line ${done ? 'done' : ''}"></span>`}</div>
        <div class="body"><div class="between"><span style="font-size:12px;font-weight:800;color:${done || now ? 'var(--accent)' : 'var(--muted)'}">${time}</span><span class="small">${done ? 'Reached' : now ? 'In ' + fmtLeft(at - free) : ''}</span></div>
        <span style="font-size:14px;font-weight:700;line-height:1.35">${text}</span>${now ? `<div class="bar" style="margin-top:4px"><i style="width:${Math.round((free / at) * 100)}%"></i></div>` : ''}</div></div>`; }).join('')}</div>
    <span class="small" style="font-weight:500">Milestones are general guidance from public health sources, not medical advice.</span>
  </main>`;
}

// ---------- goals ----------
function viewGoals() {
  const st = L.stats(data); const g = data.goal;
  const list = [...L.SAVINGS_GOALS, { name: g.customName || 'Your own goal', price: Number(g.customPrice) || 5000, custom: true }];
  const cur = list[g.index] || list[0];
  const pct = Math.min(100, Math.round((st.saved / cur.price) * 100));
  const days = st.perDaySaved ? Math.ceil((cur.price - st.saved) / st.perDaySaved) : 0;
  const icons = ['head', 'mountain', 'gift', 'plus'];
  return `<main class="screen">
    <div class="row">${backBtn()}<h1 class="h2" style="font-size:20px">Savings goals</h1></div>
    <section class="hero row" style="gap:20px;border-radius:28px;padding:20px">
      <div class="jar"><div class="lid"></div><div class="glass"><i style="height:${Math.max(pct, 4)}%"></i></div><b>${pct}%</b></div>
      <div class="col" style="gap:6px"><span class="eyebrow">Saving for</span><span style="font-size:20px;font-weight:800;line-height:1.2">${esc(cur.name)}</span>
        <span class="muted" style="font-size:13px;font-weight:600">${L.rs(st.saved)} of ${L.rs(cur.price)}</span>
        <span style="font-size:13px;font-weight:700;background:var(--heroChip);border-radius:12px;padding:8px 10px">${days > 0 ? 'About ' + days + ' more smoke-free days' : 'You can afford it now'}</span></div></section>
    <div class="grid3">${[[st.perDaySaved, 'per day'], [st.perDaySaved * 30, 'per month'], [st.perDaySaved * 365, 'per year']].map(([v, l]) => `<div class="card" style="padding:12px"><div style="font-size:16px;font-weight:800">${L.rs(v)}</div><div class="small" style="font-weight:500">${l}</div></div>`).join('')}</div>
    <h2 class="h3">Pick a goal</h2>
    <div class="col" style="gap:8px">${list.map((x, i) => `<button class="goal-row ${g.index === i ? 'on' : ''}" data-a="pickGoal" data-v="${i}"><span style="width:40px;height:40px;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic(icons[i], 20)}</span>
      <span class="grow" style="font-size:14px;font-weight:800">${esc(x.name)}</span><span class="small">${L.rs(x.price)}</span></button>`).join('')}</div>
    ${g.index === 3 ? `<div class="grid2"><div class="col" style="gap:6px"><label class="lbl" for="gname">Goal</label><input id="gname" class="field" data-in="goalName" value="${esc(g.customName)}" placeholder="e.g. New shoes"></div>
      <div class="col" style="gap:6px"><label class="lbl" for="gprice">Amount (Rs)</label><input id="gprice" class="field" inputmode="numeric" data-in="goalPrice" value="${esc(g.customPrice)}"></div></div>
      <button class="btn ghost" data-a="render">Update goal</button>` : ''}
  </main>`;
}

// ---------- slip ----------
const SLIP = {
  'Stress at work': 'Stress slips cluster at certain hours. Coach will flag your riskiest time on Home, so you can plan a 2-minute reset.',
  'With friends': 'Tell one friend you are quitting. Hold a chiya or water in your hand when the group lights up.',
  'Drank alcohol': 'Alcohol lowers your guard. On nights out, decide in advance and keep your hands busy.',
  'Just a craving': 'Cravings peak and fade within minutes. Tap SOS the moment it starts, before reaching for a pack.',
  'Something else': 'Tell Coach what happened in your own words, and we will adjust from there.'
};
function viewSlip() {
  const st = L.stats(data);
  return `<main class="screen slip-bg" style="gap:12px">
    <button class="icon-btn" style="align-self:flex-end" data-a="back" aria-label="Close">${ic('close', 18, 2)}</button>
    <div class="col" style="gap:8px"><h1 class="h1" style="font-size:27px">One slip isn't starting over.</h1>
      <span class="sub" style="font-size:15px">Most people who quit for good slipped along the way. Let's learn from this one.</span></div>
    <section class="card" style="border-radius:24px;display:flex;flex-direction:column;gap:12px"><span class="eyebrow">Your progress is safe</span>
      <div class="grid3" style="gap:8px"><div class="col" style="gap:2px"><b style="font-size:20px">${fmtDur(st.freeMs)}</b><span class="small" style="font-weight:500">current run</span></div>
      <div class="col" style="gap:2px"><b style="font-size:20px">${L.rs(st.saved)}</b><span class="small" style="font-weight:500">still saved</span></div>
      <div class="col" style="gap:2px"><b style="font-size:20px">${st.reduction >= 0 ? '−' : '+'}${Math.abs(st.reduction)}%</b><span class="small" style="font-weight:500">vs. when you started</span></div></div></section>
    <div class="col" style="gap:10px"><span class="h3">What happened?</span><div class="wrap">${Object.keys(SLIP).map((c) => `<button class="chip ${ui.slipCause === c ? 'on' : ''}" data-a="slipCause" data-v="${c}">${c}</button>`).join('')}</div></div>
    <section class="hero row" style="align-items:flex-start;border-radius:22px;padding:16px"><span class="badge-ico" style="background:var(--ring);color:#15201A">${ic('spark', 18)}</span>
      <div class="col"><span class="eyebrow">Next time</span><span style="font-size:14px;line-height:1.45">${SLIP[ui.slipCause]}</span></div></section>
    <div class="col mt-auto" style="gap:10px"><button class="btn" data-a="logSlip">Log it and keep going</button><button class="btn ghost" data-a="go" data-v="coach">Talk it through with Coach</button></div>
  </main>`;
}

// ---------- share ----------
const SHARE_STYLES = [['#0F766B', '#BFF0E6'], ['#A81A28', '#FFD3D6'], ['#15201A', '#9FD8BF']];
function viewShare() {
  const st = L.stats(data); const label = data.lastShared || '24 hours';
  const [bg, lb] = SHARE_STYLES[ui.shareStyle];
  return `<main class="screen">
    <div class="row">${backBtn()}<h1 class="h2" style="font-size:20px">Share your milestone</h1></div>
    <div class="share-card" style="background:${bg}"><span class="c1"></span><b style="position:relative;font-size:15px">Clear</b>
      <div class="col" style="position:relative;gap:6px"><span style="font-size:12px;letter-spacing:1.6px;font-weight:800;color:${lb}">MILESTONE UNLOCKED</span>
        <span style="font-size:54px;font-weight:800;letter-spacing:-2px;line-height:1">${label}</span><span style="font-size:22px;font-weight:700">smoke-free</span></div>
      <div class="row" style="position:relative;gap:22px">${ui.shareMoney ? `<div class="col" style="gap:2px"><b style="font-size:20px">${L.rs(st.saved)}</b><span style="font-size:12px;color:${lb};font-weight:600">saved</span></div>` : ''}
        <div class="col" style="gap:2px"><b style="font-size:20px">${st.notSmoked}</b><span style="font-size:12px;color:${lb};font-weight:600">cigarettes not smoked</span></div></div></div>
    <div class="between"><div class="row" style="gap:10px">${SHARE_STYLES.map(([c], i) => `<button class="swatch ${ui.shareStyle === i ? 'on' : ''}" style="background:${c}" data-a="shareStyle" data-v="${i}" aria-label="Card colour ${i + 1}"></button>`).join('')}</div>
      <button class="pill-btn row" style="gap:8px" data-a="shareMoney" aria-pressed="${ui.shareMoney}"><span class="switch ${ui.shareMoney ? 'on' : ''}" style="width:40px;height:24px;pointer-events:none" aria-hidden="true"></span>Show savings</button></div>
    <button class="btn mt-auto" data-a="doShare">${ic('share', 18, 2)}Share</button>
  </main>`;
}

// ---------- profile ----------
function viewProfile() {
  const p = data.profile; const b = L.brandOf(p.brand);
  const sw = (key, label, sub) => `<div class="item"><div class="col" style="gap:2px"><span>${label}</span><span class="small" style="font-weight:500">${sub}</span></div><button class="switch ${p[key] ? 'on' : ''}" role="switch" aria-checked="${!!p[key]}" aria-label="${label}" data-a="toggle" data-v="${key}"></button></div>`;
  return `<main class="screen with-nav">
    <h1 class="h2" style="font-size:24px">${t('profile')}</h1>
    <section class="hero row" style="border-radius:24px;padding:16px;gap:14px"><span style="width:52px;height:52px;border-radius:26px;background:var(--brand);color:#fff;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0">${esc((p.name || 'C')[0].toUpperCase())}</span>
      <div class="col grow" style="gap:3px"><b style="font-size:17px">${esc(p.name || 'You')}</b><span class="muted" style="font-size:12px;font-weight:600">${esc(b.name)} · ${p.perDay} a day · ${p.goal === 'cut' ? 'Cutting down' : 'Quit day'}</span></div>
      <button class="btn-sm" style="background:var(--heroChip);color:#fff" data-a="editPlan">${t('editPlan')}</button></section>
    <div class="list">
      <div class="item"><span>${t('language')}</span><div class="seg" style="padding:3px;border-radius:12px"><button class="${getLang() === 'en' ? 'on' : ''}" data-a="setLang" data-v="en" style="height:34px">English</button><button class="${getLang() === 'ne' ? 'on' : ''}" data-a="setLang" data-v="ne" style="height:34px">नेपाली</button></div></div>
      ${sw('dark', t('darkMode'), 'Easier on the eyes at night')}
      ${sw('reminders', t('reminders'), 'Daily at 8:00 pm, plus a heads-up before risky times')}
    </div>
    <div class="list">
      <div class="item"><span>Loose cigarette price</span><div class="stepper"><button data-a="stick" data-v="-1" aria-label="Lower">−</button><b style="min-width:52px;text-align:center">Rs ${p.stickPrice}</b><button class="plus" data-a="stick" data-v="1" aria-label="Higher">+</button></div></div>
      <button class="item" data-a="go" data-v="health">Health timeline ${ic('chev', 18)}</button>
      <button class="item" data-a="go" data-v="goals">Savings goals ${ic('chev', 18)}</button>
      <button class="item" data-a="export">${t('exportData')} ${ic('download', 18)}</button>
      <button class="item" data-a="reset" style="color:var(--warn)">${t('resetData')} ${ic('trash', 18)}</button>
    </div>
    <span class="small" style="font-weight:500;text-align:center">All your data stays on this phone. ${data.logs.length} logs saved.</span>
  </main>${tabs('profile')}`;
}

// ---------- render ----------
function render() {
  applyTheme();
  let html;
  if (!data.profile.onboarded) html = viewOnboarding();
  else html = ({ home: viewHome, log: viewLog, coach: viewCoach, insights: viewInsights, health: viewHealth, goals: viewGoals, slip: viewSlip, share: viewShare, profile: viewProfile }[ui.route] || viewHome)();
  if (ui.toast) html += `<div class="toast" role="status">${esc(ui.toast)}</div>`;
  const focused = document.activeElement && document.activeElement.id;
  const caret = focused && document.activeElement.selectionStart;
  $app.innerHTML = html;
  const key = data.profile.onboarded ? ui.route : 'onb' + ui.onb;
  if (key !== render.last) { const m = $app.querySelector('main'); if (m) m.classList.add('enter'); render.last = key; }
  if (focused) { const el = document.getElementById(focused); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) {} } }
}

// Live clock on Home without rebuilding the page.
setInterval(() => {
  if (!data.profile.onboarded || ui.route !== 'home') return;
  const ms = L.stats(data).freeMs;
  const d = document.querySelector('[data-live=dur]'); const s = document.querySelector('[data-live=sub]');
  if (d) d.textContent = fmtDur(ms); if (s) s.textContent = fmtSub(ms);
}, 1000);

// ---------- actions ----------
const A = {
  noop() {}, render() { render(); toast('Saved'); },
  back, go: (v) => go(v),
  onbBack() { ui.onb = Math.max(0, ui.onb - 1); render(); },
  onbNext() {
    if (ui.onb === 0 && !data.profile.startDate) data.profile.startDate = new Date().toISOString().slice(0, 10);
    ui.onb += 1; persist(); render();
  },
  setGoal(v) { data.profile.goal = v; persist(); render(); },
  setDate(v) { data.profile.startDate = v; persist(); render(); },
  setBrand(v) { tap(); data.profile.brand = v; persist(); render(); },
  perDay(v) { data.profile.perDay = Math.min(60, Math.max(1, data.profile.perDay + Number(v))); persist(); render(); },
  toggleReason(v) { const r = data.profile.reasons; data.profile.reasons = r.includes(v) ? r.filter((x) => x !== v) : r.concat(v); persist(); render(); },
  finishOnb() {
    const p = data.profile;
    if (!p.startDate) p.startDate = new Date().toISOString().slice(0, 10);
    if (!p.why && p.reasons.length) p.why = 'For my ' + p.reasons.join(', ').toLowerCase() + '.';
    p.onboarded = true; ui.route = 'home'; ui.history = []; saveNow(data); render(); scheduleReminders(true);
  },
  editPlan() { data.profile.onboarded = false; ui.onb = 0; render(); },
  toggleLang() { data.profile.lang = getLang() === 'ne' ? 'en' : 'ne'; persist(); render(); },
  setLang(v) { data.profile.lang = v; persist(); render(); },
  toggle(v) { data.profile[v] = !data.profile[v]; persist(); render(); if (v === 'reminders') scheduleReminders(true); },
  stick(v) { data.profile.stickPrice = Math.max(1, data.profile.stickPrice + Number(v)); persist(); render(); },
  openLog() { ui.draft = newDraft(); go('log'); },
  draftType(v) { ui.draft.type = v; render(); },
  draftLevel(v) { ui.draft.intensity = Number(v); render(); },
  draftTrig(v) { const d = ui.draft; d.triggers = d.triggers.includes(v) ? d.triggers.filter((x) => x !== v) : d.triggers.concat(v); render(); },
  draftMood(v) { ui.draft.mood = v; render(); },
  draftUnit(v) { ui.draft.unit = v; ui.draft.qty = 1; render(); },
  draftQty(v) { ui.draft.qty = Math.min(40, Math.max(1, ui.draft.qty + Number(v))); render(); },
  saveLog() { commitLog(); ui.route = 'home'; ui.history = []; render(); toast(ui.lastWasWin ? 'Craving beaten. Nice work.' : 'Logged. Tomorrow is a new day.'); scheduleReminders(); },
  saveAndSos() { commitLog(); ui.route = 'coach'; ui.history = ['home']; render(); sosToggle(); },
  sos: () => sosToggle(), mic: () => micToggle(), quick: (v) => coachSay(v),
  range(v) { ui.range = v; render(); },
  pickGoal(v) { data.goal.index = Number(v); persist(); render(); },
  slipCause(v) { ui.slipCause = v; render(); },
  logSlip() { ui.draft = { ...newDraft('smoke'), triggers: ui.slipCause === 'Just a craving' || ui.slipCause === 'Something else' ? [] : [ui.slipCause === 'Stress at work' ? 'Stress' : ui.slipCause === 'With friends' ? 'Friends & gaff' : 'Alcohol'] }; ui.route = 'log'; render(); },
  shareBadge(v) { data.lastShared = v; persist(); go('share'); },
  shareStyle(v) { ui.shareStyle = Number(v); render(); },
  shareMoney() { ui.shareMoney = !ui.shareMoney; render(); },
  async doShare() {
    const st = L.stats(data);
    const text = `${data.lastShared || '24 hours'} smoke-free with Clear!` + (ui.shareMoney ? ` I've saved ${L.rs(st.saved)}` : '') + ` and skipped ${st.notSmoked} cigarettes.`;
    try {
      if (native) await Share.share({ title: 'My milestone', text, dialogTitle: 'Share your milestone' });
      else if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); }
    } catch (e) { /* user cancelled */ }
  },
  async export() {
    const json = JSON.stringify(data, null, 2);
    try {
      if (native) await Share.share({ title: 'Clear data export', text: json, dialogTitle: 'Export your data' });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = 'clear-data.json'; a.click(); }
    } catch (e) {}
  },
  async reset() {
    if (!confirmReset()) return;
    await wipe(); data = defaultData(); ui.onb = 0; ui.route = 'home'; render(); toast('All data deleted');
  }
};
function confirmReset() {
  if (ui.resetArmed && Date.now() - ui.resetArmed < 4000) { ui.resetArmed = 0; return true; }
  ui.resetArmed = Date.now(); toast('Tap again to delete everything'); return false;
}
function commitLog() {
  const d = ui.draft; const p = data.profile;
  const cost = d.type === 'smoke' ? (d.unit === 'pack' ? d.qty * L.packPrice(p) : d.qty * p.stickPrice) : 0;
  data.logs.push({ id: crypto.randomUUID?.() || String(Date.now()), ts: Date.now(), type: d.type, intensity: d.intensity, triggers: d.triggers, mood: d.mood, unit: d.unit, qty: d.type === 'smoke' ? d.qty : 0, cost, note: d.note });
  ui.lastWasWin = d.type === 'craving'; tap(); saveNow(data);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el.dataset.v, el); }
});
document.addEventListener('input', (e) => {
  const k = e.target.dataset.in; if (!k) return;
  const v = e.target.value; const p = data.profile;
  if (k === 'price') {
    const n = parseInt(v.replace(/\D/g, ''), 10); p.prices[p.brand] = n > 0 ? n : null;
    const month = n > 0 ? Math.round(p.perDay * (n / 20) * 30) : 0;
    const m = document.getElementById('month'), y = document.getElementById('year');
    if (m) m.firstChild.textContent = n > 0 ? L.rs(month) : 'Rs —';
    if (y) y.textContent = n > 0 ? L.rs(month * 12) + ' a year' : 'Enter the price above';
  } else if (k === 'date') { p.startDate = v || null; }
  else if (k === 'name') p.name = v.slice(0, 40);
  else if (k === 'why') p.why = v.slice(0, 200);
  else if (k === 'note') ui.draft.note = v.slice(0, 200);
  else if (k === 'goalName') data.goal.customName = v.slice(0, 40);
  else if (k === 'goalPrice') data.goal.customPrice = parseInt(v.replace(/\D/g, ''), 10) || 0;
  persist();
});
document.addEventListener('change', (e) => { if (e.target.dataset.in === 'date') render(); });
document.addEventListener('submit', (e) => {
  if (e.target.dataset.form !== 'chat') return;
  e.preventDefault();
  const input = document.getElementById('msg'); const v = input.value.trim();
  if (v) { input.value = ''; input.blur(); coachSay(v); }
});

// ---------- notifications (on-device only) ----------
async function scheduleReminders(ask = false) {
  if (!native) return;
  try {
    const p = data.profile;
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    if (!p.reminders || !p.onboarded) return;
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted' && ask) perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return;
    const list = [{ id: 1, title: 'Evening check-in', body: 'How did today go? Log any cravings you beat.', schedule: { on: { hour: p.reminderHour, minute: 0 }, repeats: true, allowWhileIdle: true } }];
    const fc = L.forecast(data);
    if (fc && fc.inMin > 15) list.push({ id: 2, title: 'Craving forecast', body: 'Your high-risk time is in 10 minutes. Open Coach for a quick plan.', schedule: { at: new Date(Date.now() + (fc.inMin - 10) * 60e3), allowWhileIdle: true } });
    await LocalNotifications.schedule({ notifications: list });
  } catch (e) { console.warn('Notifications unavailable', e); }
}

// ---------- boot ----------
(async function boot() {
  data = await load();
  render();
  if (native) {
    CapApp.addListener('backButton', () => {
      if (!data.profile.onboarded && ui.onb > 0) return A.onbBack();
      if (data.profile.onboarded && ui.route !== 'home') return back();
      CapApp.exitApp();
    });
    CapApp.addListener('pause', () => saveNow(data));
    CapApp.addListener('resume', () => { render(); scheduleReminders(); });
    scheduleReminders();
  }
  window.__clear = { get data() { return data; }, ui };
})();
