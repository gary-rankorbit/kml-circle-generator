// Builds the password-protected index.html from src/app.html.
//
// Usage:
//   KML_PASSWORD='your-password' node build.mjs
//
// The app is encrypted with AES-256-GCM using a key derived from the password
// (PBKDF2-SHA256, 600,000 iterations). Without the password the page content
// cannot be read, even by viewing the source. Changing the password logs out
// everyone who chose "Remember on this device".
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const password = process.env.KML_PASSWORD;
if (!password) {
  console.error("Set the password first, e.g.  KML_PASSWORD='your-password' node build.mjs");
  process.exit(1);
}
if (password.length < 10) console.warn('Warning: use at least 10 characters for a strong password.');

const ITER = 600000;
const app = readFileSync(new URL('./src/app.html', import.meta.url), 'utf8');
const lock = readFileSync(new URL('./src/lock.html', import.meta.url), 'utf8');

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const km = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  km, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(app));

const b64 = (u) => Buffer.from(u).toString('base64');
const payload = JSON.stringify({ s: b64(salt), i: b64(iv), c: b64(new Uint8Array(ct)), n: ITER });
if (!lock.includes('/*PAYLOAD*/null')) throw new Error('Placeholder missing in src/lock.html');
writeFileSync(new URL('./index.html', import.meta.url), lock.replace('/*PAYLOAD*/null', () => payload));
console.log('index.html built (' + Math.round(payload.length / 1024) + ' KB encrypted payload).');
