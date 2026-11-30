// Keeps the Android home-screen widget in sync with the app (see BreavoWidget.java).
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import * as L from './logic.js';

const WidgetBridge = registerPlugin('WidgetBridge');
export async function updateWidget(data) {
  if (!Capacitor.isNativePlatform() || !data || !data.profile.onboarded) return;
  try {
    const st = L.stats(data); const p = data.profile;
    const today = L.smokedOn(data, Date.now());
    const parts = [];
    if (p.goal === 'cut') parts.push(`Today ${today}/${L.dailyLimit(data)}`);
    else parts.push(`${today} today`);
    if (!p.privacy) parts.push(`${L.money(st.saved)} saved`);
    const inv = L.inventory(data); if (inv.buys) parts.push(`${inv.left} left`);
    await Preferences.set({ key: 'breavo.widget', value: JSON.stringify({ lastSmoke: L.lastSmokeTs(data), title: 'SMOKE-FREE FOR', sub: parts.join(' · ') }) });
    await WidgetBridge.refresh();
  } catch (e) { /* widget not added, or older build */ }
}
