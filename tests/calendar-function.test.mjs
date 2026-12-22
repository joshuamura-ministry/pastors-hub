// v10.81.0 · calendar.mjs (calendar-1.0) and calendar-sweep.mjs (calendar-sweep-1.0): the church calendar shared with the church, against an
// in-memory Netlify Blobs store; no network. The pastor (7 Dec 2026), of a calendar of his own in Terrain with a read-only link for members'
// phones and a calendar they add to Google, Apple or Outlook: "yes", then "do calendar pelase". The events below are MADE UP. Written
// failing-first on v10.80.0 (the files did not exist).
import { createHmac, createHash } from 'node:crypto';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n);
  if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 900)); console.log('    want:', JSON.stringify(e).slice(0, 900)); fail++; } else pass++; };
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
const S = makeStore(); globalThis.__terrainCalStore = S;
globalThis.__terrainAccountsStore = makeStore(); globalThis.__terrainRegStore = makeStore();
let T = Date.parse('2026-12-07T15:00:00Z'); globalThis.__terrainCalNow = () => T; globalThis.__terrainDigitalNow = () => T;
const SECRET = 'x'.repeat(40); process.env.TERRAIN_REG_SECRET = SECRET;
for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH', 'TERRAIN_AI_PASS', 'TERRAIN_COMP_EMAILS']) delete process.env[k];
const regTok = (id = 'AbCdEfGhIjKl') => { const iat = Math.floor(T / 1000).toString(36);
  return `r1.${id}.${iat}.` + createHmac('sha256', SECRET).update(`terrain-reg|r1|${id}|${iat}`, 'utf8').digest('base64url').slice(0, 32); };
const M = await import(new URL('../netlify/functions/calendar.mjs', import.meta.url).href);
const SW = await import(new URL('../netlify/functions/calendar-sweep.mjs', import.meta.url).href);
const URLB = 'https://terrain.test/.netlify/functions/calendar';
const post = async (body, o = {}) => { const h = { 'content-type': 'application/json' }; if (o.reg !== false) h['x-terrain-reg'] = o.tok || regTok();
  const r = await M.default(new Request(URLB, { method: 'POST', headers: h, body: typeof body === 'string' ? body : JSON.stringify(body) }));
  return { s: r.status, j: await r.json() }; };
const get = async q => { const r = await M.default(new Request(URLB + q)); return { s: r.status, h: r.headers, t: await r.text() }; };

const EVS = [
  { u: 'o-prayer', t: 'Prayer meeting', d: '2026-12-09', tm: '19:00', et: '20:00', w: 'Fellowship hall', r: 'w', s: 'own' },
  { u: 'o-lunch', t: 'Fellowship lunch, everyone welcome; bring a dish', d: '2026-12-05', r: 'm', s: 'own', n: 'Sample note\nsecond line' },
  { u: 'o-last', t: 'Last-Sabbath singing', d: '2027-01-30', r: 'm', u2: '2027-06-30', s: 'own' },
  { u: 'o-anniv', t: 'Church anniversary', d: '2027-03-13', r: 'y', s: 'own' },
  { u: 'hs-christmas-2026', t: 'Christmas', d: '2026-12-25', s: 'hs' },
  { u: 'c-retreat', t: 'Sample Conference Retreat', d: '2027-01-15', e: '2027-01-17', s: 'conf' },
  { u: 'p-night-1', t: 'Evangelism meetings · night 1 of 15', d: '2027-04-02', tm: '19:00', s: 'plan' }
];
const CAL = { name: 'Sample Church (demo)', lang: 'en', tz: 'America/New_York', events: EVS };

console.log('\n-- the function and its door --');
let r = await get('');
// v10.99.0: calendar-1.1 (the community page and town calendars, tests/v99-calendar-function); everything below is unchanged.
c('GET says its name', [r.s, JSON.parse(r.t)], [200, { ok: true, fn: 'calendar-1.1' }]);
r = await post({ op: 'put', cal: CAL }, { reg: false });
c('a new shared calendar needs a registration', [r.s, r.j.code, S.keys('c/').length], [401, 'noreg', 0]);
r = await post({ op: 'put', cal: CAL }, { tok: regTok().slice(0, -2) + 'zz' });
c('…a damaged registration is refused too', [r.s, r.j.code], [401, 'noreg']);
for (const [why, cal] of [
  ['no events list', { name: 'x' }],
  ['a day that does not exist', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-02-30' }] }],
  ['no title', { ...CAL, events: [{ u: 'a', t: '  ', d: '2026-12-01' }] }],
  ['an end before its start', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10', e: '2026-12-09' }] }],
  ['an end two months on', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10', e: '2027-03-01' }] }],
  ['a time that is not a time', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10', tm: '25:00' }] }],
  ['an end time before the start on one day', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10', tm: '19:00', et: '18:00' }] }],
  ['an unknown repeat', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10', r: 'daily' }] }],
  ['an until before the start', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10', r: 'w', u2: '2026-12-01' }] }],
  ['the same item twice', { ...CAL, events: [{ u: 'a', t: 'X', d: '2026-12-10' }, { u: 'a', t: 'Y', d: '2026-12-11' }] }],
  ['an item without its id', { ...CAL, events: [{ t: 'X', d: '2026-12-10' }] }],
  ['more than 2,000 items', { ...CAL, events: Array.from({ length: 2001 }, (_, i) => ({ u: 'e' + i, t: 'X', d: '2026-12-10' })) }]]) {
  r = await post({ op: 'put', cal }); c(`refused: ${why}`, [r.s, r.j.code], [400, 'bad']); }
r = await post('{not json'); c('refused: not JSON', [r.s, r.j.code], [400, 'bad']);
r = await post({ op: 'shout', cal: CAL }); c('refused: an unknown op', [r.s, r.j.code], [400, 'bad']);
c('…nothing was kept', S.keys('c/').length, 0);

console.log('\n-- made: the key given once, only its hash kept --');
r = await post({ op: 'put', cal: { ...CAL, name: '<b>Sample</b> Church (demo)', events: [...EVS, { u: 'o-x', t: '<script>alert(1)</script>Choir', d: '2026-12-12', w: 'Room <i>2</i>', s: 'own' }] } });
c('made', [r.s, r.j.ok, /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/.test(r.j.id), /^[A-Za-z0-9_-]{43}$/.test(r.j.key)], [200, true, true, true]);
const ID = r.j.id, KEY = r.j.key;
const rec = S.peek('c/' + ID);
c('the store keeps the key\'s SHA-256, never the key', [rec.keyHash, JSON.stringify(rec).includes(KEY)], [createHash('sha256').update(KEY).digest('hex'), false]);
c('plain words only: markup taken out of the name, a title and a place', [rec.name, rec.events.find(e => e.u === 'o-x').t, rec.events.find(e => e.u === 'o-x').w], ['Sample Church (demo)', 'alert(1) Choir', 'Room 2']);
c('…the rest as sent', [rec.lang, rec.tz, rec.events.length, rec.events[0]], ['en', 'America/New_York', 8, EVS[0]]);

console.log('\n-- the members\' page (JSON) --');
r = await get('?id=' + ID);
let j = JSON.parse(r.t);
c('the page reads it with the link alone', [r.s, j.ok, j.name, j.events.length, j.tz], [200, true, 'Sample Church (demo)', 8, 'America/New_York']);
c('…never the key or its hash', [r.t.includes(KEY), r.t.includes(rec.keyHash), 'keyHash' in j], [false, false, false]);
c('…a link in small letters works too', (await get('?id=' + ID.toLowerCase())).s, 200);
c('an id that is not one: not found', [(await get('?id=NOPE')).s, (await get('?id=ABCDEFGHJK')).s], [404, 404]);

console.log('\n-- the calendar file (RFC 5545) --');
r = await get('?id=' + ID + '&f=ics');
const ics = r.t, L = ics.split('\r\n');
c('text/calendar, public for five minutes', [r.s, r.h.get('content-type'), r.h.get('cache-control')], [200, 'text/calendar; charset=utf-8', 'public, max-age=300']);
c('every line ends CRLF; the file ends with one', [/[^\r]\n/.test(ics), ics.endsWith('END:VCALENDAR\r\n')], [false, true]);
c('the calendar: version, product, name, time zone, refresh', L.slice(0, 9),
  ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Muraworks//Terrain calendar-1.1//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Sample Church (demo)',
   'X-WR-TIMEZONE:America/New_York', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H']);
c('one VEVENT an item', (ics.match(/BEGIN:VEVENT/g) || []).length, 8);
const ev = u => { const i = L.indexOf('UID:' + ID + '-' + u + '@terrain.church'); const out = []; for (let k = i; k < L.length && L[k] !== 'END:VEVENT'; k++) out.push(L[k]); return out.join('|'); };
c('a timed weekly event: floating local start and end, every week, its place', ev('o-prayer'),
  `UID:${ID}-o-prayer@terrain.church|DTSTAMP:20261207T150000Z|DTSTART:20261209T190000|DTEND:20261209T200000|RRULE:FREQ=WEEKLY|SUMMARY:Prayer meeting|LOCATION:Fellowship hall|TRANSP:TRANSPARENT`);
c('an all-day monthly one: the first Sabbath (BYDAY=1SA), commas and semicolons escaped, a new line as \\n',
  ev('o-lunch'), `UID:${ID}-o-lunch@terrain.church|DTSTAMP:20261207T150000Z|DTSTART;VALUE=DATE:20261205|DTEND;VALUE=DATE:20261206|RRULE:FREQ=MONTHLY;BYDAY=1SA|SUMMARY:Fellowship lunch\\, everyone welcome\\; bring a dish|DESCRIPTION:Sample note\\nsecond line|TRANSP:TRANSPARENT`);
c('30 January, a fifth Saturday, repeats as the last (BYDAY=-1SA), until 30 June', /RRULE:FREQ=MONTHLY;BYDAY=-1SA;UNTIL=20270630\|/.test(ev('o-last')), true);
c('every year', /RRULE:FREQ=YEARLY\|/.test(ev('o-anniv')), true);
c('several days: DTEND the day after the last (exclusive)', /DTSTART;VALUE=DATE:20270115\|DTEND;VALUE=DATE:20270118\|/.test(ev('c-retreat')), true);
c('a start without an end: one hour', /DTSTART:20270402T190000\|DURATION:PT1H\|/.test(ev('p-night-1')), true);
c('no line longer than 75 octets', L.every(l => Buffer.byteLength(l, 'utf8') <= 75), true);
c('a folded line: CRLF and one space, never inside a letter', M.fold('SUMMARY:' + 'Ñ'.repeat(60)).split('\r\n').every((l, i) => Buffer.byteLength(l, 'utf8') <= 75 && (i === 0 || l.startsWith(' ')) && !l.includes('�')), true);
c('…and unfolds to the same words', M.fold('SUMMARY:' + 'Ñ'.repeat(60)).replace(/\r\n /g, ''), 'SUMMARY:' + 'Ñ'.repeat(60));
c('a fifth Sunday is the last (-1SU)', M.rrule({ d: '2026-11-29', r: 'm' }), 'FREQ=MONTHLY;BYDAY=-1SU');
c('a second Tuesday (2TU)', M.rrule({ d: '2026-12-08', r: 'm' }), 'FREQ=MONTHLY;BYDAY=2TU');
c('a timed repeat\'s UNTIL takes the end of that day', M.rrule({ d: '2026-12-09', tm: '19:00', r: 'w', u2: '2027-01-27' }), 'FREQ=WEEKLY;UNTIL=20270127T235959');
c('".ics" at the end of the id is fine (a calendar app may add it)', (await get('?id=' + ID + '.ics&f=ics')).s, 200);

console.log('\n-- updated with the key; refused without it --');
const CAL2 = { ...CAL, name: 'Sample Church', events: EVS.slice(0, 2) };
r = await post({ op: 'put', id: ID, key: 'A'.repeat(43), cal: CAL2 }, { reg: false });
c('a wrong key: refused, nothing changed', [r.s, r.j.code, S.peek('c/' + ID).events.length], [403, 'bad-key', 8]);
r = await post({ op: 'put', id: ID, cal: CAL2 }, { reg: false });
c('no key: refused', [r.s, r.j.code], [403, 'bad-key']);
T += 3600e3;
r = await post({ op: 'put', id: ID, key: KEY, cal: CAL2 }, { reg: false });
c('the right key: the same link, new contents (no registration needed)', [r.s, r.j.ok, r.j.id, S.peek('c/' + ID).name, S.peek('c/' + ID).events.length, S.peek('c/' + ID).at], [200, true, ID, 'Sample Church', 2, T]);
c('…the key\'s hash and the first day kept', [S.peek('c/' + ID).keyHash === rec.keyHash, S.peek('c/' + ID).created], [true, Date.parse('2026-12-07T15:00:00Z')]);
r = await post({ op: 'put', id: ID, key: KEY, cal: { ...CAL2, events: [{ u: 'a', t: 'X', d: 'soon' }] } }, { reg: false });
c('…bad contents with the right key: refused, nothing changed', [r.s, r.j.code, S.peek('c/' + ID).events.length], [400, 'bad', 2]);
r = await post({ op: 'put', id: 'ZZZZZZZZZZ', key: KEY, cal: CAL2 }, { reg: false });
c('a calendar that does not exist', [r.s, r.j.code], [404, 'no-cal']);

console.log('\n-- limits --');
let last;
for (let i = 0; i < 125; i++) last = await post({ op: 'put', id: ID, key: KEY, cal: CAL2 }, { reg: false });
c('120 updates a calendar an hour, then "busy"', [last.s, last.j.code], [429, 'busy']);
T += 3600e3;
c('…the next hour it may update again', (await post({ op: 'put', id: ID, key: KEY, cal: CAL2 }, { reg: false })).s, 200);
const tok2 = regTok('ZyXwVuTsRqPo');
let made = 0; for (let i = 0; i < 14; i++) { const x = await post({ op: 'put', cal: CAL2 }, { tok: tok2 }); if (x.s === 200) made++; else last = x; }
c('12 new calendars a registration a day, then "busy"', [made, last.s, last.j.code], [12, 429, 'busy']);

console.log('\n-- stopped --');
r = await post({ op: 'delete', id: ID, key: 'B'.repeat(43) }, { reg: false });
c('a wrong key cannot stop it', [r.s, r.j.code, !!S.peek('c/' + ID)], [403, 'bad-key', true]);
r = await post({ op: 'delete', id: ID, key: KEY }, { reg: false });
c('the key stops it: the link and the calendar file are gone at once', [r.s, r.j.ok, (await get('?id=' + ID)).s, (await get('?id=' + ID + '&f=ics')).s], [200, true, 404, 404]);

console.log('\n-- kept while it is used: 400 days --');
r = await post({ op: 'put', cal: CAL }); const ID2 = r.j.id;
T += 399 * 864e5;
c('399 days after its last change it still opens', (await get('?id=' + ID2)).s, 200);
T += 2 * 864e5;
c('401 days: gone, and taken out of the store when asked for', [(await get('?id=' + ID2 + '&f=ics')).s, !!S.peek('c/' + ID2)], [404, false]);

console.log('\n-- the monthly sweep --');
const S2 = makeStore();
await S2.setJSON('c/AAAAAAAAAA', { id: 'AAAAAAAAAA', at: T - 401 * 864e5 }); await S2.setJSON('c/BBBBBBBBBB', { id: 'BBBBBBBBBB', at: T - 30 * 864e5 });
await S2.setJSON('k/2026-01-01/abc', 3); await S2.setJSON('k/' + new Date(T).toISOString().slice(0, 10) + '/abc', 1);
await S2.setJSON('p/2026-01-01T10/AAAAAAAAAA', 9); await S2.setJSON('p/' + new Date(T).toISOString().slice(0, 13) + '/BBBBBBBBBB', 2);
const out = await SW.sweep(S2, T);
c('an unused calendar and old counters go; a used one and today\'s counters stay', [out, S2.keys()],
  // v10.99.0 (calendar-sweep-1.1): two more counts, the community pages' ways in and the town calendars kept; none here.
  [{ calendars: 1, counters: 2, links: 0, feeds: 0 }, ['c/BBBBBBBBBB', 'k/' + new Date(T).toISOString().slice(0, 10) + '/abc', 'p/' + new Date(T).toISOString().slice(0, 13) + '/BBBBBBBBBB']]);
c('the sweep runs monthly, by its own name', [SW.config.schedule, SW.FN], ['@monthly', 'calendar-sweep-1.1']);

console.log('\n-- payments on: a new shared calendar needs the full version --');
Object.assign(process.env, { TERRAIN_BILLING: 'on', STRIPE_SECRET_KEY: 'sk_test_abc123', STRIPE_PRICE_YEAR: 'price_year1', STRIPE_PRICE_MONTH: 'price_month1' });
r = await post({ op: 'put', cal: CAL }, { tok: regTok('PlanLessReg1') });
c('no plan: 402 plan, nothing kept', [r.s, r.j.code], [402, 'plan']);
r = await post({ op: 'put', cal: CAL }, { tok: regTok('PlanLessReg1') });
const keep = S.keys('c/').length;
for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH']) delete process.env[k];
c('payments off again: made', (await post({ op: 'put', cal: CAL }, { tok: regTok('PlanLessReg1') })).s, 200);
c('…one more calendar than before', S.keys('c/').length, keep + 1);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
