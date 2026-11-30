import * as L from '../logic.js';
import { S, A, render, persist, persistNow, tap, register, onInput, toast } from '../app.js';
import { esc, ic } from '../ui.js';
import { hashPin } from '../backup.js';
import { schedule } from '../notify.js';
import { Capacitor } from '@capacitor/core';

function top(step, total = 5) {
  return `<div class="row">${step > 0 ? `<button class="icon-btn" data-a="onbBack" aria-label="Back">${ic('back', 18, 2)}</button>` : '<b class="logo">Breavo</b>'}
    <div class="progress-top"><i style="width:${((step + 1) / total) * 100}%"></i></div><span class="small">${step + 1} of ${total}</span></div>`;
}

function onboarding() {
  const p = S.data.profile; const step = S.ui.onb;
  if (step === 0) {
    const opt = (id, title, desc, cap, bars) => {
      const on = p.goal === id;
      return `<button data-a="setGoal" data-v="${id}" aria-pressed="${on}" class="card optcard ${on ? 'on' : ''}">
        <div class="between" style="width:100%"><span style="font-size:18px;font-weight:800">${title}</span><span class="radio ${on ? 'on' : ''}"></span></div>
        <span style="font-size:13px;line-height:1.45;opacity:.85">${desc}</span>
        <div class="minibars">${bars.map((h) => `<span style="height:${h}px"></span>`).join('')}</div>
        <span style="font-size:11px;font-weight:700;opacity:.8">${cap}</span></button>`;
    };
    const today = new Date(); const tomorrow = new Date(Date.now() + L.DAY);
    const sat = new Date(); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7 || 7));
    const chosen = p.startDate || L.ymd(today);
    const dates = [['Today', L.ymd(today)], ['Tomorrow', L.ymd(tomorrow)], ['This Saturday', L.ymd(sat)]];
    return `<main class="screen">${top(0)}
      <div class="col"><span class="eyebrow">Track. Understand. Reduce. Quit.</span><h1 class="h1">How do you want to quit?</h1><span class="sub">Both work. You can switch any time.</span></div>
      ${opt('stop', 'Cold turkey on a set day', 'Pick a quit day. Breavo preps you and stays close for the first weeks.', 'From your quit day: zero', [34, 34, 34, 4, 4, 4, 4, 4])}
      ${opt('cut', 'Gradual reduction', 'Your daily limit drops every week until you reach zero in six weeks, and adapts if you struggle.', 'Week 1 → Week 6: down to zero', [34, 29, 24, 19, 14, 9, 6, 4])}
      <div class="col" style="gap:10px"><span class="h3">${p.goal === 'stop' ? 'Your quit date' : 'When should the plan start?'}</span>
      <div class="wrap">${dates.map(([l, v]) => `<button class="chip ${chosen === v ? 'on' : ''}" data-a="setDate" data-v="${v}">${l}</button>`).join('')}
      <label class="chip" style="display:inline-flex;align-items:center;gap:6px">Custom<input type="date" data-in="startDate" data-ch="rerender" value="${chosen}" style="border:none;background:none;font:inherit;width:120px;color:inherit"></label></div></div>
      <button class="btn mt-auto" data-a="onbNext">Continue</button></main>`;
  }
  if (step === 1) {
    const b = L.brandOf(p.brand); const price = p.prices[p.brand];
    const month = price ? Math.round(p.perDay * (price / (p.packSize || 20)) * 30) : 0;
    return `<main class="screen">${top(1)}
      <div class="col"><h1 class="h1">What do you usually smoke?</h1><span class="sub">We use it to work out your real spending.</span></div>
      <div class="grid2">${L.BRANDS.map((x) => {
        const on = x.id === p.brand; const pr = p.prices[x.id];
        return `<button class="brand-card ${x.id === 'other' ? 'other' : ''} ${on ? 'on' : ''}" style="${x.id === 'other' ? '' : 'background:' + x.color}" data-a="setBrand" data-v="${x.id}" aria-pressed="${on}">
          <span style="position:relative;font-size:15px;font-weight:800">${x.id === 'other' && p.customBrand ? esc(p.customBrand) : x.name}</span>
          <span style="position:relative;font-size:11px;font-weight:700;opacity:.85">${x.sub} · ${pr ? L.money(pr) : 'set price'}</span>
          ${on ? `<span class="check">${ic('check', 14, 3)}</span>` : ''}</button>`;
      }).join('')}</div>
      ${p.brand === 'other' ? `<div class="col" style="gap:6px"><label class="lbl" for="cbrand">Brand name</label><input id="cbrand" class="field" data-in="customBrand" value="${esc(p.customBrand)}" placeholder="e.g. Marlboro, Gold Flake"></div>` : ''}
      <div class="grid2">
        <div class="col" style="gap:6px"><label class="lbl" for="currency">Currency</label><select id="currency" class="field" data-ch="setCurrency">${Object.entries(L.CURRENCIES).map(([k, c]) => `<option value="${k}" ${p.currency === k ? 'selected' : ''}>${k} · ${c.name}</option>`).join('')}</select></div>
        <div class="col" style="gap:6px"><span class="lbl">Pack size</span><div class="seg" style="padding:3px;border-radius:12px">${[10, 20].map((n) => `<button class="${(p.packSize || 20) === n ? 'on' : ''}" data-a="packSize" data-v="${n}" style="height:40px">${n}</button>`).join('')}</div></div>
      </div>
      <div class="grid2">
        <div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span class="small">Cigarettes a day</span>
          <div class="stepper" style="justify-content:space-between"><button data-a="perDay" data-v="-1" aria-label="Fewer">−</button><b style="font-size:22px">${p.perDay}</b><button class="plus" data-a="perDay" data-v="1" aria-label="More">+</button></div></div>
        <div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><label class="small" for="price">Pack of ${p.packSize || 20} price</label>
          <input id="price" class="field" inputmode="numeric" placeholder="Enter price" data-in="price" value="${price ?? ''}" style="height:44px;font-weight:800;font-size:18px;background:var(--bg)"></div>
      </div>
      <div class="hero row" style="border-radius:24px;padding:16px 18px;gap:14px">
        <div style="width:52px;height:52px;flex-shrink:0;border-radius:26px;border:5px solid var(--brand)"></div>
        <div class="col" style="gap:2px"><span class="muted" style="font-size:12px;font-weight:600">Smoking ${esc(L.brandName(p))} costs you</span>
        <span id="month" style="font-size:24px;font-weight:800">${price ? L.money(month) : '—'}<span class="muted" style="font-size:13px;font-weight:600"> / month</span></span>
        <span id="year" style="font-size:12px;color:var(--ring);font-weight:700">${price ? L.money(month * 12) + ' a year' : 'Enter the price above'}</span></div></div>
      <button class="btn brand mt-auto" data-a="onbNext">Continue</button></main>`;
  }
  if (step === 2) {
    return `<main class="screen">${top(2)}
      <div class="col"><h1 class="h1">Your smoking habits</h1><span class="sub">This powers your lifetime cost, first-cigarette insights and smart reminders.</span></div>
      <div class="card col" style="gap:12px">
        <div class="between"><span style="font-weight:700">Years smoking</span><div class="stepper"><button data-a="years" data-v="-1" aria-label="Fewer">−</button><b style="min-width:40px;text-align:center">${p.yearsSmoked}</b><button class="plus" data-a="years" data-v="1" aria-label="More">+</button></div></div>
        <div class="between"><span style="font-weight:700">Usually wake up at</span><div class="stepper"><button data-a="wake" data-v="-1" aria-label="Earlier">−</button><b style="min-width:58px;text-align:center">${L.fmtHour(p.wakeHour)}</b><button class="plus" data-a="wake" data-v="1" aria-label="Later">+</button></div></div>
        <div class="between"><span style="font-weight:700">Loose (khulla) price</span><div class="stepper"><button data-a="stick" data-v="-1" aria-label="Lower">−</button><b style="min-width:58px;text-align:center">${L.money(p.stickPrice)}</b><button class="plus" data-a="stick" data-v="1" aria-label="Higher">+</button></div></div>
      </div>
      <div class="soft col" style="gap:4px"><span class="eyebrow">So far</span><span style="font-size:15px;font-weight:700;line-height:1.45">About ${L.money((p.yearsSmoked || 0) * 365 * p.perDay * L.costPerCig(p))} spent on cigarettes over ${p.yearsSmoked} years.</span><span class="small" style="font-weight:500">An estimate from your current brand and daily amount.</span></div>
      <button class="btn mt-auto" data-a="onbNext">Continue</button></main>`;
  }
  if (step === 3) return ftndScreen(top(3), 'onbNext');
  const reasons = [['Health', 'heart'], ['Family', 'family'], ['Money', 'money'], ['Fitness', 'run'], ['Fresh breath', 'wave'], ['Feel free', 'star']];
  return `<main class="screen">${top(4)}
    <div class="col"><h1 class="h1">Why are you quitting?</h1><span class="sub">Your coach shows you this when a craving hits.</span></div>
    <div class="grid3" style="gap:8px">${reasons.map(([r, i]) => { const on = p.reasons.includes(r);
      return `<button data-a="toggleReason" data-v="${r}" aria-pressed="${on}" class="reason ${on ? 'on' : ''}">${ic(i, 22)}${r}</button>`; }).join('')}</div>
    <div class="col" style="gap:6px"><label class="lbl" for="name">Your name</label><input id="name" class="field" data-in="name" value="${esc(p.name)}" placeholder="What should your coach call you?"></div>
    <div class="col" style="gap:6px"><label class="lbl" for="why">In your own words</label><textarea id="why" class="field" rows="3" data-in="why" placeholder="I want to run with my kids without getting out of breath.">${esc(p.why)}</textarea></div>
    <button class="btn mt-auto" data-a="finishOnb">Start my journey</button></main>`;
}

export function ftndScreen(topHtml, nextAction) {
  const pr = S.data.profile; const ans = pr.ftndAnswers || [];
  const done = ans.length === L.FTND.length && ans.every((a) => a !== null && a !== undefined);
  const score = done ? ans.reduce((x, y) => x + y, 0) : null; const lv = L.ftndLevel(score);
  return `<main class="screen">${topHtml}
    <div class="col"><span class="eyebrow">Nicotine dependence test</span><h1 class="h1">How dependent is your body?</h1><span class="sub">6 quick questions from the Fagerström test, used by doctors worldwide. We use it to set the right pace for you.</span></div>
    ${L.FTND.map((item, qi) => `<section class="card col" style="gap:10px"><span style="font-weight:700;font-size:15px;line-height:1.4">${qi + 1}. ${esc(item.q)}</span>
      <div class="wrap">${item.a.map(([label, pts], ai) => `<button class="chip ${ans[qi] === pts && (pr.ftndPick || {})[qi] === ai ? 'on' : ''}" data-a="ftndAns" data-v="${qi}:${ai}">${esc(label)}</button>`).join('')}</div></section>`).join('')}
    ${lv ? `<section class="hero col" style="gap:8px;border-radius:24px"><span class="eyebrow">Your score: ${score} / 10 · ${lv.label} dependence</span><span style="font-size:15px;line-height:1.5">${esc(lv.note)}</span>
      ${pr.goal === 'cut' ? `<span class="muted" style="font-size:13px">Recommended: reduce to zero over <b style="color:#fff">${lv.weeks} weeks</b>.</span>` : ''}</section>` : `<span class="small" style="font-weight:500">Answer all 6 to see your result.</span>`}
    <button class="btn mt-auto" data-a="${nextAction}" ${done ? '' : 'disabled style="opacity:.5"'}>${nextAction === 'onbNext' ? 'Continue' : 'Save result'}</button>
    ${nextAction === 'onbNext' && !done ? '<button class="chiplink" style="align-self:center" data-a="onbNext">Skip for now</button>' : ''}
  </main>`;
}
function ftnd() { return ftndScreen(`<div class="row"><button class="icon-btn" data-a="back" aria-label="Back">${ic('back', 18, 2)}</button><h1 class="h2 grow" style="font-size:20px">Dependence test</h1></div>`, 'ftndSave'); }

function lock() {
  const p = S.data.profile; const pin = S.ui.pin || '';
  return `<main class="screen" style="align-items:center;justify-content:center;text-align:center;gap:22px">
    <b class="logo" style="font-size:28px">Breavo</b>
    <span class="badge-ico" style="width:64px;height:64px;border-radius:32px">${ic('lock', 28)}</span>
    <span class="h3">Enter your PIN</span>
    <div class="row" style="gap:12px;justify-content:center">${[0, 1, 2, 3].map((i) => `<span class="pindot ${i < pin.length ? 'on' : ''}"></span>`).join('')}</div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'bio', 0, 'del'].map((k) => k === 'bio' ? (p.lock === 'bio' ? `<button data-a="bioUnlock" aria-label="Use fingerprint">${ic('eye', 22)}</button>` : '<span></span>') : k === 'del' ? `<button data-a="pinDel" aria-label="Delete">⌫</button>` : `<button data-a="pinKey" data-v="${k}">${k}</button>`).join('')}</div>
  </main>`;
}

const p = () => S.data.profile;
function applyFtnd() {
  const pr = p(); const a = pr.ftndAnswers || [];
  if (a.length === L.FTND.length && a.every((x) => x !== null && x !== undefined)) { pr.ftnd = a.reduce((x, y) => x + y, 0); pr.taperWeeks = L.ftndLevel(pr.ftnd).weeks; }
}
register({
  views: { onboarding, lock, ftnd },
  actions: {
    onbBack() { S.ui.onb = Math.max(0, S.ui.onb - 1); render(); },
    onbNext() { if (S.ui.onb === 0 && !p().startDate) p().startDate = L.ymd(Date.now()); S.ui.onb += 1; persist(); render(); },
    rerender() { render(); },
    ftndAns(v) { const [qi, ai] = v.split(':').map(Number); const pr = p(); const pts = L.FTND[qi].a[ai][1];
      pr.ftndAnswers = [...(pr.ftndAnswers || [])]; while (pr.ftndAnswers.length < L.FTND.length) pr.ftndAnswers.push(null); pr.ftndAnswers[qi] = pts;
      pr.ftndPick = { ...(pr.ftndPick || {}), [qi]: ai }; applyFtnd(); persist(); render(); },
    ftndSave() { applyFtnd(); persistNow(); A.back(); toast(p().ftnd !== null ? `Saved. Your plan now runs over ${p().taperWeeks} weeks.` : 'Saved'); },
    setGoal(v) { p().goal = v; persist(); render(); },
    setDate(v) { p().startDate = v; persist(); render(); },
    setBrand(v) { tap(); p().brand = v; persist(); render(); },
    setCurrency(v) { p().currency = v; persist(); render(); },
    packSize(v) { p().packSize = Number(v); persist(); render(); },
    perDay(v) { p().perDay = Math.min(80, Math.max(1, p().perDay + Number(v))); persist(); render(); },
    years(v) { p().yearsSmoked = Math.min(70, Math.max(0, p().yearsSmoked + Number(v))); persist(); render(); },
    wake(v) { p().wakeHour = (p().wakeHour + Number(v) + 24) % 24; persist(); render(); },
    stick(v) { p().stickPrice = Math.max(1, p().stickPrice + Number(v)); persist(); render(); },
    toggleReason(v) { const r = p().reasons; p().reasons = r.includes(v) ? r.filter((x) => x !== v) : r.concat(v); persist(); render(); },
    finishOnb() {
      const pr = p(); if (!pr.startDate) pr.startDate = L.ymd(Date.now());
      if (!pr.why && pr.reasons.length) pr.why = 'For my ' + pr.reasons.join(', ').toLowerCase() + '.';
      const price = pr.prices[pr.brand]; if (price && !pr.priceHistory.some((h) => h.brand === pr.brand)) pr.priceHistory.push({ ts: Date.now(), brand: pr.brand, price });
      pr.onboarded = true; S.ui.route = 'home'; S.ui.history = []; persistNow(); render(); schedule(S.data, true);
    },
    async pinKey(v) {
      S.ui.pin = (S.ui.pin + v).slice(0, 4); render();
      if (S.ui.pin.length === 4) {
        const ok = (await hashPin(S.ui.pin)) === p().pinHash; S.ui.pin = '';
        if (ok) { S.ui.unlocked = true; render(); if (S.ui.pendingQuick) { const k = S.ui.pendingQuick; S.ui.pendingQuick = null; setTimeout(() => window.__breavoLink && window.__breavoLink('breavo://log/' + k), 50); } } else toast('Wrong PIN');
      }
    },
    pinDel() { S.ui.pin = S.ui.pin.slice(0, -1); render(); },
    async bioUnlock() {
      if (!Capacitor.isNativePlatform()) return toast('Fingerprint works in the Android app');
      try { const { BiometricAuth } = await import('@aparajita/capacitor-biometric-auth'); await BiometricAuth.authenticate({ reason: 'Unlock Breavo', androidTitle: 'Unlock Breavo', allowDeviceCredential: true }); S.ui.unlocked = true; render(); } catch (e) { toast('Not recognised. Use your PIN.'); }
    }
  }
});

onInput('startDate', (v) => { p().startDate = v || null; });
onInput('customBrand', (v) => { p().customBrand = v.slice(0, 30); });
onInput('name', (v) => { p().name = v.slice(0, 40); });
onInput('why', (v) => { p().why = v.slice(0, 200); });
onInput('price', (v) => {
  const pr = p(); const n = parseInt(String(v).replace(/\D/g, ''), 10); pr.prices[pr.brand] = n > 0 ? n : null;
  const month = n > 0 ? Math.round(pr.perDay * (n / (pr.packSize || 20)) * 30) : 0;
  const m = document.getElementById('month'), y = document.getElementById('year');
  if (m) m.firstChild.textContent = n > 0 ? L.money(month) : '—';
  if (y) y.textContent = n > 0 ? L.money(month * 12) + ' a year' : 'Enter the price above';
});
