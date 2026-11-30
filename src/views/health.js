import * as L from '../logic.js';
import { S, A, render, persist, register, toast, go, celebrate } from '../app.js';
import { esc, ic, header, fmtLeft, sparkline, soon } from '../ui.js';

const d = () => S.data;

function health() {
  const data = d(); const free = L.stats(data).freeMs; const reached = L.MILESTONES.filter(([at]) => free >= at).length;
  const coPct = Math.min(100, Math.round((free / (12 * L.HOUR)) * 100));
  return `<main class="screen">${header('Health & recovery')}
    <section class="hero between" style="border-radius:24px;padding:16px 18px"><div class="col"><span class="eyebrow">Milestones reached</span><span style="font-size:28px;font-weight:800">${reached} <span class="muted" style="font-size:15px;font-weight:600">of ${L.MILESTONES.length}</span></span></div>
      <div class="row" style="gap:5px">${L.MILESTONES.map(([at], i) => `<span style="width:8px;height:28px;border-radius:4px;background:${free >= at ? 'var(--ring)' : i === reached ? '#2C7F74' : '#2A3830'}"></span>`).join('')}</div></section>
    <section class="card col" style="gap:8px"><div class="between"><span class="h3">Carbon monoxide recovery</span><b style="color:var(--accent)">${coPct}%</b></div><div class="bar" style="height:10px"><i style="width:${coPct}%"></i></div>
      <span class="small" style="font-weight:500">Estimated: CO levels usually return to normal about 12 hours after your last cigarette.</span></section>
    <div class="timeline">${L.MILESTONES.map(([at, time, text], i) => {
      const done = free >= at; const now = !done && i === reached; const last = i === L.MILESTONES.length - 1;
      return `<div class="step"><div class="rail"><span class="node ${done ? 'done' : now ? 'now' : ''}">${done ? ic('check', 12, 3.5) : ''}</span>${last ? '' : `<span class="line ${done ? 'done' : ''}"></span>`}</div>
        <div class="body"><div class="between"><span style="font-size:12px;font-weight:800;color:${done || now ? 'var(--accent)' : 'var(--muted)'}">${time}</span><span class="small">${done ? 'Reached' : now ? 'In ' + fmtLeft(at - free) : ''}</span></div>
        <span style="font-size:14px;font-weight:700;line-height:1.35">${text}</span>${now ? `<div class="bar" style="margin-top:4px"><i style="width:${Math.round((free / at) * 100)}%"></i></div>` : ''}</div></div>`; }).join('')}</div>
    <div class="grid2"><button class="btn ghost" data-a="go" data-v="journal">${ic('journal', 18)} Health journal</button><button class="btn ghost" data-a="go" data-v="sos">${ic('wave', 18)} Breathing</button></div>
    <section class="col" style="gap:8px"><span class="h3">Learn</span>${L.EDUCATION.map((e, i) => `<details class="card"><summary style="font-weight:800">${esc(e.title)}</summary><p class="sub" style="margin:8px 0 0">${esc(e.body)}</p></details>`).join('')}</section>
    ${soon('Google Health Connect & wearables', 'Sync steps, sleep and resting heart rate automatically. For now, add them in your health journal.')}
    <span class="small" style="font-weight:500">Recovery timelines are general population estimates from public health sources, not a guarantee for any individual and not medical advice.</span>
  </main>`;
}

function journal() {
  const data = d(); const today = L.ymd(Date.now());
  const j = data.journal.find((x) => x.date === today) || { date: today, energy: 3, sleep: 3, cough: 0, breath: 0, exercise: 0, hr: '', note: '' };
  S.ui.j = S.ui.j && S.ui.j.date === today ? S.ui.j : { ...j };
  const e = S.ui.j; const recent = data.journal.slice(-14);
  const scale = (k, label, n, labels) => `<div class="col" style="gap:6px"><span class="lbl">${label}</span><div class="seg" style="padding:3px;border-radius:12px">${Array.from({ length: n }, (_, i) => i + (k === 'cough' || k === 'breath' ? 0 : 1)).map((v) => `<button class="${e[k] === v ? 'on' : ''}" data-a="jset" data-v="${k}:${v}" style="height:38px;padding:0 4px">${labels ? labels[v - (k === 'cough' || k === 'breath' ? 0 : 1)] : v}</button>`).join('')}</div></div>`;
  const br = data.breathing; const brWeek = br.filter((b) => b.ts > Date.now() - 7 * L.DAY);
  return `<main class="screen">${header('Health journal')}
    <section class="card col" style="gap:12px"><div class="between"><span class="h3">Today’s check-in</span><span class="small">${new Date().toDateString()}</span></div>
      ${scale('energy', 'Energy', 5)}${scale('sleep', 'Sleep quality', 5)}${scale('cough', 'Cough', 4, ['None', 'Mild', 'Some', 'Bad'])}${scale('breath', 'Short of breath', 4, ['None', 'Mild', 'Some', 'Bad'])}
      <div class="grid2"><div class="col" style="gap:4px"><label class="lbl" for="ex">Exercise (min)</label><input id="ex" class="field" inputmode="numeric" data-in="jex" value="${e.exercise || ''}"></div>
      <div class="col" style="gap:4px"><label class="lbl" for="hr">Resting heart rate</label><input id="hr" class="field" inputmode="numeric" data-in="jhr" value="${e.hr || ''}" placeholder="bpm"></div></div>
      <div class="col" style="gap:4px"><label class="lbl" for="jn">Notes</label><textarea id="jn" class="field" rows="2" data-in="jnote">${esc(e.note || '')}</textarea></div>
      <button class="btn" data-a="jsave">Save check-in</button></section>
    ${recent.length >= 2 ? `<section class="card col" style="gap:10px"><span class="h3">Trends (last ${recent.length} check-ins)</span>
      <span class="small">Energy</span>${sparkline(recent.map((x) => x.energy), 320, 44, 'var(--accent)')}
      <span class="small">Sleep</span>${sparkline(recent.map((x) => x.sleep), 320, 44, 'var(--ring)')}
      <span class="small">Cough</span>${sparkline(recent.map((x) => x.cough), 320, 44, 'var(--warn)')}
      ${recent.some((x) => x.hr) ? `<span class="small">Resting heart rate</span>${sparkline(recent.filter((x) => x.hr).map((x) => +x.hr), 320, 44, 'var(--ink)')}` : ''}</section>` : ''}
    <section class="card col" style="gap:6px"><span class="h3">Breathing exercises</span><span style="font-size:14px">${br.length} sessions in total · ${brWeek.length} this week · ${Math.round(br.reduce((a, b) => a + b.seconds, 0) / 60)} minutes</span><button class="btn ghost" data-a="go" data-v="sos">Start a session</button></section>
    <section class="card col" style="gap:6px"><span class="h3">Weekly health summary</span><span style="font-size:14px;line-height:1.45">${summary(data)}</span></section>
  </main>`;
}
function summary(data) {
  const wk = data.journal.filter((j) => j.date >= L.ymd(Date.now() - 7 * L.DAY));
  if (!wk.length) return 'Fill a few daily check-ins to get your weekly summary.';
  const a = (k) => (L.avg(wk.map((j) => +j[k] || 0))).toFixed(1);
  return `Average energy ${a('energy')}/5, sleep ${a('sleep')}/5, cough ${a('cough')}/3, exercise ${a('exercise')} min a day across ${wk.length} check-ins. ${L.stats(data).freeMs > 3 * L.DAY ? 'Breathing and energy often improve over the first weeks smoke-free.' : 'Keep going, and changes usually show within a few weeks.'}`;
}

register({
  views: { health, journal },
  actions: {
    jset(v) { const [k, n] = v.split(':'); S.ui.j[k] = Number(n); render(); },
    jsave() { const data = d(); const e = S.ui.j; data.journal = data.journal.filter((x) => x.date !== e.date).concat({ ...e }); data.journal.sort((a, b) => a.date.localeCompare(b.date)); persist(); render(); celebrate('+15 XP'); toast('Check-in saved'); }
  }
});
import { onInput } from '../app.js';
onInput('jex', (v) => { S.ui.j.exercise = parseInt(v, 10) || 0; });
onInput('jhr', (v) => { S.ui.j.hr = parseInt(v, 10) || ''; });
onInput('jnote', (v) => { S.ui.j.note = v.slice(0, 300); });
