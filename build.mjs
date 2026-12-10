// Builds the password-protected pages from the sources in src/.
//
// Usage:
//   KML_PASSWORD='your-password' node build.mjs
//
// Every page is encrypted with AES-256-GCM using one key derived from the
// password (PBKDF2-SHA256, 600,000 iterations). Without the password the page
// content cannot be read, even by viewing the source. All pages share the key,
// so unlocking one page unlocks the others. Changing the password logs out
// everyone who chose "Remember on this device".
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const PAGES = [
  ['src/home.html', 'index.html'],      // choose GEO Fencing or GEO Tagging
  ['src/fencing.html', 'fencing.html'], // GEO Fencing (multi circle KML / Excel)
  ['src/tagging.html', 'tagging.html'], // GEO Tagging (geo pins KML)
];

const password = process.env.KML_PASSWORD;
if (!password) {
  console.error("Set the password first, e.g.  KML_PASSWORD='your-password' node build.mjs");
  process.exit(1);
}
if (password.length < 10) console.warn('Warning: use at least 10 characters for a strong password.');

const ITER = 600000;
const read = (p) => readFileSync(new URL('./' + p, import.meta.url), 'utf8');
const lock = read('src/lock.html');
if (!lock.includes('/*PAYLOAD*/null')) throw new Error('Placeholder missing in src/lock.html');

const enc = new TextEncoder();
const b64 = (u) => Buffer.from(u).toString('base64');
const salt = crypto.getRandomValues(new Uint8Array(16));
const km = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  km, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);

for (const [src, out] of PAGES) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // fresh IV for every page
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(read(src)));
  const payload = JSON.stringify({ s: b64(salt), i: b64(iv), c: b64(new Uint8Array(ct)), n: ITER });
  writeFileSync(new URL('./' + out, import.meta.url), lock.replace('/*PAYLOAD*/null', () => payload));
  console.log(out.padEnd(13) + ' <- ' + src + ' (' + Math.round(payload.length / 1024) + ' KB)');
}
