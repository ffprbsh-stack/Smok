// Backups and exports: encrypted backup files, automatic on-phone snapshots, CSV / Excel / PDF reports.
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import * as L from './logic.js';

const native = Capacitor.isNativePlatform();
const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function key(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function encrypt(obj, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt), new TextEncoder().encode(JSON.stringify(obj)));
  return JSON.stringify({ app: 'breavo', v: 1, enc: 'AES-GCM/PBKDF2-SHA256', salt: b64(salt), iv: b64(iv), data: b64(ct) });
}
export async function decrypt(text, pass) {
  const f = JSON.parse(text);
  if (f.app !== 'breavo') throw new Error('Not a Breavo backup');
  if (!f.enc) return f.root || f; // plain backup
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, await key(pass, unb64(f.salt)), unb64(f.data));
  return JSON.parse(new TextDecoder().decode(pt));
}
export async function hashPin(pin) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('breavo:' + pin));
  return b64(h);
}

// Save a file and open the share sheet (Drive, Gmail, WhatsApp, Files…). Browser: download.
export async function exportFile(name, content, mime, isBase64 = false) {
  if (native) {
    const res = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, ...(isBase64 ? {} : { encoding: Encoding.UTF8 }) });
    await Share.share({ title: name, files: [res.uri], dialogTitle: 'Save or send ' + name });
    return;
  }
  const blob = isBase64 ? new Blob([unb64(content)], { type: mime }) : new Blob([content], { type: mime });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
}

// Automatic daily snapshot inside the app's private storage (keeps the last 7).
export async function snapshot(root) {
  if (!native) return;
  try {
    const day = L.ymd(Date.now());
    await Filesystem.writeFile({ path: `snapshots/${day}.json`, data: JSON.stringify(root), directory: Directory.Data, encoding: Encoding.UTF8, recursive: true });
    const { files } = await Filesystem.readdir({ path: 'snapshots', directory: Directory.Data });
    const names = files.map((f) => f.name).sort();
    for (const n of names.slice(0, Math.max(0, names.length - 7))) await Filesystem.deleteFile({ path: 'snapshots/' + n, directory: Directory.Data });
  } catch (e) { console.warn('snapshot failed', e); }
}
export async function listSnapshots() {
  if (!native) return [];
  try { const { files } = await Filesystem.readdir({ path: 'snapshots', directory: Directory.Data }); return files.map((f) => f.name).sort().reverse(); } catch (e) { return []; }
}
export async function readSnapshot(name) {
  const r = await Filesystem.readFile({ path: 'snapshots/' + name, directory: Directory.Data, encoding: Encoding.UTF8 });
  return JSON.parse(r.data);
}

const row = (l) => [new Date(l.ts).toISOString(), l.type, L.sticks(l), l.unit, l.cost || 0, l.intensity, (l.triggers || []).join('; '), l.mood || '', l.place || '', (l.note || '').replace(/\n/g, ' ')];
const HEAD = ['time', 'type', 'cigarettes', 'unit', 'cost', 'intensity', 'triggers', 'mood', 'place', 'note'];
export function csv(data) {
  const q = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [HEAD, ...data.logs.map(row)].map((r) => r.map(q).join(',')).join('\n');
}
export async function xlsx(data) {
  const X = await import('xlsx');
  const wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([HEAD, ...data.logs.map(row)]), 'Logs');
  const days = []; for (let d = L.dayStart(L.startTs(data)); d <= Date.now(); d += L.DAY) days.push([L.ymd(d), L.smokedOn(data, d), L.baseLimit(data, d), L.spentBetween(data, d, d + L.DAY), L.cravings(data).filter((l) => l.ts >= d && l.ts < d + L.DAY).length]);
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['date', 'smoked', 'limit', 'spent', 'cravings beaten'], ...days]), 'Daily');
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['date', 'energy', 'sleep', 'cough', 'breathless', 'exercise min', 'resting HR', 'note'], ...data.journal.map((j) => [j.date, j.energy, j.sleep, j.cough, j.breath, j.exercise, j.hr, j.note])]), 'Health journal');
  return X.write(wb, { type: 'base64', bookType: 'xlsx' });
}
export async function pdf(data, from, to, title) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' }); let y = 56;
  const line = (txt, size = 11, bold = false) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); const lines = doc.splitTextToSize(txt.replace(/[^\x00-\x7F]/g, ''), 480); if (y + lines.length * size * 1.4 > 790) { doc.addPage(); y = 56; } doc.text(lines, 56, y); y += lines.length * size * 1.4 + 4; };
  const sm = L.smokedBetween(data, from, to), sp = L.spentBetween(data, from, to), cr = L.cravings(data).filter((l) => l.ts >= from && l.ts < to).length;
  const days = Math.max(1, (to - from) / L.DAY); const st = L.stats(data); const f = L.finance(data);
  line('Breavo report: ' + title, 18, true);
  line(new Date(from).toDateString() + ' to ' + new Date(to - 1).toDateString(), 10);
  y += 8; line('Summary', 13, true);
  line(`Cigarettes: ${sm} (${(sm / days).toFixed(1)} a day). Cravings beaten: ${cr}. Spent: ${L.money(sp)}.`);
  line(`Since you started: ${st.notSmoked} cigarettes avoided, ${L.money(st.saved)} saved, ${st.reduction}% reduction.`);
  line(`Lifetime estimated spend on smoking: ${L.money(f.lifetime)}. 10-year cost at your original rate: ${L.money(f.proj10)}.`);
  y += 6; line('Top triggers', 13, true);
  L.triggerCounts(data, null, from, to).slice(0, 6).forEach((t) => line(`- ${t.name}: ${t.pct}%`));
  const pat = L.patterns(data); if (pat) line(`Busiest time: ${L.fmtHour(pat.window[0])} to ${L.fmtHour(pat.window[1])} (${pat.windowShare}% of cigarettes).`);
  y += 6; line('Daily log', 13, true);
  for (let d = L.dayStart(from); d < to; d += L.DAY) line(`${L.ymd(d)}  smoked ${L.smokedOn(data, d)}  limit ${L.baseLimit(data, d)}  spent ${L.money(L.spentBetween(data, d, d + L.DAY))}`, 10);
  y += 6; line('Health milestones are general population estimates, not medical advice.', 9);
  return doc.output('datauristring').split(',')[1];
}
