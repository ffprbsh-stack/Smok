import * as L from '../logic.js';
import * as C from '../coach.js';
import { S, A, render, persist, register, toast, go, native } from '../app.js';
import { esc, ic, backBtn } from '../ui.js';
import { t, getLang, num } from '../i18n.js';
import { commitLog, sosToggle } from './home.js';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { isPlus } from './plus.js';

const d = () => S.data;
const SOS = [['breatheReady', '1:00', 56], ['breatheIn', 4, 104], ['hold', 4, 104], ['breatheOut', 6, 48]];

function coach() {
  const s = S.ui.sos; const step = SOS[s.step]; const pr = d().profile;
  const chat = d().chat.slice(-40);
  return `<main class="screen" style="padding-bottom:calc(16px + var(--safe-bottom))">
    <div class="row">${backBtn()}<span class="badge-ico" style="width:44px;height:44px;border-radius:22px">${ic('spark', 20)}</span>
      <div class="col grow" style="gap:2px"><span class="h3" style="font-size:16px">Breavo coach</span><span class="small" style="color:var(--accent)">24/7 · offline · remembers your goals</span></div>
      <button class="icon-btn" data-a="go" data-v="sos" aria-label="Emergency craving support">${ic('sos', 20)}</button></div>
    <section class="hero row" style="gap:16px;border-radius:26px">
      <div class="orb-wrap"><div class="bg"></div><div class="orb" style="width:${step[2]}px;height:${step[2]}px;transition-duration:${typeof step[1] === 'number' ? step[1] : 1}s"></div><span>${s.step === 0 ? step[1] : num(s.count)}</span></div>
      <div class="col" style="gap:8px"><span class="eyebrow">${t('cravingSos')}</span><span style="font-size:18px;font-weight:800">${t(step[0])}</span>
        <span class="muted" style="font-size:12px;line-height:1.4">${t('sosText')}</span>
        <button class="btn-sm" style="align-self:flex-start;background:#fff;color:#15201A;height:44px" data-a="sos">${s.timer ? t('stop') : t('start')}</button></div>
    </section>
    <div class="chat">
      ${pr.why ? `<div class="bubble reason"><div class="eyebrow" style="margin-bottom:4px">Your reason</div><b>“${esc(pr.why)}”</b></div>` : ''}
      ${chat.length ? chat.map((m, i) => `<div class="bubble ${m.from}">${esc(m.text)}${m.logId ? `<button class="undo" data-a="undoChatLog" data-v="${m.logId}">Undo</button>` : ''}</div>`).join('') : `<div class="bubble coach">Hi${pr.name ? ' ' + esc(pr.name) : ''}. ${esc(C.encouragement(d()))}\n\nTry: “I smoked 2 after lunch”, “I beat a craving”, “weekly report”, “give me tips”.</div>`}
    </div>
    <div class="wrap">${[['Daily report', 'daily report'], ['Weekly assessment', 'weekly assessment'], ['My strategy', 'strategy'], ['Tips for me', 'tips'], ['Why did I slip?', 'why did I slip'], ['Distract me', 'Distract me'], ['What do you remember?', 'what do you remember']].map(([l, v]) => `<button class="chip" data-a="quick" data-v="${v}">${l}</button>`).join('')}<button class="chip" data-a="go" data-v="games">Play a game</button><button class="chip" data-a="go" data-v="slip">${t('slipped')}</button></div>
    <form class="composer" data-form="chatSend">
      <button type="button" class="round ${S.ui.mic ? 'live' : ''}" data-a="mic" aria-label="Talk or log by voice" aria-pressed="${S.ui.mic}">${ic('mic', 20, 1.9)}</button>
      <label class="sr" for="msg">Message your coach</label><input id="msg" name="msg" class="field" autocomplete="off" placeholder="${S.ui.mic ? t('listening') : 'Type or say “I smoked 2 after chiya”…'}">
      <button type="submit" class="round send" aria-label="Send">${ic('send', 20, 2)}</button></form>
  </main>`;
}

export function coachSay(text) {
  const data = d(); data.chat.push({ from: 'me', text, ts: Date.now() });
  const parsed = C.parseLog(text);
  if (parsed) {
    const rec = commitLog(parsed);
    data.chat.push({ from: 'coach', text: C.describeLog(rec), ts: Date.now() + 1, logId: rec.id });
    if (rec.type === 'smoke') { const v = L.velocity(data); if (v.high) data.chat.push({ from: 'coach', text: `Heads up: that's ${v.recent} in the last 2 hours. Want to try a 10-minute delay before the next one?`, ts: Date.now() + 2 }); }
  } else if (!isPlus() && /week|assessment|strategy|roadmap|why did i (slip|smoke|relapse)|relapse|analy/i.test(text)) {
    data.chat.push({ from: 'coach', text: 'Weekly assessments, your personal strategy and slip analysis are part of Breavo Plus. Open More → Breavo Plus to try it free for 7 days.', ts: Date.now() + 1 });
  } else data.chat.push({ from: 'coach', text: C.reply(text, data), ts: Date.now() + 1 });
  data.chat = data.chat.slice(-200); persist(); render();
  setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30);
}

async function micToggle() {
  if (S.ui.mic) { S.ui.mic = false; try { await SpeechRecognition.stop(); } catch (e) {} render(); return; }
  const lang = getLang() === 'ne' ? 'ne-NP' : 'en-US';
  try {
    if (native) {
      const { available } = await SpeechRecognition.available();
      if (!available) return toast('Voice input is not available on this phone');
      await SpeechRecognition.requestPermissions();
      S.ui.mic = true; render();
      const res = await SpeechRecognition.start({ language: lang, maxResults: 1, partialResults: false, popup: true, prompt: 'Talk to your coach or log a cigarette' });
      S.ui.mic = false; const said = res && res.matches && res.matches[0];
      if (said) coachSay(said); else render();
    } else {
      const R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) return toast('Voice input is not supported in this browser');
      const r = new R(); r.lang = lang; S.ui.mic = true; render();
      r.onresult = (e) => { S.ui.mic = false; coachSay(e.results[0][0].transcript); };
      r.onerror = r.onend = () => { if (S.ui.mic) { S.ui.mic = false; render(); } };
      r.start();
    }
  } catch (e) { S.ui.mic = false; render(); toast('Could not start voice input'); }
}

register({
  views: { coach },
  actions: {
    quick: (v) => coachSay(v), mic: () => micToggle(),
    chatSend(form) { const v = form.msg.value.trim(); if (v) { form.msg.value = ''; coachSay(v); } },
    undoChatLog(id) { const data = d(); data.logs = data.logs.filter((l) => l.id !== id); data.chat.forEach((m) => { if (m.logId === id) { m.logId = null; m.text += ' (undone)'; } }); persist(); render(); toast('Removed'); }
  }
});
