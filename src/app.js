// Breavo app shell: state, theme, routing, event delegation, motion.
import * as L from './logic.js';
import { setLang, getLang, t } from './i18n.js';
import { esc, ic } from './ui.js';
import { save, saveNow } from './store.js';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export const native = Capacitor.isNativePlatform();
export const S = {
  root: null,
  get data() { return this.root.profiles[this.root.active]; },
  ui: {
    route: 'home', history: [], onb: 0, draft: null, sos: { step: 0, count: 0, timer: null, startedAt: 0 },
    mic: false, range: 'week', insRange: 'week', shareStyle: 0, shareMoney: true, slipCause: 'Stress at work', toast: null,
    delay: null, cal: null, sim: null, unlocked: false, pin: '', reportFrom: null, reportTo: null, edu: null, navDir: 'fwd'
  }
};
export const views = {};
export const A = {};
// Each action name must be unique across screens; a clash would silently replace a handler.
export const mounts = {}; // route -> fn(el) returning cleanup; runs after each render of that route
export function register(mod) {
  Object.assign(views, mod.views || {});
  Object.assign(mounts, mod.mounts || {});
  for (const [k, fn] of Object.entries(mod.actions || {})) {
    if (A[k]) console.error(`[breavo] duplicate action "${k}"; keeping the first one`);
    else A[k] = fn;
  }
}

export const persist = () => save(S.root);
export const persistNow = () => saveNow(S.root);
export const tap = () => { if (native) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); };
const motionOff = () => (S.root && S.data.profile.reduceMotion) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// Toasts live outside the page so showing one never re-renders the screen.
export function toast(msg, ms = 2400, action = null) {
  S.ui.toast = msg; S.ui.toastAction = action; drawToast();
  clearTimeout(toast.t); toast.t = setTimeout(() => { S.ui.toast = null; S.ui.toastAction = null; drawToast(); }, ms);
}
function drawToast() {
  let el = document.getElementById('toast-root');
  if (!el) { el = document.createElement('div'); el.id = 'toast-root'; document.body.appendChild(el); }
  const ta = S.ui.toastAction;
  el.innerHTML = S.ui.toast ? `<div class="toast" role="status"><span>${esc(S.ui.toast)}</span>${ta ? `<button class="toast-btn" data-a="${ta.a}" data-v="${esc(ta.v || '')}">${esc(ta.label)}</button>` : ''}</div>` : '';
}

// Celebration burst for wins (cravings beaten, XP claimed, milestones).
export function celebrate(text) {
  if (native) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
  if (motionOff()) return;
  const layer = document.createElement('div'); layer.className = 'burst'; layer.setAttribute('aria-hidden', 'true');
  const colors = ['var(--ring)', 'var(--accent)', '#F5C04A', '#F27A9B', '#7DA6F0'];
  let html = text ? `<b class="burst-text">${esc(text)}</b>` : '';
  for (let i = 0; i < 26; i++) {
    const a = (Math.PI * 2 * i) / 26 + Math.random() * 0.3, dist = 90 + Math.random() * 90;
    html += `<i style="--dx:${Math.cos(a) * dist}px;--dy:${Math.sin(a) * dist - 40}px;--r:${Math.random() * 360}deg;background:${colors[i % colors.length]};animation-delay:${Math.random() * 60}ms"></i>`;
  }
  layer.innerHTML = html; document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1300);
}

export function go(route) { if (route !== S.ui.route) { S.ui.history.push(S.ui.route); S.ui.route = route; S.ui.navDir = 'fwd'; } window.scrollTo(0, 0); render(); }
export function back() { S.ui.route = S.ui.history.pop() || 'home'; S.ui.navDir = 'back'; window.scrollTo(0, 0); render(); }
export const priv = () => !!S.data.profile.privacy;
export const M = (n) => L.money(n, priv());

export function applyTheme() {
  const p = S.data.profile; const root = document.documentElement;
  const th = L.THEMES.find((x) => x.id && x.id === p.theme);
  const b = th || L.brandOf(p.brand);
  root.classList.toggle('dark', !!p.dark);
  root.classList.toggle('calm', !!p.reduceMotion);
  root.style.setProperty('--ring', b.ring);
  root.style.setProperty('--brand', !th && p.brand === 'other' ? '#1E6B57' : b.color);
  if (!p.dark) root.style.setProperty('--accent', b.solid); else root.style.removeProperty('--accent');
  root.style.fontSize = Math.round(16 * (p.fontScale || 1)) + 'px';
  root.style.setProperty('--fs', p.fontScale || 1);
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = p.dark ? '#0F1512' : '#F3F5F1';
  setLang(p.lang); L.setCurrency(p.currency);
}

export function tabs(active) {
  const b = (r, icon, label) => `<button class="${active === r ? 'on' : ''}" data-a="tab" data-v="${r}" aria-current="${active === r ? 'page' : 'false'}">${ic(icon, 22)}${label}</button>`;
  return `<nav class="tabs" aria-label="Main">${b('home', 'home', t('home'))}${b('insights', 'chart', t('insights'))}
    <button class="fab" data-a="openLog" aria-label="${t('logMoment')}">${ic('plus', 26, 2.2)}</button>${b('coach', 'chat', t('coach'))}${b('me', 'grid', getLang() === 'ne' ? 'थप' : 'More')}</nav>`;
}

function errorScreen(err) {
  return `<main class="screen" style="justify-content:center;align-items:center;text-align:center;gap:14px">
    <span class="badge-ico" style="width:56px;height:56px;border-radius:28px;background:var(--warn)">${ic('pulse', 26)}</span>
    <h1 class="h2">Something went wrong on this screen</h1>
    <span class="sub">Your data is safe. The problem has been noted in Settings → Diagnostics.</span>
    <button class="btn" style="max-width:260px" data-a="tab" data-v="home">Back to Home</button></main>`;
}

const $app = () => document.getElementById('app');
export function render() {
  L.frame(); applyTheme();
  const d = S.data; let html;
  try {
    if (d.profile.lock !== 'none' && !S.ui.unlocked) html = views.lock();
    else if (!d.profile.onboarded) html = views.onboarding();
    else html = (views[S.ui.route] || views.home)();
  } catch (err) { logError(err); html = errorScreen(err); }
  const el = $app(); const focused = document.activeElement && document.activeElement.id;
  let caret = null; try { caret = focused && document.activeElement.selectionStart; } catch (e) {}
  if (render.cleanup) { try { render.cleanup(); } catch (e) { logError(e); } render.cleanup = null; }
  el.innerHTML = html;
  const mnt = d.profile.onboarded && !(d.profile.lock !== 'none' && !S.ui.unlocked) && mounts[S.ui.route];
  if (mnt) { try { render.cleanup = mnt(el) || null; } catch (e) { logError(e); } }
  const key = (d.profile.onboarded ? S.ui.route : 'onb' + S.ui.onb) + (S.ui.unlocked ? '' : 'L');
  if (key !== render.last) {
    const m = el.querySelector('main');
    if (m) { m.classList.add('enter', S.ui.navDir === 'back' ? 'from-left' : 'from-right'); }
    countUp(el); render.last = key; S.ui.navDir = 'fwd';
  }
  if (S.ui.bump) { el.querySelectorAll(`[data-bump="${S.ui.bump}"]`).forEach((b) => b.classList.add('bump')); S.ui.bump = null; }
  if (focused) { const f = document.getElementById(focused); if (f) { f.focus(); try { if (caret !== null) f.setSelectionRange(caret, caret); } catch (e) {} } }
}

// Animate numbers marked with data-count when a screen opens (keeps prefixes like "Rs " and suffixes).
function countUp(root) {
  if (motionOff()) return;
  root.querySelectorAll('[data-count]').forEach((el) => {
    const txt = el.textContent; const m = txt.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/s); if (!m) return;
    const target = parseFloat(m[2].replace(/,/g, '')); if (!isFinite(target) || target === 0) return;
    const dec = (m[2].split('.')[1] || '').length; const comma = m[2].includes(',');
    const fmt = (v) => { const s = v.toFixed(dec); return comma ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; };
    const t0 = performance.now(), dur = 700;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - k, 3); el.textContent = m[1] + fmt(target * e) + m[3]; if (k < 1) requestAnimationFrame(step); };
    el.textContent = m[1] + fmt(0) + m[3]; requestAnimationFrame(step);
  });
}

// Event delegation
const inputs = {};
export function onInput(key, fn) { inputs[key] = fn; }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); try { const r = fn(el.dataset.v, el); if (r && r.catch) r.catch(logError); } catch (err) { logError(err); } }
});
document.addEventListener('input', (e) => { const k = e.target.dataset.in; if (k && inputs[k]) { try { inputs[k](e.target.value, e.target); persist(); } catch (err) { logError(err); } } });
document.addEventListener('change', (e) => { const k = e.target.dataset.ch; if (k && A[k]) { try { A[k](e.target.value, e.target); } catch (err) { logError(err); } } });
document.addEventListener('submit', (e) => { const k = e.target.dataset.form; if (k && A[k]) { e.preventDefault(); try { const r = A[k](e.target); if (r && r.catch) r.catch(logError); } catch (err) { logError(err); } } });

// Local crash log (no data leaves the phone).
export function logError(err) {
  console.error(err);
  try { const d = S.data; d.errors = [...(d.errors || []), { ts: Date.now(), msg: String((err && err.stack) || err).slice(0, 600) }].slice(-30); persist(); } catch (e) {}
}
window.addEventListener('error', (e) => logError(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => logError(e.reason));

A.toastClose = () => { clearTimeout(toast.t); S.ui.toast = null; S.ui.toastAction = null; drawToast(); };
A.back = back; A.go = (v) => go(v); A.noop = () => {}; A.render = () => render();
A.tab = (v) => { S.ui.history = []; S.ui.route = v; S.ui.navDir = 'tab'; window.scrollTo(0, 0); render(); };
