// Distraction games: a hub with best scores, and a game screen that mounts the game outside the normal render cycle.
import { S, render, persistNow, register, toast, go, back, celebrate, tap } from '../app.js';
import { esc, ic, header } from '../ui.js';
import { GAMES, mountGame } from '../games.js';
import { commitLog } from './home.js';

const g = () => S.data.games || (S.data.games = { best: {}, plays: 0, wins: 0 });
// Games where the live counter is "moves" (lower is better) – the saved best is the final points score.
const LIVE_LABEL = { memory: 'Moves', slide: 'Moves', ttt: 'Wins', simon: 'Steps', mines: 'Opened' };

function games() {
  const gs = g();
  return `<main class="screen">${header('Games')}
    <section class="hero col" style="gap:6px;border-radius:24px"><span class="eyebrow">Ride out the craving</span>
      <span style="font-size:15px;line-height:1.5">Most cravings fade in 3 to 5 minutes. Keep your hands and mind busy with a quick game until it passes.</span>
      <span class="small" style="color:var(--heroMuted)">${gs.plays ? `${gs.plays} games played · ${gs.wins || 0} cravings beaten with games` : 'All games work offline.'}</span></section>
    <div class="gamegrid">${GAMES.map((x) => { const b = gs.best[x.id];
      return `<button class="gtile" data-a="playGame" data-v="${x.id}" style="--gc:${x.color}"><span class="gico">${ic('game', 22)}</span><b>${esc(x.name)}</b><span class="small">${esc(x.desc)}</span>${b !== undefined ? `<span class="gbest">Best ${b}</span>` : ''}</button>`; }).join('')}</div>
  </main>`;
}

function game() {
  const s = S.ui.game || {}; const info = GAMES.find((x) => x.id === s.id) || GAMES[0]; const best = g().best[info.id];
  return `<main class="screen gamescreen" style="gap:12px">${header(esc(info.name), `<span class="gscore"><span class="small">${LIVE_LABEL[info.id] || 'Score'}</span><b id="gscore">0</b></span>`)}
    <div class="between small"><span>${esc(info.desc)}</span><span>${best !== undefined ? 'Best ' + best : ''}</span></div>
    <div class="gamewrap"><div id="gamebox" class="gamebox"></div><div id="gameover" class="gameover" hidden></div></div>
    <button class="btn ghost" data-a="gameWin">${ic('check', 18)} Craving gone? Log the win (+25 XP)</button>
  </main>`;
}

function mountGameScreen(root) {
  const s = S.ui.game; const box = root.querySelector('#gamebox'); if (!s || !box) return null;
  if (!s.counted) { s.counted = true; g().plays = (g().plays || 0) + 1; persistNow(); }
  const scoreEl = root.querySelector('#gscore'); const overEl = root.querySelector('#gameover'); let done = false;
  const saveBest = (n) => { const b = g().best[s.id]; if (b === undefined || n > b) { g().best[s.id] = n; persistNow(); return b !== undefined || n > 0; } return false; };
  const api = {
    score(n) { if (scoreEl) { scoreEl.textContent = n; scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump'); } if (s.id === 'ttt') saveBest(n); },
    tick: tap,
    over(final, text) {
      if (done) return; done = true; const rec = saveBest(final); if (rec) celebrate('New best!');
      overEl.innerHTML = `<div class="gocard"><b style="font-size:20px">${esc(text || 'Game over')}</b><span class="small">Score ${final}${rec ? ' · new best!' : ''}</span>
        <span style="font-size:14px">How’s the craving now?</span>
        <button class="btn" data-a="gameWin">It passed. Log the win</button>
        <div class="grid2"><button class="btn ghost" data-a="gameAgain">Play again</button><button class="btn ghost" data-a="gameHub">Other games</button></div></div>`;
      overEl.hidden = false;
    }
  };
  const stop = mountGame(s.id, box, api);
  return () => { try { stop(); } catch (e) {} };
}

register({
  views: { games, game },
  mounts: { game: mountGameScreen },
  actions: {
    playGame(id) { S.ui.game = { id, counted: false }; go('game'); },
    gameAgain() { S.ui.game = { id: S.ui.game.id, counted: false }; render(); },
    gameHub() { back(); },
    gameWin() {
      const r = commitLog({ type: 'craving', intensity: 5, triggers: [], mood: 'Okay', note: 'Beaten with a game', via: 'game' });
      g().wins = (g().wins || 0) + 1; persistNow();
      S.ui.route = 'home'; S.ui.history = []; S.ui.navDir = 'back'; render(); celebrate('+25 XP');
      toast('Craving beaten. +25 XP', 6000, { a: 'undoLog', v: r.id, label: 'Undo' });
    },
    openGames() { go('games'); }
  }
});
