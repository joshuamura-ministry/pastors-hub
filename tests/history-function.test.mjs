// v10.94.0 · the history of the place: advise.mjs advise-2.10 modes 'history' / 'history-status', the background worker advise-history.mjs
// (history-1.1) and the daily sweep, against an injected in-memory Netlify Blobs store and a stubbed fetch. No real storage, no network, no
// credit spent. The pastor (19 Dec 2026): "I'd like to add a section about the history of that specific area … war history … signing
// history … Adventist history … things that took place in that area that have affected the community". Written failing-first on v10.93.0.
import { createHash } from 'node:crypto';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n); if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 500)); console.log('    want:', JSON.stringify(e).slice(0, 500)); fail++; } else pass++; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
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
    async list({ prefix = '' } = {}) { await tick(); return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; },
    peek(k) { const v = m.get(k); return v ? JSON.parse(v.data) : null; },
    poke(k, val) { m.set(k, { data: JSON.stringify(val), etag: 'e' + (++n) }); },
    keys(p = '') { return [...m.keys()].filter(k => k.startsWith(p)).sort(); } };
}
let S = globalThis.__terrainHistoryStore = makeStore();
const KEYV = 'sk-ant-test-key-0000000000000000000000000000000000', PASSV = 'open-sesame-history';
let wakes = [], api = [], script = [], wakeStatus = 202;
globalThis.fetch = async (u, o) => {
  u = String(u);
  if (/\/\.netlify\/functions\/advise-history$/.test(u)) { wakes.push({ url: u, body: JSON.parse(o.body) }); return { status: wakeStatus, ok: wakeStatus < 300, json: async () => ({}) }; }
  if (/api\.anthropic\.com/.test(u)) {
    api.push(JSON.parse(o.body)); const next = script.shift();
    if (!next) return { ok: false, status: 500, json: async () => ({ error: { message: 'no script' } }) };
    if (next.status && next.status !== 200) return { ok: false, status: next.status, json: async () => next.data || {} };
    return { ok: true, status: 200, json: async () => next };
  }
  throw new Error('unexpected fetch ' + u);
};
const logs = [], REAL = { log: console.log, error: console.error, warn: console.warn };
const cap = (...a) => logs.push(a.map(String).join(' '));
const quiet = async f => { console.log = cap; console.error = cap; console.warn = cap; try { return await f(); } finally { Object.assign(console, REAL); } };
let ver = 0;
async function advise(env) {
  for (const k of ['ANTHROPIC_API_KEY', 'TERRAIN_AI_PASS', 'TERRAIN_REG_SECRET', 'HISTORY_DAY_MAX']) delete process.env[k];
  Object.assign(process.env, env);
  return (await import(new URL('../netlify/functions/advise.mjs?v=' + (++ver), import.meta.url).href)).default;
}
const ON = { ANTHROPIC_API_KEY: KEYV, TERRAIN_AI_PASS: PASSV };
const dev = n => ('dev' + String(n).padStart(4, '0') + 'AAAAAAAAAAAAAAAAAAAA').slice(0, 22);
const PLACE = { town: 'Warminster township', county: 'Bucks County', state: 'PA' };
const ask = async (fn, o = {}) => { const r = await quiet(() => fn(new Request('https://terrain.church/.netlify/functions/advise', { method: 'POST',
  headers: { 'content-type': 'application/json', 'x-terrain-pass': o.pass === undefined ? PASSV : o.pass }, body: JSON.stringify(o.body || { mode: 'history', lang: o.lang || 'en', device: o.device || dev(1), fresh: !!o.fresh, place: o.place || PLACE, ...(o.extra || {}) }) }), { ip: o.ip || '203.0.113.9' }));
  return { status: r.status, ...(await r.json()) }; };
const status = (fn, r) => ask(fn, { body: { mode: 'history-status', job: r.job, key: r.key } });
const U1 = 'https://www.hmdb.org/m.asp?m=1', U2 = 'https://explorepahistory.com/hmarker.php?markerId=1-A-2C', U3 = 'https://bucks.example.org/history';
const item = (o = {}) => ({ kind: 'war', year: '1778', title: 'The Battle of Crooked Billet', what: 'British troops surprised the Pennsylvania militia camped near the tavern at dawn.', left: 'A monument stands in the town today.', where: 'Hatboro', near: 'town', sources: [U1], ...o });
const GOOD = [item(), item({ kind: 'signing', year: '1737', title: 'The Walking Purchase', what: 'The walk that took the Lenape’s land began near the meetinghouse in Wrightstown.', where: 'Wrightstown', near: 'county', sources: [U2] }),
  item({ kind: 'adventist', year: '1926', title: 'The first Adventist church here', what: 'The Adventist company was organized as a church in a member’s home that year.', near: 'town', sources: [U3] })];
const answer = (items, urls = [U1, U2, U3]) => ({ stop_reason: 'tool_use', usage: { input_tokens: 9, output_tokens: 5, server_tool_use: { web_search_requests: 3, web_fetch_requests: 1 } },
  content: [{ type: 'web_search_tool_result', tool_use_id: 's1', content: urls.map(url => ({ type: 'web_search_result', url, title: 'x', encrypted_content: 'zz' })) }, { type: 'tool_use', name: 'record_history', input: { items } }] });

let W = null; try { W = await import(new URL('../netlify/functions/advise-history.mjs', import.meta.url).href); } catch { /* not built yet */ }
const SW = await import(new URL('../netlify/functions/needs-sweep.mjs', import.meta.url).href);
c('the worker is there, and it is a background function', [!!W, W && W.config], [true, { background: true }]);
if (!W) done();

console.log('-- GET says whether it is on: a key AND a passphrase, HISTORY_DAY_MAX not 0 --');
const get = async env => { const g = await (await (await advise(env))(new Request('https://x/a', { method: 'GET' }))).json(); return [g.fn, g.history, g.historyFn]; };
c('both set', await get(ON), ['advise-2.10', true, 'history-1.1']);
c('no passphrase · HISTORY_DAY_MAX=0', [(await get({ ANTHROPIC_API_KEY: KEYV }))[1], (await get({ ...ON, HISTORY_DAY_MAX: '0' }))[1]], [false, false]);

console.log('-- asking: the lock, the names of the place only --');
let fn = await advise(ON);
c('a device that is not unlocked: locked, nothing counted', [(await ask(fn, { pass: '' })).code, S.keys().length], ['locked', 0]);
c('a bad device · no town · no such state', [(await ask(fn, { device: 'x' })).field, (await ask(fn, { place: { ...PLACE, town: '' } })).field, (await ask(fn, { place: { ...PLACE, state: 'ZZ' } })).field], ['device', 'place.town', 'place.state']);
let r = await ask(fn, { extra: { church: 'Sampleton SDA', address: '118 Bristol Rd', pastor: 'Alex Rivera' } });
c('202 with a job and its key', [r.status, /^[A-Za-z0-9_-]{22}$/.test(r.job), /^[A-Za-z0-9_-]{43}$/.test(r.key)], [202, true, true]);
let rec = S.peek('j/' + r.job);
c('kept for the study: the town, the county and the state, nothing else of what was sent', [rec.input, /Sampleton|Bristol|Rivera/.test(JSON.stringify(rec))], [{ lang: 'en', place: { ...PLACE, stateName: 'Pennsylvania' } }, false]);
c('the key is kept as a hash only; the worker is woken with its own token', [rec.keyHash === createHash('sha256').update(r.key).digest('hex'), JSON.stringify(rec).includes(r.key), wakes.length, wakes[0].body.job === r.job], [true, false, 1, true]);
c('queued; a wrong key is refused', [(await status(fn, r)).status, (await ask(fn, { body: { mode: 'history-status', job: r.job, key: 'K'.repeat(43) } })).code], ['queued', 'bad-key']);

console.log('-- the study --');
script = [answer([...GOOD, item({ title: 'No page says it', sources: ['https://made-up.example.org/x'] }), item({ title: 'No year', year: 'long ago' }), item({ title: 'A year to come', year: '2999' }),
  item({ title: 'Markup <b>here</b>' }), item({ title: 'An address inside', what: 'See https://a.example.org/b for the whole of it.' }), item({ title: 'A kind not known', kind: 'politics' }), item({ title: 'THE BATTLE OF CROOKED BILLET' })])];
c('a wrong worker token does nothing', [await quiet(() => W.runJob(r.job, 'W'.repeat(43))), S.peek('j/' + r.job).status], ['skip', 'queued']);
c('the job is done', await quiet(() => W.runJob(r.job, wakes[0].body.worker)), 'done');
const sent = JSON.stringify(api[0]);
c('asked with the names of the place; web search and fetch, and one strict record', [/town: Warminster township · county: Bucks County · state: Pennsylvania/.test(sent), api[0].tools.map(t => t.name), api[0].tools[2].strict], [true, ['web_search', 'web_fetch', 'record_history'], true]);
c('his three are named first: war, signings, Adventist history', ['war', 'signing', 'adventist'].every((k, i) => W.HISTORY_KINDS[i] === k), true);
r = { ...r, ...(await status(fn, r)) };
c('the three that stand came back, each with its year and its page', r.items.map(x => [x.kind, x.y, x.src[0].host]), [['war', 1778, 'hmdb.org'], ['signing', 1737, 'explorepahistory.com'], ['adventist', 1926, 'bucks.example.org']]);
c('nothing without a page the search returned, a true year or clean words; no thing twice', r.items.length, 3);
c('the log has counts only', logs.some(l => /Crooked|Warminster|hmdb/.test(l)), false);

console.log('-- kept a year, for every pastor of the place --');
api = []; wakes = [];
const k = await ask(fn, { device: dev(2), pass: '' });
c('another device, not unlocked: the kept history at once, nothing studied', [k.status, k.cached, k.items.length, wakes.length], [200, true, 3, 0]);
c('in Spanish it is a study of its own: locked without the passphrase', (await ask(fn, { lang: 'es', pass: '' })).code, 'locked');
const ck = S.keys('h/')[0], kept = S.peek(ck);
S.poke(ck, { ...kept, at: Date.now() - 364 * 864e5 }); const a = (await ask(fn, { pass: '' })).cached; S.poke(ck, { ...kept, at: Date.now() - 366 * 864e5 });
c('given again until a year has passed', [a, (await ask(fn, { pass: '' })).code], [true, 'locked']);

console.log('-- too little found, a refusal, a wake-up that fails: the try is given back --');
const cnt = () => { const d = S.keys('c/dev/').map(x => S.peek(x)); return d.map(x => x && (x.n ?? x.count ?? x)); };
S = globalThis.__terrainHistoryStore = makeStore(); wakes = [];
r = await ask(fn, { device: dev(3) }); script = [answer([GOOD[0]])];
await quiet(() => W.runJob(r.job, wakes[0].body.worker));
c('one thing is not a history: no-result, nothing kept', [(await status(fn, r)).code, S.keys('h/').length], ['no-result', 0]);
const after = JSON.stringify(cnt()); r = await ask(fn, { device: dev(3) }); script = [{ stop_reason: 'refusal', content: [], usage: {} }]; await quiet(() => W.runJob(r.job, wakes[1].body.worker));
c('a refusal is said as one, and the device’s count is as it was', [(await status(fn, r)).code, JSON.stringify(cnt()) === after], ['refusal', true]);
wakeStatus = 500; c('the worker cannot be woken: unavailable', (await ask(fn, { device: dev(4) })).code, 'unavailable'); wakeStatus = 202;
let codes = []; for (let i = 0; i < 9; i++) codes.push((await ask(fn, { device: dev(5), ip: '198.51.100.' + i })).code || 'ok');
c('eight studies a device a day, then limit-device', [codes.filter(x => x === 'ok').length, codes[8]], [8, 'limit-device']);

console.log('-- the daily sweep --');
const T0 = Date.now(), DAY = 864e5, h32 = 'a'.repeat(32), job = 'J'.repeat(22), X = makeStore();
X.poke('h/' + h32 + '/en', { at: T0 - 366 * DAY, items: [] }); X.poke('h/' + h32 + '/es', { at: T0 - 300 * DAY, items: [] }); X.poke('n/' + h32 + '/en', { at: T0 - 61 * DAY }); X.poke('j/' + job, { created: T0 - 8 * DAY });
await SW.sweep(X, T0, Date.now());
c('a history goes after a year (a needs list after 60 days, a job after 7)', X.keys(), ['h/' + h32 + '/es']);
done();
