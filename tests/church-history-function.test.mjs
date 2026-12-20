// v10.95.0 · the history of ONE church: advise.mjs advise-2.10 mode 'church-history', advise-history.mjs history-1.1 (record_church), against an injected
// in-memory Netlify Blobs store and a stubbed fetch (no storage, no network, no credit spent). The pastor (19 Dec 2026): "especially you know when it
// comes to churches maybe in the Church's section will be where you know the history of that church as much as possible will be written or
// revealed"; and of Local history, "even something that can spark conversation". Every church here is made up. Written failing-first on v10.94.0.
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
const CHURCH = { name: 'Grace Sample Baptist Church', trad: 'Baptist', addr: '12 Sample Street, Sampleton' };
const PLACE = { town: 'Warminster township', county: 'Bucks County', state: 'PA' };
const ask = async (fn, o = {}) => { const r = await quiet(() => fn(new Request('https://terrain.church/.netlify/functions/advise', { method: 'POST',
  headers: { 'content-type': 'application/json', 'x-terrain-pass': o.pass === undefined ? PASSV : o.pass }, body: JSON.stringify(o.body || { mode: o.mode || 'church-history', church: o.church === undefined ? CHURCH : o.church, lang: o.lang || 'en', device: o.device || dev(1), fresh: !!o.fresh, place: o.place || PLACE, ...(o.extra || {}) }) }), { ip: o.ip || '203.0.113.9' }));
  return { status: r.status, ...(await r.json()) }; };
const status = (fn, r) => ask(fn, { body: { mode: 'history-status', job: r.job, key: r.key } });
const U1 = 'https://gracesample.example.org/our-history', U2 = 'https://www.hmdb.org/m.asp?m=7', U3 = 'https://samplehistory.example.org/churches';
const ev = (o = {}) => ({ year: '1841', title: 'The stone meetinghouse is built', what: 'The members raised the walls themselves over two summers.', sources: [U2], ...o });
const REC = (o = {}) => ({ sure: true, began: '1746', story: 'Eleven farming families began it in a barn, because the nearest church was a day away by wagon.', sources: [U1], events: [ev({ year: '1918', title: 'A hospital in the hall', what: 'The hall held beds for the town during the influenza.', sources: [U3, U1] }), ev()], ask: ['What story does the church love to tell about its beginning?'], ...o });
const answer = (input, urls = [U1, U2, U3], name = 'record_church') => ({ stop_reason: 'tool_use', usage: { input_tokens: 9, output_tokens: 5, server_tool_use: { web_search_requests: 3, web_fetch_requests: 1 } },
  content: [{ type: 'web_search_tool_result', tool_use_id: 's1', content: urls.map(url => ({ type: 'web_search_result', url, title: 'x', encrypted_content: 'zz' })) }, { type: 'tool_use', name, input }] });
const W = await import(new URL('../netlify/functions/advise-history.mjs', import.meta.url).href);
const run = async (fn, rec, o = {}) => { const n = wakes.length, r = await ask(fn, o); if (!r.job) return r; script = [answer(rec)]; await quiet(() => W.runJob(r.job, wakes[n].body.worker)); return { ...r, ...(await status(fn, r)) }; };

console.log('-- asking for one church --');
let fn = await advise(ON);
{ const g = await (await fn(new Request('https://x/a', { method: 'GET' }))).json(); c('GET says the new versions', [g.fn, g.history, g.historyFn], ['advise-2.10', true, 'history-1.1']); }
c('not unlocked: locked, nothing counted', [(await ask(fn, { pass: '' })).code, S.keys().length], ['locked', 0]);
c('no church · no name · a name of no letters', [(await ask(fn, { church: null })).field, (await ask(fn, { church: { name: '' } })).field, (await ask(fn, { church: { name: '---' } })).field], ['church', 'church.name', 'church.name']);
let r = await ask(fn, { extra: { pastor: 'Alex Rivera', mine: '118 Bristol Rd' } });
let rec = S.peek('j/' + r.job);
c('queued; kept for the study: that church and the place, nothing else of what was sent', [r.status, rec.input, /Rivera|Bristol/.test(JSON.stringify(rec))], [202, { lang: 'en', place: { ...PLACE, stateName: 'Pennsylvania' }, church: CHURCH }, false]);

console.log('-- the study --');
script = [answer(REC({ events: [...REC().events, ev({ title: 'No page says it', sources: ['https://made-up.example.org/x'] }), ev({ title: 'No year', year: 'long ago' }), ev({ title: 'A year to come', year: '2999' }), ev({ title: 'Markup <b>here</b>' }), ev({ title: 'THE STONE MEETINGHOUSE IS BUILT' })],
  ask: ['Not a question', 'See https://a.example.org/b ?', 'What story does the church love to tell about its beginning?'] }))];
c('done', await quiet(() => W.runJob(r.job, wakes[0].body.worker)), 'done');
const sent = JSON.stringify(api[0]), sys = api[0].system;
c('asked with the church and the place; one strict record', [/name: Grace Sample Baptist Church/.test(sent) && /tradition: Baptist/.test(sent) && /address: 12 Sample Street, Sampleton/.test(sent) && /near: Warminster township · county: Bucks County/.test(sent), api[0].tools.map(t => t.name), api[0].tools[2].strict], [true, ['web_search', 'web_fetch', 'record_church'], true]);
c('told: be sure it is this very church; no one serving now, no accusation, never a target', [/this very church and not another of the same name/.test(sys), /Never name anyone who serves or attends there now/.test(sys), /accusations, lawsuits/.test(sys), /never a target/.test(sys)], [true, true, true, true]);
r = { ...r, ...(await status(fn, r)) };
c('its beginning, its story with the page, what stands by year, the one true question', [r.church.began, /Eleven farming families/.test(r.church.story), r.church.src.map(x => x.host), r.church.events.map(x => [x.y, x.src.length]), r.church.ask], ['1746', true, ['gracesample.example.org'], [[1841, 1], [1918, 2]], ['What story does the church love to tell about its beginning?']]);
c('the log has counts only', logs.some(l => /Grace|Warminster|gracesample/.test(l)), false);

console.log('-- kept a year, for every pastor near it --');
wakes = [];
c('another device, not unlocked: the kept history at once', [(x => [x.status, x.cached, x.church.began])(await ask(fn, { device: dev(2), pass: '' })), wakes.length], [[200, true, '1746'], 0]);
c('the same church written another way is the same', (await ask(fn, { device: dev(2), pass: '', church: { name: 'GRACE  SAMPLE Baptist Church.', trad: 'baptist', addr: '12 Sample Street  Sampleton' } })).cached, true);
c('a church of the same name at another address, or of another tradition, is another church', [(await ask(fn, { pass: '', church: { ...CHURCH, addr: '900 Other Road, Sampleton' } })).code, (await ask(fn, { pass: '', church: { ...CHURCH, trad: 'Methodist' } })).code], ['locked', 'locked']);
r = await run(fn, REC({ sure: false }), { device: dev(8), extra: { fresh: true } });
c('looked for again and nothing found: what was kept stays for everyone', [r.none, (x => x.church && x.church.began)(await ask(fn, { device: dev(2), pass: '' }))], [true, '1746']);
c('another church, or the same name in another town, is not', [(await ask(fn, { pass: '', church: { name: 'Hope Sample Baptist' } })).code, (await ask(fn, { pass: '', place: { ...PLACE, town: 'Elsewhere' } })).code], ['locked', 'locked']);
c('and it is never taken for the history of the place', (await ask(fn, { mode: 'history', pass: '' })).code, 'locked');

console.log('-- nothing found, not sure, or nothing that stands --');
S = globalThis.__terrainHistoryStore = makeStore(); wakes = [];
r = await run(fn, REC({ sure: false }), { device: dev(3) });
c('not sure it is this church: none, and said as none, not as a failure', [r.status, r.none, r.church === undefined], ['done', true, true]);
c('none is kept: the next tap costs nothing', [(x => [x.cached, x.none])(await ask(fn, { device: dev(4), pass: '' })), wakes.length], [[true, true], 1]);
{ const k = S.keys('h/')[0], kept = S.peek(k); S.poke(k, { ...kept, at: Date.now() - 61 * 864e5 }); c('for 60 days, then it may be looked for again', (await ask(fn, { device: dev(4), pass: '' })).code, 'locked'); }
r = await run(fn, REC({ sources: ['https://made-up.example.org/x'], events: [] }), { device: dev(5), church: { name: 'Hope Sample Baptist' } });
c('a story no page tells: failed, nothing kept for it', [r.status, r.code, S.keys('h/').length], ['failed', 'no-result', 1]);
r = await run(fn, REC({ story: 'Short', events: [ev()] }), { device: dev(5), church: { name: 'Open Door Sample Chapel' } });
c('one thing that stands is enough; a story that does not stand takes its year with it', [r.church.events.length, r.church.story, r.church.began, r.church.src], [1, '', '', []]);
let codes = []; for (let i = 0; i < 13; i++) codes.push((await ask(fn, { device: dev(6), ip: '198.51.100.' + i, church: { name: 'Sample Church ' + 'ABCDEFGHIJKLM'[i] } })).code || 'ok');
c('twelve churches a device a day, then limit-device', [codes.filter(x => x === 'ok').length, codes[12]], [12, 'limit-device']);
c('and the place still has its own count', (await ask(fn, { mode: 'history', device: dev(6), ip: '198.51.100.99' })).status, 202);

console.log('-- Local history: a question to ask a neighbor --');
{ const X = { urls: new Set([U1, U2, U3]) }, it = (title, ask) => ({ kind: 'work', year: '1944', title, what: 'The base tested aircraft here for fifty years.', left: 'The runway is a park today.', ask, where: 'Sampleton', near: 'town', sources: [U2] });
  const got = W.cleanHistory({ items: [it('The base opens', 'Did anyone in your family work at the base?'), it('The base closes', 'Ask them about the base.'), it('The park opens', '')] }, X);
  c('kept when it is a question; else the thing stands without it', got.items.map(x => x.ask), ['Did anyone in your family work at the base?', null, null]);
  c('the study is asked for it, and never as a way to turn the talk to religion', [/"ask", one open question/.test(W.HISTORY_SYSTEM('en')), /never a way to turn the talk to religion/.test(W.HISTORY_SYSTEM('en')), W.recordSchema().properties.items.items.required.includes('ask')], [true, true, true]); }
done();
