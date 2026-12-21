// v10.85.0 · committee.mjs (committee-1.0) and committee-sweep.mjs (committee-sweep-1.0): the nominating committee's file, shared
// read-only with named administrators who confirm their email. The pastor (8 Dec 2026): "it will go into a very organized file for the
// pastor and administrators to see, mainly the nominating committee"; then "Yes, build a view link for administrators, but we also
// need to confirm with someone's email. They have to register." The email is confirmed ONLY by Terrain's sign-in (account.mjs: Firebase's
// ID token checked against Google's keys, email_verified, Terrain's own 30-day session); registration's sign-in proves nothing and is
// never accepted. Google's keys and Firebase are stood in (a key pair made here); no network. Every person and church is MADE UP.
// Written failing-first on v10.82.1 (the file did not exist).
import { createHmac, createHash, generateKeyPairSync, createSign } from 'node:crypto';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n);
  if (!ok) { console.log('    got:', String(JSON.stringify(g)).slice(0, 600)); console.log('    want:', String(JSON.stringify(e)).slice(0, 400)); fail++; } else pass++; };
const tick = () => new Promise(r => setImmediate(r));
function makeStore() {
  const m = new Map(); let n = 0;
  return { m,
    async get(k) { await tick(); const v = m.get(k); return v === undefined ? null : JSON.parse(v.data); },
    async getWithMetadata(k) { await tick(); const v = m.get(k); return v ? { data: JSON.parse(v.data), etag: v.etag, metadata: {} } : null; },
    async setJSON(k, val, o = {}) { await tick(); const cur = m.get(k);
      if (o.onlyIfNew && cur) return { modified: false };
      if (o.onlyIfMatch && (!cur || cur.etag !== o.onlyIfMatch)) return { modified: false };
      const etag = 'e' + (++n); m.set(k, { data: JSON.stringify(val), etag }); return { modified: true, etag }; },
    async delete(k) { await tick(); m.delete(k); },
    async list(o = {}) { await tick(); const p = (o && o.prefix) || ''; return { blobs: [...m.keys()].filter(k => k.startsWith(p)).sort().map(key => ({ key })) }; },
    peek(k) { const v = m.get(k); return v ? JSON.parse(v.data) : null; },
    keys(p = '') { return [...m.keys()].filter(k => k.startsWith(p)).sort(); } };
}
const S = makeStore(); globalThis.__terrainCommitteeStore = S;
const ACC = makeStore(); globalThis.__terrainAccountsStore = ACC;
let T = Date.parse('2026-12-08T22:00:00Z');
globalThis.__terrainCommitteeNow = () => T; globalThis.__terrainDigitalNow = () => T;
const REAL_NOW = Date.now; Date.now = () => T;
const SECRET = 'r'.repeat(40), PROJECT = 'terrain-sample', FBKEY = 'AIzaSyTestKey0000000000000000000000000';
for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH', 'TERRAIN_AI_PASS', 'TERRAIN_COMP_EMAILS', 'FIREBASE_WEB_API_KEY', 'FIREBASE_PROJECT_ID']) delete process.env[k];
process.env.TERRAIN_REG_SECRET = SECRET;
// Google's keys, stood in
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const JWK = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
function idToken(sub, email, over = {}) {
  const now = Math.floor(T / 1000);
  const p = { aud: PROJECT, iss: 'https://securetoken.google.com/' + PROJECT, sub, email, email_verified: true, iat: now - 10, auth_time: now - 10, exp: now + 3600, ...over };
  const body = b64({ alg: 'RS256', kid: 'k1', typ: 'JWT' }) + '.' + b64(p);
  return body + '.' + createSign('RSA-SHA256').update(body).sign(privateKey).toString('base64url');
}
const fetched = [];
globalThis.fetch = async u => { u = String(u); fetched.push(u);
  if (u.startsWith('https://www.googleapis.com/')) return { ok: true, status: 200, headers: { get: k => k === 'cache-control' ? 'public, max-age=3600' : null }, json: async () => ({ keys: [JWK] }) };
  throw new Error('unexpected fetch ' + u); };
const regTok = (id = 'SamSampleId1') => { const iat = Math.floor(T / 1000).toString(36);
  return `r1.${id}.${iat}.` + createHmac('sha256', SECRET).update(`terrain-reg|r1|${id}|${iat}`, 'utf8').digest('base64url').slice(0, 32); };
const logs = []; const REAL = { log: console.log, error: console.error, warn: console.warn };
const quiet = async f => { const cap = (...a) => logs.push(a.map(String).join(' ')); console.log = cap; console.error = cap; console.warn = cap; try { return await f(); } finally { Object.assign(console, REAL); } };

let ver = 0;
const load = async () => ({ M: await import(new URL('../netlify/functions/committee.mjs?v=' + (++ver), import.meta.url).href),
  A: await import(new URL('../netlify/functions/account.mjs?v=' + ver, import.meta.url).href),
  SW: await import(new URL('../netlify/functions/committee-sweep.mjs?v=' + ver, import.meta.url).href) });
let { M, A, SW } = await load();
const URLB = 'https://terrain.test/.netlify/functions/committee';
const post = (body, h = {}) => quiet(async () => { const r = await M.default(new Request(URLB, { method: 'POST', headers: { 'content-type': 'application/json', ...h },
  body: typeof body === 'string' ? body : JSON.stringify(body) }), { ip: '198.51.100.20' }); return { s: r.status, j: await r.json(), h: r.headers }; });
const get = () => quiet(async () => { const r = await M.default(new Request(URLB), {}); return { s: r.status, j: await r.json() }; });
const signIn = async (sub, email, over) => quiet(async () => { const r = await A.default(new Request('https://terrain.test/.netlify/functions/account', { method: 'POST',
  headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'session', idToken: idToken(sub, email, over) }) }), { ip: '198.51.100.21' }); return { s: r.status, j: await r.json() }; });

// the file the pastor's device makes (its shape: gfCommitteeModel), made-up people
const FAM = [['word', 'Scripture and truth'], ['people', 'Walking with people'], ['lead', 'Leading and organizing'], ['out', 'Reaching beyond the church'], ['hands', 'Hands and craft']].map(([k, t]) => ({ k, t }));
const MEM = (n, o = {}) => ({ n, m: false, g: ['Teaching', 'Shepherding', 'Mercy'], h: ['Children'], f: ['Wed evening'], k: ['Teachers or tutors'], l: 'Spanish', o: 1,
  sc: { word: 81, people: 74, lead: 40, out: 52, hands: 30 }, dt: '2026-12-01', ...o });
const FILE = { v: 1, lang: 'en', church: 'Sampleton SDA', date: '2026-12-08', took: 3, minors: 1, fams: FAM,
  offices: [{ t: 'Personal Bible studies', y: false, p: [{ n: 'Ana Sample', s: 'r', m: false, h: true, w: 'Teaching, Evangelism' }, { n: 'Ben Example', s: 'c', m: false, h: false, w: 'Teaching' }] },
    { t: 'Pathfinders', y: true, p: [{ n: 'Cara Demo', s: 'c', m: true, h: true, w: 'Shepherding' }] }],
  empty: ['Prison ministry'],
  members: [MEM('Ana Sample'), MEM('Ben Example', { h: [], o: 0 }), MEM('Cara Demo', { m: true, l: '', k: [], sc: { word: 60, people: 88, lead: null, out: 45, hands: 70 } })] };
const EMAILS = ['Chair.Person@Example.org ', 'clerk@example.org'];

console.log('\n-- the function and its door, sign-in off --');
let r = await get();
// v10.97.0 (stale, not a regression): committee-1.1 (the pastor, 20 Dec 2026: "the pastor will know that they actually wanna serve in those areas": y, w and sv in the file)
c('GET: its name, and sign-in is not on (no Firebase settings)', [r.s, r.j], [200, { ok: true, fn: 'committee-1.1', auth: false }]);
r = await post({ op: 'put', emails: EMAILS, file: FILE }, { 'x-terrain-reg': regTok() });
c('a share needs sign-in turned on first: 503 auth-off, nothing kept', [r.s, r.j.code, S.keys('l/').length], [503, 'auth-off', 0]);

process.env.FIREBASE_WEB_API_KEY = FBKEY; process.env.FIREBASE_PROJECT_ID = PROJECT;
({ M, A, SW } = await load());
r = await get();
c('GET: sign-in on once Firebase is set up', r.j, { ok: true, fn: 'committee-1.1', auth: true });

console.log('\n-- the pastor shares --');
r = await post({ op: 'put', emails: EMAILS, file: FILE });
c('a new link needs his registration', [r.s, r.j.code], [401, 'noreg']);
for (const [why, b] of [
  ['no emails', { emails: [], file: FILE }],
  ['an email that is not one', { emails: ['not-an-email'], file: FILE }],
  ['more than 12 people', { emails: Array.from({ length: 13 }, (_, i) => `p${i}@example.org`), file: FILE }],
  ['no file', { emails: EMAILS }],
  ['a file of another shape', { emails: EMAILS, file: { ...FILE, v: 2 } }],
  ['a member without a name', { emails: EMAILS, file: { ...FILE, members: [{ ...MEM(''), n: '  ' }] } }],
  ['a score that is not one', { emails: EMAILS, file: { ...FILE, members: [MEM('X', { sc: { word: 900 } })] } }],
  ['four top gifts', { emails: EMAILS, file: { ...FILE, members: [MEM('X', { g: ['a', 'b', 'c', 'd'] })] } }],
  ['a person in an office who is neither ready nor could', { emails: EMAILS, file: { ...FILE, offices: [{ t: 'X', y: false, p: [{ n: 'Y', s: 'z', m: false, h: false, w: '' }] }] } }],
  ['more than 3,000 members', { emails: EMAILS, file: { ...FILE, members: Array.from({ length: 3001 }, (_, i) => MEM('M' + i)) } }]]) {
  r = await post({ op: 'put', ...b }, { 'x-terrain-reg': regTok() }); c(`refused: ${why}`, [r.s, r.j.code], [400, 'bad']); }
r = await post('{nope', { 'x-terrain-reg': regTok() }); c('refused: not JSON', [r.s, r.j.code], [400, 'bad']);
c('…nothing was kept', S.keys('l/').length, 0);
const LONG = { ...FILE, church: '<b>Sampleton</b> SDA', members: [MEM('<script>x</script>Ana Sample'), ...FILE.members.slice(1)] };
r = await post({ op: 'put', emails: EMAILS, file: LONG, lang: 'en' }, { 'x-terrain-reg': regTok() });
c('made: an id, his key and the link\'s read token, given once', [r.s, r.j.ok, /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/.test(r.j.id), /^[A-Za-z0-9_-]{43}$/.test(r.j.key), /^[A-Za-z0-9_-]{32}$/.test(r.j.rtok)], [200, true, true, true, true]);
const ID = r.j.id, KEY = r.j.key, RTOK = r.j.rtok;
c('access for 120 days ("for this nominating season")', r.j.expires, T + 120 * 864e5);
c('each person\'s state, in his order: not opened yet', r.j.people, [{ at: null }, { at: null }]);
const rec = S.peek('l/' + ID), raw = JSON.stringify([...S.m.entries()]);
c('the store keeps hashes of the key and the read token, never them', [rec.keyHash === createHash('sha256').update(KEY).digest('hex'), raw.includes(KEY), raw.includes(RTOK)], [true, false, false]);
c('…and the emails only as keyed hashes (lowercased, trimmed), never the address', [raw.toLowerCase().includes('chair.person@example.org'), raw.includes('clerk@'), rec.people.length, rec.people.every(p => /^[0-9a-f]{64}$/.test(p.h))], [false, false, 2, true]);
c('the file kept as plain words (no markup)', [rec.file.church, rec.file.members[0].n], ['Sampleton SDA', 'x Ana Sample']);
c('nothing logged but codes (no name, no email)', logs.every(l => !/Sample|Example|example\.org|Chair/i.test(l)), true);

console.log('\n-- an administrator opens the link --');
const open = (h = {}, b = {}) => post({ op: 'open', id: ID, rtok: RTOK, ...b }, h);
r = await open({ 'x-terrain-session': 'x' });
c('must be registered first', [r.s, r.j.code, 'file' in r.j], [401, 'noreg', false]);
r = await open({ 'x-terrain-reg': regTok('ChairPerson1') });
c('registered but not signed in: confirm the email (401 signin), nothing of the file', [r.s, r.j.code, Object.keys(r.j).sort()], [401, 'signin', ['code', 'ok']]);
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': 's1.bogus.zz.' + 'a'.repeat(43) });
c('a made-up session is refused the same', [r.s, r.j.code], [401, 'signin']);
// registration's sign-in is never proof: a registration token alone, with the chair's email in the body, opens nothing
r = await open({ 'x-terrain-reg': regTok('ChairPerson1') }, { email: 'chair.person@example.org' });
c('an email typed in (registration\'s way) proves nothing', [r.s, r.j.code, 'file' in r.j], [401, 'signin', false]);
let si = await signIn('uidChair0001', 'chair.person@example.org', { email_verified: false });
c('Firebase sign-in with an unconfirmed email gets no session', [si.s, !!si.j.session], [401, false]);
si = await signIn('uidChair0001', 'Chair.Person@example.org');
c('Firebase sign-in, email confirmed: Terrain\'s session', [si.s, typeof si.j.session], [200, 'string']);
const CHAIR = si.j.session;
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': CHAIR });
c('the confirmed email is on his list: the file, read-only', [r.s, r.j.ok, r.j.file.church, r.j.file.members.map(m => m.n), r.j.file.offices[0].t], [200, true, 'Sampleton SDA', ['x Ana Sample', 'Ben Example', 'Cara Demo'], 'Personal Bible studies']);
c('…with when it was updated and when access ends; never the list of people or emails', [typeof r.j.at, r.j.expires, 'people' in r.j, JSON.stringify(r.j).includes('clerk')], ['number', T + 120 * 864e5, false, false]);
r = await post({ op: 'status', id: ID, key: KEY });
c('the pastor sees who has confirmed, and when', r.j.people, [{ at: T }, { at: null }]);
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': CHAIR }, { rtok: 'A'.repeat(32) });
c('a wrong read token: as if no link (404 gone)', [r.s, r.j.code], [404, 'gone']);

console.log('\n-- another email is refused, and learns nothing --');
si = await signIn('uidOther0001', 'someone.else@example.org');
const OTHER = si.j.session;
r = await open({ 'x-terrain-reg': regTok('SomeoneElse1'), 'x-terrain-session': OTHER });
c('403 not-listed, with only their own email to tell them whom to ask', [r.s, r.j, ], [403, { ok: false, code: 'not-listed', email: 'someone.else@example.org' }]);
c('…not the church, not a count, not a member', /Sampleton|Ana|Ben|Cara|people|took|members/.test(JSON.stringify(r.j)), false);
for (let i = 0; i < 12; i++) r = await open({ 'x-terrain-reg': regTok('SomeoneElse1'), 'x-terrain-session': OTHER });
c('tries again and again: held back (429 busy)', [r.s, r.j.code], [429, 'busy']);

console.log('\n-- the pastor changes the list, updates the file, renews, stops --');
r = await post({ op: 'put', id: ID, key: 'k'.repeat(43), emails: EMAILS });
c('the wrong key changes nothing', [r.s, r.j.code], [403, 'bad-key']);
r = await post({ op: 'put', id: ID, key: KEY, emails: ['clerk@example.org'] });
c('a person removed', [r.s, r.j.people], [200, [{ at: null }]]);
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': CHAIR });
c('…loses access at once', [r.s, r.j.code], [403, 'not-listed']);
r = await post({ op: 'put', id: ID, key: KEY, emails: ['chair.person@example.org', 'clerk@example.org'] });
c('added again: a new person starts "not opened yet"', r.j.people, [{ at: null }, { at: null }]);
const F2 = { ...FILE, took: 4, members: [...FILE.members, MEM('Dan Placeholder')] };
T += 3600e3;
r = await post({ op: 'put', id: ID, key: KEY, file: F2 });
c('"Update the shared file": the new file, the people kept', [r.s, r.j.people.length], [200, 2]);
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': CHAIR });
c('…the administrator sees the new one', [r.j.file.took, r.j.file.members.length, r.j.at], [4, 4, T]);
T += 120 * 864e5;
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': (await signIn('uidChair0001', 'chair.person@example.org')).j.session });
c('after 120 days: gone (404)', [r.s, r.j.code], [404, 'gone']);
T -= 120 * 864e5;
r = await post({ op: 'put', id: ID, key: KEY, renew: true });
c('renewed: 120 days from today', r.j.expires, T + 120 * 864e5);
r = await post({ op: 'stop', id: ID, key: KEY });
c('Stop sharing', [r.s, r.j.ok, S.peek('l/' + ID)], [200, true, null]);
r = await open({ 'x-terrain-reg': regTok('ChairPerson1'), 'x-terrain-session': CHAIR });
c('…the link dies (404 gone)', [r.s, r.j.code], [404, 'gone']);

console.log('\n-- limits --');
let made = 0; for (let i = 0; i < 7; i++) { r = await post({ op: 'put', emails: ['clerk@example.org'], file: FILE }, { 'x-terrain-reg': regTok('ManyLinks001') }); if (r.s === 200) made++; }
c('five new links a registration a day', [made, r.s, r.j.code], [5, 429, 'busy']);
const L1 = (await post({ op: 'put', emails: ['clerk@example.org'], file: FILE }, { 'x-terrain-reg': regTok('OneLink00001') })).j;
let n = 0; for (let i = 0; i < 62; i++) { r = await post({ op: 'put', id: L1.id, key: L1.key, file: FILE }); if (r.s === 200) n++; }
c('sixty updates a link an hour', [n, r.s, r.j.code], [60, 429, 'busy']);

console.log('\n-- once payments are on, the full version makes a link --');
process.env.TERRAIN_BILLING = 'on'; process.env.STRIPE_SECRET_KEY = 'sk_test_abc123'; process.env.STRIPE_PRICE_YEAR = 'price_y'; process.env.STRIPE_PRICE_MONTH = 'price_m';
({ M, A, SW } = await load());
r = await post({ op: 'put', emails: ['clerk@example.org'], file: FILE }, { 'x-terrain-reg': regTok('NoPlan000001') });
c('no plan: 402 plan', [r.s, r.j.code], [402, 'plan']);
for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH']) delete process.env[k];
({ M, A, SW } = await load());

console.log('\n-- the sweep --');
const L2 = (await post({ op: 'put', emails: ['clerk@example.org'], file: FILE }, { 'x-terrain-reg': regTok('SweepMe00001') })).j;
T += 121 * 864e5;
const sw = await quiet(() => SW.sweep(S, T));
c('a link past its 120 days goes; the counters of earlier days go', [S.peek('l/' + L2.id), sw.links >= 1, S.keys('k/').length, S.keys('p/').length], [null, true, 0, 0]);
c('the network was asked only for Google\'s keys (stood in)', fetched.every(u => u.startsWith('https://www.googleapis.com/')), true);

Date.now = REAL_NOW;
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
