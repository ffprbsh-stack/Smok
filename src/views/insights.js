import * as L from '../logic.js';
import { S, A, render, persist, register, toast, go, tabs, M } from '../app.js';
import { esc, ic, header, bars, hbar, stat, fmtMin } from '../ui.js';
import { t } from '../i18n.js';
import * as B from '../backup.js';
import { isPlus, plusLock, needPlus } from './plus.js';

const d = () => S.data;

function heatmapHtml(g) {
  const max = Math.max(1, ...g.flat());
  const rows = [1, 2, 3, 4, 5, 6, 0];
  return `<div class="heat" role="img" aria-label="Smoking heatmap by weekday and hour">
    <div class="heat-row"><span></span>${Array.from({ length: 24 }, (_, h) => `<i class="hl">${h % 6 === 0 ? h : ''}</i>`).join('')}</div>
    ${rows.map((r) => `<div class="heat-row"><span>${L.WEEKDAYS[r][0]}${L.WEEKDAYS[r][1]}</span>${g[r].map((v) => `<i style="background:${v ? `rgba(201,97,61,${(0.18 + (v / max) * 0.82).toFixed(2)})` : 'var(--track)'}"></i>`).join('')}</div>`).join('')}</div>`;
}

function insights() {
  const data = d(); const now = Date.now(); const st = L.stats(data, now);
  const series = S.ui.insRange === 'week' ? L.last7(data, now) : L.lastWeeks(data, 7, now);
  const max = Math.max(data.profile.perDay, ...series.map((x) => x.v), 1);
  const avgV = L.avg(series.map((x) => x.v));
  const pat = L.patterns(data); const iv = L.intervals(data, now - 30 * L.DAY); const vel = L.velocity(data, now);
  const fc = L.firstCigarette(data, 14, now); const cons = L.consistency(data, 14, now); const fh = L.freeHoursToday(data, now);
  const wc = L.weekCompare(data, now); const trig = L.triggerCounts(data).slice(0, 5);
  const moods = L.correlation(data, 'mood', L.MOODS.map((m) => m[0])); const places = L.correlation(data, 'place', L.PLACES);
  const sl = L.stressLink(data); const mon = L.monthHistogram(data);
  const pct = (a, b) => (b === null || b === undefined ? '' : a > b ? `<span class="up">▲</span>` : a < b ? `<span class="down">▼</span>` : '');
  return `<main class="screen with-nav">
    <div class="between"><h1 class="h2" style="font-size:24px">${t('insights')}</h1><button class="btn-sm" data-a="go" data-v="reports">${ic('file', 16)} Reports</button></div>
    <section class="card col" style="gap:14px;border-radius:24px">
      <div class="between" style="align-items:flex-end"><div class="col" style="gap:2px"><span class="small">Cigarettes per day</span><span style="font-size:30px;font-weight:800;letter-spacing:-.6px">${avgV.toFixed(1)} avg</span></div>
        <div class="seg" style="padding:3px;border-radius:12px"><button class="${S.ui.insRange === 'week' ? 'on' : ''}" data-a="insRange" data-v="week" style="height:34px">7 days</button><button class="${S.ui.insRange !== 'week' ? 'on' : ''}" data-a="insRange" data-v="weeks" style="height:34px">7 weeks</button></div></div>
      ${bars(series, { max, zeroGood: true })}
      <span class="pill-stat">${st.reduction >= 0 ? '−' : '+'}${Math.abs(st.reduction)}% vs. when you started</span>
    </section>

    <section class="hero col" style="gap:8px;border-radius:22px"><span class="eyebrow">Smart pattern detection</span>
      ${pat ? `<span style="font-size:15px;line-height:1.5;font-weight:600">You smoke most around <b>${L.fmtHour(pat.peakHour)}</b> and on <b>${L.WEEKDAYS[pat.peakDay]}s</b>. ${pat.windowShare}% of cigarettes fall between ${L.fmtHour(pat.window[0])} and ${L.fmtHour(pat.window[1])}.</span>` : '<span class="muted" style="font-size:14px">Log at least 3 cigarettes to see your patterns.</span>'}
    </section>

    ${isPlus() ? `<section class="card col" style="gap:10px"><div class="between"><span class="h3">Habit heatmap</span><span class="small">hour × weekday</span></div>${heatmapHtml(L.heatmap(data))}</section>` : plusLock('Habit heatmap', 'See exactly which hours and days you smoke most.')}

    <div class="grid2">
      ${stat(fmtMin(iv.avgMin), 'avg time between cigarettes')}
      ${stat(fc.avgMin === null ? '—' : fmtMin(fc.avgMin), 'first cigarette after waking')}
      ${stat(cons === null ? '—' : cons + '%', 'habit consistency score')}
      ${stat(vel.recent + ' / 2h', vel.high ? 'faster than usual' : 'smoking velocity')}
      ${stat(fh.longestH.toFixed(1) + 'h', 'longest cigarette-free stretch today')}
      ${stat(L.smokeFreeDays(data, now), 'cigarette-free days')}
    </div>
    ${iv.fast ? `<div class="soft small" style="font-weight:600">${iv.fast} times in the last 30 days you lit up within 30 minutes of the previous cigarette.</div>` : ''}

    <section class="card col" style="gap:10px"><span class="h3">This week vs last week</span>
      <table class="cmp"><tr><th></th><th>This week</th><th>Last week</th></tr>
        <tr><td>Cigarettes</td><td>${wc.cur.smoked} ${pct(wc.cur.smoked, wc.prev.smoked)}</td><td>${wc.prev.smoked}</td></tr>
        <tr><td>Spent</td><td>${M(wc.cur.spent)}</td><td>${M(wc.prev.spent)}</td></tr>
        <tr><td>Cravings beaten</td><td>${wc.cur.beaten}</td><td>${wc.prev.beaten}</td></tr>
        <tr><td>Top trigger</td><td>${esc(wc.cur.topTrigger)}</td><td>${esc(wc.prev.topTrigger)}</td></tr></table>
      ${wc.change !== null ? `<span class="small" style="font-weight:600">${wc.change <= 0 ? `Down ${Math.abs(wc.change)}%. Great work.` : `Up ${wc.change}%. Your coach has tips.`}</span>` : ''}
    </section>

    <section class="card col" style="gap:12px"><span class="h3">Trigger analysis</span>
      ${trig.length ? trig.map((x, i) => hbar(x.name, x.pct + '%', x.pct, ['var(--ink)', 'var(--accent)', 'var(--ring)', '#B8C2BC', '#D5DDD8'][i])).join('') : '<span class="sub">Pick triggers when you log, and they will show up here.</span>'}
    </section>

    ${isPlus() ? `<section class="card col" style="gap:10px"><span class="h3">Mood, stress & place</span>
      ${sl.stressedRate !== null && sl.calmRate !== null ? `<span style="font-size:14px;line-height:1.45">When stressed you smoke <b>${sl.stressedRate}%</b> of the time; otherwise <b>${sl.calmRate}%</b>.</span>` : ''}
      ${moods.length ? `<table class="cmp"><tr><th>Mood</th><th>Smoked</th><th>Resisted</th></tr>${moods.map((m) => `<tr><td>${m.value}</td><td>${m.smoked}</td><td>${m.resisted}</td></tr>`).join('')}</table>` : '<span class="sub">Not enough logs yet.</span>'}
      ${places.length ? `<table class="cmp"><tr><th>Place</th><th>Smoked</th><th>Resisted</th></tr>${places.map((m) => `<tr><td>${esc(m.value)}</td><td>${m.smoked}</td><td>${m.resisted}</td></tr>`).join('')}</table>` : ''}
    </section>` : plusLock('Mood, stress & place analysis', 'Find out which feelings and places lead you to smoke.')}

    ${isPlus() ? `<section class="card col" style="gap:10px"><span class="h3">By month</span>${bars(mon.map((v, i) => ({ label: new Date(2026, i, 1).toLocaleString('en', { month: 'narrow' }), v })), { height: 70 })}</section>` : ''}
    <div class="grid2"><button class="btn ghost" data-a="go" data-v="simulator">${ic('sim', 18)} What-if simulator</button><button class="btn ghost" data-a="go" data-v="calendar">${ic('cal', 18)} Journey calendar</button></div>
  </main>${tabs('insights')}`;
}

function range() {
  const now = Date.now(); const r = S.ui.range;
  if (r === 'custom' && S.ui.reportFrom) return [new Date(S.ui.reportFrom + 'T00:00:00').getTime(), new Date((S.ui.reportTo || L.ymd(now)) + 'T00:00:00').getTime() + L.DAY];
  const end = L.dayStart(now) + L.DAY;
  const days = { today: 1, week: 7, month: 30, year: 365 }[r] || 7;
  return [end - days * L.DAY, end];
}
function reports() {
  const data = d(); const [from, to] = range(); const days = Math.max(1, Math.round((to - from) / L.DAY));
  const sm = L.smokedBetween(data, from, to), sp = L.spentBetween(data, from, to);
  const cr = L.cravings(data).filter((l) => l.ts >= from && l.ts < to).length;
  const pf = from - (to - from); const psm = L.smokedBetween(data, pf, from);
  const logs = L.inRange(data, from, to);
  const hours = new Array(24).fill(0); logs.filter((l) => l.type === 'smoke').forEach((l) => (hours[new Date(l.ts).getHours()] += L.sticks(l)));
  const wd = new Array(7).fill(0); logs.filter((l) => l.type === 'smoke').forEach((l) => (wd[new Date(l.ts).getDay()] += L.sticks(l)));
  const units = { khulla: 0, pack: 0 }; logs.filter((l) => l.type === 'smoke').forEach((l) => (units[l.unit] = (units[l.unit] || 0) + L.sticks(l)));
  const s0 = L.startTs(data); const first7 = L.smokedBetween(data, s0, s0 + 7 * L.DAY) / 7, last7 = L.smokedBetween(data, Date.now() - 7 * L.DAY, Date.now() + 1) / 7;
  const success = cr + logs.filter((l) => l.type === 'smoke').length ? Math.round((cr / (cr + logs.filter((l) => l.type === 'smoke').length)) * 100) : null;
  const ranges = [['today', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year'], ['custom', 'Custom']];
  return `<main class="screen">${header('Reports')}
    <div class="seg" style="padding:3px;border-radius:14px">${ranges.map(([k, l]) => `<button class="${S.ui.range === k ? 'on' : ''}" data-a="range" data-v="${k}" style="height:38px;padding:0 6px">${l}</button>`).join('')}</div>
    ${S.ui.range === 'custom' ? `<div class="grid2"><div class="col" style="gap:4px"><label class="lbl" for="rf">From</label><input id="rf" type="date" class="field" data-ch="repFrom" value="${S.ui.reportFrom || L.ymd(Date.now() - 30 * L.DAY)}"></div><div class="col" style="gap:4px"><label class="lbl" for="rt">To</label><input id="rt" type="date" class="field" data-ch="repTo" value="${S.ui.reportTo || L.ymd(Date.now())}"></div></div>` : ''}
    <span class="small">${new Date(from).toDateString()} – ${new Date(to - 1).toDateString()}</span>
    <div class="grid2">${stat(sm, 'cigarettes')}${stat((sm / days).toFixed(1), 'per day')}${stat(M(sp), 'spent')}${stat(cr, 'cravings beaten')}</div>
    <section class="card col" style="gap:8px"><span class="h3">Compared with the previous period</span><span style="font-size:14px;line-height:1.45">${psm ? `${sm <= psm ? 'Down' : 'Up'} ${Math.abs(Math.round(((sm - psm) / psm) * 100))}% (${psm} before).` : 'No earlier data to compare.'}</span>
      ${success !== null ? `<span style="font-size:14px">Craving success rate: <b>${success}%</b></span>` : ''}
      <span style="font-size:14px">Before vs now: first week ${first7.toFixed(1)}/day → last 7 days ${last7.toFixed(1)}/day.</span>
      <span class="small" style="font-weight:500">Quit-probability scores are not shown: there is no validated model for an individual estimate.</span></section>
    <section class="card col" style="gap:10px"><span class="h3">Trend</span>${bars(L.series(data, from, to).slice(-31), { height: 90 })}</section>
    <section class="card col" style="gap:10px"><span class="h3">Time of day</span>${bars(hours.map((v, h) => ({ label: h % 3 === 0 ? String(h) : '', v })), { height: 70 })}</section>
    <section class="card col" style="gap:10px"><span class="h3">Day of week</span>${bars([1, 2, 3, 4, 5, 6, 0].map((i) => ({ label: L.WEEKDAYS[i].slice(0, 2), v: wd[i] })), { height: 70 })}</section>
    <section class="card col" style="gap:10px"><span class="h3">Distribution</span>${hbar('Loose (khulla)', units.khulla, sm ? (units.khulla / sm) * 100 : 0)}${hbar('From packs', units.pack, sm ? (units.pack / sm) * 100 : 0, 'var(--ring)')}
      ${L.triggerCounts(data, null, from, to).slice(0, 4).map((x) => hbar(x.name, x.pct + '%', x.pct, 'var(--ink)')).join('')}</section>
    <section class="card col" style="gap:10px"><span class="h3">Export</span>
      <div class="grid3"><button class="btn ghost" data-a="exportPdf">PDF${isPlus() ? '' : ' ★'}</button><button class="btn ghost" data-a="exportCsv">CSV</button><button class="btn ghost" data-a="exportXlsx">Excel${isPlus() ? '' : ' ★'}</button></div>
      <span class="small" style="font-weight:500">Files open in the share sheet so you can save to Drive, email or send them.</span></section>
  </main>`;
}

register({
  views: { insights, reports },
  actions: {
    insRange(v) { S.ui.insRange = v; render(); },
    range(v) { S.ui.range = v; render(); },
    repFrom(v) { S.ui.reportFrom = v; render(); },
    repTo(v) { S.ui.reportTo = v; render(); },
    async exportPdf() { if (!needPlus('PDF reports')) return; try { const [f, t2] = range(); await B.exportFile('breavo-report.pdf', await B.pdf(d(), f, t2, S.ui.range), 'application/pdf', true); } catch (e) { toast('Could not create the PDF'); console.error(e); } },
    async exportCsv() { try { await B.exportFile('breavo-logs.csv', B.csv(d()), 'text/csv'); } catch (e) { toast('Export failed'); } },
    async exportXlsx() { if (!needPlus('Excel export')) return; try { await B.exportFile('breavo-data.xlsx', await B.xlsx(d()), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', true); } catch (e) { toast('Export failed'); console.error(e); } }
  }
});
