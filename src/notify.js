// Smart, adaptive notifications scheduled on the phone (just-in-time interventions).
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import * as L from './logic.js';
import { dailyReport, recommendations } from './coach.js';

const native = Capacitor.isNativePlatform();

function quiet(p, date) {
  const h = date.getHours(); const s = p.quietStart ?? 22, e = p.quietEnd ?? 7;
  return s > e ? h >= s || h < e : h >= s && h < e;
}
function at(dayOffset, hour, minute = 0) { const d = new Date(); d.setDate(d.getDate() + dayOffset); d.setHours(hour, minute, 0, 0); return d; }

// Build the notification plan for the next 2 days. Exported so the app can show it.
export function plan(data, now = Date.now()) {
  const p = data.profile; if (!p.reminders || !p.onboarded) return [];
  const priv = p.privacy; const list = []; let id = 100;
  const inactive = now - (data.lastOpen || now) > 3 * L.DAY;
  const level = inactive ? 'low' : p.notifyLevel || 'normal';
  const add = (when, title, body, kind) => { if (when.getTime() > now + 60e3 && !quiet(p, when)) list.push({ id: id++, title: priv ? 'Breavo' : title, body: priv ? 'You have a new update.' : body, at: when, kind, actions: ['risk', 'stress', 'evening', 'missed', 'streak'].includes(kind) }); };
  for (let d = 0; d < 2; d++) {
    if (p.morningReport && level !== 'low') add(at(d, (p.wakeHour ?? 7), 30), 'Good morning', d === 0 ? dailyReport(data, now) : `Today's limit: ${L.dailyLimit(data, now + L.DAY)}. You've got this.`, 'morning');
    add(at(d, p.reminderHour ?? 20), 'Evening summary', 'How did today go? Log any cravings you beat and fill your check-in.', 'evening');
    if (level === 'low') continue;
    const topT = (L.triggerCounts(data)[0] || {}).name; const pl = topT && L.planFor(data, topT);
    if (p.riskAlerts) L.riskHours(data, level === 'high' ? 3 : 2).forEach((h) => add(at(d, h === 0 ? 23 : h - 1, 50), 'High-risk time soon', pl ? `Your plan: if ${topT.toLowerCase()}, then ${pl.then}.` : 'Your usual smoking time starts in 10 minutes. Ready with a plan? Tap for SOS.', 'risk'));
    if (p.checkins) add(at(d, 15), 'Quick check-in', 'Stress levels okay? A 1-minute breathing session can help.', 'stress');
    if (p.goal === 'cut' && level === 'high') add(at(d, 12, 30), 'Reduction reminder', `Today's limit is ${L.dailyLimit(data, now + d * L.DAY)}. Space them out.`, 'reduce');
    const st = L.stats(data, now);
    if (st.freeMs > L.DAY) add(at(d, 21), 'Protect your streak', `You're ${Math.floor(st.freeMs / L.DAY)}+ days smoke-free. Don't let tonight break it.`, 'streak');
  }
  // Missed-log detection
  const today = L.dayStart(now);
  if (!data.logs.some((l) => l.ts >= today)) add(at(0, 19), 'Did you forget to log?', 'No logs today. Tap + to add cigarettes or cravings, so your insights stay accurate.', 'missed');
  // Upcoming health milestones (next 30 days)
  const free = L.stats(data, now).freeMs; const last = L.lastSmokeTs(data, now);
  L.MILESTONES.forEach(([ms, label, text]) => { if (ms > free && ms - free < 30 * L.DAY) add(new Date(last + ms), `${label} smoke-free!`, text, 'milestone'); });
  // Context-aware motivation
  const tip = recommendations(data)[0];
  if (level !== 'low' && tip) add(at(1, 10), 'Tip for today', tip, 'tip');
  return list.sort((a, b) => a.at - b.at).slice(0, 40);
}

// Buttons shown on reminder notifications: log without hunting for the app.
let typesReady = false;
export async function registerActions() {
  if (!native || typesReady) return;
  try { await LocalNotifications.registerActionTypes({ types: [{ id: 'LOG', actions: [{ id: 'craving', title: 'I beat a craving' }, { id: 'smoke', title: 'I smoked 1' }, { id: 'sos', title: 'Open SOS' }] }] }); typesReady = true; } catch (e) {}
}

export async function schedule(data, ask = false) {
  await registerActions();
  if (!native) return { ok: false, reason: 'browser' };
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    const list = plan(data); if (!list.length) return { ok: true, count: 0 };
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted' && ask) perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return { ok: false, reason: 'permission' };
    await LocalNotifications.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, extra: { kind: n.kind }, ...(n.actions ? { actionTypeId: 'LOG' } : {}) })) });
    return { ok: true, count: list.length };
  } catch (e) { console.warn('Notifications unavailable', e); return { ok: false, reason: String(e) }; }
}
export async function now(title, body) {
  if (!native) return;
  try { await LocalNotifications.schedule({ notifications: [{ id: 9000 + Math.floor(Math.random() * 900), title, body, schedule: { at: new Date(Date.now() + 1000) } }] }); } catch (e) {}
}
