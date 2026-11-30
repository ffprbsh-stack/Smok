import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { verifyKey, status } from '../src/plus.js';

const PEM = process.env.BREAVO_LICENSE_KEY;
const make = (plan) => execFileSync('node', ['scripts/make-license.mjs', '--key', PEM, '--name', 'T', '--plan', plan], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();

describe('Plus licensing', () => {
  it('rejects junk and tampered keys', async () => {
    expect((await verifyKey('hello')).ok).toBe(false);
    expect((await verifyKey('BRV1.eyJwIjoicGx1cyJ9.AAAA')).ok).toBe(false);
  });
  it('trial lasts 7 days', () => {
    const now = Date.now();
    expect(status({ trialStart: now - 2 * 864e5 }, now).plus).toBe(true);
    expect(status({ trialStart: now - 8 * 864e5 }, now).plus).toBe(false);
  });
  it.skipIf(!PEM || !existsSync(PEM))('accepts genuine keys and refuses expired or edited ones', async () => {
    const good = make('yearly'); expect((await verifyKey(good)).ok).toBe(true);
    expect((await verifyKey(make('days:-1'))).ok).toBe(false);
    const [h, b, s] = good.split('.'); const forged = [h, b.slice(0, -2) + (b.endsWith('A') ? 'B' : 'A') + b.slice(-1), s].join('.');
    expect((await verifyKey(forged)).ok).toBe(false);
  });
});
