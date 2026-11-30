import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/mukta/devanagari-500.css';
import '@fontsource/mukta/devanagari-700.css';
import './styles.css';

import { App as CapApp } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { S, A, render, back, persistNow, native, go } from './app.js';
import { loadRoot } from './store.js';
import { schedule } from './notify.js';
import { updateWidget } from './widget.js';
import { commitLog, newDraft } from './views/home.js';
import { toast, celebrate } from './app.js';
import * as L from './logic.js';
import { snapshot } from './backup.js';
import './views/onboarding.js';
import './views/home.js';
import './views/coach.js';
import './views/insights.js';
import './views/money.js';
import './views/health.js';
import './views/rewards.js';
import './views/more.js';
import './views/care.js';
import './views/plus.js';
import './views/games.js';
import './gestures.js';

// Logging from the widget, a notification button or a breavo:// link.
function quickLog(kind) {
  const d = S.data; if (!d.profile.onboarded) return;
  if (S.data.profile.lock !== 'none' && !S.ui.unlocked) { S.ui.pendingQuick = kind; return; }
  const src = L.inventory(d).left > 0 ? 'pack' : 'loose';
  const r = kind === 'craving' ? commitLog({ type: 'craving', intensity: 6, triggers: [], note: '', via: 'widget' }) : commitLog({ type: 'smoke', qty: 1, unit: 'khulla', source: src, intensity: 6, triggers: [], note: '', via: 'widget' });
  S.ui.route = 'home'; S.ui.history = []; render();
  if (kind === 'craving') celebrate('+25 XP');
  toast(kind === 'craving' ? 'Craving beaten. +25 XP' : 'Logged 1 cigarette.', 6000, { a: 'undoLog', v: r.id, label: 'Undo' });
}
function handleLink(url) {
  try {
    const path = String(url).replace(/^breavo:\/+/i, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
    if (path === 'log/craving') return quickLog('craving');
    if (path === 'log/smoke') return quickLog('smoke');
    if (path === 'sos') return go('sos');
    if (path === 'log') { S.ui.draft = newDraft(); return go('log'); }
  } catch (e) {}
}
window.__breavoLink = handleLink;

(async function boot() {
  S.root = await loadRoot();
  const d = S.data; d.lastOpen = d.lastOpen || Date.now();
  S.ui.unlocked = d.profile.lock === 'none';
  render();
  if (d.profile.onboarded) schedule(d);
  d.lastOpen = Date.now(); persistNow();
  if (native) {
    snapshot(S.root);
    CapApp.addListener('backButton', () => {
      if (!S.data.profile.onboarded && S.ui.onb > 0) return A.onbBack();
      if (S.data.profile.onboarded && S.ui.route !== 'home') return back();
      CapApp.exitApp();
    });
    CapApp.addListener('pause', () => { persistNow(); S.ui.pausedAt = Date.now(); updateWidget(S.data); });
    CapApp.addListener('resume', () => { if (S.data.profile.lock !== 'none' && Date.now() - (S.ui.pausedAt || 0) > 60000) S.ui.unlocked = false; S.data.lastOpen = Date.now(); render(); schedule(S.data); snapshot(S.root); updateWidget(S.data); });
    CapApp.addListener('appUrlOpen', (e) => handleLink(e.url));
    CapApp.getLaunchUrl().then((r) => r && r.url && handleLink(r.url)).catch(() => {});
    updateWidget(S.data);
    LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
      const kind = e.notification && e.notification.extra && e.notification.extra.kind;
      if (e.actionId === 'craving' || e.actionId === 'smoke') return quickLog(e.actionId);
      if (e.actionId === 'sos' || kind === 'risk' || kind === 'stress') go('sos'); else if (kind === 'evening' || kind === 'missed') go('journal');
    });
  }
  if (import.meta.env.DEV || /[?&]debug\b/.test(location.search)) window.__breavo = S; // test hook only
})();
