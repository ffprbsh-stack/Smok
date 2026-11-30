import { describe, it, expect } from 'vitest';
import * as L from '../src/logic.js';
import { parseLog } from '../src/coach.js';
import { defaultData } from '../src/store.js';

const DAY = 864e5;
function user(opts = {}) {
  const d = defaultData('Test');
  Object.assign(d.profile, { onboarded: true, goal: 'cut', perDay: 10, brand: 'surya-red', packSize: 20, stickPrice: 20, startDate: L.ymd(Date.now() - 10 * DAY) }, opts);
  return d;
}
const smoke = (ts, qty = 1, extra = {}) => ({ id: String(Math.random()), ts, type: 'smoke', qty, unit: 'khulla', source: 'loose', cost: 20 * qty, triggers: [], ...extra });
const crave = (ts) => ({ id: String(Math.random()), ts, type: 'craving', qty: 0, triggers: [] });

describe('money', () => {
  it('uses pack price / pack size for cost per cigarette', () => {
    const d = user(); expect(L.costPerCig(d.profile)).toBe(17.5);
    d.profile.packSize = 10; expect(L.costPerCig(d.profile)).toBe(35);
  });
  it('saves money for every cigarette not smoked', () => {
    const d = user(); L.frame();
    const st = L.stats(d);
    expect(st.notSmoked).toBeGreaterThanOrEqual(100);
    expect(st.saved).toBe(Math.round(st.notSmoked * 17.5));
  });
  it('counts pack purchases as spending and pack cigarettes as free', () => {
    const d = user(); const now = Date.now();
    d.logs.push({ id: 'b', ts: now - 3600e3, type: 'buy', qty: 1, packSize: 20, cost: 350 });
    d.logs.push(smoke(now - 1800e3, 2, { source: 'pack', cost: 0 }));
    L.frame();
    expect(L.spentBetween(d, now - DAY, now + 1)).toBe(350);
    expect(L.inventory(d).left).toBe(18);
  });
});

describe('plan', () => {
  it('tapers to zero over the personalised number of weeks', () => {
    const d = user({ startDate: L.ymd(Date.now()), taperWeeks: 8 });
    const s = L.startTs(d);
    expect(L.baseLimit(d, s + 1000)).toBe(Math.round(10 * (1 - 1 / 8)));
    expect(L.baseLimit(d, s + 7 * 7 * DAY + 1000)).toBe(0);
    expect(L.roadmap(d)).toHaveLength(8);
  });
  it('eases the target after a hard week', () => {
    const d = user({ startDate: L.ymd(Date.now() - 20 * DAY) });
    for (let i = 1; i <= 7; i++) d.logs.push(smoke(Date.now() - i * DAY, 15));
    L.frame();
    expect(L.struggle(d)).toBeGreaterThanOrEqual(3);
    expect(L.dailyLimit(d)).toBe(Math.min(10, L.baseLimit(d) + 1));
  });
  it('never shows negative levels for a future quit date', () => {
    const d = user({ goal: 'stop', startDate: L.ymd(Date.now() + 2 * DAY) }); L.frame();
    const x = L.xp(d);
    expect(Number.isFinite(x.level)).toBe(true);
    expect(x.total).toBeGreaterThanOrEqual(0);
  });
});

describe('Fagerström', () => {
  it('maps scores to the standard dependence levels', () => {
    expect(L.ftndLevel(2).label).toBe('Very low');
    expect(L.ftndLevel(4).label).toBe('Low');
    expect(L.ftndLevel(5).label).toBe('Moderate');
    expect(L.ftndLevel(7).label).toBe('High');
    expect(L.ftndLevel(10).label).toBe('Very high');
    expect(L.FTND.reduce((a, q) => a + Math.max(...q.a.map((x) => x[1])), 0)).toBe(10);
  });
});

describe('streaks and intelligence', () => {
  it('measures the smoke-free run from the last cigarette', () => {
    const d = user(); const now = Date.now(); d.logs.push(smoke(now - 5 * 3600e3)); L.frame();
    expect(Math.round(L.stats(d, now).freeMs / 3600e3)).toBe(5);
  });
  it('finds the busiest hour', () => {
    const d = user(); const base = new Date(); base.setHours(15, 0, 0, 0);
    for (let i = 1; i <= 6; i++) d.logs.push(smoke(base.getTime() - i * DAY));
    d.logs.push(smoke(base.getTime() - 2 * DAY - 5 * 3600e3)); L.frame();
    expect(L.patterns(d).peakHour).toBe(15);
  });
  it('ignores pack purchases in craving statistics', () => {
    const d = user(); const now = Date.now();
    d.logs.push(crave(now - 3600e3)); d.logs.push({ id: 'b', ts: now, type: 'buy', qty: 1, cost: 350 }); L.frame();
    expect(L.urgeLogs(d)).toHaveLength(1);
  });
  it('asks for the week 1 check-in once it is due', () => {
    const d = user({ startDate: L.ymd(Date.now() - 8 * DAY) });
    expect(L.outcomeDue(d)).toBe(1);
    d.outcomes.push({ week: 1 }); expect(L.outcomeDue(d)).toBe(null);
  });
});

describe('coach natural-language logging', () => {
  it.each([
    ['I smoked 2 cigarettes after lunch', 'smoke', 2],
    ['had one at 3 pm', 'smoke', 1],
    ['I beat a craving after chiya', 'craving', 0],
    ['bought 2 packets of surya', 'buy', 2],
    ['मैले २ वटा चुरोट पिएँ', 'smoke', 2]
  ])('%s', (text, type, qty) => {
    const r = parseLog(text);
    expect(r.type).toBe(type); expect(r.qty).toBe(qty);
  });
  it('does not treat questions as logs', () => { expect(parseLog('how many cigarettes did I smoke?')).toBe(null); });
  it('reads "at 3 pm" as a time, not an amount', () => { const r = parseLog('smoked at 3 pm'); expect(r.qty).toBe(1); expect(new Date(r.ts).getHours()).toBe(15); });
});
