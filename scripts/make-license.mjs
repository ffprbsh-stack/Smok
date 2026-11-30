#!/usr/bin/env node
// Create a Breavo Plus license key.
// Usage: node scripts/make-license.mjs --key path/to/breavo-license-private-key.pem --name "Ram Sharma" --plan yearly
//   --plan monthly | yearly | lifetime | days:N        (default: yearly)
// Keep the private key secret. Never commit it to the repository.
import { readFileSync } from 'node:fs';
import { createPrivateKey, sign, randomBytes } from 'node:crypto';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? [...acc, [a.slice(2), arr[i + 1]]] : acc), []));
const keyPath = args.key || process.env.BREAVO_LICENSE_KEY;
if (!keyPath) { console.error('Missing --key path to the private key (.pem)'); process.exit(1); }
const plan = args.plan || 'yearly';
const DAY = 86400e3; const now = Date.now();
const expires = plan === 'lifetime' ? 0 : plan === 'monthly' ? now + 31 * DAY : plan === 'yearly' ? now + 366 * DAY : plan.startsWith('days:') ? now + Number(plan.slice(5)) * DAY : NaN;
if (Number.isNaN(expires)) { console.error('Unknown --plan'); process.exit(1); }
const payload = { p: 'plus', pl: plan, n: args.name || '', e: expires, i: now, k: randomBytes(6).toString('hex') };
const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
const sig = sign(null, Buffer.from(body), createPrivateKey(readFileSync(keyPath))).toString('base64url');
console.log(`BRV1.${body}.${sig}`);
console.error(`\n${plan} key for ${payload.n || '(no name)'}${expires ? ', expires ' + new Date(expires).toDateString() : ', never expires'}`);
