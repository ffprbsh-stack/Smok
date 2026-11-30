// Breavo Plus paywall, trial and license activation.
import * as P from '../plus.js';
import { S, A, render, persistNow, register, toast, go, back, celebrate, native } from '../app.js';
import { esc, ic, header } from '../ui.js';

export const isPlus = () => P.status(S.root).plus;
export function plusLock(title, text) {
  return `<section class="card col plock" style="gap:8px"><div class="row"><span class="badge-ico plusico">${ic('star', 18)}</span><div class="col grow" style="gap:2px"><b>${esc(title)}</b><span class="small" style="font-weight:500">${esc(text)}</span></div></div>
    <button class="btn-sm plusbtn" style="align-self:flex-start" data-a="go" data-v="plus">${P.status(S.root).kind === 'free' ? 'Try Plus free for 7 days' : 'Unlock with Plus'}</button></section>`;
}
// Use inside actions: returns true if the user has Plus, otherwise opens the paywall.
export function needPlus(what) { if (isPlus()) return true; toast(what + ' is part of Breavo Plus'); go('plus'); return false; }

const FEATURES = [
  ['file', 'PDF & Excel reports', 'Share professional reports with your doctor or family.'],
  ['sim', 'What-if simulator & digital twin', 'See exactly how each plan changes your smoking and money.'],
  ['chart', 'Advanced insights', 'Habit heatmap, mood, stress and place analysis, monthly trends.'],
  ['spark', 'Coach reports', 'Weekly assessment, personal strategy and slip analysis.'],
  ['star', 'All themes & multiple profiles', 'Unlock every theme now, and track a partner or family member.']
];
const SOON = ['Online AI coach', 'Cloud backup & sync across phones', 'Anonymous community'];

function plus() {
  const st = P.status(S.root); const lic = S.root.license;
  const until = st.until ? new Date(st.until).toLocaleDateString() : '';
  const state = st.kind === 'license' ? `Plus active${st.until ? ' until ' + until : ' for life'}${st.name ? ' · ' + esc(st.name) : ''}` : st.kind === 'trial' ? `Free trial active until ${until}` : st.kind === 'expired' ? `Your Plus key expired on ${until}` : st.kind === 'trial-ended' ? 'Your free trial has ended' : '';
  return `<main class="screen">${header('Breavo Plus')}
    <section class="hero col plushero" style="gap:10px;border-radius:26px"><span class="eyebrow" style="color:#F5C04A">Breavo Plus</span>
      <h1 class="h1" style="color:#fff">Quit with every tool on your side</h1>
      <span class="muted" style="font-size:14px;line-height:1.5">Everything you need to quit stays free: logging, SOS, coping plans, health and savings. Plus adds deeper analysis and reports.</span>
      ${state ? `<span class="tag" style="align-self:flex-start;background:rgba(245,192,74,.18);color:#F5C04A">${state}</span>` : ''}</section>
    <section class="card col" style="gap:12px">${FEATURES.map(([i, t, d]) => `<div class="row" style="align-items:flex-start"><span class="tile-ico" style="margin:0;width:36px;height:36px">${ic(i, 18)}</span><div class="col" style="gap:2px"><b style="font-size:14px">${t}</b><span class="small" style="font-weight:500">${d}</span></div></div>`).join('')}
      <div class="wrap">${SOON.map((x) => `<span class="badge">${x} · soon</span>`).join('')}</div></section>
    ${st.kind === 'license' ? '' : `<div class="col" style="gap:8px">${P.PLANS.map((pl) => `<div class="planrow ${pl.id === 'yearly' ? 'best' : ''}"><div class="col" style="gap:2px"><b>${pl.name}</b>${pl.badge ? `<span class="tag" style="align-self:flex-start">${pl.badge}</span>` : ''}</div><div class="col" style="align-items:flex-end;gap:0"><b style="font-size:18px">${pl.price}</b><span class="small">${pl.per}</span></div></div>`).join('')}</div>
    ${!S.root.trialStart ? `<button class="btn plusbtn" data-a="startTrial">${ic('star', 18)} Start 7-day free trial</button>` : ''}
    ${P.CHECKOUT_URL ? `<a class="btn ghost" href="${P.CHECKOUT_URL}" target="_blank" rel="noopener">Buy with eSewa or Khalti</a>` : `<div class="soft col" style="gap:4px"><b>Paying for Plus</b><span class="small" style="font-weight:500">Online checkout with eSewa and Khalti is opening soon. After paying you’ll get a key to paste below.</span></div>`}`}
    <form class="card col" style="gap:8px" data-form="activateKey"><label class="lbl" for="lkey">${lic ? 'Replace your Plus key' : 'Have a Plus key?'}</label>
      <textarea id="lkey" name="key" class="field" rows="3" placeholder="BRV1.xxxxxxxx.xxxxxxxx" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-family:monospace;font-size:12px"></textarea>
      <button class="btn" type="submit">Activate</button></form>
    ${lic ? `<button class="chiplink" style="align-self:center" data-a="removeKey">Remove key from this phone</button>` : ''}
    <span class="small" style="font-weight:500;text-align:center">Keys work offline and are checked on your phone. Nothing is sent anywhere.</span>
  </main>`;
}

let armed = 0;
register({
  views: { plus },
  actions: {
    startTrial() { if (S.root.trialStart) return; S.root.trialStart = Date.now(); persistNow(); render(); celebrate('Plus unlocked'); toast('Your 7-day Plus trial has started'); },
    async activateKey(form) {
      const r = await P.verifyKey(form.key.value);
      if (!r.ok) return toast(r.reason, 4000);
      S.root.license = r.license; persistNow(); render(); celebrate('Welcome to Plus'); toast('Breavo Plus activated' + (r.license.expires ? ' until ' + new Date(r.license.expires).toLocaleDateString() : ' for life'));
    },
    removeKey() { if (Date.now() - armed > 4000) { armed = Date.now(); return toast('Tap again to remove the key'); } S.root.license = null; persistNow(); render(); toast('Key removed'); }
  }
});
