// Clinical support tools: if-then coping plans, guided urge surfing, treatment & nicotine replacement guide.
import * as L from '../logic.js';
import { S, A, render, persist, persistNow, register, toast, go, back, celebrate, tap, onInput } from '../app.js';
import { esc, ic, header } from '../ui.js';
import { commitLog } from './home.js';

const d = () => S.data;

// ---------- if-then coping plans ----------
function plans() {
  const data = d(); const top = L.triggerCounts(data).map((x) => x.name);
  const order = [...new Set([...top, ...L.TRIGGERS])];
  const has = (t) => L.planFor(data, t);
  return `<main class="screen">${header('Coping plans')}
    <section class="hero col" style="gap:6px;border-radius:24px"><span class="eyebrow">If-then plans</span>
      <span style="font-size:15px;line-height:1.5">Deciding in advance what you'll do when a trigger hits makes you far more likely to follow through. Breavo shows your plan right when that trigger is due.</span></section>
    ${order.map((t) => { const pl = has(t); const n = (L.triggerCounts(data).find((x) => x.name === t) || {}).n || 0;
      return `<section class="card col" style="gap:8px"><div class="between"><b style="font-size:15px">If ${esc(t.toLowerCase())}…</b><span class="small">${n ? n + ' logs' : ''}</span></div>
        <label class="lbl" for="pl-${esc(t)}">…then I will</label>
        <input id="pl-${esc(t)}" class="field" data-in="planText" data-t="${esc(t)}" value="${esc(pl ? pl.then : '')}" placeholder="${esc(L.PLAN_IDEAS[t] || 'do something else for 5 minutes')}">
        ${pl ? '' : `<button class="chiplink" style="align-self:flex-start;padding:0" data-a="planUseIdea" data-v="${esc(t)}">Use suggestion</button>`}</section>`; }).join('')}
  </main>`;
}
export function planLine(data, trigger) {
  const pl = trigger && L.planFor(data, trigger); if (!pl || !pl.then) return '';
  return `<div class="planline">${ic('check', 14, 3)}<span><b>Your plan:</b> if ${esc(trigger.toLowerCase())}, then I will ${esc(pl.then)}.</span></div>`;
}

// ---------- guided urge surfing ----------
const SURF = [
  ['Notice the urge', 'Don’t fight it. Just say to yourself: “I’m having an urge to smoke.”', 20],
  ['Find it in your body', 'Where do you feel it? Chest, throat, hands, mouth? Notice the feeling without acting on it.', 25],
  ['Breathe into it', 'Breathe slowly into that spot. In through your nose… out through your mouth.', 30],
  ['Watch the wave rise', 'Cravings rise like a wave. Notice it getting stronger. You’re safe. It can’t make you smoke.', 30],
  ['Ride the peak', 'This is the top of the wave. Keep breathing. Every second here is a second you’re winning.', 30],
  ['Let it pass', 'Feel the wave getting smaller. It always passes. Notice how you feel now.', 25]
];
function surf() {
  const s = S.ui.surf || { step: -1 }; const total = SURF.reduce((a, x) => a + x[2], 0);
  if (s.step < 0) return `<main class="screen sosbg" style="gap:16px">${'<div class="row"><button class="icon-btn" data-a="surfClose" aria-label="Close">' + ic('close', 18, 2) + '</button><span class="eyebrow grow" style="color:var(--ring)">Urge surfing</span></div>'}
      <div class="wave-wrap">${waveSvg(0.3)}</div>
      <h1 class="h1" style="color:#fff">Ride the craving like a wave</h1>
      <span class="muted" style="font-size:15px;line-height:1.5">A ${Math.round(total / 60)}-minute guided exercise. Instead of fighting the urge, you watch it rise, peak and fade. Cravings usually pass in a few minutes.</span>
      <button class="btn mt-auto" data-a="surfStart">Start</button></main>`;
  if (s.step >= SURF.length) return `<main class="screen sosbg" style="gap:16px;justify-content:center">
      <div class="wave-wrap">${waveSvg(0.1)}</div><h1 class="h1" style="color:#fff">You rode the wave.</h1>
      <span class="muted" style="font-size:15px">How does the craving feel now?</span>
      <button class="btn" data-a="surfWin">It passed. Log the win (+25 XP)</button><button class="btn ghost" data-a="surfStart">Go again</button><button class="btn ghost" data-a="surfClose">Close</button></main>`;
  const [title, text, secs] = SURF[s.step]; const left = Math.max(0, Math.ceil((s.until - Date.now()) / 1000));
  const height = [0.3, 0.45, 0.6, 0.8, 1, 0.5][s.step];
  return `<main class="screen sosbg" style="gap:16px">
    <div class="row"><button class="icon-btn" data-a="surfClose" aria-label="Close">${ic('close', 18, 2)}</button><span class="eyebrow grow" style="color:var(--ring)">Step ${s.step + 1} of ${SURF.length}</span><span class="small" style="color:#9AA8A0" data-live="surf">${left}s</span></div>
    <div class="surfbar">${SURF.map((_, i) => `<i class="${i < s.step ? 'done' : i === s.step ? 'now' : ''}" style="${i === s.step ? `--d:${secs}s` : ''}"></i>`).join('')}</div>
    <div class="wave-wrap">${waveSvg(height)}</div>
    <h1 class="h1 surf-title" style="color:#fff">${esc(title)}</h1>
    <span class="surf-text">${esc(text)}</span>
    <div class="grid2 mt-auto"><button class="btn ghost" data-a="surfPrev">Back</button><button class="btn" data-a="surfNext">Next</button></div>
  </main>`;
}
function waveSvg(h) {
  const amp = 10 + h * 40, base = 150 - h * 70;
  const path = (off, a) => `M0 ${base} ` + Array.from({ length: 9 }, (_, i) => `Q ${i * 50 + 25} ${base - a * (i % 2 ? -1 : 1)} ${(i + 1) * 50} ${base}`).join(' ') + ` V200 H0 Z`;
  return `<svg viewBox="0 0 400 200" width="100%" height="180" preserveAspectRatio="none" aria-hidden="true">
    <path class="wv w1" d="${path(0, amp)}" fill="var(--ring)" opacity=".25"/><path class="wv w2" d="${path(25, amp * 0.7)}" fill="var(--ring)" opacity=".45"/><path class="wv w3" d="${path(10, amp * 0.45)}" fill="var(--ring)" opacity=".8"/></svg>`;
}
function surfGo(step) {
  clearInterval(S.ui.surfTimer);
  if (step >= SURF.length) { S.ui.surf = { step }; tap(); return render(); }
  S.ui.surf = { step, until: Date.now() + SURF[step][2] * 1000 }; tap(); render();
  S.ui.surfTimer = setInterval(() => {
    if (S.ui.route !== 'surf') return clearInterval(S.ui.surfTimer);
    const left = Math.ceil((S.ui.surf.until - Date.now()) / 1000);
    const el = document.querySelector('[data-live=surf]'); if (el) el.textContent = Math.max(0, left) + 's';
    if (left <= 0) surfGo(S.ui.surf.step + 1);
  }, 500);
}

// ---------- treatment & nicotine replacement guide ----------
function treatment() {
  const sec = (title, body) => `<details class="card"><summary style="font-weight:800">${title}</summary><div class="sub" style="margin-top:8px;line-height:1.55">${body}</div></details>`;
  const lv = L.ftndLevel(S.data.profile.ftnd);
  return `<main class="screen">${header('Treatment & support')}
    <section class="hero col" style="gap:8px;border-radius:24px"><span class="eyebrow">You don’t have to rely on willpower</span>
      <span style="font-size:15px;line-height:1.5">Counselling and stop-smoking medicines improve your chances of quitting. Breavo works alongside them, not instead of them.</span>
      ${lv ? `<span class="muted" style="font-size:13px">Your dependence: ${lv.label} (${S.data.profile.ftnd}/10). ${S.data.profile.ftnd >= 6 ? 'People with higher dependence often benefit most from medicine. Ask a doctor.' : ''}</span>` : `<button class="btn-sm" style="align-self:flex-start;background:#fff;color:#15201A" data-a="go" data-v="ftnd">Take the dependence test</button>`}</section>
    ${sec('Nicotine replacement therapy (NRT)', 'NRT gives your body a lower, steadier dose of nicotine without the smoke, so withdrawal and cravings are easier while you break the habit. It comes as <b>patches</b> (slow and steady all day), <b>gum</b> and <b>lozenges</b> (fast relief when a craving hits). Doctors often combine a patch with gum or lozenges. The amount and how long to use it depends on how much you smoke, so get advice from a doctor or pharmacist.')}
    ${sec('Prescription medicines', 'There are also prescription stop-smoking medicines that reduce cravings and make smoking less satisfying. They are only suitable for some people and need a doctor’s assessment and prescription.')}
    ${sec('Common side effects', 'NRT can cause skin irritation (patch), hiccups or a sore mouth (gum and lozenges), vivid dreams or mild nausea. Stop and talk to a doctor if anything worries you. Using NRT is much safer than smoking.')}
    ${sec('Who should check with a doctor first', 'Anyone who is pregnant or breastfeeding, under 18, has heart disease, recently had a heart attack or stroke, or takes regular medicines should speak to a doctor before using NRT or any stop-smoking medicine.')}
    ${sec('Counselling', 'Talking to a trained counsellor, even briefly, helps you plan for triggers and stay on track. Breavo’s coping plans and coach use the same ideas.')}
    <section class="card col" style="gap:10px"><span class="h3">Get help in Nepal</span>
      <a class="resource" href="tel:1132"><b>National quit-tobacco hotline: 1132</b><span class="small" style="font-weight:500">Free counselling and advice on quitting.</span></a>
      <div class="resource"><b>Nicotine replacement</b><span class="small" style="font-weight:500">NRT has been piloted at Bir Hospital and Bhaktapur Cancer Hospital. Ask your doctor, a pharmacy or your local health post.</span></div></section>
    <span class="small" style="font-weight:500">This is general information, not medical advice. Always follow your doctor’s or pharmacist’s guidance.</span>
  </main>`;
}

register({
  views: { plans, surf, treatment },
  actions: {
    planUseIdea(t) { const data = d(); data.plans = (data.plans || []).filter((x) => x.trigger !== t).concat({ trigger: t, then: L.PLAN_IDEAS[t] || 'do something else for 5 minutes' }); persist(); render(); toast('Plan saved'); },
    surfStart() { surfGo(0); }, surfNext() { surfGo((S.ui.surf ? S.ui.surf.step : -1) + 1); }, surfPrev() { surfGo(Math.max(0, (S.ui.surf ? S.ui.surf.step : 0) - 1)); },
    surfClose() { clearInterval(S.ui.surfTimer); S.ui.surf = null; back(); },
    surfWin() { clearInterval(S.ui.surfTimer); S.ui.surf = null; const r = commitLog({ type: 'craving', intensity: 6, triggers: [], note: 'Urge surfing', via: 'surf' }); d().breathing.push({ ts: Date.now(), seconds: 160 }); persistNow(); S.ui.route = 'home'; S.ui.history = []; render(); celebrate('Wave ridden!'); toast('Craving beaten. +25 XP', 6000, { a: 'undoLog', v: r.id, label: 'Undo' }); }
  }
});
onInput('planText', (v, el) => { const t = el.dataset.t; const data = d(); data.plans = (data.plans || []).filter((x) => x.trigger !== t); if (v.trim()) data.plans.push({ trigger: t, then: v.trim().slice(0, 120) }); });
