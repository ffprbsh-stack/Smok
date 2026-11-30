import * as L from '../logic.js';
import { S, A, render, persist, persistNow, register, toast, go, tabs, M, native, onInput, logError } from '../app.js';
import { esc, ic, header, fmtDur, soon, svgPath } from '../ui.js';
import { t, getLang } from '../i18n.js';
import { defaultData, mergeData, wipeAll } from '../store.js';
import * as B from '../backup.js';
import { plan as notifPlan, schedule } from '../notify.js';
import { shareText } from './rewards.js';
import { isPlus, needPlus } from './plus.js';
import * as PL from '../plus.js';

const d = () => S.data; const p = () => S.data.profile;

function me() {
  const x = L.xp(d()); const pr = p();
  const tile = (route, icon, label, sub) => `<button class="tile" data-a="go" data-v="${route}"><span class="tile-ico">${ic(icon, 22)}</span><b>${label}</b><span class="small" style="font-weight:500">${sub}</span></button>`;
  return `<main class="screen with-nav">
    <div class="row"><span class="avatar big">${svgPath(L.AVATARS[pr.avatar || 0].path, 30)}</span><div class="col grow" style="gap:2px"><b style="font-size:20px">${esc(pr.name || 'You')}</b><span class="small">Level ${x.level} · ${esc(L.brandName(pr))} · ${pr.goal === 'cut' ? 'Gradual plan' : 'Quit-day plan'}</span></div><button class="icon-btn" data-a="go" data-v="settings" aria-label="Settings">${ic('gear', 20)}</button></div>
    ${isPlus() ? '' : `<button class="card plusbanner" data-a="go" data-v="plus"><span class="badge-ico plusico">${ic('star', 18)}</span><div class="col grow" style="gap:2px;text-align:left"><b>Breavo Plus</b><span class="small" style="font-weight:500">${S.root.trialStart ? 'Unlock reports, simulator and more' : 'Try every feature free for 7 days'}</span></div>${ic('chev', 18)}</button>`}
    <div class="tiles">
      ${tile('plan', 'map', 'Plan & roadmap', 'Limits, targets, programs')}
      ${tile('money', 'money', 'Money', M(L.stats(d()).saved) + ' saved')}
      ${tile('goals', 'gift', 'Savings goals', d().goals.length + ' goals')}
      ${tile('health', 'heart', 'Health', 'Recovery & learning')}
      ${pr.features.journal ? tile('journal', 'journal', 'Health journal', 'Energy, sleep, cough') : ''}
      ${pr.features.game ? tile('rewards', 'trophy', 'Rewards', x.total + ' XP') : ''}
      ${tile('reports', 'file', 'Reports', 'PDF, CSV, Excel')}
      ${tile('simulator', 'sim', 'What-if & twin', 'Simulate strategies')}
      ${tile('calendar', 'cal', 'Calendar', 'Your journey by day')}
      ${tile('passport', 'passport', 'Recovery passport', 'Life impact')}
      ${pr.features.social ? tile('support', 'users', 'Support', 'Partner, family, help') : ''}
      ${tile('history', 'clock', 'History', 'Edit or delete entries')}
      ${tile('plans', 'check', 'Coping plans', (d().plans || []).length + ' if-then plans')}
      ${tile('games', 'game', 'Games', '12 quick games for cravings')}
      ${tile('surf', 'wave', 'Urge surfing', 'Guided 3-minute exercise')}
      ${tile('treatment', 'heart', 'Treatment & NRT', 'Medicines, counselling, help')}
      ${tile('ftnd', 'pulse', 'Dependence test', pr.ftnd !== null && pr.ftnd !== undefined ? 'Score ' + pr.ftnd + '/10 · ' + L.ftndLevel(pr.ftnd).label : 'Fagerström, 6 questions')}
      ${tile('share', 'share', 'Share', 'Progress cards')}
    </div>
  </main>${tabs('me')}`;
}

function planView() {
  const data = d(); const pr = p(); const now = Date.now(); const rm = L.roadmap(data); const lim = L.dailyLimit(data, now); const today = L.smokedOn(data, now);
  const fh = L.freeHoursToday(data, now); const sg = L.struggle(data, now);
  return `<main class="screen">${header('Plan & roadmap')}
    <section class="hero col" style="gap:8px;border-radius:24px"><span class="eyebrow">${pr.goal === 'cut' ? 'Gradual reduction program' : 'Cold turkey program'}</span>
      <span style="font-size:26px;font-weight:800">${pr.goal === 'cut' ? `Today: ${today} of ${lim}` : today === 0 ? 'Smoke-free today' : `${today} today`}</span>
      <span class="muted" style="font-size:13px">Started ${new Date(L.startTs(data)).toDateString()}${sg >= 3 && pr.goal === 'cut' ? ' · target eased because you went over on ' + sg + ' of the last 7 days' : ''}</span></section>
    <div class="grid2"><div class="card"><div class="big">${fh.sinceLastH.toFixed(1)}h</div><div class="small" style="font-weight:500">cigarette-free hours now</div></div><div class="card"><div class="big">${L.smokeFreeDays(data, now)}</div><div class="small" style="font-weight:500">cigarette-free days</div></div></div>
    <section class="card col" style="gap:10px"><span class="h3">${pr.goal === 'cut' ? 'Weekly reduction targets' : 'Your quit roadmap'}</span>
      <div class="timeline">${rm.map((r, i) => { const cur = r.date && now >= r.date && (!rm[i + 1] || !rm[i + 1].date || now < rm[i + 1].date);
        return `<div class="step"><div class="rail"><span class="node ${r.date && now >= r.date ? 'done' : ''} ${cur ? 'now' : ''}">${r.date && now >= r.date && !cur ? ic('check', 12, 3.5) : ''}</span>${i === rm.length - 1 ? '' : '<span class="line"></span>'}</div><div class="body"><div class="between"><span style="font-size:12px;font-weight:800;color:var(--accent)">${r.when}</span><span class="small">${r.date ? new Date(r.date).toLocaleDateString() : ''}</span></div><b style="font-size:14px">${esc(r.title)}${cur ? ' · now' : ''}</b><span class="small" style="font-weight:500">${esc(r.text)}</span></div></div>`; }).join('')}</div></section>
    <div class="grid2"><button class="btn ghost" data-a="startDelay">${ic('timer', 18)} Delay challenge</button><button class="btn ghost" data-a="go" data-v="sos">${ic('sos', 18)} Craving SOS</button></div>
    <section class="card col" style="gap:8px"><span class="h3">Your personal plan</span>
      <span class="small" style="font-weight:500">${pr.ftnd !== null && pr.ftnd !== undefined ? `Dependence score ${pr.ftnd}/10 (${L.ftndLevel(pr.ftnd).label}). ${pr.goal === 'cut' ? `Your taper runs over ${pr.taperWeeks || 6} weeks.` : ''}` : 'Take the 6-question dependence test so Breavo can set the right pace for you.'}</span>
      <div class="grid2"><button class="btn ghost" data-a="go" data-v="ftnd">${ic('pulse', 18)} Dependence test</button><button class="btn ghost" data-a="go" data-v="plans">${ic('check', 18)} Coping plans</button></div>
      <button class="btn ghost" data-a="go" data-v="treatment">${ic('heart', 18)} Treatment & nicotine replacement</button></section>
    <section class="card col" style="gap:8px"><span class="h3">Change program</span><span class="small" style="font-weight:500">Switch between gradual and cold turkey, pick a new quit date or change your brand. Your history is kept.</span><button class="btn ghost" data-a="editPlan">Edit plan</button></section>
  </main>`;
}

function support() {
  const pr = p(); const data = d();
  const fc = data.friendChallenges.map((c) => { const elapsed = Math.min(c.days, Math.floor((Date.now() - c.start) / L.DAY)); let ok = 0; for (let i = 0; i < elapsed; i++) if (L.smokedOn(data, c.start + i * L.DAY) <= c.target) ok++; return { ...c, elapsed, ok }; });
  return `<main class="screen">${header('Support')}
    <section class="card col" style="gap:10px"><span class="h3">Accountability partner</span>
      <div class="grid2"><input class="field" data-in="partnerName" value="${esc(pr.partner.name)}" placeholder="Name" aria-label="Partner name"><input class="field" data-in="partnerPhone" value="${esc(pr.partner.phone)}" inputmode="tel" placeholder="Phone" aria-label="Partner phone"></div>
      <button class="btn ghost" data-a="sendUpdate">${ic('send', 18)} Send them my progress</button></section>
    <section class="card col" style="gap:8px"><span class="h3">Invite family</span><span class="small" style="font-weight:500">Send an invite asking them to support you. They don't need the app.</span><button class="btn ghost" data-a="inviteFamily">${ic('family', 18)} Send invitation</button></section>
    <section class="card col" style="gap:10px"><span class="h3">Friend & group challenges</span>
      ${fc.map((c, i) => `<div class="mission"><span class="grow"><b>${esc(c.title)}</b><br><span class="small">${c.ok}/${c.elapsed} days done · ${c.days} days total</span></span><button class="chiplink" data-a="shareChallenge" data-v="${i}">Invite</button><button class="chiplink" data-a="delChallenge" data-v="${i}">Remove</button></div>`).join('')}
      <form class="col" style="gap:8px" data-form="addChallenge"><div class="grid2"><select class="field" name="days" aria-label="Length"><option value="3">3 days</option><option value="7" selected>7 days</option><option value="14">14 days</option><option value="30">30 days</option></select><select class="field" name="target" aria-label="Target"><option value="0">Smoke-free</option>${[2, 3, 5, 8].map((n) => `<option value="${n}">Max ${n} a day</option>`).join('')}</select></div><button class="btn ghost" type="submit">Start a challenge</button></form></section>
    <section class="card col" style="gap:10px"><span class="h3">Emergency contacts</span>
      ${pr.emergency.map((c, i) => `<div class="between"><a href="tel:${esc(c.phone)}" style="font-weight:700;text-decoration:none">${ic('phone', 16)} ${esc(c.name)} · ${esc(c.phone)}</a><button class="chiplink" data-a="delContact" data-v="${i}">Remove</button></div>`).join('')}
      <form class="grid2" data-form="addContact"><input class="field" name="cname" placeholder="Name" required aria-label="Contact name"><input class="field" name="cphone" inputmode="tel" placeholder="Phone" required aria-label="Contact phone"><button class="btn ghost" type="submit" style="grid-column:span 2">Add contact</button></form></section>
    <section class="card col" style="gap:10px"><span class="h3">Expert & local help</span>
      <a class="resource" href="tel:1132"><b>Nepal national quit-tobacco hotline: 1132</b><span class="small" style="font-weight:500">Free counselling and guidance for quitting tobacco.</span></a>
      <div class="resource"><b>Nicotine replacement in Nepal</b><span class="small" style="font-weight:500">Nicotine replacement therapy (NRT) has been piloted at Bir Hospital and Bhaktapur Cancer Hospital. Ask your doctor or a local health post about cessation support.</span></div>
      <a class="resource" href="tel:1800112356"><b>India national tobacco quitline: 1800-112-356</b><span class="small" style="font-weight:500">Toll-free, for users in India.</span></a>
      <span class="small" style="font-weight:500">Talk to a doctor before using any medicine to quit.</span></section>
    ${soon('Anonymous community', 'Groups, discussions, quit-buddy matching, success stories and community milestones need Breavo accounts and a moderated server. They are planned for a future update, with privacy first and everything opt-in.')}
  </main>`;
}

function dashboard() {
  const pr = p(); const names = { timer: 'Smoke-free timer', stats: 'Money & stats', limit: 'Daily limit', forecast: 'Forecast & alerts', challenge: 'Daily missions', recovery: 'Body recovery', garden: 'Garden' };
  const order = pr.homeCards.filter((k) => names[k]);
  return `<main class="screen">${header('Customize dashboard')}
    <span class="sub">Show, hide and reorder the cards on Home.</span>
    <div class="list">${order.map((k, i) => `<div class="item"><span>${names[k]}</span><span class="row" style="gap:6px"><button class="icon-btn" data-a="cardMove" data-v="${k}:-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button><button class="icon-btn" data-a="cardMove" data-v="${k}:1" aria-label="Move down" ${i === order.length - 1 ? 'disabled' : ''}>↓</button><button class="switch ${pr.hiddenCards.includes(k) ? '' : 'on'}" role="switch" aria-checked="${!pr.hiddenCards.includes(k)}" aria-label="Show ${names[k]}" data-a="cardToggle" data-v="${k}"></button></span></div>`).join('')}</div>
  </main>`;
}

function settings() {
  const pr = p(); const root = S.root; const sw = (key, label, sub) => `<div class="item"><div class="col" style="gap:2px"><span>${label}</span>${sub ? `<span class="small" style="font-weight:500">${sub}</span>` : ''}</div><button class="switch ${pr[key] ? 'on' : ''}" role="switch" aria-checked="${!!pr[key]}" aria-label="${label}" data-a="toggle" data-v="${key}"></button></div>`;
  const fl = (key, label) => `<div class="item"><span>${label}</span><button class="switch ${pr.features[key] ? 'on' : ''}" role="switch" aria-checked="${!!pr.features[key]}" aria-label="${label}" data-a="flag" data-v="${key}"></button></div>`;
  const hourSel = (k, label) => `<div class="item"><span>${label}</span><select class="field" style="width:120px;height:40px" data-ch="hourSet" data-k="${k}" aria-label="${label}">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${pr[k] === h ? 'selected' : ''}>${L.fmtHour(h)}</option>`).join('')}</select></div>`;
  const upcoming = notifPlan(d()).slice(0, 5);
  return `<main class="screen">${header(t('settings'))}
    <h2 class="h3 sec">General</h2>
    <div class="list">
      <div class="item"><span>${t('language')}</span><div class="seg" style="padding:3px;border-radius:12px"><button class="${getLang() === 'en' ? 'on' : ''}" data-a="setLang" data-v="en" style="height:34px">English</button><button class="${getLang() === 'ne' ? 'on' : ''}" data-a="setLang" data-v="ne" style="height:34px">नेपाली</button></div></div>
      <div class="item"><span>Currency</span><select class="field" style="width:150px;height:40px" data-ch="setCurrency" aria-label="Currency">${Object.entries(L.CURRENCIES).map(([k, c]) => `<option value="${k}" ${pr.currency === k ? 'selected' : ''}>${k} (${c.sym.trim()})</option>`).join('')}</select></div>
      ${sw('dark', t('darkMode'), 'Easier on the eyes at night')}
      <button class="item" data-a="editPlan">${t('editPlan')}, brand & prices ${ic('chev', 18)}</button>
      <button class="item" data-a="go" data-v="dashboard">Customize dashboard ${ic('chev', 18)}</button>
    </div>
    <h2 class="h3 sec">Notifications</h2>
    <div class="list">${sw('reminders', 'Smart notifications', 'Morning report, evening summary and more')}${sw('morningReport', 'Morning report')}${sw('riskAlerts', 'High-risk time & unusual smoking alerts')}${sw('checkins', 'Stress check-ins')}
      <div class="item"><span>Frequency</span><div class="seg" style="padding:3px;border-radius:12px">${['low', 'normal', 'high'].map((l) => `<button class="${pr.notifyLevel === l ? 'on' : ''}" data-a="notifyLevel" data-v="${l}" style="height:34px;padding:0 10px">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div></div>
      ${hourSel('reminderHour', 'Evening summary at')}${hourSel('quietStart', 'Quiet hours start')}${hourSel('quietEnd', 'Quiet hours end')}
      <div class="item" style="flex-direction:column;align-items:flex-start;gap:4px;padding:10px 0"><span>Coming up</span>${upcoming.length ? upcoming.map((n) => `<span class="small" style="font-weight:500">${n.at.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })} · ${esc(n.title)}</span>`).join('') : '<span class="small">Nothing scheduled</span>'}<span class="small" style="font-weight:500">Frequency drops automatically if you haven't opened Breavo for 3 days.</span></div>
      <div class="item"><span class="small" style="font-weight:500">Location-based trigger alerts</span><span class="tag">Coming soon</span></div></div>
    <h2 class="h3 sec">Privacy & security</h2>
    <div class="list">${sw('privacy', 'Privacy mode', 'Hide money and counts on screen; generic notification text')}
      <div class="item"><span>App lock</span><div class="seg" style="padding:3px;border-radius:12px">${[['none', 'Off'], ['pin', 'PIN'], ['bio', 'Fingerprint']].map(([k, l]) => `<button class="${pr.lock === k ? 'on' : ''}" data-a="setLock" data-v="${k}" style="height:34px;padding:0 8px">${l}</button>`).join('')}</div></div>
      ${S.ui.settingPin ? `<form class="item" data-form="savePin"><input class="field" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="New 4-digit PIN" required style="width:170px" aria-label="New PIN"><button class="btn-sm" type="submit">Save PIN</button></form>` : ''}
    </div>
    <h2 class="h3 sec">Profiles</h2>
    <div class="list">${Object.entries(root.profiles).map(([id, pd]) => `<div class="item"><span>${esc(pd.profile.name || 'Profile ' + id.slice(1))}${id === root.active ? ' · active' : ''}</span><span class="row" style="gap:6px">${id !== root.active ? `<button class="chiplink" data-a="switchProfile" data-v="${id}">Switch</button><button class="chiplink" data-a="delProfile" data-v="${id}">Delete</button>` : ''}</span></div>`).join('')}
      <button class="item" data-a="addProfile">Add a profile ${ic('plus', 18)}</button></div>
    <h2 class="h3 sec">Accessibility</h2>
    <div class="list"><div class="item"><span>Text size</span><div class="seg" style="padding:3px;border-radius:12px">${[[0.9, 'S'], [1, 'M'], [1.15, 'L'], [1.3, 'XL']].map(([v, l]) => `<button class="${pr.fontScale === v ? 'on' : ''}" data-a="fontScale" data-v="${v}" style="height:34px;padding:0 10px">${l}</button>`).join('')}</div></div>${sw('reduceMotion', 'Reduce motion')}</div>
    <h2 class="h3 sec">Labs: features</h2>
    <div class="list">${fl('game', 'Gamification (XP, missions)')}${fl('garden', 'Garden')}${fl('journal', 'Health journal')}${fl('social', 'Support & sharing')}${fl('coach', 'AI coach suggestions')}</div>
    <h2 class="h3 sec">Backup & data</h2>
    <div class="list">
      <form class="item" data-form="exportBackup" style="gap:8px"><input class="field" name="pass" type="password" placeholder="Backup password" minlength="4" required style="flex:1" aria-label="Backup password"><button class="btn-sm" type="submit">Encrypted backup</button></form>
      <form class="item" data-form="restoreBackup" style="gap:8px;flex-wrap:wrap;padding:10px 0"><input type="file" name="file" accept=".breavo,.json,application/json" required aria-label="Backup file" style="flex:1;min-width:0;font-size:13px"><input class="field" name="pass" type="password" placeholder="Password" style="width:120px" aria-label="Backup password"><button class="btn-sm" type="submit">Restore</button></form>
      ${native ? '<button class="item" data-a="snapshots">Automatic daily snapshots (last 7) ' + ic('chev', 18) + '</button>' : ''}
      ${S.ui.snaps ? S.ui.snaps.map((n) => `<div class="item"><span class="small">${esc(n.replace('.json', ''))}</span><button class="chiplink" data-a="restoreSnap" data-v="${esc(n)}">Restore</button></div>`).join('') || '<div class="item small">No snapshots yet</div>' : ''}
      <button class="item" data-a="exportJson">${t('exportData')} (JSON) ${ic('download', 18)}</button>
      <div class="item"><span class="small" style="font-weight:500">Android also backs up Breavo to your Google account automatically, and restores it when you reinstall.</span></div>
      <div class="item"><span class="small" style="font-weight:500">Multi-device sync & cloud account</span><span class="tag">Coming soon</span></div>
    </div>
    <h2 class="h3 sec">About</h2>
    <div class="list"><div class="item"><span class="small" style="font-weight:500">Breavo 2.6 · Offline-first. No ads, no tracking, no analytics. Your data never leaves this phone unless you export it.</span></div>
      <details class="item" style="display:block;padding:12px 0"><summary style="font-weight:700">Privacy policy</summary><div class="small" style="font-weight:500;line-height:1.5;margin-top:8px">Everything you enter is stored only on this phone, in Breavo's private storage. There are no accounts, servers, ads, analytics or tracking, and no location access. The microphone is used only when you tap it, and fingerprint unlock is handled by Android. Android's own backup may copy app data to your Google account. You can export or delete all data here at any time. Health milestones are general guidance, not medical advice.</div></details>
      <button class="item" data-a="go" data-v="plus">Breavo Plus <span class="tag" style="${isPlus() ? 'background:var(--soft);color:var(--accent)' : ''}">${(() => { const st = PL.status(S.root); return st.kind === 'license' ? 'Active' : st.kind === 'trial' ? 'Trial' : 'Free'; })()}</span></button>
      <button class="item" data-a="exportErrors">Diagnostics: ${(d().errors || []).length} error(s) logged ${ic('download', 18)}</button>
      <button class="item" data-a="resetData" style="color:var(--warn)">Delete this profile's data ${ic('trash', 18)}</button></div>
  </main>`;
}

let armed = 0;
register({
  views: { me, plan: planView, support, dashboard, settings },
  actions: {
    editPlan() { p().onboarded = false; S.ui.onb = 0; render(); },
    setLang(v) { p().lang = v; persist(); render(); },
    toggle(v) { p()[v] = !p()[v]; persist(); render(); if (['reminders', 'morningReport', 'riskAlerts', 'checkins', 'privacy'].includes(v)) schedule(d(), true); },
    flag(v) { p().features[v] = !p().features[v]; persist(); render(); },
    notifyLevel(v) { p().notifyLevel = v; persist(); render(); schedule(d()); },
    hourSet(v, el) { p()[el.dataset.k] = Number(v); persist(); render(); schedule(d()); },
    fontScale(v) { p().fontScale = Number(v); persist(); render(); },
    async setLock(v) {
      if (v === 'none') { p().lock = 'none'; p().pinHash = null; S.ui.settingPin = false; persist(); return render(); }
      if (v === 'bio') {
        if (!native) return toast('Fingerprint lock works in the Android app');
        try { const { BiometricAuth } = await import('@aparajita/capacitor-biometric-auth'); const r = await BiometricAuth.checkBiometry(); if (!r.isAvailable) return toast('No fingerprint or face unlock set up on this phone'); } catch (e) { return toast('Fingerprint not available'); }
      }
      S.ui.pendingLock = v; S.ui.settingPin = true; render(); toast('Set a 4-digit PIN as backup');
    },
    async savePin(form) { const pin = form.pin.value; if (!/^\d{4}$/.test(pin)) return toast('Use 4 digits'); p().pinHash = await B.hashPin(pin); p().lock = S.ui.pendingLock || 'pin'; S.ui.settingPin = false; S.ui.unlocked = true; persistNow(); render(); toast('App lock on'); },
    switchProfile(v) { S.root.active = v; S.ui.route = 'home'; S.ui.history = []; S.ui.unlocked = false; persistNow(); render(); },
    addProfile() { if (!needPlus('Multiple profiles')) return; const id = 'p' + Date.now().toString(36); S.root.profiles[id] = defaultData(); S.root.active = id; S.ui.onb = 0; S.ui.unlocked = true; persistNow(); render(); toast('New profile created'); },
    delProfile(v) { if (armed !== v) { armed = v; return toast('Tap Delete again to remove this profile'); } delete S.root.profiles[v]; armed = 0; persistNow(); render(); },
    cardMove(v) { const [k, dir] = v.split(':'); const a = p().homeCards; const i = a.indexOf(k), j = i + Number(dir); if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; persist(); render(); },
    cardToggle(k) { const h = p().hiddenCards; p().hiddenCards = h.includes(k) ? h.filter((x) => x !== k) : h.concat(k); persist(); render(); },
    sendUpdate() { const st = L.stats(d()); const pr = p(); const text = `Hi ${pr.partner.name || ''}! Breavo update: ${fmtDur(st.freeMs)} smoke-free, ${st.notSmoked} cigarettes avoided, ${L.money(st.saved)} saved. Thanks for keeping me on track!`;
      if (pr.partner.phone && /android/i.test(navigator.userAgent)) window.location.href = `sms:${encodeURIComponent(pr.partner.phone)}?body=${encodeURIComponent(text)}`; else shareText(text, 'Send progress'); },
    inviteFamily() { shareText(`I'm quitting smoking with Breavo${p().why ? ` because ${p().why.replace(/\.$/, '')}` : ''}. Would you support me? A message or call when I'm struggling would mean a lot. 🙏`, 'Invite family'); },
    addChallenge(form) { const days = Number(form.days.value), target = Number(form.target.value); d().friendChallenges.push({ title: target === 0 ? `${days} days smoke-free` : `${days} days, max ${target} a day`, days, target, start: L.dayStart(Date.now()) }); persist(); render(); toast('Challenge started. Invite friends to join'); },
    shareChallenge(v) { const c = d().friendChallenges[+v]; shareText(`Join my Breavo challenge: "${c.title}", starting ${new Date(c.start).toDateString()}. Let's keep each other honest!`, 'Challenge'); },
    delChallenge(v) { d().friendChallenges.splice(+v, 1); persist(); render(); },
    addContact(form) { p().emergency.push({ name: form.cname.value.trim().slice(0, 30), phone: form.cphone.value.trim().slice(0, 20) }); persist(); render(); },
    delContact(v) { p().emergency.splice(+v, 1); persist(); render(); },
    async exportBackup(form) { try { const enc = await B.encrypt(S.root, form.pass.value); await B.exportFile(`breavo-backup-${L.ymd(Date.now())}.breavo`, enc, 'application/json'); toast('Backup created'); } catch (e) { logError(e); toast('Backup failed'); } },
    async restoreBackup(form) {
      const f = form.file.files[0]; if (!f) return;
      try { const root = await B.decrypt(await f.text(), form.pass.value || ''); applyRoot(root); toast('Backup restored'); }
      catch (e) { toast('Could not restore: wrong password or file'); }
    },
    async snapshots() { S.ui.snaps = await B.listSnapshots(); render(); },
    async restoreSnap(n) { try { applyRoot(await B.readSnapshot(n)); toast('Snapshot restored'); } catch (e) { toast('Could not restore snapshot'); } },
    async exportJson() { try { await B.exportFile('breavo-data.json', JSON.stringify(S.root, null, 2), 'application/json'); } catch (e) { toast('Export failed'); } },
    async exportErrors() { try { await B.exportFile('breavo-diagnostics.txt', (d().errors || []).map((e) => new Date(e.ts).toISOString() + ' ' + e.msg).join('\n\n') || 'No errors logged.', 'text/plain'); } catch (e) {} },
    async resetData() {
      if (armed !== 'reset') { armed = 'reset'; return toast('Tap again to delete this profile’s data'); }
      armed = 0; const ids = Object.keys(S.root.profiles);
      if (ids.length > 1) { delete S.root.profiles[S.root.active]; S.root.active = Object.keys(S.root.profiles)[0]; }
      else { await wipeAll(); S.root = { v: 2, active: 'p1', profiles: { p1: defaultData() } }; }
      S.ui.onb = 0; S.ui.route = 'home'; S.ui.unlocked = true; persistNow(); render(); toast('Data deleted');
    }
  }
});
function applyRoot(root) {
  if (!root || !root.profiles) throw new Error('bad root');
  for (const id of Object.keys(root.profiles)) root.profiles[id] = mergeData(root.profiles[id]);
  S.root = root; if (!S.root.profiles[S.root.active]) S.root.active = Object.keys(S.root.profiles)[0];
  S.ui.route = 'home'; S.ui.history = []; S.ui.unlocked = true; persistNow(); render();
}
onInput('partnerName', (v) => { p().partner.name = v.slice(0, 30); });
onInput('partnerPhone', (v) => { p().partner.phone = v.slice(0, 20); });
