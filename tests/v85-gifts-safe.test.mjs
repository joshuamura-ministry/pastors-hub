// v10.85.0 · gifts.mjs (gifts-1.5): a whole church takes Spiritual Gifts together, and nobody is refused for long or lost. The pastor
// (8 Dec 2026): "if a church fills in all the Spiritual Gifts, that they will actually be saved correctly and people won't be lost
// anywhere". The check (v97/GIFTS-SAVE-CHECK.md) found a church of 300 refused a third of its members in an hour (200 an hour from one
// address and 200 an hour a link), told "wait a few minutes" for an hour's wait, and members finishing at the same moment refused with
// "busy". Here: 600 an hour from one address and 600 a link (a church of 500 on one Wi-Fi, with room), the refusal says when to try
// again, one counter per address and hour (no single record every church writes), and patient retries. Against an in-memory Blobs
// store; no network. Made-up members only. Written failing-first on v10.82.1.
import { createHash } from 'node:crypto';
delete process.env.TERRAIN_CODES; delete process.env.TERRAIN_REQUIRE_CODE; delete process.env.RESEND_API_KEY; delete process.env.GIFTS_FROM;
delete process.env.TERRAIN_REG_SECRET; delete process.env.TERRAIN_BILLING;
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n);
  if (!ok) { console.log('    got:', String(JSON.stringify(g)).slice(0, 400)); console.log('    want:', String(JSON.stringify(e)).slice(0, 300)); fail++; } else pass++; };
const tick = () => new Promise(r => setImmediate(r));
// lose: a key whose conditional writes always lose the race (a store too busy to ever agree); lat: each read and write takes 2 to
// 2+lat ms, as Netlify Blobs takes tens of ms, so writers really race
function makeStore({ lose = null, lat = 0 } = {}) {
  const m = new Map(); let n = 0;
  const tick = () => lat ? new Promise(r => setTimeout(r, 2 + Math.floor(Math.random() * lat))) : new Promise(r => setImmediate(r));
  const s = { m,
    async get(k) { await tick(); const v = m.get(k); return v === undefined ? null : JSON.parse(v.data); },
    async getWithMetadata(k) { await tick(); const v = m.get(k); return v ? { data: JSON.parse(v.data), etag: v.etag, metadata: {} } : null; },
    async setJSON(k, val, o = {}) { await tick(); const cur = m.get(k);
      if (lose && lose(k) && (o.onlyIfMatch || o.onlyIfNew)) return { modified: false };
      if (o.onlyIfNew && cur) return { modified: false };
      if (o.onlyIfMatch && (!cur || cur.etag !== o.onlyIfMatch)) return { modified: false };
      const etag = 'e' + (++n); m.set(k, { data: JSON.stringify(val), etag }); return { modified: true, etag }; },
    async delete(k) { await tick(); m.delete(k); },
    async list({ prefix = '' } = {}) { await tick(); return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; },
    peek(k) { const v = m.get(k); return v ? JSON.parse(v.data) : null; },
    poke(k, val) { m.set(k, { data: JSON.stringify(val), etag: 'e' + (++n) }); },
    keys(p = '') { return [...m.keys()].filter(k => k.startsWith(p)).sort(); } };
  return s;
}
let S = makeStore(); globalThis.__terrainGiftsStore = S;
globalThis.fetch = async () => { throw new Error('no network in tests'); };
// The clock: 21:05 UTC on 8 Dec 2026, moved by the test.
const REAL_NOW = Date.now; let T = Date.parse('2026-12-08T21:05:00Z'); Date.now = () => T;
const mod = await import(new URL('../netlify/functions/gifts.mjs', import.meta.url).href);
const SW = await import(new URL('../netlify/functions/gifts-sweep.mjs', import.meta.url).href);
const URL0 = 'https://x/.netlify/functions/gifts';
const logs = []; const REAL = { log: console.log, error: console.error };
async function post(body, ip) {
  console.error = (...a) => logs.push(a.join(' '));
  try { const r = await mod.default(new Request(URL0, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), ip ? { ip } : {});
    return { s: r.status, j: await r.json() }; } finally { console.error = REAL.error; }
}
const code = n => 'TG1-' + Buffer.from(JSON.stringify({ v: 4, name: 'Sample Member ' + n, chars: '3'.repeat(105) })).toString('base64url');
const camp = async () => (await post({ op: 'id', church: 'Sampleton SDA' }, '192.0.2.50')).j;
const WIFI = '203.0.113.9';

console.log('-- the version --');
let r = await post({ op: 'status' });
// v10.97.0 (stale, not a regression): gifts-1.6 (the pastor, 20 Dec 2026: "the pastor will know that they actually wanna serve in those areas": op wants, `wants` on submit, update, list and get)
c('gifts-1.6', [r.s, r.j.fn], [200, 'gifts-1.6']);

console.log('\n-- a church of 600 on one Wi-Fi, in one hour, through one link --');
let A = await camp();
const got = [];
for (let i = 0; i < 600; i++) { const x = await post({ op: 'submit', pub: A.pub, code: code(i), name: 'Sample Member ' + i, minor: false }, WIFI); got.push(x.s); T += 4000; }
c('all 600 kept (was 200: the 201st member was refused)', [got.filter(s => s === 200).length, S.keys('r/' + A.pub + '/').length], [600, 600]);
T = Date.parse('2026-12-08T21:59:00Z');
r = await post({ op: 'submit', pub: A.pub, code: code(600), name: 'Sample Member 600', minor: false }, WIFI);
c('the 601st from that Wi-Fi in that hour: 429 slow-down', [r.s, r.j.error], [429, 'slow-down']);
c('…and the refusal says when to try again: at the turn of the hour, in seconds (60 at 21:59)', [typeof r.j.retry, r.j.retry > 0 && r.j.retry <= 3600, r.j.retry], ['number', true, 60]);
c('the address is counted by itself, a key an address and hour, never the address itself',
  [S.keys('g/ip/').length, S.keys('g/ip/').every(k => /^g\/ip\/2026-12-08T21\/[A-Za-z0-9_-]{22}$/.test(k)), JSON.stringify([...S.m.entries()]).includes(WIFI), S.peek('g/ip')], [1, true, false, null]);
const tag = S.keys('g/ip/')[0];
c('…its count: 600 (a refusal is not counted)', (S.peek(tag) || {}).n, 600);

console.log('\n-- a church on 600 phones\' own networks: the link\'s own hour --');
S = makeStore(); globalThis.__terrainGiftsStore = S; T = Date.parse('2026-12-08T22:10:00Z');
A = await camp();
let ok = 0;
for (let i = 0; i < 600; i++) { const x = await post({ op: 'submit', pub: A.pub, code: code(i), name: 'Sample Member ' + i, minor: false }, '198.18.' + Math.floor(i / 250) + '.' + (i % 250 + 1)); if (x.s === 200) ok++; }
c('600 an hour a link (was 200)', ok, 600);
r = await post({ op: 'submit', pub: A.pub, code: code(601), name: 'Sample Member 601', minor: false }, '198.19.0.1');
c('the 601st: 429 slow-down with the seconds to the next hour', [r.s, r.j.error, r.j.retry], [429, 'slow-down', 3000]);
c('another link of another church is not held back', (await post({ op: 'submit', pub: (await camp()).pub, code: code(1), name: 'Sample Other', minor: false }, '198.19.0.1')).s, 200);
T = Date.parse('2026-12-08T23:00:30Z');
c('the next hour takes them again', (await post({ op: 'submit', pub: A.pub, code: code(602), name: 'Sample Member 602', minor: false }, '198.19.0.2')).s, 200);
{ const cp = S.peek('c/' + A.pub); cp.subs = { ...cp.subs, d: 1000 }; S.poke('c/' + A.pub, cp); }
r = await post({ op: 'submit', pub: A.pub, code: code(603), name: 'Sample Member 603', minor: false }, '198.19.0.3');
c('1,000 a day a link, kept: the refusal names the seconds to the next UTC day', [r.s, r.j.error, r.j.retry], [429, 'slow-down', 3570]);
c('3,000 results a link, kept (MAX_RESULTS unchanged)', /const MAX_RESULTS = 3000;/.test((await import('node:fs')).readFileSync(new URL('../netlify/functions/gifts.mjs', import.meta.url), 'utf8')), true);

console.log('\n-- members finishing at the same moment --');
S = makeStore({ lat: 12 }); globalThis.__terrainGiftsStore = S; T = Date.parse('2026-12-09T15:00:00Z');
A = await camp();
const burst = await Promise.all(Array.from({ length: 60 }, (_, i) => post({ op: 'submit', pub: A.pub, code: code(i), name: 'Sample Burst ' + i, minor: false }, WIFI)));
c('60 at once from one Wi-Fi: every one kept (none "busy")', [burst.filter(x => x.s === 200).length, burst.filter(x => x.s === 503).length, S.keys('r/' + A.pub + '/').length], [60, 0, 60]);
c('…counted exactly: 60 on the address, 60 on the link', [(S.peek(S.keys('g/ip/')[0] || 'none') || {}).n, (S.peek('c/' + A.pub).subs || {}).h], [60, 60]);
const burst2 = await Promise.all(Array.from({ length: 40 }, (_, i) => post({ op: 'submit', pub: A.pub, code: code(100 + i), name: 'Sample Wave ' + i, minor: false }, '198.51.100.' + (i + 1))));
c('40 more at once from 40 networks: every one kept', burst2.filter(x => x.s === 200).length, 40);

console.log('\n-- a store too busy to agree --');
S = makeStore(); globalThis.__terrainGiftsStore = S; A = await camp();
S = makeStore({ lose: k => k === 'c/' + A.pub }); for (const [k, v] of globalThis.__terrainGiftsStore.m) S.m.set(k, v); globalThis.__terrainGiftsStore = S;
const t0 = REAL_NOW();
r = await post({ op: 'submit', pub: A.pub, code: code(1), name: 'Sample Busy', minor: false }, WIFI);
c('503 busy, and it says when to try again (a few seconds)', [r.s, r.j.error, typeof r.j.retry, r.j.retry >= 5 && r.j.retry <= 60], [503, 'busy', 'number', true]);
c('…after patient tries (a pause between them, not all at once)', REAL_NOW() - t0 > 300, true);
c('…and nothing logged but the op', logs.every(l => !/Sample|203\.0/.test(l)), true);

console.log('\n-- the daily sweep tidies the address counters --');
S = makeStore(); globalThis.__terrainGiftsStore = S;
S.poke('g/ip/2026-12-07T10/' + 'a'.repeat(22), { n: 4 }); S.poke('g/ip/2026-12-09T15/' + 'b'.repeat(22), { n: 9 });
S.poke('g/ip', { hour: '2026-12-01T10', salt: 'x', to: { abc: 3 } });
T = Date.parse('2026-12-09T15:30:00Z');
const sw = await (await SW.default()).json();
c('yesterday\'s counters go, and the old shared one; today\'s stays', [S.keys('g/ip'), sw.ok], [['g/ip/2026-12-09T15/' + 'b'.repeat(22)], true]);

Date.now = REAL_NOW;
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
