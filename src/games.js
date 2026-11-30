// Breavo distraction games. Each game mounts into an element and returns a cleanup function.
// api: { score(n), over(finalScore, text?), tick() }  (tick = light haptic)

export const GAMES = [
  { id: 'snake', name: 'Snake', desc: 'Eat, grow, don’t crash', color: '#1E6B57' },
  { id: 'blocks', name: 'Blocks', desc: 'Stack and clear lines', color: '#3B3F8F' },
  { id: 'g2048', name: '2048', desc: 'Slide and merge numbers', color: '#C2621B' },
  { id: 'whack', name: 'Whack-a-Cig', desc: 'Smash every cigarette', color: '#B3264F' },
  { id: 'flappy', name: 'Flappy Leaf', desc: 'Tap to fly through gaps', color: '#2E6B2F' },
  { id: 'breakout', name: 'Breakout', desc: 'Bounce and break bricks', color: '#2F5D8A' },
  { id: 'memory', name: 'Memory', desc: 'Find all the pairs', color: '#7A4526' },
  { id: 'ttt', name: 'Tic-tac-toe', desc: 'Beat the computer', color: '#0F766B' },
  { id: 'mines', name: 'Minesweeper', desc: 'Clear the field safely', color: '#5B6760' },
  { id: 'simon', name: 'Simon', desc: 'Repeat the colour pattern', color: '#8A6420' },
  { id: 'slide', name: '15 Puzzle', desc: 'Slide tiles into order', color: '#A61E46' },
  { id: 'bubbles', name: 'Bubble Pop', desc: 'Pop them before they escape', color: '#1F4E9C' }
];

const css = (el, s) => { el.style.cssText = s; return el; };
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const rnd = (n) => Math.floor(Math.random() * n);
const ACC = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1E6B57';
const INK = () => getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#15201A';
const TRACK = () => getComputedStyle(document.documentElement).getPropertyValue('--track').trim() || '#E8ECE9';

function canvas(el, w, hgt) {
  const c = h('canvas', 'gcanvas'); const dpr = window.devicePixelRatio || 1;
  c.width = w * dpr; c.height = hgt * dpr; c.style.width = w + 'px'; c.style.height = hgt + 'px';
  const x = c.getContext('2d'); x.scale(dpr, dpr); el.appendChild(c); return { c, x };
}
// Swipe on an element -> 'up' | 'down' | 'left' | 'right'
function onSwipe(el, fn, tapFn) {
  let s = null;
  const down = (e) => { s = { x: e.clientX, y: e.clientY, t: Date.now() }; };
  const up = (e) => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; const a = Math.max(Math.abs(dx), Math.abs(dy));
    if (a < 24) { if (tapFn) tapFn(e); } else fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); s = null; };
  el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); };
}
function pad(el, buttons) { // on-screen controls: [[label, fn], ...]
  const row = h('div', 'gpad'); buttons.forEach(([l, fn]) => { const b = h('button', 'gkey', l); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); row.appendChild(b); }); el.appendChild(row); return row;
}
const W = (el) => Math.min(el.clientWidth || 340, 420);

// ---------- 1. Snake ----------
function snake(el, api) {
  const N = 18, w = W(el), cs = Math.floor(w / N), size = cs * N; const { x } = canvas(el, size, size);
  let sn = [[9, 9], [8, 9], [7, 9]], dir = [1, 0], next = [1, 0], food = [13, 9], score = 0, dead = false;
  const place = () => { do { food = [rnd(N), rnd(N)]; } while (sn.some((p) => p[0] === food[0] && p[1] === food[1])); };
  const turn = (d) => { const m = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d]; if (m[0] !== -dir[0] || m[1] !== -dir[1]) next = m; };
  const draw = () => {
    x.fillStyle = TRACK(); x.fillRect(0, 0, size, size);
    x.fillStyle = '#E5484D'; x.beginPath(); x.arc(food[0] * cs + cs / 2, food[1] * cs + cs / 2, cs / 2.6, 0, 7); x.fill();
    sn.forEach((p, i) => { x.fillStyle = i ? ACC() : INK(); x.fillRect(p[0] * cs + 1, p[1] * cs + 1, cs - 2, cs - 2); });
  };
  const step = () => {
    if (dead) return; dir = next; const hd = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
    const eat = hd[0] === food[0] && hd[1] === food[1]; const body = eat ? sn : sn.slice(0, -1);
    if (hd[0] < 0 || hd[1] < 0 || hd[0] >= N || hd[1] >= N || body.some((p) => p[0] === hd[0] && p[1] === hd[1])) { dead = true; draw(); return api.over(score); }
    sn.unshift(hd); if (eat) { score++; api.score(score); api.tick(); place(); } else sn.pop(); draw();
  };
  const off = onSwipe(el, turn); const key = (e) => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (k) { e.preventDefault(); turn(k); } };
  window.addEventListener('keydown', key);
  pad(el, [['◀', () => turn('left')], ['▲', () => turn('up')], ['▼', () => turn('down')], ['▶', () => turn('right')]]);
  draw(); const t = setInterval(step, 130);
  return () => { clearInterval(t); off(); window.removeEventListener('keydown', key); };
}

// ---------- 2. Blocks (Tetris-style) ----------
function blocks(el, api) {
  const C = 10, R = 18, w = W(el), cs = Math.floor(Math.min(w / C, 26)); const { x } = canvas(el, C * cs, R * cs);
  const SH = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
  const COL = ['#2F5D8A', '#C2621B', '#7C3AED', '#1E6B57', '#B3264F', '#8A6420', '#0F766B'];
  const g = Array.from({ length: R }, () => Array(C).fill(0)); let p, score = 0, lines = 0, dead = false, speed = 650;
  const fits = (m, px, py) => m.every((r, j) => r.every((v, i) => !v || (px + i >= 0 && px + i < C && py + j < R && (py + j < 0 || !g[py + j][px + i]))));
  const spawn = () => { const k = rnd(7); p = { m: SH[k], k, x: 3, y: -1 }; if (!fits(p.m, p.x, p.y + 1)) { dead = true; api.over(score); } };
  const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
  const lock = () => { p.m.forEach((r, j) => r.forEach((v, i) => { if (v && p.y + j >= 0) g[p.y + j][p.x + i] = p.k + 1; }));
    let n = 0; for (let j = R - 1; j >= 0; j--) if (g[j].every(Boolean)) { g.splice(j, 1); g.unshift(Array(C).fill(0)); n++; j++; }
    if (n) { lines += n; score += [0, 100, 300, 500, 800][n]; api.score(score); api.tick(); speed = Math.max(140, 650 - lines * 18); restart(); } spawn(); };
  const move = (dx, dy) => { if (dead) return false; if (fits(p.m, p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; draw(); return true; } if (dy) lock(); draw(); return false; };
  const turn = () => { const m = rot(p.m); for (const k of [0, -1, 1, -2, 2]) if (fits(m, p.x + k, p.y)) { p.m = m; p.x += k; break; } draw(); };
  const drop = () => { while (move(0, 1)); };
  const draw = () => { x.fillStyle = TRACK(); x.fillRect(0, 0, C * cs, R * cs);
    g.forEach((r, j) => r.forEach((v, i) => { if (v) { x.fillStyle = COL[v - 1]; x.fillRect(i * cs + 1, j * cs + 1, cs - 2, cs - 2); } }));
    if (p) p.m.forEach((r, j) => r.forEach((v, i) => { if (v && p.y + j >= 0) { x.fillStyle = COL[p.k]; x.fillRect((p.x + i) * cs + 1, (p.y + j) * cs + 1, cs - 2, cs - 2); } })); };
  let t; const restart = () => { clearInterval(t); t = setInterval(() => move(0, 1), speed); };
  const off = onSwipe(el, (d) => (d === 'left' ? move(-1, 0) : d === 'right' ? move(1, 0) : d === 'down' ? drop() : turn()), () => turn());
  pad(el, [['◀', () => move(-1, 0)], ['⟳', turn], ['▼', () => move(0, 1)], ['▶', () => move(1, 0)], ['⤓', drop]]);
  spawn(); draw(); restart();
  return () => { clearInterval(t); off(); };
}

// ---------- 3. 2048 ----------
function g2048(el, api) {
  let b = Array(16).fill(0), score = 0; const grid = h('div', 'g2048'); el.appendChild(grid);
  const add = () => { const e = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (e.length) b[e[rnd(e.length)]] = Math.random() < 0.9 ? 2 : 4; };
  const draw = (pop) => { grid.innerHTML = b.map((v, i) => `<div class="t2 v${Math.min(v, 4096)} ${pop === i ? 'pop' : ''}">${v || ''}</div>`).join(''); };
  const lineIdx = (d) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => (d === 'left' ? r * 4 + c : d === 'right' ? r * 4 + 3 - c : d === 'up' ? c * 4 + r : (3 - c) * 4 + r)));
  const move = (d) => { let moved = false;
    for (const idx of lineIdx(d)) { const v = idx.map((i) => b[i]).filter(Boolean); for (let k = 0; k < v.length - 1; k++) if (v[k] === v[k + 1]) { v[k] *= 2; score += v[k]; v.splice(k + 1, 1); }
      while (v.length < 4) v.push(0); idx.forEach((i, k) => { if (b[i] !== v[k]) moved = true; b[i] = v[k]; }); }
    if (moved) { add(); api.score(score); api.tick(); draw(); if (b.includes(2048)) api.over(score, 'You made 2048!'); else if (!canMove()) api.over(score); } };
  const canMove = () => b.includes(0) || b.some((v, i) => (i % 4 < 3 && v === b[i + 1]) || (i < 12 && v === b[i + 4]));
  const off = onSwipe(grid, move); const key = (e) => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (k) { e.preventDefault(); move(k); } };
  window.addEventListener('keydown', key); pad(el, [['◀', () => move('left')], ['▲', () => move('up')], ['▼', () => move('down')], ['▶', () => move('right')]]);
  add(); add(); draw(); return () => { off(); window.removeEventListener('keydown', key); };
}

// ---------- 4. Whack-a-Cig ----------
const CIG = '<svg viewBox="0 0 80 24" width="100%" aria-hidden="true"><rect x="2" y="7" width="54" height="10" rx="2" fill="#F4F1EA" stroke="#C9C2B4"/><rect x="56" y="7" width="18" height="10" rx="2" fill="#E3A04E"/><circle cx="4" cy="12" r="4" fill="#E5484D"/></svg>';
function whack(el, api) {
  const grid = h('div', 'gwhack'); el.appendChild(grid); let score = 0, left = 30, active = -1;
  grid.innerHTML = Array.from({ length: 9 }, (_, i) => `<button class="hole" data-i="${i}" type="button"><span class="cig">${CIG}</span></button>`).join('');
  const holes = [...grid.children]; const timeEl = h('div', 'gstat'); el.prepend(timeEl);
  const show = () => { holes.forEach((hh) => hh.classList.remove('up', 'hit')); active = rnd(9); holes[active].classList.add('up'); };
  holes.forEach((hh, i) => hh.addEventListener('pointerdown', (e) => { e.preventDefault(); if (i === active) { score++; api.score(score); api.tick(); hh.classList.add('hit'); hh.classList.remove('up'); active = -1; } }));
  let pace = 900; let t = setTimeout(function loop() { show(); pace = Math.max(450, pace - 15); t = setTimeout(loop, pace); }, 400);
  timeEl.textContent = '30s'; const c = setInterval(() => { left--; timeEl.textContent = left + 's'; if (left <= 0) { clearInterval(c); clearTimeout(t); holes.forEach((hh) => hh.classList.remove('up')); api.over(score, `You smashed ${score} cigarettes!`); } }, 1000);
  return () => { clearTimeout(t); clearInterval(c); };
}

// ---------- 5. Flappy Leaf ----------
function flappy(el, api) {
  const w = W(el), H = Math.round(w * 1.25); const { c, x } = canvas(el, w, H);
  let y = H / 2, v = 0, pipes = [], score = 0, dead = false, started = false, f = 0, raf;
  const gap = Math.max(130, H * 0.28);
  const flap = (e) => { if (e) e.preventDefault(); if (dead) return; started = true; v = -6.2; api.tick(); };
  c.addEventListener('pointerdown', flap);
  const loop = () => {
    f++; if (started) { v += 0.34; y += v; if (f % 95 === 0) pipes.push({ x: w, top: 40 + rnd(H - gap - 80), passed: false }); }
    pipes.forEach((p) => { p.x -= 2.4; if (!p.passed && p.x + 46 < 60) { p.passed = true; score++; api.score(score); } });
    pipes = pipes.filter((p) => p.x > -60);
    const hit = y < 0 || y > H || pipes.some((p) => p.x < 74 && p.x + 46 > 46 && (y - 12 < p.top || y + 12 > p.top + gap));
    x.fillStyle = TRACK(); x.fillRect(0, 0, w, H);
    x.fillStyle = ACC(); pipes.forEach((p) => { x.fillRect(p.x, 0, 46, p.top); x.fillRect(p.x, p.top + gap, 46, H); });
    x.save(); x.translate(60, y); x.rotate(Math.max(-0.5, Math.min(0.9, v / 10))); x.fillStyle = '#3FA66B';
    x.beginPath(); x.ellipse(0, 0, 16, 10, 0, 0, 7); x.fill(); x.strokeStyle = '#1E6B57'; x.lineWidth = 2; x.beginPath(); x.moveTo(-14, 0); x.lineTo(14, 0); x.stroke(); x.restore();
    if (!started) { x.fillStyle = INK(); x.font = '600 18px Manrope, sans-serif'; x.textAlign = 'center'; x.fillText('Tap to fly', w / 2, H / 2 - 40); }
    if (hit && started) { dead = true; return api.over(score); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); c.removeEventListener('pointerdown', flap); };
}

// ---------- 6. Breakout ----------
function breakout(el, api) {
  const w = W(el), H = Math.round(w * 1.3); const { c, x } = canvas(el, w, H);
  const cols = 7, rows = 5, bw = (w - 16) / cols, bh = 18; let bricks = []; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) bricks.push({ x: 8 + k * bw, y: 50 + r * (bh + 6), alive: true, r });
  let px = w / 2, ball = { x: w / 2, y: H - 60, vx: 3, vy: -4 }, score = 0, lives = 3, raf, waiting = true;
  const COL = ['#B3264F', '#C2621B', '#8A6420', '#1E6B57', '#2F5D8A'];
  const movePad = (e) => { const r = c.getBoundingClientRect(); px = Math.max(40, Math.min(w - 40, e.clientX - r.left)); if (waiting) { waiting = false; } };
  c.addEventListener('pointermove', movePad); c.addEventListener('pointerdown', movePad);
  const loop = () => {
    if (!waiting) { ball.x += ball.vx; ball.y += ball.vy; } else { ball.x = px; ball.y = H - 44; }
    if (ball.x < 6 || ball.x > w - 6) ball.vx *= -1; if (ball.y < 6) ball.vy *= -1;
    if (ball.y > H - 36 && ball.y < H - 24 && Math.abs(ball.x - px) < 44 && ball.vy > 0) { ball.vy = -Math.abs(ball.vy); ball.vx = (ball.x - px) / 9; api.tick(); }
    if (ball.y > H) { lives--; if (lives <= 0) return api.over(score); waiting = true; ball.vx = 3; ball.vy = -4; }
    for (const b of bricks) if (b.alive && ball.x > b.x && ball.x < b.x + bw - 4 && ball.y > b.y && ball.y < b.y + bh) { b.alive = false; ball.vy *= -1; score += 10; api.score(score); break; }
    if (bricks.every((b) => !b.alive)) return api.over(score + lives * 50, 'All bricks cleared!');
    x.fillStyle = TRACK(); x.fillRect(0, 0, w, H);
    bricks.forEach((b) => { if (b.alive) { x.fillStyle = COL[b.r]; x.fillRect(b.x, b.y, bw - 4, bh); } });
    x.fillStyle = INK(); x.fillRect(px - 40, H - 30, 80, 10); x.beginPath(); x.arc(ball.x, ball.y, 6, 0, 7); x.fillStyle = ACC(); x.fill();
    x.fillStyle = INK(); x.font = '600 14px Manrope, sans-serif'; x.textAlign = 'left'; x.fillText('♥'.repeat(lives), 10, 24);
    if (waiting) { x.textAlign = 'center'; x.fillText('Drag to move and launch', w / 2, H / 2); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); c.removeEventListener('pointermove', movePad); c.removeEventListener('pointerdown', movePad); };
}

// ---------- 7. Memory ----------
function memory(el, api) {
  const SYM = [['★', '#C2621B'], ['●', '#1F4E9C'], ['▲', '#1E6B57'], ['■', '#B3264F'], ['♦', '#7C3AED'], ['♥', '#E5484D'], ['♣', '#2E6B2F'], ['♠', '#15201A']];
  const deck = [...SYM, ...SYM].map((s, i) => ({ s, k: i % 8 })).sort(() => Math.random() - 0.5);
  const grid = h('div', 'gmem'); el.appendChild(grid); let open = [], found = 0, moves = 0, lock = false;
  grid.innerHTML = deck.map((d, i) => `<button class="mcard" data-i="${i}" type="button"><span class="mfront" style="color:${d.s[1]}">${d.s[0]}</span></button>`).join('');
  grid.addEventListener('click', (e) => { const b = e.target.closest('.mcard'); if (!b || lock || b.classList.contains('open')) return;
    b.classList.add('open'); open.push(b); api.tick();
    if (open.length === 2) { moves++; api.score(moves); const [a, c2] = open; lock = true;
      if (deck[a.dataset.i].k === deck[c2.dataset.i].k) { a.classList.add('done'); c2.classList.add('done'); open = []; lock = false; found++; if (found === 8) api.over(Math.max(10, 100 - moves * 3), `All pairs in ${moves} moves!`); }
      else setTimeout(() => { a.classList.remove('open'); c2.classList.remove('open'); open = []; lock = false; }, 700); } });
  return () => {};
}

// ---------- 8. Tic-tac-toe ----------
function ttt(el, api) {
  let b = Array(9).fill(''), wins = 0, over = false; const grid = h('div', 'gttt'); const msg = h('div', 'gstat', 'You are X'); el.append(msg, grid);
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const win = (bb) => { for (const [a, c, d] of L) if (bb[a] && bb[a] === bb[c] && bb[a] === bb[d]) return bb[a]; return bb.every(Boolean) ? 'draw' : null; };
  const mm = (bb, me) => { const w2 = win(bb); if (w2 === 'O') return { s: 1 }; if (w2 === 'X') return { s: -1 }; if (w2 === 'draw') return { s: 0 };
    let best = { s: me ? -2 : 2 }; bb.forEach((v, i) => { if (v) return; bb[i] = me ? 'O' : 'X'; const r = mm(bb, !me); bb[i] = ''; if (me ? r.s > best.s : r.s < best.s) best = { s: r.s, i }; }); return best; };
  const draw = () => { grid.innerHTML = b.map((v, i) => `<button class="tcell ${v ? 'v' + v : ''}" data-i="${i}" type="button">${v}</button>`).join(''); };
  const end = (r) => { over = true; if (r === 'X') { wins++; api.score(wins); } msg.textContent = r === 'X' ? 'You win!' : r === 'O' ? 'Computer wins' : 'Draw'; setTimeout(() => { b = Array(9).fill(''); over = false; msg.textContent = 'You are X'; draw(); }, 1300); };
  grid.addEventListener('click', (e) => { const c = e.target.closest('.tcell'); if (!c || over || b[c.dataset.i]) return; b[c.dataset.i] = 'X'; api.tick(); draw();
    let r = win(b); if (r) return end(r);
    const mv = Math.random() < 0.25 ? (() => { const f = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); return f[rnd(f.length)]; })() : mm(b, true).i;
    setTimeout(() => { b[mv] = 'O'; draw(); r = win(b); if (r) end(r); }, 280); });
  draw(); return () => {};
}

// ---------- 9. Minesweeper ----------
function mines(el, api) {
  const N = 8, M = 10; let cells, first = true, flag = false, opened = 0, dead = false;
  const grid = h('div', 'gmines'); const bar = h('div', 'gbar'); const fbtn = h('button', 'gkey wide', '⛳ Flag mode: off'); fbtn.type = 'button';
  bar.appendChild(fbtn); el.append(bar, grid);
  fbtn.addEventListener('click', () => { flag = !flag; fbtn.textContent = '⛳ Flag mode: ' + (flag ? 'on' : 'off'); fbtn.classList.toggle('on', flag); });
  cells = Array.from({ length: N * N }, () => ({ m: false, o: false, f: false, n: 0 }));
  const nb = (i) => { const r = Math.floor(i / N), c = i % N, out = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && cc >= 0 && rr < N && cc < N) out.push(rr * N + cc); } return out; };
  const lay = (safe) => { let k = 0; while (k < M) { const i = rnd(N * N); if (i === safe || nb(safe).includes(i) || cells[i].m) continue; cells[i].m = true; k++; } cells.forEach((c, i) => (c.n = nb(i).filter((j) => cells[j].m).length)); };
  const open = (i) => { const c = cells[i]; if (c.o || c.f) return; c.o = true; opened++; if (!c.n && !c.m) nb(i).forEach(open); };
  const draw = () => { grid.innerHTML = cells.map((c, i) => `<button class="mcell ${c.o ? 'o' : ''} ${c.o && c.m ? 'boom' : ''} n${c.n}" data-i="${i}" type="button">${c.f && !c.o ? '⛳' : c.o ? (c.m ? '✹' : c.n || '') : ''}</button>`).join(''); };
  grid.addEventListener('click', (e) => { const b = e.target.closest('.mcell'); if (!b || dead) return; const i = +b.dataset.i; const c = cells[i];
    if (flag) { if (!c.o) c.f = !c.f; return draw(); }
    if (first) { first = false; lay(i); }
    if (c.f) return; if (c.m) { dead = true; cells.forEach((x) => { if (x.m) x.o = true; }); draw(); return api.over(opened, 'Boom! Try again.'); }
    open(i); api.tick(); api.score(opened); draw(); if (opened === N * N - M) { dead = true; api.over(100, 'Field cleared!'); } });
  draw(); return () => {};
}

// ---------- 10. Simon ----------
function simon(el, api) {
  const COL = ['#1E6B57', '#C9613D', '#2F5D8A', '#E3A04E']; const grid = h('div', 'gsimon'); const msg = h('div', 'gstat', 'Watch the pattern'); el.append(msg, grid);
  grid.innerHTML = COL.map((c, i) => `<button class="spad" data-i="${i}" style="background:${c}" type="button" aria-label="Pad ${i + 1}"></button>`).join('');
  const pads = [...grid.children]; let seq = [], pos = 0, input = false, timers = [];
  let ac; const beep = (i) => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [330, 392, 494, 587][i]; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.22); } catch (e) {} };
  const flash = (i) => { pads[i].classList.add('lit'); beep(i); timers.push(setTimeout(() => pads[i].classList.remove('lit'), 320)); };
  const play = () => { input = false; msg.textContent = 'Watch…'; seq.push(rnd(4)); seq.forEach((v, k) => timers.push(setTimeout(() => flash(v), 600 + k * 520))); timers.push(setTimeout(() => { input = true; pos = 0; msg.textContent = 'Your turn'; }, 600 + seq.length * 520)); };
  grid.addEventListener('pointerdown', (e) => { const b = e.target.closest('.spad'); if (!b || !input) return; const i = +b.dataset.i; flash(i); api.tick();
    if (i !== seq[pos]) { input = false; return api.over(seq.length - 1, `You remembered ${seq.length - 1} steps`); }
    pos++; if (pos === seq.length) { api.score(seq.length); input = false; timers.push(setTimeout(play, 700)); } });
  timers.push(setTimeout(play, 400)); return () => timers.forEach(clearTimeout);
}

// ---------- 11. 15 Puzzle ----------
function slide(el, api) {
  let t = [...Array(15).keys()].map((i) => i + 1).concat(0), moves = 0; const grid = h('div', 'gslide'); el.appendChild(grid);
  const nbs = (i) => [i - 4, i + 4, i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1].filter((j) => j >= 0 && j < 16);
  for (let k = 0, z = 15; k < 200; k++) { const opts = nbs(z); const j = opts[rnd(opts.length)]; [t[z], t[j]] = [t[j], t[z]]; z = j; }
  const draw = () => { grid.innerHTML = t.map((v, i) => `<button class="stile ${v ? '' : 'empty'}" data-i="${i}" type="button">${v || ''}</button>`).join(''); };
  grid.addEventListener('click', (e) => { const b = e.target.closest('.stile'); if (!b) return; const i = +b.dataset.i, z = t.indexOf(0); if (!nbs(z).includes(i)) return;
    [t[z], t[i]] = [t[i], t[z]]; moves++; api.score(moves); api.tick(); draw();
    if (t.slice(0, 15).every((v, k) => v === k + 1)) api.over(Math.max(10, 300 - moves), `Solved in ${moves} moves!`); });
  draw(); return () => {};
}

// ---------- 12. Bubble Pop ----------
function bubbles(el, api) {
  const w = W(el), H = Math.round(w * 1.3); const { c, x } = canvas(el, w, H); let bs = [], score = 0, missed = 0, f = 0, raf;
  const COL = ['#7DA6F0', '#3FC7B5', '#F27A9B', '#F5C04A', '#A3A8F5'];
  const pop = (e) => { const r = c.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
    for (const b of bs) if (!b.p && Math.hypot(b.x - px, b.y - py) < b.r + 6) { b.p = 1; score++; api.score(score); api.tick(); break; } };
  c.addEventListener('pointerdown', pop);
  const loop = () => { f++; if (f % Math.max(14, 40 - Math.floor(score / 4)) === 0) bs.push({ x: 24 + rnd(w - 48), y: H + 30, r: 16 + rnd(16), v: 1.2 + Math.random() * (1 + score / 40), c: COL[rnd(5)], p: 0 });
    x.fillStyle = TRACK(); x.fillRect(0, 0, w, H);
    bs.forEach((b) => { if (b.p) { b.p += 1; x.globalAlpha = Math.max(0, 1 - b.p / 10); x.strokeStyle = b.c; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, b.r + b.p * 2, 0, 7); x.stroke(); x.globalAlpha = 1; return; }
      b.y -= b.v; x.fillStyle = b.c; x.globalAlpha = 0.85; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(b.x - b.r / 3, b.y - b.r / 3, b.r / 4, 0, 7); x.fill();
      if (b.y < -b.r) { b.p = 99; missed++; } });
    bs = bs.filter((b) => b.p !== 99 && b.p < 10);
    x.fillStyle = INK(); x.font = '600 14px Manrope, sans-serif'; x.textAlign = 'left'; x.fillText('Missed: ' + missed + ' / 10', 10, 22);
    if (missed >= 10) return api.over(score); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop); return () => { cancelAnimationFrame(raf); c.removeEventListener('pointerdown', pop); };
}

const IMPL = { snake, blocks, g2048, whack, flappy, breakout, memory, ttt, mines, simon, slide, bubbles };
export function mountGame(id, el, api) { el.innerHTML = ''; const fn = IMPL[id]; return fn ? fn(el, api) || (() => {}) : () => {}; }
