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
import { snapshot } from './backup.js';
import './views/onboarding.js';
import './views/home.js';
import './views/coach.js';
import './views/insights.js';
import './views/money.js';
import './views/health.js';
import './views/rewards.js';
import './views/more.js';
import './gestures.js';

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
    CapApp.addListener('pause', () => { persistNow(); S.ui.pausedAt = Date.now(); });
    CapApp.addListener('resume', () => { if (S.data.profile.lock !== 'none' && Date.now() - (S.ui.pausedAt || 0) > 60000) S.ui.unlocked = false; S.data.lastOpen = Date.now(); render(); schedule(S.data); snapshot(S.root); });
    LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
      const kind = e.notification && e.notification.extra && e.notification.extra.kind;
      if (kind === 'risk' || kind === 'stress') go('sos'); else if (kind === 'evening' || kind === 'missed') go('journal');
    });
  }
  if (import.meta.env.DEV || /[?&]debug\b/.test(location.search)) window.__breavo = S; // test hook only
})();
