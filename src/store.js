// Local, on-device storage.
// On Android, data goes to the app's private SharedPreferences via @capacitor/preferences.
// In a browser (development), it falls back to localStorage.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const KEY = 'clear.data.v1';
const native = Capacitor.isNativePlatform();

export function defaultData() {
  return {
    version: 1,
    profile: {
      onboarded: false,
      name: '',
      goal: 'cut',            // 'cut' | 'stop'
      startDate: null,        // ISO date the plan starts / quit day
      brand: 'shikhar-ice',
      prices: { 'surya-red': 350, 'surya-blue': 350, 'shikhar-ice': null, 'surya-24': null, 'khukri': null, 'other': null },
      stickPrice: 20,
      perDay: 10,
      reasons: [],
      why: '',
      lang: 'en',
      dark: false,
      reminders: true,
      reminderHour: 20
    },
    logs: [],                 // { id, ts, type: 'smoke'|'craving', intensity, triggers[], mood, unit, qty, cost, note }
    goal: { index: 0, customName: '', customPrice: 5000 },
    chat: [],                 // { from: 'me'|'coach', text, ts }
    lastShared: null
  };
}

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const out = { ...base, ...saved };
  out.profile = { ...base.profile, ...(saved.profile || {}) };
  out.profile.prices = { ...base.profile.prices, ...((saved.profile || {}).prices || {}) };
  out.goal = { ...base.goal, ...(saved.goal || {}) };
  out.logs = Array.isArray(saved.logs) ? saved.logs : [];
  out.chat = Array.isArray(saved.chat) ? saved.chat : [];
  return out;
}

export async function load() {
  try {
    let raw;
    if (native) raw = (await Preferences.get({ key: KEY })).value;
    else raw = window.localStorage.getItem(KEY);
    return merge(defaultData(), raw ? JSON.parse(raw) : null);
  } catch (e) {
    console.warn('Could not read saved data', e);
    return defaultData();
  }
}

let pending = null;
export function save(data) {
  // Debounce writes so rapid taps don't hammer storage.
  clearTimeout(pending);
  pending = setTimeout(() => saveNow(data), 150);
}

export async function saveNow(data) {
  const raw = JSON.stringify(data);
  try {
    if (native) await Preferences.set({ key: KEY, value: raw });
    else window.localStorage.setItem(KEY, raw);
  } catch (e) {
    console.warn('Could not save data', e);
  }
}

export async function wipe() {
  if (native) await Preferences.remove({ key: KEY });
  else window.localStorage.removeItem(KEY);
}
