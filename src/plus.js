// Breavo Plus: 7-day trial + offline license keys signed with Ed25519.
// Keys are made with scripts/make-license.mjs using the private key that only the owner has.
import * as ed from '@noble/ed25519';

const PUBLIC_KEY = 'BOpbKRg52RG6erSXu-RMIFC2MK5faAKYAePLwNgtnuE';
export const TRIAL_DAYS = 7;
export const PLANS = [
  { id: 'monthly', name: 'Monthly', price: 'Rs 199', per: '/ month' },
  { id: 'yearly', name: 'Yearly', price: 'Rs 1,499', per: '/ year', badge: 'Save 37%' },
  { id: 'lifetime', name: 'Lifetime', price: 'Rs 2,999', per: 'one time' }
];
// Set these when payments go live (eSewa/Khalti checkout page and a contact).
export const CHECKOUT_URL = '';
export const CONTACT = 'https://github.com/ffprbsh-stack/Smok/issues';

const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

export async function verifyKey(raw) {
  const key = String(raw || '').trim().replace(/\s+/g, '');
  const m = key.match(/^BRV1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/);
  if (!m) return { ok: false, reason: 'That doesn’t look like a Breavo key.' };
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(b64u(m[1]))); } catch (e) { return { ok: false, reason: 'The key is damaged. Copy it again.' }; }
  let valid = false;
  try { valid = await ed.verifyAsync(b64u(m[2]), new TextEncoder().encode(m[1]), b64u(PUBLIC_KEY)); } catch (e) { valid = false; }
  if (!valid) return { ok: false, reason: 'This key isn’t valid.' };
  if (payload.p !== 'plus') return { ok: false, reason: 'This key isn’t for Breavo Plus.' };
  if (payload.e && payload.e < Date.now()) return { ok: false, reason: 'This key expired on ' + new Date(payload.e).toLocaleDateString() + '.' };
  return { ok: true, license: { key, name: payload.n || '', plan: payload.pl || 'plus', expires: payload.e || 0, issued: payload.i || 0, id: payload.k || '' } };
}

export function status(root, now = Date.now()) {
  const lic = root.license;
  if (lic && (!lic.expires || lic.expires > now)) return { plus: true, kind: 'license', until: lic.expires, name: lic.name, plan: lic.plan };
  const t0 = root.trialStart;
  if (t0 && now < t0 + TRIAL_DAYS * 86400e3) return { plus: true, kind: 'trial', until: t0 + TRIAL_DAYS * 86400e3 };
  return { plus: false, kind: lic ? 'expired' : t0 ? 'trial-ended' : 'free', until: lic ? lic.expires : t0 ? t0 + TRIAL_DAYS * 86400e3 : 0 };
}
