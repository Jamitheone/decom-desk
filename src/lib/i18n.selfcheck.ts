// Both languages carry the same keys, every {placeholder} matches, no em or en dashes.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./i18n.tsx', import.meta.url), 'utf8');
const block = (name: string) => src.split(`const ${name}`)[1].split('\n};')[0];
const keys = (b: string) => [...b.matchAll(/(\w+): '/g)].map((m) => m[1]);
const en = block('en: Record<keyof typeof es, string> = {'), es = block('es = {');
const ke = keys(en), ks = keys(es);
if (ke.sort().join() !== ks.sort().join()) throw new Error('key mismatch ' + ke.filter((k) => !ks.includes(k)) + ks.filter((k) => !ke.includes(k)));
if (/[–—]/.test(src)) throw new Error('dash');
const ph = (b: string) => [...b.matchAll(/(\w+): '([^']*)'/g)].map((m) => m[1] + ':' + [...m[2].matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort());
if (ph(en).sort().join() !== ph(es).sort().join()) throw new Error('placeholder mismatch');
console.log('i18n selfcheck ok', ke.length, 'keys');
