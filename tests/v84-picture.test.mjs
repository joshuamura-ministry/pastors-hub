// v10.84.0 · Promote's picture: picture.mjs (picture-1.0), picture-make.mjs (picture-make-1.0) and picture-sweep.mjs (picture-sweep-1.0)
// against an in-memory Netlify Blobs store, OpenAI's and Anthropic's answers stood in (never the real services), then the page's side in
// jsdom. The pastor (8 Dec 2026), of the pictures: "they need to look like HBO", and his choice, "the mix": the painter paints the picture
// and its title, Terrain sets the rest; a painted title is read back and painted once more if it is wrong, then painted bare. The event and
// the speaker are MADE UP. Written failing-first on v10.82.0 (none of the three files there).
import { createHmac, createHash } from 'node:crypto';
import { createRequire } from 'node:module';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n);
  if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 900)); console.log('    want:', JSON.stringify(e).slice(0, 900)); fail++; } else pass++; };
const sec = async (name, fn) => { console.log('\n-- ' + name + ' --'); try { await fn(); } catch (e) { c('crashed: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' | '), false); } };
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
    async list(o = {}) { await tick(); const p = o.prefix || ''; return { blobs: [...m.keys()].filter(k => k.startsWith(p)).sort().map(key => ({ key })) }; },
    peek(k) { const v = m.get(k); return v ? JSON.parse(v.data) : null; },
    keys(p = '') { return [...m.keys()].filter(k => k.startsWith(p)).sort(); } };
}
let S = makeStore(); globalThis.__terrainPicStore = S;
globalThis.__terrainAccountsStore = makeStore(); globalThis.__terrainRegStore = makeStore();
let T = Date.parse('2026-12-08T15:00:00Z'); globalThis.__terrainPicNow = () => T; globalThis.__terrainDigitalNow = () => T;
const SECRET = 'x'.repeat(40); process.env.TERRAIN_REG_SECRET = SECRET;
for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH', 'TERRAIN_AI_PASS', 'TERRAIN_COMP_EMAILS',
  'OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'PICTURE_DAY_MAX', 'PICTURE_MONTH_MAX']) delete process.env[k];
const OKEY = 'sk-proj-TESTONLY' + 'q'.repeat(40), AKEY = 'sk-ant-TESTONLY' + 'w'.repeat(40);
const regTok = (id = 'AbCdEfGhIjKl') => { const iat = Math.floor(T / 1000).toString(36);
  return `r1.${id}.${iat}.` + createHmac('sha256', SECRET).update(`terrain-reg|r1|${id}|${iat}`, 'utf8').digest('base64url').slice(0, 32); };

/* the network, stood in: the worker's wake, OpenAI's images and Anthropic's messages; anything else is a fault of the code */
const NET = { wakes: [], paints: [], reads: [], wake: 202, paint: [], read: [], other: [] };
const JPG = Buffer.alloc(3000, 7).toString('base64');
globalThis.fetch = async (u, init = {}) => {
  u = String(u);
  if (/\/\.netlify\/functions\/picture-make$/.test(u)) { NET.wakes.push(JSON.parse(init.body)); if (NET.wake === 'throw') throw new Error('down'); return new Response(null, { status: NET.wake }); }
  if (u === 'https://api.openai.com/v1/images/generations') {
    NET.paints.push({ body: JSON.parse(init.body), auth: init.headers.authorization });
    const a = NET.paint.length ? NET.paint.shift() : 'ok';
    if (a === 'refused') return Response.json({ error: { code: 'moderation_blocked', message: 'Your request was rejected by the safety system.' } }, { status: 400 });
    if (a === 'down') return Response.json({ error: { message: 'busy' } }, { status: 503 });
    if (a === 'timeout') { const e = new Error('t'); e.name = 'TimeoutError'; throw e; }
    return Response.json({ created: 1, data: [{ b64_json: JPG }] });
  }
  if (u === 'https://api.anthropic.com/v1/messages') {
    const b = JSON.parse(init.body); NET.reads.push({ body: b, key: init.headers['x-api-key'] });
    const a = NET.read.length ? NET.read.shift() : 'match';
    if (a === 'refusal') return Response.json({ stop_reason: 'refusal', content: [] });
    const text = a === 'match' ? 'TITLE: FINDING PEACE\nSUBTITLE: An Evening of Hope for Anxious Times' : a === 'title-only' ? 'TITLE: Finding  Peace\nSUBTITLE: NONE' : 'TITLE: FINDNG PEACE\nSUBTITLE: An Evening of Hope for Anxious Times';
    return Response.json({ stop_reason: 'end_turn', content: [{ type: 'text', text }] });
  }
  NET.other.push(u); throw new Error('no network in tests: ' + u);
};

const M = await import(new URL('../netlify/functions/picture.mjs', import.meta.url).href);
const W = await import(new URL('../netlify/functions/picture-make.mjs', import.meta.url).href);
const SW = await import(new URL('../netlify/functions/picture-sweep.mjs', import.meta.url).href);
const URLB = 'https://terrain.test/.netlify/functions/picture';
const DEV = 'Dv' + 'a'.repeat(20), DEV2 = 'Dw' + 'b'.repeat(20);
const MAKE = { op: 'make', shape: 'flyer', scene: 'kitchen', device: DEV, words: { title: 'Finding Peace', sub: 'An Evening of Hope for Anxious Times' } };
const post = async (body, o = {}) => { const h = { 'content-type': 'application/json' }; if (o.reg !== false) h['x-terrain-reg'] = o.tok || regTok();
  const r = await M.default(new Request(URLB, { method: 'POST', headers: h, body: typeof body === 'string' ? body : JSON.stringify(body) }));
  return { s: r.status, j: await r.json() }; };
const get = async () => { const r = await M.default(new Request(URLB)); return { s: r.status, t: await r.text() }; };
const counts = () => Object.fromEntries(S.keys('c/').map(k => [k.split('/')[1], S.peek(k)]));
const fresh = () => { S = makeStore(); globalThis.__terrainPicStore = S; NET.wakes = []; NET.paints = []; NET.reads = []; NET.paint = []; NET.read = []; NET.wake = 202; };

await sec('the door: GET says what it can do, never a key', async () => {
  let r = await get(), j = JSON.parse(r.t);
  c('no OpenAI key: no picture (the page shows no button)', [r.s, j.ok, j.fn, j.picture, j.titleCheck], [200, true, 'picture-1.0', false, false]);
  process.env.OPENAI_API_KEY = OKEY; process.env.ANTHROPIC_API_KEY = AKEY;
  r = await get(); j = JSON.parse(r.t);
  c('both keys: the picture and the title check', [j.picture, j.titleCheck], [true, true]);
  c('…the answer never carries a key, or any part of one', [r.t.includes('sk-'), r.t.includes('TESTONLY'), /key/i.test(Object.keys(j).join())], [false, false, false]);
  c('…the shapes (the banner is not one: it keeps the drawn looks)', Object.keys(j.shapes), ['flyer', 'half', 'invite', 'door', 'eddm', 'yard']);
  c('…every shape inside the model’s limits (each edge ≤ 3840, multiples of 16, ≤ 8,294,400 pixels, between 1:3 and 3:1)',
    Object.values(M.SHAPES).every(s => s.w <= 3840 && s.h <= 3840 && s.w % 16 === 0 && s.h % 16 === 0 && s.w * s.h <= 8294400 && Math.max(s.w / s.h, s.h / s.w) <= 3), true);
  c('…each shape the proportion of its piece with bleed (within 2%)', [[M.SHAPES.flyer, 8.75 / 11.25], [M.SHAPES.half, 5.75 / 8.75], [M.SHAPES.invite, 4.25 / 6.25],
    [M.SHAPES.door, 4.5 / 11.25], [M.SHAPES.eddm, 11.25 / 6.5], [M.SHAPES.yard, 24.25 / 18.25]].every(([s, r]) => Math.abs(s.w / s.h / r - 1) < 0.02), true);
  c('…the scenes, two a kind, with their names but not their painting words', [j.kinds.length, j.scenes.length, j.scenes.every(s => !('text' in s)), M.KINDS.every(k => M.SCENES.filter(s => s.kind === k.id).length === 2)], [7, 14, true, true]);
  delete process.env.ANTHROPIC_API_KEY;
  c('no Anthropic key: pictures, without the title check', (j => [j.picture, j.titleCheck])(JSON.parse((await get()).t)), [true, false]);
  process.env.ANTHROPIC_API_KEY = AKEY;
  process.env.PICTURE_DAY_MAX = '0';
  c('PICTURE_DAY_MAX=0 turns pictures off', JSON.parse((await get()).t).picture, false);
  delete process.env.PICTURE_DAY_MAX;
  c('the one engine (never gpt-image-2), and the small reader', [M.MODEL, W.config.background, M.CHECK_MODEL], ['gpt-image-2.6-flare', true, 'claude-haiku-5-5']);
});

await sec('a make: refused until it is right', async () => {
  fresh();
  let r = await post(MAKE, { reg: false });
  c('no registration: refused', [r.s, r.j.code], [401, 'noreg']);
  r = await post(MAKE, { tok: regTok().slice(0, -2) + 'zz' });
  c('…a damaged registration too', [r.s, r.j.code], [401, 'noreg']);
  delete process.env.OPENAI_API_KEY;
  r = await post(MAKE); c('no OpenAI key: off', [r.s, r.j.code], [503, 'off']);
  process.env.OPENAI_API_KEY = OKEY;
  for (const [why, b] of [['an unknown shape', { ...MAKE, shape: 'banner' }], ['an unknown scene', { ...MAKE, scene: 'sunset' }],
    ['a bad device id', { ...MAKE, device: 'short' }], ['no title', { ...MAKE, words: { title: '  ', sub: '' } }], ['a web address in the title', { ...MAKE, words: { title: 'See sampletonchurch.org', sub: '' } }],
    ['an email in the subtitle', { ...MAKE, words: { title: 'Finding Peace', sub: 'write to pastor@example.org' } }], ['a link', { ...MAKE, words: { title: 'https://x.test', sub: '' } }],
    ['too long a body', { ...MAKE, pad: 'x'.repeat(5000) }]]) { r = await post(b); c(`refused: ${why}`, [r.s, r.j.code], [400, 'bad']); }
  r = await post('{nope'); c('refused: not JSON', [r.s, r.j.code], [400, 'bad']);
  c('…nothing kept, nothing counted, nothing painted', [S.keys('j/').length, S.keys('c/').length, NET.paints.length, NET.wakes.length], [0, 0, 0, 0]);
  c('the words cleaned: markup and quotation marks out, one line', M.wordsClean({ title: ' <b>Finding</b> "Peace"\n', sub: 'An   Evening' }), { title: 'Finding Peace', sub: 'An Evening' });
  process.env.TERRAIN_BILLING = 'on'; process.env.STRIPE_SECRET_KEY = 'sk_test_abc123'; process.env.STRIPE_PRICE_YEAR = 'price_year1'; process.env.STRIPE_PRICE_MONTH = 'price_month1';
  r = await post(MAKE); c('payments on, no plan: the full version is asked for', [r.s, r.j.code], [402, 'plan']);
  for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH']) delete process.env[k];
});

let JOB, KEYJ, WORKER;
await sec('a make: queued, counted three at a time, the worker woken', async () => {
  fresh();
  const r = await post(MAKE);
  c('202, a job and its key', [r.s, r.j.ok, r.j.fn, /^[A-Za-z0-9_-]{22}$/.test(r.j.job), /^[A-Za-z0-9_-]{43}$/.test(r.j.key), r.j.poll], [202, true, 'picture-1.0', true, true, 5000]);
  JOB = r.j.job; KEYJ = r.j.key; WORKER = NET.wakes[0] && NET.wakes[0].worker;
  c('the worker woken with the job and its own token', [NET.wakes.length, NET.wakes[0].job === JOB, /^[A-Za-z0-9_-]{43}$/.test(WORKER)], [1, true, true]);
  const rec = S.peek('j/' + JOB);
  c('the job keeps hashes, never the key or the worker token', [rec.keyHash === createHash('sha256').update(KEYJ).digest('hex'), JSON.stringify(rec).includes(KEYJ), JSON.stringify(rec).includes(WORKER)], [true, false, false]);
  c('…the device only as a hash (the safety identifier)', [rec.safety, JSON.stringify(rec).includes(DEV)], [createHash('sha256').update('terrain-picture-safety|' + DEV).digest('hex').slice(0, 48), false]);
  c('each count takes three (the most one make can paint)', counts(), { dev: 3, month: 3, site: 3 });
  c('nothing painted yet (the worker paints)', NET.paints.length, 0);
});

await sec('the worker: painted, read back, kept', async () => {
  const out = await W.runJob(JOB, WORKER);
  c('done', out, 'done');
  const p = NET.paints[0];
  c('one painting asked of OpenAI', NET.paints.length, 1);
  c('…the model, the flyer’s size, high quality, a JPEG small enough to hand back', [p.body.model, p.body.size, p.body.quality, p.body.output_format, p.body.output_compression, p.body.n],
    ['gpt-image-2.6-flare', '2528x3248', 'high', 'jpeg', 78, 1]);
  c('…the key only in the authorization header', [p.auth, JSON.stringify(p.body).includes(OKEY)], ['Bearer ' + OKEY, false]);
  c('…the safety identifier hashed, never the device id', [p.body.safety_identifier, JSON.stringify(p.body).includes(DEV)], [S.peek('j/' + JOB).safety, false]);
  const pr = p.body.prompt;
  c('…the prompt: the scene, the HBO look, the calm lower third, the title spelled as typed', [/kitchen table/.test(pr), /prestige HBO drama/.test(pr), /muted, natural palette/.test(pr),
    /No children/.test(pr), /no jewelry/.test(pr), /Never glowing gold, never an orange or pink sunset, no lens flare/.test(pr), /no light rays/.test(pr), /lower third calm/.test(pr),
    pr.includes('"Finding Peace"'), pr.includes('"An Evening of Hope for Anxious Times"'), /restrained editorial type/.test(pr)], Array(11).fill(true));
  c('…nothing else written: no date, place, QR code', /Nothing else is written anywhere: no date, no place, no address, no QR code, no logo\./.test(pr), true);
  const rd = NET.reads[0];
  c('the title read back by the small model: the painting and the question, effort low', [NET.reads.length, rd.body.model, rd.key, rd.body.output_config, rd.body.messages[0].content[0].source.data === JPG, rd.body.messages[0].content[1].text === M.CHECK_ASK],
    [1, 'claude-haiku-5-5', AKEY, { effort: 'low' }, true, true]);
  const rec = S.peek('j/' + JOB);
  c('the job done: the words painted and checked, one painting used', [rec.status, rec.painted, rec.checked, rec.used, rec.tries], ['done', true, true, 1, 1]);
  c('the counts given back but the one used', counts(), { dev: 1, month: 1, site: 1 });
  c('the painting kept for the page', S.peek('i/' + JOB).b64 === JPG, true);
  c('a second wake of the same job does nothing', [await W.runJob(JOB, WORKER), NET.paints.length], ['skip', 1]);
  c('a wrong worker token does nothing', await W.runJob(JOB, 'z'.repeat(43)), 'skip');
});

await sec('status and get: only with the key', async () => {
  let r = await post({ op: 'status', job: JOB, key: KEYJ }, { reg: false });
  c('status: done, painted and checked', [r.s, r.j.status, r.j.words, r.j.checked, r.j.shape], [200, 'done', true, true, 'flyer']);
  r = await post({ op: 'get', job: JOB, key: KEYJ }, { reg: false });
  c('get: the picture, its size and its words', [r.s, r.j.mime, r.j.b64 === JPG, r.j.w, r.j.h, r.j.words, r.j.checked], [200, 'image/jpeg', true, 2528, 3248, true, true]);
  r = await post({ op: 'get', job: JOB, key: 'k'.repeat(43) }, { reg: false });
  c('another key: refused', [r.s, r.j.code], [403, 'bad-key']);
  r = await post({ op: 'status', job: 'n'.repeat(22), key: KEYJ }, { reg: false });
  c('a job that is not there: gone', [r.s, r.j.code], [404, 'gone']);
  T += M.JOB_KEEP_MS + 60e3;
  r = await post({ op: 'get', job: JOB, key: KEYJ }, { reg: false });
  c('after two days: gone', [r.s, r.j.code], [404, 'gone']);
  T -= M.JOB_KEEP_MS + 60e3;
});

await sec('the mix: a title read wrong is painted again, then painted bare', async () => {
  fresh(); NET.read = ['wrong', 'wrong'];
  let r = await post(MAKE), j = r.j.job, w = NET.wakes[0].worker;
  c('two wrong readings: done, but painted without words (Terrain sets the title)', [await W.runJob(j, w), NET.paints.length, NET.reads.length], ['done', 3, 2]);
  const rec = S.peek('j/' + j);
  c('…three paintings used, the last bare and unchecked', [rec.used, rec.painted, rec.checked], [3, false, false]);
  c('…the second a fresh take with the words, the third no words at all', [/A fresh take/.test(NET.paints[1].body.prompt), NET.paints[1].body.prompt.includes('"Finding Peace"'),
    /No words, letters, numbers, signs or logos anywhere/.test(NET.paints[2].body.prompt), NET.paints[2].body.prompt.includes('Finding Peace')], [true, true, true, false]);
  c('…every count spent three (nothing to give back)', counts(), { dev: 3, month: 3, site: 3 });
  c('status says no words', (await post({ op: 'status', job: j, key: r.j.key })).j.words, false);
  fresh(); NET.read = ['wrong', 'match'];
  r = await post(MAKE); j = r.j.job; w = NET.wakes[0].worker;
  await W.runJob(j, w);
  c('wrong, then right: the second painting kept, checked', (x => [x.used, x.painted, x.checked])(S.peek('j/' + j)), [2, true, true]);
  c('…one count given back', counts(), { dev: 2, month: 2, site: 2 });
  fresh(); NET.read = ['refusal'];
  r = await post(MAKE); j = r.j.job; w = NET.wakes[0].worker;
  await W.runJob(j, w);
  c('the reader cannot say: the painting kept, unchecked (the page asks him to check the spelling)', (x => [x.status, x.painted, x.checked, x.used])(S.peek('j/' + j)), ['done', true, false, 1]);
  delete process.env.ANTHROPIC_API_KEY; fresh();
  r = await post(MAKE); j = r.j.job; w = NET.wakes[0].worker; await W.runJob(j, w);
  c('no Anthropic key: painted with words, unchecked, nothing read', [(x => [x.painted, x.checked])(S.peek('j/' + j)), NET.reads.length], [[true, false], 0]);
  process.env.ANTHROPIC_API_KEY = AKEY;
  c('the reading folds capitals and spaces, and a yard sign’s subtitle is never asked',
    [M.titleMatches('TITLE: FINDING  PEACE\nSUBTITLE: AN EVENING OF HOPE FOR ANXIOUS TIMES', MAKE.words, 'flyer'), M.titleMatches('TITLE: Finding Peace\nSUBTITLE: NONE', MAKE.words, 'yard'),
     M.titleMatches('TITLE: Finding Peace\nSUBTITLE: NONE', MAKE.words, 'flyer'), M.titleMatches('Finding Peace', MAKE.words, 'flyer')], [true, true, false, false]);
  c('the yard sign paints its title alone; the door keeps its top 23% clear', [M.wordsText('yard', MAKE.words, true).includes('subtitle'), /top 23 percent/.test(M.wordsText('door', MAKE.words, true))], [false, true]);
});

await sec('a title naming the speaker: never sent, painted bare', async () => {
  fresh();
  const r = await post({ ...MAKE, words: undefined, bare: true });
  c('bare:true needs no words', r.s, 202);
  await W.runJob(r.j.job, NET.wakes[0].worker);
  c('…one painting, no words asked, nothing read', [NET.paints.length, /No words, letters/.test(NET.paints[0].body.prompt), NET.reads.length], [1, true, 0]);
  c('…the job holds no words', S.peek('j/' + r.j.job).words, null);
});

await sec('refused, down, stuck', async () => {
  fresh(); NET.paint = ['refused'];
  let r = await post(MAKE); await W.runJob(r.j.job, NET.wakes[0].worker);
  let st = await post({ op: 'status', job: r.j.job, key: r.j.key });
  c('OpenAI’s safety system says no: failed, refused; the counts given back but the one used', [st.j.status, st.j.code, counts().dev], ['failed', 'refused', 1]);
  fresh(); NET.paint = ['down'];
  r = await post(MAKE); await W.runJob(r.j.job, NET.wakes[0].worker);
  c('OpenAI busy: failed, unavailable', (await post({ op: 'status', job: r.j.job, key: r.j.key })).j.code, 'unavailable');
  fresh(); NET.paint = ['timeout'];
  r = await post(MAKE); await W.runJob(r.j.job, NET.wakes[0].worker);
  c('OpenAI too slow: failed, timeout', (await post({ op: 'status', job: r.j.job, key: r.j.key })).j.code, 'timeout');
  fresh(); NET.wake = 500;
  r = await post(MAKE);
  c('the worker cannot be woken: 502, and every count given back', [r.s, r.j.code, counts(), S.peek(S.keys('j/')[0]).status], [502, 'unavailable', { dev: 0, month: 0, site: 0 }, 'failed']);
  fresh();
  r = await post(MAKE);
  await S.setJSON('j/' + r.j.job, { ...S.peek('j/' + r.j.job), status: 'running', started: T });
  T += M.STUCK_MS + 1000;
  st = await post({ op: 'status', job: r.j.job, key: r.j.key });
  c('a painting running past 15 minutes: failed, timeout, its counts given back', [st.j.status, st.j.code, counts()], ['failed', 'timeout', { dev: 0, month: 0, site: 0 }]);
  T -= M.STUCK_MS + 1000;
});

await sec('the limits', async () => {
  fresh();
  for (let i = 0; i < 4; i++) await post(MAKE);
  let r = await post(MAKE);
  // the coordinator (8 Dec 2026): 12 a day a device, not by event and by device both
  c('a device: 12 paintings a day (four makes of three), whatever the event', [r.s, r.j.code], [429, 'limit-dev']);
  c('…a refused make takes nothing; no count by event', counts(), { dev: 12, month: 12, site: 12 });
  r = await post({ ...MAKE, device: DEV2 });
  c('another device still may', r.s, 202);
  c('…no limit by event at all', Object.keys(M.LIMITS).filter(k => /^event/.test(k)), []);
  fresh(); process.env.PICTURE_DAY_MAX = '6';
  await post(MAKE); await post({ ...MAKE, device: DEV2 });
  r = await post({ ...MAKE, device: 'Dx' + 'c'.repeat(20) });
  c('PICTURE_DAY_MAX for the site', [r.s, r.j.code], [429, 'limit-site']);
  delete process.env.PICTURE_DAY_MAX; fresh(); process.env.PICTURE_MONTH_MAX = '3';
  await post(MAKE);
  r = await post({ ...MAKE, device: DEV2 });
  c('PICTURE_MONTH_MAX for the month', [r.s, r.j.code], [429, 'limit-month']);
  c('…the counts it had taken given back', counts(), { dev: 3, month: 3, site: 3 });
  delete process.env.PICTURE_MONTH_MAX;
  c('the defaults: 60 a day, 300 a month', [M.dayMax(), M.monthMax()], [60, 300]);
});

await sec('the sweep', async () => {
  fresh();
  const old = await post(MAKE); await W.runJob(old.j.job, NET.wakes[0].worker);
  T += 3 * 864e5;
  const now = await post({ ...MAKE, device: DEV2 }); await W.runJob(now.j.job, NET.wakes[1].worker);
  await S.setJSON('i/' + 'o'.repeat(22), { b64: 'x' });
  await S.setJSON('c/month/2026-09', 5);
  const r = await SW.sweep(S, T);
  c('jobs and paintings past two days go, a stray painting goes, old counts go (the 8th’s two, September’s total)', r, { jobs: 1, pictures: 1, counters: 3 });
  c('…today’s job, its painting and its counts stay', [S.keys('j/').length, S.keys('i/').length, S.keys('c/').filter(k => !k.includes('2026-12-08')).length > 0], [1, 1, true]);
  c('…this month’s total stays', S.keys('c/month/'), ['c/month/2026-12']);
  T -= 3 * 864e5;
  c('the sweep runs daily', [SW.config.schedule, SW.FN], ['@daily', 'picture-sweep-1.0']);
  c('nothing reached any other address', NET.other, []);
});

/* ---------------- the page's side (jsdom; the service a stand-in in promote-helpers.js) ---------------- */
const require = createRequire(import.meta.url);
const H = require('./promote-helpers.js');
const { pmPage, openPromote, fill, EV, sleep, until } = H;
const words = P => P.txt('#pmp').replace(/\s+/g, ' ');

await sec('the page: no key, no button', async () => {
  const P = await pmPage({ pic: 'off' });
  await openPromote(P, EV);
  c('no Picture look, no Make the picture', [P.qa('#pmp [data-pm-look]').map(b => b.dataset.pmLook), P.qa('#pmp [data-pm-paint]').length], [['night', 'fresh'], 0]);
  c('the drawn look chosen', P.J('pmLookOf(pmCur())'), 'night');
  c('nothing sent but the GET', [P.S.gets, P.S.posts.length], [1, 0]);
  const Q = await pmPage({ pic: 'never' });
  await openPromote(Q, EV);
  c('a GET that never answers: the drawn looks, no button', [Q.qa('#pmp [data-pm-paint]').length, Q.qa('#pmp .pm-pc').length], [0, 8]);
  c('no page errors', [P.errs, Q.errs], [[], []]);
});

await sec('the page: the picture made; the speaker never sent', async () => {
  const P = await pmPage({});
  P.E(`(()=>{ const r=regGet(); if(r){ r.tok='r1.AbCdEfGhIjKl.mh2k9x.'+'s'.repeat(32); localStorage.setItem(REG_KEY,JSON.stringify(r)); } })()`);
  await openPromote(P, EV);
  c('the page is registered (its token goes with a make)', /^r1\./.test(P.J('regTok()')), true);
  c('the Picture look first and chosen, with its scenes', [P.qa('#pmp [data-pm-look]').map(b => b.dataset.pmLook), P.J('pmLookOf(pmCur())'), P.qa('#pmp [data-pm-scene]').map(b => b.dataset.pmScene)],
    [['pic', 'night', 'fresh'], 'pic', ['kitchen', 'snowwalk']]);
  c('before the picture, the drawn look and a line saying so', /Choose a scene, then make the picture/.test(P.txt('#pmp .pm-picline')), true);
  P.q('#pmp [data-pm-scene="snowwalk"]').click(); await sleep(60);
  P.q('#pmp [data-pm-paint="flyer"]').click();
  await until(() => P.E(`pmPaintState(pmCur(),'flyer')==='ok'`), 5000);
  const mk = P.S.posts.find(p => p.b.op === 'make');
  c('the make: the flyer’s shape, the scene, the title and subtitle, a device id, the registration', [mk.b.shape, mk.b.scene, mk.b.words, /^[A-Za-z0-9_-]{22}$/.test(mk.b.device), 'x-terrain-reg' in mk.h],
    ['flyer', 'snowwalk', { title: 'Finding Peace', sub: 'An Evening of Hope for Anxious Times' }, true, true]);
  c('…and no event id (the pictures are counted by device)', 'ev' in mk.b, false);
  c('the speaker’s name, the church, its phone and address never in any request', P.S.posts.map(p => p.raw).join('\n').match(/Hale|Miriam|Sampleton|555-0142|Sample Road/g), null);
  c('the painting kept on the device (IndexedDB, or memory where there is none)', [!!P.J(`pmCur().paints.flyer`), P.J(`pmCur().paints.flyer.title`), P.J(`pmCur().paints.flyer.checked`)], [true, 'Finding Peace', true]);
  c('the flyer’s preview shows the painting', !!P.q('#pm-pc-flyer .pm-pv svg image'), true);
  c('“Make another”, and the other sizes “Make this size”', [P.txt('#pmp [data-pm-paint="flyer"]'), P.qa('#pmp .pm-pnote [data-pm-paint]').map(b => b.dataset.pmPaint)],
    ['Make another', ['half', 'half', 'eddm', 'door', 'invite', 'yard']]);
  await fill(P, { t: 'Finding Peace Together' });
  c('the title changed: the painting is stale, the drawn look shows, a line says so', [P.J(`pmPaintState(pmCur(),'flyer')`), P.J(`pmPageSVG(PM_PIECES[0],pmCur(),'bleed',0).look`),
    P.txt('#pmp .pm-picline')], ['stale', 'night', 'Your title changed. Make the picture again.']);
  c('…no stale painted title in any preview', P.qa('#pmp .pm-pv svg image').length, 0);
  await fill(P, { t: 'Finding Peace' });
  c('the title back as painted: the painting again', P.J(`pmPaintState(pmCur(),'flyer')`), 'ok');
  const n = P.S.posts.length;
  await fill(P, { t: 'An Evening with Dr. Miriam Hale', sub: 'Hope with Miriam Hale' });
  P.q('#pmp [data-pm-paint="flyer"]').click(); await until(() => P.S.posts.length >= n + 3, 5000); await sleep(80);
  const mk2 = P.S.posts.slice(n).find(p => p.b.op === 'make');
  c('a title naming the speaker: painted bare, no words sent', [mk2.b.bare, 'words' in mk2.b, /Hale|Miriam/.test(mk2.raw)], [true, false, false]);
  c('…the bare painting has Terrain’s title on it, never stale', [P.J(`pmCur().paints.flyer.words`), P.J(`pmPaintState(pmCur(),'flyer')`)], [false, 'ok']);
  await fill(P, { t: 'Finding Peace', sub: 'Peace with Dr. Hale' }); const n2 = P.S.posts.length;
  P.q('#pmp [data-pm-paint="flyer"]').click(); await until(() => P.S.posts.length >= n2 + 3, 5000); await sleep(80);
  const mk3 = P.S.posts.slice(n2).find(p => p.b.op === 'make');
  c('a subtitle naming the speaker: the title alone goes', [mk3.b.words, mk3.b.bare], [{ title: 'Finding Peace', sub: '' }, undefined]);
  c('no page errors', P.errs, []);
});

for (const [mode, line] of [['fail', 'The picture isn’t ready right now. The drawn looks are ready.'], ['refused', 'The picture isn’t ready right now. The drawn looks are ready.'],
  ['limit', 'That’s all the pictures for today. The drawn looks are ready.']]) {
  await sec(`the page: ${mode === 'refused' ? 'refused (or too slow)' : mode === 'fail' ? 'the service down' : 'the day’s limit'}`, async () => {
    const P = await pmPage({ pic: mode });
    await openPromote(P, EV);
    P.q('#pmp [data-pm-paint="flyer"]').click(); await until(() => P.txt('#pmp .pm-picline') === line, 5000);
    c('the line', P.txt('#pmp .pm-picline'), line);
    c('…the drawn look still shown, nothing kept', [P.J(`pmPageSVG(PM_PIECES[0],pmCur(),'bleed',0).look`), P.J('Object.keys(pmCur().paints)')], ['night', []]);
    c('…the button back', P.q('#pmp [data-pm-paint="flyer"]').disabled, false);
    c('no page errors', P.errs, []);
  });
}

await sec('the page’s words', async () => {
  const P = await pmPage({});
  await openPromote(P, EV);
  P.q('#pmp [data-pm-paint="flyer"]').click(); await until(() => P.E(`pmPaintState(pmCur(),'flyer')==='ok'`), 5000);
  const BAN = /OpenAI|ChatGPT|Claude|Anthropic|\bAI\b|\bIA\b|\bGPT\b|generat|generad|artificial/gi;
  const all = words(P) + ' ' + P.qa('#pmp [aria-label],#pmp [title],#pmp [placeholder]').map(e => ['aria-label', 'title', 'placeholder'].map(a => e.getAttribute(a) || '').join(' ')).join(' ');
  c('never “OpenAI”, “ChatGPT”, “Claude”, “Anthropic”, “AI” or “generated” on Promote’s screen, its labels or its tips', all.match(BAN), null);
  const Q = await pmPage({ lang: 'es' });
  await openPromote(Q, EV);
  c('…nor in Spanish (“IA”)', (words(Q)).match(BAN), null);
  // every word Promote can show (each message, error and button, both languages): the block's strings, its notes left out
  const fs0 = await import('node:fs'), html = fs0.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const a0 = html.indexOf('/* ===================== v10.84.0 — PROMOTE'), b0 = html.indexOf('/* ================= THE CHURCH, REMEMBERED (v10.40.0)');
  const code = html.slice(a0, b0).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\s;{}(,])\/\/[^\n]*/g, '$1');
  const strs = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2]);
  c('…nor in any message, error or button Promote can show (' + strs.length + ' strings read)', [a0 > 0 && b0 > a0, strs.length > 500, strs.filter(x => BAN.test(x) && (BAN.lastIndex = 0, true)).slice(0, 5)], [true, true, []]);
  const fs = await import('node:fs');
  const pv = fs.readFileSync(new URL('../privacy.html', import.meta.url), 'utf8');
  c('the privacy policy names the service and keeps the picture two days, as the server does', [/OpenAI/.test(pv), /keeps the picture two days/.test(pv), /guarda la imagen dos días/.test(pv), M.JOB_KEEP_MS], [true, true, true, 2 * 864e5]);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
