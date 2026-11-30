import * as L from '../logic.js';
import { S, A, render, persist, register, toast, go, M, native } from '../app.js';
import { esc, ic, header, fmtDur, svgPath, soon } from '../ui.js';
import { gardenSvg } from './home.js';
import { Share } from '@capacitor/share';
import { isPlus, needPlus } from './plus.js';

const d = () => S.data; const p = () => S.data.profile;

function rewards() {
  const data = d(); const x = L.xp(data); const ch = L.challenges(data); const b = L.badges(data); const best = L.bests(data); const g = L.garden(data);
  const mission = (m) => `<div class="mission ${m.done ? 'done' : ''}"><span class="tick">${m.done ? ic('check', 14, 3) : ''}</span><span class="grow">${esc(m.title)}</span>${m.done && !m.claimed ? `<button class="btn-sm" data-a="claim" data-v="${m.key}">+${m.xp} XP</button>` : m.claimed ? '<span class="small">Claimed</span>' : ''}</div>`;
  const groups = [...new Set(b.map((y) => y.group))];
  return `<main class="screen">${header('Rewards')}
    <section class="hero col" style="gap:10px;border-radius:26px"><div class="between"><div class="row"><span class="avatar">${svgPath(L.AVATARS[p().avatar || 0].path, 26)}</span><div class="col" style="gap:2px"><span class="eyebrow">Level ${x.level}</span><span style="font-size:24px;font-weight:800" data-count>${x.total.toLocaleString()} XP</span></div></div><span class="muted" style="font-size:12px">${x.toNext} XP to level ${x.level + 1}</span></div>
      <div class="bar" style="background:#2A3830;height:10px"><i style="width:${Math.round(x.progress * 100)}%;background:var(--ring)"></i></div></section>
    <section class="card col" style="gap:10px"><span class="h3">Daily missions</span>${ch.daily.map(mission).join('')}</section>
    <section class="card col" style="gap:10px"><span class="h3">Weekly challenges</span>${ch.weekly.map(mission).join('')}</section>
    <section class="card col" style="gap:10px"><span class="h3">Monthly challenges</span>${ch.monthly.map(mission).join('')}</section>
    <section class="card col" style="gap:8px"><div class="between"><span class="h3">Your garden</span><span class="small">${g.plants} smoke-free day${g.plants === 1 ? '' : 's'}</span></div>${gardenSvg(g)}</section>
    <section class="card col" style="gap:8px"><span class="h3">Personal bests</span>
      <div class="grid2" style="gap:10px"><div class="col"><b>${fmtDur(best.longest)}</b><span class="small" style="font-weight:500">longest smoke-free run</span></div><div class="col"><b>${best.lowest ?? '—'}</b><span class="small" style="font-weight:500">fewest cigarettes in a day</span></div>
      <div class="col"><b>${best.mostBeaten}</b><span class="small" style="font-weight:500">most cravings beaten in a day</span></div><div class="col"><b>${best.freeDays}</b><span class="small" style="font-weight:500">smoke-free days</span></div></div></section>
    ${groups.map((gr) => `<section class="card col" style="gap:8px"><span class="h3">${gr}</span><div class="wrap">${b.filter((y) => y.group === gr).map((y) => `<span class="badge ${y.got ? 'got' : ''}">${y.got ? '★ ' : ''}${esc(y.name)}</span>`).join('')}</div></section>`).join('')}
    <section class="card col" style="gap:10px"><span class="h3">Themes</span><div class="wrap">${L.THEMES.map((th) => { const ok = x.level >= th.level || (isPlus() && th.id); const on = (p().theme || null) === th.id;
      return `<button class="chip ${on ? 'on' : ''}" ${ok ? `data-a="setTheme" data-v="${th.id || ''}"` : 'disabled'} style="${th.color ? `border-color:${th.color}` : ''}">${th.color ? `<span class="sw" style="background:${th.color}"></span>` : ''}${esc(th.name)}${ok ? '' : ' · L' + th.level}</button>`; }).join('')}</div></section>
    <section class="card col" style="gap:10px"><span class="h3">Avatars</span><div class="wrap">${L.AVATARS.map((a, i) => { const ok = x.level >= a.level; const on = (p().avatar || 0) === i;
      return `<button class="avatar-pick ${on ? 'on' : ''}" ${ok ? `data-a="setAvatar" data-v="${i}"` : 'disabled'} aria-label="${esc(a.name)}${ok ? '' : ', unlocks at level ' + a.level}">${svgPath(a.path, 24)}<span>${ok ? esc(a.name) : 'L' + a.level}</span></button>`; }).join('')}</div></section>
    <div class="grid2"><button class="btn ghost" data-a="go" data-v="calendar">${ic('cal', 18)} Calendar</button><button class="btn ghost" data-a="go" data-v="passport">${ic('passport', 18)} Passport</button></div>
    ${soon('Leaderboards (opt-in)', 'Compare streaks with friends who choose to join. Needs Breavo accounts, which are coming in a future update.')}
  </main>`;
}

function calendar() {
  const now = new Date(); const c = S.ui.cal || (S.ui.cal = { y: now.getFullYear(), m: now.getMonth() });
  const cal = L.calendar(d(), c.y, c.m);
  const title = new Date(c.y, c.m, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  return `<main class="screen">${header('Journey calendar')}
    <div class="between"><button class="icon-btn" data-a="calMove" data-v="-1" aria-label="Previous month">${ic('back', 18, 2)}</button><b>${title}</b><button class="icon-btn" data-a="calMove" data-v="1" aria-label="Next month">${ic('chev', 18, 2)}</button></div>
    <div class="calgrid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w) => `<span class="cw">${w}</span>`).join('')}${'<span></span>'.repeat(cal.offset)}${cal.days.map((x) => `<span class="cd ${x.state}" title="${x.v} cigarettes">${x.day}</span>`).join('')}</div>
    <div class="wrap small"><span><i class="lg free"></i> Smoke-free</span><span><i class="lg ok"></i> Within limit</span><span><i class="lg over"></i> Over limit</span></div>
  </main>`;
}

const SHARE_STYLES = [['#0F766B', '#BFF0E6'], ['#A81A28', '#FFD3D6'], ['#15201A', '#9FD8BF'], ['#2F5D8A', '#CFE3F7']];
function share() {
  const st = L.stats(d()); const label = d().lastShared || L.nextMilestone(st.freeMs).label;
  const [bg, lb] = SHARE_STYLES[S.ui.shareStyle % SHARE_STYLES.length];
  return `<main class="screen">${header('Share progress')}
    <div class="share-card" style="background:${bg}"><span class="c1"></span><b style="position:relative;font-size:15px">Breavo</b>
      <div class="col" style="position:relative;gap:6px"><span style="font-size:12px;letter-spacing:1.6px;font-weight:800;color:${lb}">MY PROGRESS</span>
        <span style="font-size:48px;font-weight:800;letter-spacing:-2px;line-height:1">${fmtDur(st.freeMs)}</span><span style="font-size:20px;font-weight:700">smoke-free</span></div>
      <div class="row" style="position:relative;gap:22px">${S.ui.shareMoney ? `<div class="col" style="gap:2px"><b style="font-size:20px">${L.money(st.saved)}</b><span style="font-size:12px;color:${lb};font-weight:600">saved</span></div>` : ''}
        <div class="col" style="gap:2px"><b style="font-size:20px">${st.notSmoked}</b><span style="font-size:12px;color:${lb};font-weight:600">cigarettes avoided</span></div></div></div>
    <div class="between"><div class="row" style="gap:10px">${SHARE_STYLES.map(([c], i) => `<button class="swatch ${S.ui.shareStyle === i ? 'on' : ''}" style="background:${c}" data-a="shareStyle" data-v="${i}" aria-label="Card colour ${i + 1}"></button>`).join('')}</div>
      <button class="pill-btn row" style="gap:8px" data-a="shareMoney" aria-pressed="${S.ui.shareMoney}"><span class="switch ${S.ui.shareMoney ? 'on' : ''}" style="width:40px;height:24px;pointer-events:none" aria-hidden="true"></span>Savings</button></div>
    <span class="small" style="font-weight:500">Sharing is private: nothing is posted unless you pick an app and send it.</span>
    <button class="btn mt-auto" data-a="doShare">${ic('share', 18, 2)}Share</button>
  </main>`;
}
export async function shareText(text, title = 'Breavo') {
  try { if (native) await Share.share({ title, text, dialogTitle: title }); else if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); } } catch (e) {}
}

register({
  views: { rewards, calendar, share },
  actions: {
    setTheme(v) { if (v && !needPlus('Themes')) return; p().theme = v || null; persist(); render(); },
    setAvatar(v) { p().avatar = Number(v); persist(); render(); },
    calMove(v) { const c = S.ui.cal; c.m += Number(v); if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; } render(); },
    shareStyle(v) { S.ui.shareStyle = Number(v); render(); },
    shareMoney() { S.ui.shareMoney = !S.ui.shareMoney; render(); },
    doShare() { const st = L.stats(d()); shareText(`${fmtDur(st.freeMs)} smoke-free with Breavo!` + (S.ui.shareMoney ? ` I've saved ${L.money(st.saved)}` : '') + ` and avoided ${st.notSmoked} cigarettes.`, 'My progress'); }
  }
});
