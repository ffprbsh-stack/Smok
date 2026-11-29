// Breavo app shell: state, theme, routing, event delegation.
import * as L from './logic.js';
import { setLang, getLang, t } from './i18n.js';
import { esc, ic } from './ui.js';
import { save, saveNow } from './store.js';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export const native = Capacitor.isNativePlatform();
export const S = {
  root: null,
  get data() { return this.root.profiles[this.root.active]; },
  ui: {
    route: 'home', history: [], onb: 0, draft: null, sos: { step: 0, count: 0, timer: null, startedAt: 0 },
    mic: false, range: 'week', insRange: 'week', shareStyle: 0, shareMoney: true, slipCause: 'Stress at work', toast: null,
    delay: null, cal: null, sim: null, unlocked: false, pin: '', reportFrom: null, reportTo: null, edu: null
  }
};
export const views = {};
export const A = {};
export function register(mod) { Object.assign(views, mod.views || {}); Object.assign(A, mod.actions || {}); }

export const persist = () => save(S.root);
export const persistNow = () => saveNow(S.root);
export const tap = () => { if (native) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); };
export function toast(msg, ms = 2400) {
  S.ui.toast = msg; render();
  clearTimeout(toast.t); toast.t = setTimeout(() => { S.ui.toast = null; render(); }, ms);
}
export function go(route) { if (route !== S.ui.route) { S.ui.history.push(S.ui.route); S.ui.route = route; } window.scrollTo(0, 0); render(); }
export function back() { S.ui.route = S.ui.history.pop() || 'home'; window.scrollTo(0, 0); render(); }
export const priv = () => !!S.data.profile.privacy;
export const M = (n) => L.money(n, priv());

export function isDark(p) {
  const m = p.darkMode || (p.dark ? 'dark' : 'light');
  return m === 'system' ? !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) : m === 'dark';
}
export function applyTheme() {
  const p = S.data.profile; const root = document.documentElement;
  const dark = isDark(p);
  let th = p.theme === 'brand' ? L.brandOf(p.brand) : L.THEMES.find((x) => x.id === (p.theme || null) && x.color);
  if (!th) th = L.THEMES[0];
  root.classList.toggle('dark', dark);
  root.classList.toggle('calm', !!p.reduceMotion);
  const acc = dark ? th.dark || th.ring : th.solid;
  root.style.setProperty('--accent', acc);
  root.style.setProperty('--ring', dark ? th.dark || th.ring : th.solid);
  root.style.setProperty('--brand', th.color);
  root.style.fontSize = Math.round(16 * (p.fontScale || 1)) + 'px';
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = dark ? '#0B0D12' : '#F7F8FA';
  setLang(p.lang); L.setCurrency(p.currency);
}
if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (S.root && S.data.profile.darkMode === 'system') render(); });

export function tabs(active) {
  const b = (r, icon, label) => `<button class="${active === r ? 'on' : ''}" data-a="tab" data-v="${r}" aria-current="${active === r ? 'page' : 'false'}">${ic(icon, 22)}${label}</button>`;
  return `<nav class="tabs" aria-label="Main">${b('home', 'home', t('home'))}${b('insights', 'chart', t('insights'))}
    <button class="fab" data-a="openLog" aria-label="${t('logMoment')}">${ic('plus', 26, 2.2)}</button>${b('coach', 'chat', t('coach'))}${b('me', 'grid', getLang() === 'ne' ? 'थप' : 'More')}</nav>`;
}

const $app = () => document.getElementById('app');
export function render() {
  applyTheme();
  const d = S.data; let html;
  if (d.profile.lock !== 'none' && !S.ui.unlocked) html = views.lock();
  else if (!d.profile.onboarded) html = views.onboarding();
  else html = (views[S.ui.route] || views.home)();
  if (S.ui.toast) html += `<div class="toast" role="status">${esc(S.ui.toast)}</div>`;
  const el = $app(); const focused = document.activeElement && document.activeElement.id;
  let caret = null; try { caret = focused && document.activeElement.selectionStart; } catch (e) {}
  el.innerHTML = html;
  const key = (d.profile.onboarded ? S.ui.route : 'onb' + S.ui.onb) + (S.ui.unlocked ? '' : 'L');
  if (key !== render.last) { const m = el.querySelector('main'); if (m) m.classList.add('enter'); render.last = key; }
  if (focused) { const f = document.getElementById(focused); if (f) { f.focus(); try { if (caret !== null) f.setSelectionRange(caret, caret); } catch (e) {} } }
}

// Event delegation
const inputs = {};
export function onInput(key, fn) { inputs[key] = fn; }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); try { fn(el.dataset.v, el); } catch (err) { logError(err); } }
});
document.addEventListener('input', (e) => { const k = e.target.dataset.in; if (k && inputs[k]) { inputs[k](e.target.value, e.target); persist(); } });
document.addEventListener('change', (e) => { const k = e.target.dataset.ch; if (k && A[k]) A[k](e.target.value, e.target); });
document.addEventListener('submit', (e) => { const k = e.target.dataset.form; if (k && A[k]) { e.preventDefault(); A[k](e.target); } });

// Local crash log (no data leaves the phone).
export function logError(err) {
  console.error(err);
  try { const d = S.data; d.errors = [...(d.errors || []), { ts: Date.now(), msg: String(err && err.stack || err).slice(0, 600) }].slice(-30); persist(); } catch (e) {}
}
window.addEventListener('error', (e) => logError(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => logError(e.reason));

A.back = back; A.go = (v) => go(v); A.noop = () => {}; A.render = () => render();
A.tab = (v) => { S.ui.history = []; S.ui.route = v; window.scrollTo(0, 0); render(); };
