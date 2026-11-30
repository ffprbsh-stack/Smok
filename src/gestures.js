// Touch interactions: tap ripples, swipe-to-edit/delete rows, drag-to-set intensity,
// long-press quick actions on the + button. All work with pointer events (touch, mouse, pen).
import { S, A, render, tap, native } from './app.js';
import { esc } from './ui.js';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

const motionOff = () => (S.root && S.data.profile.reduceMotion) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const tick = () => { if (native) Haptics.selectionChanged().catch(() => {}); };
let suppressClick = false;
// Swallow the click that follows a swipe or long-press so it doesn't also trigger a tap action.
document.addEventListener('click', (e) => { if (suppressClick) { suppressClick = false; e.stopPropagation(); e.preventDefault(); } }, true);

// ---------- tap ripple ----------
const RIPPLE = '.btn, .btn-sm, .chip, .tile, .pill-btn, .icon-btn, .seg button, .list .item, .goal-row, .kpi, .moods button, .reason, .optcard, .brand-card, .stepper button, .keypad button, .hmain';
document.addEventListener('pointerdown', (e) => {
  if (motionOff()) return;
  const el = e.target.closest(RIPPLE); if (!el || el.disabled) return;
  const r = el.getBoundingClientRect(); const size = Math.max(r.width, r.height) * 2.2;
  const span = document.createElement('span'); span.className = 'ripple';
  span.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  el.appendChild(span); setTimeout(() => span.remove(), 600);
}, { passive: true });

// ---------- swipe rows (History): left = delete, right = edit ----------
let sw = null;
document.addEventListener('pointerdown', (e) => {
  const row = e.target.closest('.hrow[data-id]'); if (!row || e.target.closest('.icon-btn')) return;
  sw = { row, front: row.querySelector('.hfront'), x0: e.clientX, y0: e.clientY, dx: 0, active: false, id: row.dataset.id };
}, { passive: true });
document.addEventListener('pointermove', (e) => {
  if (!sw) return;
  const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0;
  if (!sw.active) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 10) return; sw.active = true; sw.row.classList.add('swiping'); }
  sw.dx = Math.max(-160, Math.min(160, dx));
  sw.front.style.transform = `translateX(${sw.dx}px)`;
  sw.row.classList.toggle('arm-left', sw.dx < -90); sw.row.classList.toggle('arm-right', sw.dx > 90);
  if ((sw.dx < -90 || sw.dx > 90) && !sw.armed) { sw.armed = true; tick(); } else if (Math.abs(sw.dx) <= 90) sw.armed = false;
}, { passive: true });
const endSwipe = () => {
  if (!sw) return; const s = sw; sw = null;
  if (!s.active) return;
  suppressClick = true; setTimeout(() => (suppressClick = false), 400);
  s.row.classList.remove('swiping');
  if (s.dx < -90) {
    s.front.style.transform = 'translateX(-110%)'; s.row.classList.add('removing');
    setTimeout(() => A.undoLog(s.id), motionOff() ? 0 : 260);
  } else if (s.dx > 90) {
    s.front.style.transform = ''; setTimeout(() => A.editLog(s.id), motionOff() ? 0 : 120);
  } else { s.front.style.transform = ''; s.row.classList.remove('arm-left', 'arm-right'); }
};
document.addEventListener('pointerup', endSwipe); document.addEventListener('pointercancel', endSwipe);

// ---------- drag across the intensity bars ----------
let drag = null;
const COL = (n, v) => (n <= v ? (n > 7 ? '#C9613D' : n > 4 ? '#E3A04E' : '#1E6B57') : 'var(--track)');
function setLevel(e) {
  const r = drag.el.getBoundingClientRect();
  const v = Math.max(1, Math.min(10, Math.ceil(((e.clientX - r.left) / r.width) * 10)));
  if (v === S.ui.draft.intensity) return;
  S.ui.draft.intensity = v; tick();
  drag.el.querySelectorAll('button').forEach((b, i) => { b.style.background = COL(i + 1, v); b.classList.toggle('lvl-on', i + 1 === v); });
  const lab = document.getElementById('intensityVal'); if (lab) { lab.firstChild.textContent = String(v); lab.classList.remove('bump'); void lab.offsetWidth; lab.classList.add('bump'); }
}
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.levels'); if (!el || !S.ui.draft) return;
  e.preventDefault(); drag = { el, moved: false }; try { el.setPointerCapture(e.pointerId); } catch (err) {}
  setLevel(e);
});
document.addEventListener('pointermove', (e) => { if (drag) { drag.moved = true; setLevel(e); } });
const endDrag = () => { if (!drag) return; drag = null; suppressClick = true; setTimeout(() => (suppressClick = false), 300); };
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

// ---------- long-press the + button for quick actions ----------
let lp = null;
document.addEventListener('pointerdown', (e) => {
  const fab = e.target.closest('nav.tabs .fab'); if (!fab) return;
  lp = setTimeout(() => { lp = null; suppressClick = true; setTimeout(() => (suppressClick = false), 500); if (native) Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}); openQuick(); }, 420);
}, { passive: true });
const cancelLp = () => { if (lp) { clearTimeout(lp); lp = null; } };
document.addEventListener('pointerup', cancelLp); document.addEventListener('pointercancel', cancelLp);
document.addEventListener('pointermove', (e) => { if (lp && (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6)) cancelLp(); }, { passive: true });

export function openQuick() {
  let el = document.getElementById('quick-root');
  if (!el) { el = document.createElement('div'); el.id = 'quick-root'; document.body.appendChild(el); }
  const item = (a, label, sub, cls) => `<button class="qa ${cls}" data-a="${a}"><b>${esc(label)}</b><span>${esc(sub)}</span></button>`;
  el.innerHTML = `<div class="qback" data-a="quickClose"></div><div class="qmenu" role="menu" aria-label="Quick log">
    ${item('quickCraving', 'I beat a craving', 'Log a win now', 'win')}
    ${item('quickSmoke', 'I smoked 1', 'Loose cigarette, now', 'smoke')}
    ${item('quickBuy', 'Bought a pack', 'Track your stock and spending', 'buy')}
    ${item('quickFull', 'Full log…', 'Triggers, mood, time', 'full')}</div>`;
}
export function closeQuick() { const el = document.getElementById('quick-root'); if (el) { el.classList.add('closing'); setTimeout(() => { el.innerHTML = ''; el.classList.remove('closing'); }, motionOff() ? 0 : 160); } }
