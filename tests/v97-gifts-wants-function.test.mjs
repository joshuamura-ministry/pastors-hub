// v10.97.0 · gifts.mjs (gifts-1.6): "Where I'd like to serve". The pastor (20 Dec 2026): "after a person finishes the spiritual gifts if
// ministries they can click a Ministry it will give them a list of ministries that their spiritual gifts can fill and then the pastor will know
// that they actually wanna serve in those areas and potentially you know talk to the nominating committee to consider them". A result carries
// `wants`: the ministries the member ticked, by id (a slug of the page's own GF_MIN names), at most 12, known ids only. submit and update may
// carry it; after the result is sent, op wants changes only that list, with the member's own key for their own result (never anyone else's).
// list and get give it to the pastor's device. Written failing-first on gifts-1.5. An in-memory store; no network; made-up people only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
delete process.env.TERRAIN_CODES; delete process.env.TERRAIN_REQUIRE_CODE; delete process.env.RESEND_API_KEY; delete process.env.GIFTS_FROM; delete process.env.SITE_URL; delete process.env.TERRAIN_REG_SECRET;
delete process.env.TERRAIN_BILLING;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n); if (!ok) { console.log('    got:', String(JSON.stringify(g)).slice(0, 400)); console.log('    want:', String(JSON.stringify(e)).slice(0, 300)); fail++; } else pass++; };
const tick = () => new Promise(r => setImmediate(r));
function makeStore() {
  const m = new Map(); let n = 0;
  return { m,
    async get(k) { await tick(); const v = m.get(k); return v === undefined ? null : JSON.parse(v.data); },
    async setJSON(k, val, o = {}) { await tick(); const cur = m.get(k);
      if (o.onlyIfNew && cur) return { modified: false };
      if (o.onlyIfMatch && (!cur || cur.etag !== o.onlyIfMatch)) return { modified: false };
      const etag = 'e' + (++n); m.set(k, { data: JSON.stringify(val), etag }); return { modified: true, etag }; },
    async delete(k) { await tick(); m.delete(k); },
    async list({ prefix = '' } = {}) { await tick(); return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key, etag: m.get(key).etag })) }; },
    peek(k) { const v = m.get(k); return v ? JSON.parse(v.data) : null; } };
}
const S = makeStore(); globalThis.__terrainGiftsStore = S;
globalThis.fetch = async () => { throw new Error('no network in tests'); };

let mod = null;
try { mod = await import(new URL('../netlify/functions/gifts.mjs', import.meta.url).href); } catch (e) { console.log('  FAIL  gifts.mjs did not load: ' + e.message); fail++; }
const fn = mod && mod.default;
const URL0 = 'https://x/.netlify/functions/gifts';
async function post(body, ip = '203.0.113.7') {
  const res = await fn(new Request(URL0, { method: 'POST', headers: { 'content-type': 'application/json', 'x-nf-client-connection-ip': ip }, body: JSON.stringify(body) }), {});
  const t = await res.text(); return { s: res.status, j: JSON.parse(t) };
}
const code = n => 'TG1-' + Buffer.from(JSON.stringify({ v: 4, name: 'Member ' + n, chars: '4'.repeat(105) })).toString('base64url');

// the page's own ministry names → their ids (the same slug the page makes: gfMinId)
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const minSrc = html.slice(html.indexOf('const GF_MIN=['), html.indexOf('];', html.indexOf('const GF_MIN=[')));
const names = [...minSrc.matchAll(/\{n:'((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\'/g, "'"));
const slug = n => String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const IDS = names.map(slug);

(async () => {
  if (!fn) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  console.log('-- the version, and the ministry ids --');
  let r = await fn(new Request(URL0, { method: 'GET' }), {}); const st = JSON.parse(await r.text());
  c('gifts-1.6', st.fn, 'gifts-1.6');
  c('the page has forty ministries', IDS.length, 40);
  c('gifts.mjs knows exactly the page\'s forty ids, in its order', mod.MINISTRY_IDS ? [...mod.MINISTRY_IDS] : null, IDS);
  c('an id looks like the name: "children-s-sabbath-school", "sound-livestream-and-video"', [IDS.includes('children-s-sabbath-school'), IDS.includes('sound-livestream-and-video'), IDS.includes('personal-bible-studies')], [true, true, true]);
  const src = fs.readFileSync(path.join(ROOT, 'netlify', 'functions', 'gifts.mjs'), 'utf8');
  c('the header lists op wants and the wants on submit, update, list and get', [/\n\/\/   wants +\{pub, rid, token, wants:\[≤12 ids\]\}/.test(src), /submit +\{pub, code, name, email\?, emailOk\?, minor\?, lang\?, wants\?\}/.test(src), /update +\{pub, rid, token, code, name, email\?, emailOk\?, minor\?, lang\?, wants\?\}/.test(src)], [true, true, true]);

  console.log('\n-- a campaign and a result that carries its wants --');
  r = await post({ op: 'id', church: 'Sampleton SDA' }); const pub = r.j.pub, key = r.j.key;
  c('a campaign', [r.s, typeof pub, typeof key], [200, 'string', 'string']);
  r = await post({ op: 'submit', pub, code: code(1), name: 'Ana Sample', minor: false, lang: 'en', wants: ['prayer-ministry', 'greeting-and-hospitality'] });
  c('submit with wants', [r.s, r.j.ok], [200, true]);
  const A = { rid: r.j.rid, token: r.j.token };
  let rec = S.peek(`r/${pub}/${A.rid}`);
  c('kept on the record, with when', [rec.wants, typeof rec.wantsAt], [['prayer-ministry', 'greeting-and-hospitality'], 'number']);
  r = await post({ op: 'submit', pub, code: code(2), name: 'Ben Sample', minor: false, lang: 'en' });
  const B = { rid: r.j.rid, token: r.j.token };
  rec = S.peek(`r/${pub}/${B.rid}`);
  c('a result sent with no choice has none (never chosen)', [rec.wants, rec.wantsAt], [undefined, undefined]);

  console.log('\n-- the pastor sees them (list) and the member\'s own phone (get) --');
  r = await post({ op: 'list', pub, key });
  const it = r.j.items.find(x => x.rid === A.rid), itB = r.j.items.find(x => x.rid === B.rid);
  c('list: wants and wantsAt on the item', [it.wants, typeof it.wantsAt], [['prayer-ministry', 'greeting-and-hospitality'], 'number']);
  c('list: none on a result with no choice', ['wants' in itB, 'wantsAt' in itB], [false, false]);
  r = await post({ op: 'get', pub, rid: A.rid, token: A.token });
  c('get: the member\'s own wants', r.j.wants, ['prayer-ministry', 'greeting-and-hospitality']);

  console.log('\n-- op wants: the member changes their choice later, with their own key --');
  const ts0 = S.peek(`r/${pub}/${B.rid}`).ts, exp0 = S.peek(`r/${pub}/${B.rid}`).expires, code0 = S.peek(`r/${pub}/${B.rid}`).code;
  r = await post({ op: 'wants', pub, rid: B.rid, token: B.token, wants: ['treasury-and-stewardship', 'church-administration', 'treasury-and-stewardship'] });
  c('ok, the list once each, with when', [r.s, r.j.ok, r.j.wants, typeof r.j.wantsAt], [200, true, ['treasury-and-stewardship', 'church-administration'], 'number']);
  rec = S.peek(`r/${pub}/${B.rid}`);
  c('only the list changed: the result, its date and its keep date stay', [rec.wants, rec.code === code0, rec.ts === ts0, rec.expires === exp0], [['treasury-and-stewardship', 'church-administration'], true, true, true]);
  r = await post({ op: 'wants', pub, rid: B.rid, token: B.token, wants: [] });
  c('"Not right now": an empty list, kept as chosen', [r.s, S.peek(`r/${pub}/${B.rid}`).wants, typeof S.peek(`r/${pub}/${B.rid}`).wantsAt], [200, [], 'number']);
  r = await post({ op: 'list', pub, key });
  c('the pastor\'s list says so: wants [] with a time', [r.j.items.find(x => x.rid === B.rid).wants, typeof r.j.items.find(x => x.rid === B.rid).wantsAt], [[], 'number']);

  console.log('\n-- nobody changes another\'s result --');
  r = await post({ op: 'wants', pub, rid: A.rid, token: B.token, wants: ['youth-ministry'] });
  c('another result\'s key: 403 bad-token, nothing changed', [r.s, r.j.error, S.peek(`r/${pub}/${A.rid}`).wants], [403, 'bad-token', ['prayer-ministry', 'greeting-and-hospitality']]);
  r = await post({ op: 'wants', pub, rid: A.rid, wants: ['youth-ministry'] });
  c('no key: refused', [r.s, r.j.error], [403, 'bad-token']);
  r = await post({ op: 'wants', pub, rid: A.rid, key, wants: ['youth-ministry'] });
  c('the campaign key is not the member\'s: refused (the pastor never chooses for a member)', [r.s, S.peek(`r/${pub}/${A.rid}`).wants], [403, ['prayer-ministry', 'greeting-and-hospitality']]);
  r = await post({ op: 'wants', pub, rid: 'nosuchrid123', token: A.token, wants: [] });
  c('a result that is not there: 404', [r.s, r.j.error], [404, 'not-found']);

  console.log('\n-- only known ids, at most 12 --');
  const bad = async (w, why) => { const x = await post({ op: 'wants', pub, rid: A.rid, token: A.token, wants: w }); c(why, [x.s, x.j.error], [400, 'bad-wants']); };
  await bad(['prayer-ministry', 'run-for-office'], 'an unknown id');
  await bad(['<script>'], 'markup');
  await bad('prayer-ministry', 'not a list');
  await bad([1, 2], 'numbers');
  await bad(IDS.slice(0, 13), 'thirteen');
  c('after the refusals, the list is as it was', S.peek(`r/${pub}/${A.rid}`).wants, ['prayer-ministry', 'greeting-and-hospitality']);
  r = await post({ op: 'wants', pub, rid: A.rid, token: A.token, wants: IDS.slice(0, 12) });
  c('twelve: fine', [r.s, r.j.wants.length], [200, 12]);
  r = await post({ op: 'submit', pub, code: code(3), name: 'Cara Sample', minor: false, wants: ['no-such-ministry'] });
  c('submit with an unknown id: 400 bad-wants (nothing stored)', [r.s, r.j.error], [400, 'bad-wants']);

  console.log('\n-- update keeps the choice unless it carries one --');
  r = await post({ op: 'update', pub, rid: A.rid, token: A.token, code: code(11), name: 'Ana Sample', minor: false });
  c('update without wants: the list kept', [r.s, S.peek(`r/${pub}/${A.rid}`).wants.length], [200, 12]);
  r = await post({ op: 'update', pub, rid: A.rid, token: A.token, code: code(12), name: 'Ana Sample', minor: false, wants: ['small-groups'] });
  c('update with wants: replaced', [r.s, S.peek(`r/${pub}/${A.rid}`).wants], [200, ['small-groups']]);
  r = await post({ op: 'update', pub, rid: A.rid, token: A.token, code: code(13), name: 'Ana Sample', minor: false, wants: ['nope'] });
  c('update with a bad list: refused, nothing changed', [r.s, r.j.error, S.peek(`r/${pub}/${A.rid}`).code === code(12)], [400, 'bad-wants', true]);

  console.log('\n-- a phone cannot write the list without end --');
  let last = null;
  for (let i = 0; i < 40; i++) { last = await post({ op: 'wants', pub, rid: B.rid, token: B.token, wants: i % 2 ? ['prayer-ministry'] : [] }); if (last.s !== 200) break; }
  c('thirty changes an hour a result, then 429 slow-down with retry seconds', [last.s, last.j.error, last.j.retry > 0], [429, 'slow-down', true]);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('  FAIL  crashed: ' + (e && e.stack || e)); process.exit(1); });
