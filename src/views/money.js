import * as L from '../logic.js';
import { S, A, render, persist, register, toast, go, M } from '../app.js';
import { esc, ic, header, bars, hbar, stat, fmtDur, sparkline } from '../ui.js';
import { onInput } from '../app.js';
import { isPlus, plusLock } from './plus.js';

const d = () => S.data; const p = () => S.data.profile;

function money() {
  const data = d(); const f = L.finance(data); const pr = p();
  const items = pr.compareItems || []; const an = L.anomalies(data);
  const m30 = []; for (let i = 29; i >= 0; i--) { const ts = L.dayStart(Date.now() - i * L.DAY); m30.push(L.spentBetween(data, ts, ts + L.DAY)); }
  return `<main class="screen">${header('Money')}
    <section class="hero col" style="gap:6px;border-radius:26px"><span class="eyebrow">Lifetime smoking spend</span>
      <span style="font-size:34px;font-weight:800;letter-spacing:-1px" data-count>${M(f.lifetime)}</span>
      <span class="muted" style="font-size:13px">≈ ${M(f.lifetimeBefore)} over ${pr.yearsSmoked} years before Breavo + ${M(f.logged)} logged here</span></section>
    <div class="grid2">${stat(M(f.day), 'spent today')}${stat(M(f.week), 'last 7 days')}${stat(M(f.month), 'last 30 days')}${stat(M(f.year), 'last 12 months')}</div>
    <section class="card col" style="gap:8px"><span class="h3">Spending, last 30 days</span>${sparkline(m30, 320, 60, 'var(--warn)')}</section>
    <div class="grid2">${stat(M(f.cpc), 'per cigarette')}${stat(f.perSession ? M(f.perSession) : '—', 'per smoking session')}${stat(M(f.saved), 'saved by reducing')}${stat(M(f.sinceQuit), 'saved since last cigarette')}</div>
    <section class="card col" style="gap:10px"><span class="h3">Future cost</span>
      <div class="grid2" style="gap:8px"><div class="col" style="gap:2px"><span class="small">At your current pace, 1 year</span><b style="font-size:18px">${M(f.futureYear)}</b></div><div class="col" style="gap:2px"><span class="small">Current pace, 5 / 10 years</span><b style="font-size:18px">${M(f.projNow5)} / ${M(f.projNow10)}</b></div></div>
      <span style="font-size:14px">At your original ${pr.perDay} a day: <b>${M(f.proj5)}</b> in 5 years, <b>${M(f.proj10)}</b> in 10 years (with ${pr.inflation}% yearly price rise).</span>
      <div class="between"><span class="small">Expected price rise per year</span><div class="stepper"><button data-a="infl" data-v="-1" aria-label="Lower">−</button><b style="min-width:42px;text-align:center">${pr.inflation}%</b><button class="plus" data-a="infl" data-v="1" aria-label="Higher">+</button></div></div></section>
    <section class="card col" style="gap:10px"><div class="between"><span class="h3">Price tracker</span><span class="small">${esc(L.brandName(pr))}</span></div>
      <div class="row"><input id="newprice" class="field" inputmode="numeric" placeholder="New pack price" style="flex:1"><button class="btn-sm" data-a="updatePrice">Update</button></div>
      ${f.priceHistory.length ? f.priceHistory.slice(-5).reverse().map((h) => `<div class="between small"><span>${new Date(h.ts).toLocaleDateString()}</span><b>${M(h.price)}</b></div>`).join('') : '<span class="small" style="font-weight:500">Record a new price whenever it changes to track cigarette inflation.</span>'}
      ${f.priceChange !== null ? `<span style="font-size:14px;font-weight:700">Price change since first record: ${f.priceChange > 0 ? '+' : ''}${f.priceChange}%</span>` : ''}</section>
    ${(() => { const inv = L.inventory(data); return `<section class="card col" style="gap:8px"><div class="between"><span class="h3">Pack tracker</span><button class="btn-sm" data-a="quickBuy">+ Bought a pack</button></div>
      ${inv.buys ? `<div class="grid3" style="gap:8px"><div class="col"><b style="font-size:20px">${inv.left}</b><span class="small" style="font-weight:500">left in stock</span></div><div class="col"><b style="font-size:20px">${inv.buys}</b><span class="small" style="font-weight:500">packs bought</span></div><div class="col"><b style="font-size:20px">${inv.everyDays ? inv.everyDays + 'd' : '—'}</b><span class="small" style="font-weight:500">between packs</span></div></div>
      <span class="small" style="font-weight:500">Last bought ${new Date(inv.lastBuy).toLocaleDateString()}. ${inv.everyDays ? 'Try stretching it to ' + Math.round(inv.everyDays * 1.5 * 10) / 10 + ' days.' : ''}</span>` : '<span class="small" style="font-weight:500">Log each pack you buy. Breavo counts down what’s left and spots your buying pattern.</span>'}</section>`; })()}
    <section class="soft col" style="gap:10px"><span class="eyebrow">Virtual savings balance</span>
      <span style="font-size:28px;font-weight:800" data-count>${M(f.virtual)}</span><span class="small" style="font-weight:500">Every cigarette you avoid adds ${M(f.cpc)}. Move it to a real savings account and record it here.</span>
      <div class="row"><input id="transfer" class="field" inputmode="numeric" placeholder="Amount moved" style="flex:1"><button class="btn-sm" data-a="transfer">Moved to savings</button></div>
      ${data.transferred ? `<span class="small">Moved to real savings so far: <b>${M(data.transferred)}</b></span>` : ''}
      <button class="btn ghost" data-a="go" data-v="goals">${ic('gift', 18)} Savings goal planner</button></section>
    <section class="card col" style="gap:10px"><span class="h3">What your smoking costs in real life</span>
      ${items.map(([n, price], i) => `<div class="between" style="font-size:14px"><span>${esc(n)} <span class="small">(${M(price)})</span></span><b>${price ? Math.floor(f.futureYear / price) : 0} a year</b></div>`).join('')}
      <span class="small" style="font-weight:500">Opportunity cost: in 10 years your current habit = ${items[5] ? Math.floor(f.projNow10 / items[5][1]) + ' × ' + esc(items[5][0]) : M(f.projNow10)}.</span>
      <details><summary class="small" style="font-weight:700">Edit items and prices</summary>${items.map(([n, price], i) => `<div class="row" style="margin-top:8px"><input class="field" data-in="itemName" data-i="${i}" value="${esc(n)}" style="flex:2"><input class="field" inputmode="numeric" data-in="itemPrice" data-i="${i}" value="${price}" style="flex:1"></div>`).join('')}</details></section>
    <section class="card col" style="gap:10px"><span class="h3">Spending anomalies</span>
      ${an.length ? an.slice(0, 5).map((a) => `<div class="between" style="font-size:14px"><span>${new Date(a.ts).toDateString()}</span><b style="color:var(--warn)">${M(a.spent)} · ${a.times}× usual</b></div>`).join('') : '<span class="small" style="font-weight:500">No unusual spending days in the last 30 days.</span>'}</section>
    <section class="card col" style="gap:10px"><span class="h3">Money milestones</span><div class="wrap">${L.MONEY_MILESTONES.map((m) => `<span class="badge ${f.saved >= m ? 'got' : ''}">${M(m)}</span>`).join('')}</div></section>
  </main>`;
}

function goals() {
  const data = d(); const st = L.stats(data); const f = L.finance(data);
  return `<main class="screen">${header('Savings goals')}
    <span class="sub">Your virtual savings (${M(f.virtual)}) goes toward the goal you pick.</span>
    ${data.goals.map((g, i) => { const pct = Math.min(100, Math.round((f.virtual / g.price) * 100)); const days = st.perDaySaved ? Math.ceil((g.price - f.virtual) / st.perDaySaved) : 0; const on = data.goalIndex === i;
      return `<section class="card col ${on ? 'goalon' : ''}" style="gap:8px"><div class="between"><b style="font-size:16px">${esc(g.name)}</b><span class="small">${M(g.price)}</span></div>
        <div class="bar" style="height:10px"><i style="width:${pct}%"></i></div>
        <div class="between small"><span>${pct}% · ${days > 0 ? `about ${days} smoke-free days to go` : 'ready to buy!'}</span><span class="row" style="gap:6px">${on ? '<span class="tag">Active</span>' : `<button class="chiplink" data-a="pickGoal" data-v="${i}">Make active</button>`}<button class="chiplink" data-a="delGoal" data-v="${i}" aria-label="Delete goal">Remove</button></span></div></section>`; }).join('')}
    <form class="card col" style="gap:8px" data-form="addGoal"><span class="h3">Add a goal</span>
      <div class="grid2"><input class="field" name="gname" placeholder="Phone, bike, trip…" required><input class="field" name="gprice" inputmode="numeric" placeholder="Amount" required></div>
      <button class="btn" type="submit">Add goal</button></form>
  </main>`;
}

function simulator() {
  if (!isPlus()) return `<main class="screen">${header('What-if simulator')}${plusLock('What-if simulator & digital twin', 'Try different plans and see the cigarettes and money you’d save, plus an hour-by-hour forecast of your day.')}</main>`;
  const pr = p(); const data = d();
  const s = S.ui.sim || (S.ui.sim = { perDay: pr.perDay, target: Math.max(0, Math.round(pr.perDay * 0.5)), start: 0, taper: 4, months: 12 });
  const r = L.simulate({ perDay: s.perDay, target: s.target, startInDays: s.start, taperWeeks: s.taper, cpc: L.costPerCig(pr), months: s.months, inflation: pr.inflation });
  const quit = L.simulate({ perDay: s.perDay, target: 0, startInDays: s.start, taperWeeks: 0, cpc: L.costPerCig(pr), months: s.months, inflation: pr.inflation });
  const tw = L.twin(data);
  const slider = (k, label, min, max, unit = '') => `<div class="col" style="gap:4px"><div class="between"><label class="lbl" for="sim-${k}">${label}</label><b>${s[k]}${unit}</b></div><input id="sim-${k}" type="range" min="${min}" max="${max}" value="${s[k]}" data-ch="simSet" data-k="${k}" data-in="sim" class="range"></div>`;
  return `<main class="screen">${header('What-if simulator')}
    <section class="card col" style="gap:12px">
      ${slider('perDay', 'Now: cigarettes a day', 1, 40)}${slider('target', 'Target a day', 0, 40)}${slider('start', 'Start in (days)', 0, 60)}${slider('taper', 'Taper over (weeks)', 0, 12)}${slider('months', 'Look ahead (months)', 1, 120)}
    </section>
    <section class="hero col" style="gap:8px;border-radius:24px"><span class="eyebrow">If you go from ${s.perDay} to ${s.target} a day</span>
      <span style="font-size:28px;font-weight:800">${M(r.saved)} saved</span>
      <span class="muted" style="font-size:14px">${r.avoided.toLocaleString()} cigarettes avoided over ${s.months} months · you'd still spend ${M(r.spent)}</span>
      ${sparkline(r.series, 320, 50, 'var(--ring)')}</section>
    <section class="soft col" style="gap:4px"><span class="eyebrow">If you quit completely instead</span><span style="font-size:18px;font-weight:800">${M(quit.saved)} saved · ${quit.avoided.toLocaleString()} avoided</span></section>
    <section class="card col" style="gap:10px"><div class="between"><span class="h3">Your smoking digital twin</span><span class="small">${tw.samples ? 'based on ' + tw.samples + ' day(s)' : 'learning'}</span></div>
      ${tw.total ? `<span style="font-size:14px;line-height:1.45">Tomorrow (${L.WEEKDAYS[tw.weekday]}), your twin expects about <b>${tw.total}</b> cigarettes, peaking around <b>${L.fmtHour(tw.peak)}</b>. Skip that 2-hour peak and the forecast drops to <b>${tw.withoutPeak}</b>.</span>${bars(tw.hours.map((v, h) => ({ label: h % 4 === 0 ? String(h) : '', v: Math.round(v * 10) / 10 })), { height: 60 })}` : '<span class="sub">Keep logging. Your twin learns your hour-by-hour habits from the last 4 weeks.</span>'}</section>
  </main>`;
}

function impact() {
  const data = d(); const pr = p(); const outs = data.outcomes || []; const st = L.stats(data); const now = Date.now();
  const last7 = L.smokedBetween(data, now - 7 * L.DAY, now + 1) / 7;
  const red = pr.perDay ? Math.round((1 - last7 / pr.perDay) * 100) : 0;
  return `<main class="screen">${header('Your results')}
    <section class="hero col" style="gap:10px;border-radius:24px"><span class="eyebrow">Since you started</span>
      <div class="grid2" style="gap:12px"><div class="col"><span style="font-size:26px;font-weight:800">${pr.perDay} → ${last7.toFixed(1)}</span><span class="muted" style="font-size:12px">cigarettes a day (start → last 7 days)</span></div>
      <div class="col"><span style="font-size:26px;font-weight:800">${red >= 0 ? '−' : '+'}${Math.abs(red)}%</span><span class="muted" style="font-size:12px">change in daily smoking</span></div>
      <div class="col"><span style="font-size:26px;font-weight:800">${L.smokeFreeDays(data, now)}</span><span class="muted" style="font-size:12px">smoke-free days</span></div>
      <div class="col"><span style="font-size:26px;font-weight:800">${M(st.saved)}</span><span class="muted" style="font-size:12px">saved</span></div></div></section>
    <section class="card col" style="gap:4px;padding:8px 16px"><span class="h3" style="padding:8px 0">Check-ins</span>
      ${L.OUTCOME_WEEKS.map((w) => { const o = outs.find((x) => x.week === w); const due = L.startTs(data) + w * 7 * L.DAY;
        return `<div class="between" style="min-height:52px;border-top:1px solid var(--line)"><div class="col" style="gap:2px"><b>Week ${w}</b><span class="small" style="font-weight:500">${o ? new Date(o.ts).toLocaleDateString() : due > now ? 'Due ' + new Date(due).toLocaleDateString() : 'Due now, see Home'}</span></div>
          ${o ? `<span class="tag" style="${o.abstinent7 ? 'background:var(--soft);color:var(--accent)' : ''}">${o.abstinent7 ? '7 days smoke-free' : o.perDay + ' a day'}</span>` : '<span class="tag">Pending</span>'}</div>`; }).join('')}</section>
    <span class="small" style="font-weight:500">“Smoke-free for the past 7 days” is the standard way quit programmes measure success. Your answers stay on this phone.</span>
  </main>`;
}

function passport() {
  const data = d(); const ps = L.passport(data); const st = L.stats(data); const f = L.finance(data); const b = L.bests(data);
  return `<main class="screen">${header('Recovery passport')}
    <section class="hero col" style="gap:10px;border-radius:26px"><span class="eyebrow">Life impact dashboard</span>
      <div class="grid2" style="gap:12px"><div class="col"><span style="font-size:22px;font-weight:800">${M(f.lifetime)}</span><span class="muted" style="font-size:12px">estimated lifetime spend</span></div>
      <div class="col"><span style="font-size:22px;font-weight:800">${Math.round((p().yearsSmoked || 0) * 365 * p().perDay + st.smokedSince).toLocaleString()}</span><span class="muted" style="font-size:12px">cigarettes smoked (est.)</span></div>
      <div class="col"><span style="font-size:22px;font-weight:800">${fmtDur(b.longest)}</span><span class="muted" style="font-size:12px">longest smoke-free run</span></div>
      <div class="col"><span style="font-size:22px;font-weight:800">${M(st.saved)}</span><span class="muted" style="font-size:12px">saved with Breavo</span></div></div></section>
    <section class="card col" style="gap:10px"><span class="h3">Journey</span>
      <div class="timeline">${[{ t: ps.start, title: 'Started with Breavo', sub: p().goal === 'cut' ? 'Gradual reduction plan' : 'Quit-day plan' }, ...ps.attempts.map((a, i) => ({ t: a.from, title: a.current ? 'Current smoke-free run' : 'Smoke-free run ' + (i + 1), sub: fmtDur(a.ms) + (a.current ? ' and counting' : '') }))].slice(-12).map((x, i, arr) => `<div class="step"><div class="rail"><span class="node done">${ic('check', 12, 3.5)}</span>${i === arr.length - 1 ? '' : '<span class="line done"></span>'}</div><div class="body"><span class="small">${new Date(x.t).toDateString()}</span><b style="font-size:14px">${esc(x.title)}</b><span class="small" style="font-weight:500">${esc(x.sub)}</span></div></div>`).join('')}</div></section>
    <section class="card col" style="gap:10px"><span class="h3">Achievements (${ps.badges.length})</span><div class="wrap">${ps.badges.map((x) => `<span class="badge got">${esc(x.name)}</span>`).join('') || '<span class="sub">Your first badge is one log away.</span>'}</div></section>
    <div class="grid2"><button class="btn ghost" data-a="go" data-v="impact">${ic('chart', 18)} Your results</button><button class="btn ghost" data-a="go" data-v="share">${ic('share', 18)} Share</button></div>
  </main>`;
}

register({
  views: { money, goals, simulator, passport, impact },
  actions: {
    infl(v) { p().inflation = Math.max(0, Math.min(30, p().inflation + Number(v))); persist(); render(); },
    updatePrice() { const n = parseInt((document.getElementById('newprice').value || '').replace(/\D/g, ''), 10); if (!n) return toast('Enter a price'); const pr = p(); pr.prices[pr.brand] = n; pr.priceHistory.push({ ts: Date.now(), brand: pr.brand, price: n }); persist(); render(); toast('Price updated'); },
    transfer() { const n = parseInt((document.getElementById('transfer').value || '').replace(/\D/g, ''), 10); if (!n) return toast('Enter an amount'); d().transferred = (d().transferred || 0) + n; persist(); render(); toast('Recorded. Nice saving!'); },
    pickGoal(v) { d().goalIndex = Number(v); persist(); render(); },
    delGoal(v) { d().goals.splice(Number(v), 1); d().goalIndex = 0; persist(); render(); },
    addGoal(form) { const n = form.gname.value.trim(), pr = parseInt(form.gprice.value.replace(/\D/g, ''), 10); if (!n || !pr) return; d().goals.push({ name: n.slice(0, 40), price: pr }); persist(); render(); toast('Goal added'); },
    simSet(v, el) { S.ui.sim[el.dataset.k] = Number(v); render(); }
  }
});
onInput('itemName', (v, el) => { p().compareItems[+el.dataset.i][0] = v.slice(0, 30); });
onInput('itemPrice', (v, el) => { p().compareItems[+el.dataset.i][1] = parseInt(v.replace(/\D/g, ''), 10) || 0; });
onInput('sim', (v, el) => { S.ui.sim[el.dataset.k] = Number(v); const b = el.parentElement.querySelector('b'); if (b) b.textContent = v + (el.dataset.k === 'months' ? '' : ''); });
