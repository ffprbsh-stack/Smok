// Offline-first, on-device storage.
// Android: app-private SharedPreferences via @capacitor/preferences (included in Android Auto Backup).
// Browser (dev): localStorage. Supports several user profiles on one phone.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const KEY = 'breavo.root.v2';
const OLD_KEY = 'clear.data.v1';
const native = Capacitor.isNativePlatform();

export function defaultData(name = '') {
  return {
    version: 2,
    profile: {
      onboarded: false, name, goal: 'cut', startDate: null,
      brand: 'shikhar-ice', customBrand: '', packSize: 20,
      prices: { 'surya-red': 350, 'surya-blue': 350, 'shikhar-ice': null, 'surya-24': null, 'khukri': null, 'other': null },
      priceHistory: [], stickPrice: 20, perDay: 10, yearsSmoked: 5, wakeHour: 7,
      currency: 'NPR', inflation: 8,
      reasons: [], why: '', lang: 'en', dark: false,
      reminders: true, reminderHour: 20, notifyLevel: 'normal', quietStart: 22, quietEnd: 7,
      morningReport: true, riskAlerts: true, checkins: true,
      privacy: false, lock: 'none', pinHash: null,
      fontScale: 1, reduceMotion: false,
      theme: null, avatar: 0,
      homeCards: ['timer', 'stats', 'limit', 'forecast', 'challenge', 'recovery', 'garden'],
      hiddenCards: [],
      features: { coach: true, game: true, garden: true, social: true, journal: true },
      compareItems: [['Plate of momo', 180], ['Dal bhat thali', 250], ['Cup of chiya', 30], ['Mobile data pack', 500], ['Cinema ticket', 400], ['Trip to Pokhara', 8000]],
      emergency: [], partner: { name: '', phone: '' },
      ftnd: null, ftndAnswers: [], taperWeeks: 6
    },
    logs: [],        // { id, ts, type:'smoke'|'craving', intensity, triggers[], mood, place, unit, qty, cost, note, via }
    journal: [],     // { date, energy, sleep, cough, breath, exercise, hr, note }
    breathing: [],   // { ts, seconds }
    goals: [{ name: 'New earbuds', price: 3500 }, { name: 'Trek to Poon Hill', price: 15000 }, { name: 'Dashain gifts for family', price: 10000 }],
    goalIndex: 0, transferred: 0,
    challengesDone: {},   // key -> ts
    friendChallenges: [], // { title, days, target, start }
    celebrated: [],       // money milestones already celebrated
    chat: [], memory: [], // coach conversation + remembered facts
    plans: [],            // { trigger, then } if-then coping plans
    outcomes: [],         // { week, ts, smokedLast7, perDay }
    games: { best: {}, plays: 0, wins: 0 }, // distraction games
    lastShared: null, lastOpen: Date.now(), errors: []
  };
}

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const out = { ...base, ...saved };
  out.profile = { ...base.profile, ...(saved.profile || {}) };
  out.profile.prices = { ...base.profile.prices, ...((saved.profile || {}).prices || {}) };
  out.profile.features = { ...base.profile.features, ...((saved.profile || {}).features || {}) };
  for (const k of ['logs', 'journal', 'breathing', 'goals', 'friendChallenges', 'celebrated', 'chat', 'memory', 'errors', 'plans', 'outcomes'])
    out[k] = Array.isArray(saved[k]) ? saved[k] : base[k];
  out.games = { best: {}, plays: 0, wins: 0, ...(saved.games || {}) }; out.games.best = { ...((saved.games || {}).best || {}) };
  // Older builds kept a single goal object.
  if (saved.goal && typeof saved.goal === 'object' && !Array.isArray(saved.goals)) out.goalIndex = saved.goal.index || 0;
  return out;
}

async function getRaw(key) {
  return native ? (await Preferences.get({ key })).value : window.localStorage.getItem(key);
}
async function setRaw(key, value) {
  if (native) await Preferences.set({ key, value }); else window.localStorage.setItem(key, value);
}

export async function loadRoot() {
  try {
    const raw = await getRaw(KEY);
    if (raw) {
      const root = JSON.parse(raw);
      for (const id of Object.keys(root.profiles)) root.profiles[id] = merge(defaultData(), root.profiles[id]);
      return root;
    }
    // Migrate from the earlier "Clear" build.
    const old = await getRaw(OLD_KEY);
    const first = merge(defaultData(), old ? JSON.parse(old) : null);
    return { v: 2, active: 'p1', profiles: { p1: first } };
  } catch (e) {
    console.warn('Could not read saved data', e);
    return { v: 2, active: 'p1', profiles: { p1: defaultData() } };
  }
}

let pending = null;
export function save(root) { clearTimeout(pending); pending = setTimeout(() => saveNow(root), 150); }
export async function saveNow(root) {
  try { await setRaw(KEY, JSON.stringify(root)); } catch (e) { console.warn('Could not save data', e); }
}
export async function wipeAll() {
  if (native) { await Preferences.remove({ key: KEY }); await Preferences.remove({ key: OLD_KEY }); }
  else { window.localStorage.removeItem(KEY); window.localStorage.removeItem(OLD_KEY); }
}
export const mergeData = (d) => merge(defaultData(), d);
