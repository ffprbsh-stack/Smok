// Shared UI helpers.
import * as L from './logic.js';
import { getLang, num } from './i18n.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>', chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', check: '<path d="M5 12l5 5 9-10"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>', heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
  family: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c.8-3 3-5 6-5s5.2 2 6 5M14 15.5c.6-.3 1.3-.5 2-.5 3 0 5.2 2 6 5"/>',
  money: '<path d="M3 7h18v12H3zM3 11h18M7 15h3"/>', run: '<path d="M13 4a2 2 0 1 0 0 .1M7 21l3-6 3 2 1 4M10 15l1-5 4 2 3-1M8 10l3-1"/>',
  wave: '<path d="M4 12c2-4 5-4 8 0s6 4 8 0M4 17c2-4 5-4 8 0s6 4 8 0M4 7c2-4 5-4 8 0s6 4 8 0"/>', star: '<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>',
  gift: '<path d="M4 10h16v10H4zM2 7h20v3H2zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', chev: '<path d="M9 5l7 7-7 7"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>', sim: '<path d="M4 18l5-6 4 4 7-9M14 7h6v6"/>', passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
  users: '<path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c.8-3 3-5 6-5s5.2 2 6 5M16 11a3 3 0 1 0 0-6M18 15c1.6.6 2.6 2.2 3 5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  sos: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16v.5"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4M9 2h6M19 6l1.5-1.5"/>',
  leaf: '<path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14zM5 19l7-7"/>', journal: '<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2zM6 17a2 2 0 0 1 2-2h11M10 7h5"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  pulse: '<path d="M3 12h4l2-6 4 12 2-6h6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
export const ic = (n, size = 20, sw = 1.8) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || I.spark}</svg>`;
export const svgPath = (d, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const backBtn = (label = 'Back') => `<button class="icon-btn" data-a="back" aria-label="${label}">${ic('back', 18, 2)}</button>`;
export const header = (title, right = '') => `<div class="row">${backBtn()}<h1 class="h2 grow" style="font-size:20px">${title}</h1>${right}</div>`;
export const soon = (title, text) => `<div class="card soonc"><div class="between"><b>${title}</b><span class="tag">Coming soon</span></div><span class="small" style="font-weight:500">${text}</span></div>`;

export function fmtDur(ms) {
  const d = L.splitDuration(ms);
  if (getLang() === 'ne') return d.d ? `${num(d.d)}दि ${num(d.h)}घ` : `${num(d.h)}घ ${num(d.m)}मि`;
  return d.d ? `${d.d}d ${d.h}h` : `${d.h}h ${d.m}m`;
}
export function fmtSub(ms) {
  const d = L.splitDuration(ms); const pad = (v) => String(v).padStart(2, '0');
  if (getLang() === 'ne') return d.d ? `${num(d.m)} मिनेट ${num(pad(d.s))} सेकेन्ड` : `${num(pad(d.s))} सेकेन्ड`;
  return d.d ? `${d.m} min ${pad(d.s)} s` : `${pad(d.s)} s`;
}
export function fmtLeft(ms) {
  const d = L.splitDuration(ms);
  if (d.d) return num(d.d) + (getLang() === 'ne' ? ' दिन' : d.d === 1 ? ' day' : ' days');
  if (d.h) return num(d.h) + (getLang() === 'ne' ? ' घण्टा' : ' h');
  return num(d.m) + (getLang() === 'ne' ? ' मिनेट' : ' min');
}
export const fmtMin = (m) => (m === null || m === undefined ? '—' : m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`);

export function bars(items, { max, height = 110, color = 'var(--accent)', zeroGood = false } = {}) {
  const m = max || Math.max(1, ...items.map((x) => x.v));
  return `<div class="chart" style="height:${height + 20}px;grid-template-columns:repeat(${items.length},minmax(0,1fr))">${items.map((x) => `<div class="b"><i class="${x.v === 0 ? (zeroGood ? 'zero' : 'none') : ''}" style="height:${Math.max(4, Math.round((x.v / m) * height))}px;${x.v ? `background:${x.color || color}` : ''}" title="${esc(x.label)}: ${x.v}"></i><span>${esc(x.label)}</span></div>`).join('')}</div>`;
}
export function hbar(label, value, pct, color = 'var(--accent)') {
  return `<div class="col" style="gap:6px"><div class="between" style="font-size:13px;font-weight:600"><span>${esc(label)}</span><span class="small">${esc(value)}</span></div><div class="bar" style="height:8px"><i style="width:${Math.max(0, Math.min(100, pct))}%;background:${color}"></i></div></div>`;
}
export const stat = (v, l) => `<div class="card" style="padding:12px 14px"><div class="big">${v}</div><div class="small" style="font-weight:500">${l}</div></div>`;
export function sparkline(values, w = 300, h = 60, color = 'var(--accent)') {
  if (!values.length) return '';
  const max = Math.max(...values, 1), min = Math.min(...values, 0);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 6) - 3}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
