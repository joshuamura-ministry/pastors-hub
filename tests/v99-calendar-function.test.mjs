// v10.99.0 · calendar.mjs calendar-1.1 and calendar-sweep-1.1: the community page (only the events marked Everyone, through a second link that
// never shows the members' link) and a town's calendar read for the pastor's device (op feed), against an in-memory Netlify Blobs store.
// No network: every request to a town calendar is answered by a stand-in (globalThis.__terrainCalFetch), and every name by a stand-in
// (globalThis.__terrainCalDns). His conference's leaders (21 Dec 2026): "Add community calendar. Calendar in township. Members only view.";
// asked which he meant, the pastor: "Both please". Every calendar, place and name below is MADE UP. Written failing-first on v10.98.0.
import { createHmac } from 'node:crypto';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n);
  if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 1400)); console.log('    want:', JSON.stringify(e).slice(0, 1400)); fail++; } else pass++; };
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
let T = Date.parse('2026-12-21T15:00:00Z'); globalThis.__terrainCalNow = () => T; globalThis.__terrainDigitalNow = () => T;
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
const ALPHA10 = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/;

c('the function says calendar-1.1', JSON.parse((await get('')).t), { ok: true, fn: 'calendar-1.1' });

console.log('\n-- each event Members only or Everyone: the community page shows only Everyone --');
const EVS = [
  { u: 'o-service', t: 'Sabbath worship', d: '2026-12-26', tm: '11:00', r: 'w', s: 'own', v: 1 },
  { u: 'o-board', t: 'Church board', d: '2027-01-11', tm: '19:00', s: 'own' },
  { u: 'o-concert', t: 'Christmas concert, all welcome', d: '2026-12-24', tm: '18:00', w: 'Sanctuary', s: 'own', v: 1 },
  { u: 'o-elders', t: 'Elders prayer', d: '2027-01-02', s: 'own', v: 'yes' },
  { u: 'bz-x', t: 'Business meeting', d: '2027-01-17', s: 'prop' },
  { u: 'pl-n1', t: 'Opening night: Evangelism meetings', d: '2027-04-02', tm: '19:00', s: 'plan', v: 1 },
  { u: 'tw-fair', t: 'Township winter market', d: '2027-01-09', s: 'town', v: true }
];
const CAL = { name: 'Sample Valley Church (demo)', lang: 'en', tz: 'America/New_York', events: EVS };
let r = await post({ op: 'put', cal: CAL });
c('made: the members\' id, the key and a community id', [r.s, ALPHA10.test(r.j.id), /^[A-Za-z0-9_-]{43}$/.test(r.j.key), ALPHA10.test(r.j.pub || ''), r.j.pub !== r.j.id], [200, true, true, true, true]);
const ID = r.j.id, KEY = r.j.key, PUB = r.j.pub;
c('the community id leads to the calendar (u/<PUB>), and the calendar names it', [S.peek('u/' + PUB), S.peek('c/' + ID).pub], [{ id: ID }, PUB]);
c('only 1 (or true) is Everyone; any other mark is members only', S.peek('c/' + ID).events.map(e => [e.u, e.v || 0]),
  [['o-service', 1], ['o-board', 0], ['o-concert', 1], ['o-elders', 0], ['bz-x', 0], ['pl-n1', 1], ['tw-fair', 1]]);
r = await get('?p=' + PUB);
let j = JSON.parse(r.t);
c('the community page: the Everyone events only, in order sent', [r.s, j.ok, j.pub, j.name, j.events.map(e => e.u)], [200, true, true, 'Sample Valley Church (demo)', ['o-service', 'o-concert', 'pl-n1', 'tw-fair']]);
c('…never the members\' id, the key or its hash', [r.t.includes(ID), 'id' in j, r.t.includes(KEY), r.t.includes(S.peek('c/' + ID).keyHash)], [false, false, false, false]);
c('…a community id in small letters works too', (await get('?p=' + PUB.toLowerCase())).s, 200);
r = await get('?p=' + PUB + '&f=ics');
c('its calendar file: text/calendar, four events', [r.s, r.h.get('content-type'), (r.t.match(/BEGIN:VEVENT/g) || []).length], [200, 'text/calendar; charset=utf-8', 4]);
c('…its events\' UIDs carry the community id, never the members\' id', [r.t.includes('UID:' + PUB + '-o-service@terrain.church'), r.t.includes(ID)], [true, false]);
c('…the board and the business meeting are not in it', [/Church board|Business meeting|Elders prayer/.test(r.t)], [false]);
r = await get('?id=' + ID);
c('the members\' page still has every event', JSON.parse(r.t).events.length, 7);
c('the members\' id is not a community id', [(await get('?p=' + ID)).s, (await get('?p=ZZZZZZZZZZ')).s, (await get('?p=nope')).s], [404, 404, 404]);

console.log('\n-- a calendar shared before 1.1 gets its community link at its next update --');
await S.setJSON('c/QQQQQQQQQQ', { id: 'QQQQQQQQQQ', keyHash: S.peek('c/' + ID).keyHash, created: T, at: T, name: 'Older Church', lang: 'en', tz: 'America/New_York', events: [] });
r = await post({ op: 'put', id: 'QQQQQQQQQQ', key: KEY, cal: { ...CAL, name: 'Older Church' } }, { reg: false });
const OLDPUB = r.j.pub;
c('its update answers with a new community id, kept with it', [r.s, ALPHA10.test(OLDPUB || ''), S.peek('c/QQQQQQQQQQ').pub, S.peek('u/' + OLDPUB)], [200, true, OLDPUB, { id: 'QQQQQQQQQQ' }]);
r = await post({ op: 'put', id: 'QQQQQQQQQQ', key: KEY, cal: { ...CAL, name: 'Older Church' } }, { reg: false });
c('…the next update keeps the same one', [r.j.pub, S.keys('u/').length], [OLDPUB, 2]);
c('…and the members\' update of the first calendar keeps its own', (await post({ op: 'put', id: ID, key: KEY, cal: CAL }, { reg: false })).j.pub, PUB);
await S.setJSON('u/WWWWWWWWWW', { id: ID });
c('a way in the calendar does not name: not found', (await get('?p=WWWWWWWWWW')).s, 404);

console.log('\n-- stopped: both links at once --');
r = await post({ op: 'delete', id: 'QQQQQQQQQQ', key: KEY }, { reg: false });
c('the key stops it: the community page, its file and its way in are gone', [r.s, (await get('?p=' + OLDPUB)).s, (await get('?p=' + OLDPUB + '&f=ics')).s, !!S.peek('u/' + OLDPUB)], [200, 404, 404, false]);
T += 401 * 864e5;
c('401 days unused: the community page is gone too, and both are taken out when asked for', [(await get('?p=' + PUB)).s, !!S.peek('c/' + ID), !!S.peek('u/' + PUB)], [404, false, false]);
T = Date.parse('2026-12-21T15:00:00Z');

console.log('\n-- a town calendar\'s address: only a public https address --');
const G = 'https://calendar.google.com/calendar/ical/abc123%40group.calendar.google.com/public/basic.ics';
for (const [why, raw, want] of [
  ['webcal:// is read over https', 'webcal://township.example.org/common/modules/iCalendar/iCalendar.aspx?catID=14&feed=calendar', 'https://township.example.org/common/modules/iCalendar/iCalendar.aspx?catID=14&feed=calendar'],
  ['http:// is read over https', 'http://library.example.org/events.ics', 'https://library.example.org/events.ics'],
  ['no scheme: https', '  library.example.org/events.ics ', 'https://library.example.org/events.ics'],
  ['the default port is dropped; a #part too', 'https://Library.Example.org:443/events.ics#today', 'https://library.example.org/events.ics'],
  ['Google Calendar\'s page becomes its calendar file', 'https://calendar.google.com/calendar/embed?src=abc123%40group.calendar.google.com&ctz=America%2FNew_York', G],
  ['…its "Add to Google" link too (cid)', 'https://calendar.google.com/calendar/u/0?cid=' + Buffer.from('abc123@group.calendar.google.com').toString('base64'), G],
  ['…and its file stays itself', G, G],
  ['localhost: refused', 'https://localhost/x.ics', null],
  ['an address in numbers: refused', 'https://127.0.0.1/x.ics', null],
  ['…the cloud\'s own address: refused', 'https://169.254.169.254/latest/meta-data/', null],
  ['…127.0.0.1 in hex: refused', 'https://0x7f.0.0.1/x.ics', null],
  ['…127.0.0.1 as one number: refused', 'https://2130706433/x.ics', null],
  ['…IPv6: refused', 'https://[::1]/x.ics', null],
  ['a name without a dot: refused', 'https://intranet/cal.ics', null],
  ['a home network\'s name: refused', 'https://printer.local/x.ics', null],
  ['the cloud\'s internal name: refused', 'https://metadata.google.internal/computeMetadata/v1/', null],
  ['another port: refused', 'https://example.org:8443/x.ics', null],
  ['a name and password: refused', 'https://user:pw@example.org/x.ics', null],
  ['ftp: refused', 'ftp://example.org/x.ics', null],
  ['a file on the server: refused', 'file:///etc/passwd', null],
  ['javascript: refused', 'javascript:alert(1)', null],
  ['nothing: refused', '', null]]) c(`feedUrl: ${why}`, M.feedUrl(raw), want);

console.log('\n-- an address inside a private network is never read --');
const blocked = ['10.1.2.3', '127.0.0.1', '0.0.0.0', '169.254.169.254', '172.16.0.1', '172.31.255.255', '192.168.1.1', '100.64.0.1', '198.18.0.1', '192.0.0.8',
  '224.0.0.1', '255.255.255.255', '::1', '::', 'fc00::1', 'fd12:3456::1', 'fe80::1', '::ffff:10.0.0.1', '::ffff:7f00:1', '64:ff9b::a00:1', '2001:db8::1', 'ff02::1',
  '2002:7f00:1::', 'not-an-ip'];
const open = ['8.8.8.8', '93.184.216.34', '172.32.0.1', '100.128.0.1', '11.0.0.1', '2606:4700:4700::1111', '2001:4860:4860::8888'];
c('every private, local, documentation and multicast address is refused', blocked.filter(ip => !M.ipBlocked(ip)), []);
c('public addresses are not', open.filter(ip => M.ipBlocked(ip)), []);
const look = (host, opts) => new Promise(res => M.safeLookup(host, opts, (err, a, f) => res(err ? { err: err.code } : { a, f })));
globalThis.__terrainCalDns = () => [{ address: '93.184.216.34', family: 4 }];
c('a name with a public address: given to the connection', await look('township.example.org', {}), { a: '93.184.216.34', f: 4 });
c('…as a list when the connection asks for all', await look('township.example.org', { all: true }), { a: [{ address: '93.184.216.34', family: 4 }] });
globalThis.__terrainCalDns = () => [{ address: '93.184.216.34', family: 4 }, { address: '10.0.0.7', family: 4 }];
c('a name that also gives a private address: refused', await look('township.example.org', {}), { err: 'EBLOCKED' });
globalThis.__terrainCalDns = () => [];
c('a name with no address: refused', await look('township.example.org', {}), { err: 'EBLOCKED' });
globalThis.__terrainCalDns = () => [{ address: '127.0.0.1', family: 4 }];
let gerr = null; try { await M.getFeed('https://rebind.example.org/x.ics'); } catch (e) { gerr = e.code; }
c('a real request to a name that points inside: stopped at the connection ("blocked"), nothing sent', gerr, 'blocked');
delete globalThis.__terrainCalDns;

console.log('\n-- reading a calendar file --');
const ICS_A = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sample//Township Calendar//EN', 'X-WR-CALNAME:Sample Township Calendar',
  'BEGIN:VEVENT', 'UID:civic-101', 'DTSTART;TZID=America/New_York:20270105T190000', 'DTEND;TZID=America/New_York:20270105T203000',
  'SUMMARY:Board of Supervisors Meeting\\, Regular', 'LOCATION:Township Building\\, 100 Sample Rd', 'DESCRIPTION:<p>Open to the public.</p>',
  'URL:https://township.example.org/calendar/101', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:civic-102', 'DTSTART;VALUE=DATE:20270703', 'DTEND;VALUE=DATE:20270706', 'SUMMARY:Sample Township Community Days', 'LOCATION:Sample Park', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:civic-103', 'DTSTART;TZID=America/New_York:20261203T100000', 'DTEND;TZID=America/New_York:20261203T110000',
  'RRULE:FREQ=WEEKLY;BYDAY=TH;UNTIL=20270128T235959Z', 'EXDATE;TZID=America/New_York:20261224T100000,20261231T100000', 'SUMMARY:Story time at the library',
  'BEGIN:VALARM', 'TRIGGER:-PT15M', 'SUMMARY:Alarm words that are not the title', 'END:VALARM', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:civic-104', 'DTSTART;VALUE=DATE:20270115', 'SUMMARY:Cancelled meeting', 'STATUS:CANCELLED', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:civic-105', 'DTSTART;VALUE=DATE:20250101', 'SUMMARY:Long ago', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:civic-106', 'DTSTART;TZID=America/New_York:20270210T183000',
  'SUMMARY:A very long title that is folded across two lines by the township calendar so that it must be unfo', ' lded', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:civic-107', 'DTSTART;VALUE=DATE:20270301', 'SUMMARY:<script>alert(1)</script>Spring cleanup', 'END:VEVENT',
  'END:VCALENDAR'].join('\r\n') + '\r\n';
const WIN = { from: '2026-11-01', to: '2028-01-31' };
let P = M.parseIcs(ICS_A, { tz: 'America/New_York', ...WIN });
const brief = evs => evs.map(e => [e.d, e.e || '', e.tm || '', e.et || '', e.t]);
c('the township\'s name', P.name, 'Sample Township Calendar');
c('every event in the window, on the church\'s clock, in order: a weekly story time without its two days off, no cancelled one, none from 2025, no alarm\'s words',
  brief(P.events), [
    ['2026-12-03', '', '10:00', '11:00', 'Story time at the library'], ['2026-12-10', '', '10:00', '11:00', 'Story time at the library'],
    ['2026-12-17', '', '10:00', '11:00', 'Story time at the library'], ['2027-01-05', '', '19:00', '20:30', 'Board of Supervisors Meeting, Regular'],
    ['2027-01-07', '', '10:00', '11:00', 'Story time at the library'], ['2027-01-14', '', '10:00', '11:00', 'Story time at the library'],
    ['2027-01-21', '', '10:00', '11:00', 'Story time at the library'], ['2027-01-28', '', '10:00', '11:00', 'Story time at the library'],
    ['2027-02-10', '', '18:30', '', 'A very long title that is folded across two lines by the township calendar so that it must be unfolded'],
    ['2027-03-01', '', '', '', 'alert(1) Spring cleanup'], ['2027-07-03', '2027-07-05', '', '', 'Sample Township Community Days']]);
const board = P.events.find(e => e.t.startsWith('Board'));
c('its place, and its notes in plain words with its page on a line of its own', [board.w, board.n], ['Township Building, 100 Sample Rd', 'Open to the public.\nhttps://township.example.org/calendar/101']);
c('each event has an id of its own that stays the same from read to read', [P.events.every(e => /^f[0-9a-f]{20}$/.test(e.u)), new Set(P.events.map(e => e.u)).size, M.parseIcs(ICS_A, { tz: 'America/New_York', ...WIN }).events[0].u],
  [true, 11, P.events[0].u]);
const ICS_B = [
  'BEGIN:VCALENDAR', 'X-WR-CALNAME:Sample Valley Library',
  'BEGIN:VEVENT', 'UID:g-1@google.com', 'DTSTART:20270112T000000Z', 'DTEND:20270112T013000Z', 'RRULE:FREQ=MONTHLY;BYDAY=2TU;COUNT=4', 'SUMMARY:Book club', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:g-1@google.com', 'RECURRENCE-ID:20270209T000000Z', 'DTSTART:20270210T000000Z', 'DTEND:20270210T013000Z', 'SUMMARY:Book club (moved)', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:g-2@google.com', 'DTSTART:20270320T150000Z', 'DURATION:PT2H', 'SUMMARY:Spring craft fair', 'END:VEVENT',
  'END:VCALENDAR'].join('\n');
P = M.parseIcs(ICS_B, { tz: 'America/New_York', ...WIN });
c('times given in UTC: on the church\'s clock, the summer hour after 14 March included; a moved day replaces its day in the repeat',
  brief(P.events), [['2027-01-11', '', '19:00', '20:30', 'Book club'], ['2027-02-09', '', '19:00', '20:30', 'Book club (moved)'],
    ['2027-03-08', '', '19:00', '20:30', 'Book club'], ['2027-03-20', '', '11:00', '13:00', 'Spring craft fair'], ['2027-04-12', '', '20:00', '21:30', 'Book club']]);
c('…on the Pacific coast, three hours earlier', brief(M.parseIcs(ICS_B, { tz: 'America/Los_Angeles', ...WIN }).events).slice(0, 1), [['2027-01-11', '', '16:00', '17:30', 'Book club']]);
const dn = s => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5), dd = l => l.map(x => `${x.y}-${String(x.m).padStart(2, '0')}-${String(x.d).padStart(2, '0')}`);
c('a daily repeat begun in 2015 still reaches today', dd(M.rruleDays({ y: 2015, m: 1, d: 1 }, 'FREQ=DAILY', dn('2027-01-03'), 2000, dn('2027-01-01'))), ['2027-01-01', '2027-01-02', '2027-01-03']);
c('…and one that ended long ago (COUNT) gives nothing', M.rruleDays({ y: 2015, m: 1, d: 1 }, 'FREQ=DAILY;COUNT=5', dn('2027-01-03'), 2000, dn('2027-01-01')), []);
c('the last Friday of each month', dd(M.rruleDays({ y: 2027, m: 1, d: 29 }, 'FREQ=MONTHLY;BYDAY=-1FR', dn('2027-03-31'))), ['2027-01-29', '2027-02-26', '2027-03-26']);
c('every other week on Monday and Wednesday', dd(M.rruleDays({ y: 2027, m: 1, d: 4 }, 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE', dn('2027-01-31'))), ['2027-01-04', '2027-01-06', '2027-01-18', '2027-01-20']);
c('the fourth Thursday of November, every year', dd(M.rruleDays({ y: 2026, m: 11, d: 26 }, 'FREQ=YEARLY;BYMONTH=11;BYDAY=4TH', dn('2027-12-31'))), ['2026-11-26', '2027-11-25']);
c('the 15th and the last day of the month', dd(M.rruleDays({ y: 2027, m: 1, d: 15 }, 'FREQ=MONTHLY;BYMONTHDAY=15,-1', dn('2027-02-28'))), ['2027-01-15', '2027-01-31', '2027-02-15', '2027-02-28']);
c('a rule it does not know: its first day only', dd(M.rruleDays({ y: 2027, m: 1, d: 15 }, 'FREQ=HOURLY', dn('2027-02-28'))), ['2027-01-15']);
c('a file of an Outlook calendar ("Eastern Standard Time") reads as New York', brief(M.parseIcs('BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:o1\r\nDTSTART;TZID="Eastern Standard Time":20270105T190000\r\nSUMMARY:Council\r\nEND:VEVENT\r\nEND:VCALENDAR', { tz: 'America/Chicago', ...WIN }).events),
  [['2027-01-05', '', '18:00', '', 'Council']]);

console.log('\n-- op feed: a town calendar read for his device --');
let asked = [];
const pages = {
  'https://township.example.org/cal.ics': { status: 200, type: 'text/calendar; charset=utf-8', text: ICS_A },
  'https://short.example.org/c': { status: 302, location: 'https://township.example.org/cal.ics' },
  'https://short.example.org/inside': { status: 302, location: 'http://10.0.0.1/admin' },
  'https://short.example.org/local': { status: 301, location: 'https://localhost:8080/' },
  'https://loop.example.org/1': { status: 302, location: '/2' }, 'https://loop.example.org/2': { status: 302, location: '/3' },
  'https://loop.example.org/3': { status: 302, location: '/4' }, 'https://loop.example.org/4': { status: 302, location: '/5' },
  'https://township.example.org/missing.ics': { status: 404, type: 'text/html', text: 'Not found' },
  'https://township.example.org/calendar.aspx': { status: 200, type: 'text/html; charset=utf-8', text: `<html><body><h1>Calendar</h1>
    <a href="/about">About the township</a><a href="webcal://township.example.org/common/modules/iCalendar/iCalendar.aspx?catID=14&amp;feed=calendar"><span>Subscribe to</span> the Township Calendar</a>
    <a href='/iCalendar.aspx'>iCalendar</a><a href="https://localhost/evil.ics">Evil</a><a href="https://township.example.org/files/budget.pdf">Budget</a></body></html>` },
  'https://big.example.org/huge.ics': { status: 200, type: 'text/calendar', text: 'BEGIN:VCALENDAR\r\n' + 'X'.repeat(3 * 1024 * 1024 + 10) }
};
globalThis.__terrainCalFetch = u => { asked.push(u); return pages[u] || { status: 404, type: 'text/plain', text: '' }; };
const logs = []; const log0 = console.log; console.log = (...a) => { logs.push(a.join(' ')); };
const feed = async (url, o = {}) => post({ op: 'feed', url, tz: 'America/New_York' }, o);
r = await feed('https://township.example.org/cal.ics', { reg: false }); const noreg = [r.s, r.j.code];
r = await feed('https://localhost/x.ics'); const badurl = [r.s, r.j.code];
r = await feed('webcal://township.example.org/cal.ics'); const first = r;
const askedFirst = asked.length;
r = await feed('https://township.example.org/cal.ics'); const again = r, askedAgain = asked.length;
T += 7 * 3600e3; r = await feed('https://township.example.org/cal.ics'); const later = asked.length; T = Date.parse('2026-12-21T15:00:00Z');
const viaShort = await feed('https://short.example.org/c');
const inside = await feed('https://short.example.org/inside'), local = await feed('https://short.example.org/local'), loop = await feed('https://loop.example.org/1');
const missing = await feed('https://township.example.org/missing.ics'), page = await feed('https://township.example.org/calendar.aspx'), huge = await feed('https://big.example.org/huge.ics');
console.log = log0;
c('a registration first', noreg, [401, 'noreg']);
c('an address it may not read: refused before anything is asked', [badurl, asked.includes('https://localhost/x.ics')], [[400, 'bad-url'], false]);
c('read: its name and events on the church\'s clock (webcal:// read over https)', [first.s, first.j.ok, first.j.url, first.j.name, first.j.events.length, first.j.events[3].t, first.j.events[3].tm],
  [200, true, 'https://township.example.org/cal.ics', 'Sample Township Calendar', 11, 'Board of Supervisors Meeting, Regular', '19:00']);
c('…the same address within six hours: given again from the store, not read again', [again.j.kept, again.j.events.length, askedAgain === askedFirst], [true, 11, true]);
c('…after six hours: read again', later, askedFirst + 1);
c('a redirect to the calendar: followed, its own address reported', [viaShort.s, viaShort.j.url, viaShort.j.events.length], [200, 'https://township.example.org/cal.ics', 11]);
c('a redirect into a private network or to localhost: refused, never asked', [inside.s, inside.j.code, local.s, local.j.code, asked.some(u => /10\.0\.0\.1|localhost/.test(u))], [400, 'blocked', 400, 'blocked', false]);
c('more than three redirects: it stops', [loop.s, loop.j.code, asked.filter(u => u.startsWith('https://loop.')).length], [502, 'feed-fail', 4]);
c('a page that is not there', [missing.s, missing.j.code], [502, 'feed-fail']);
c('a township\'s page, not its calendar: the calendar links on it, for him to choose (none to a private address, no other links)', [page.s, page.j.code, page.j.links], [422, 'not-ics', [
  { url: 'https://township.example.org/common/modules/iCalendar/iCalendar.aspx?catID=14&feed=calendar', label: 'Subscribe to the Township Calendar' },
  { url: 'https://township.example.org/iCalendar.aspx', label: 'iCalendar' }]]);
c('more than 3 MB: refused', [huge.s, huge.j.code], [422, 'too-big']);
c('a town calendar\'s address is never in the logs; its result kept by a hash', [logs.some(l => /example\.org/.test(l)), S.keys('x/').every(k => /^x\/[0-9a-f]{40}$/.test(k)), S.keys('x/').length > 0], [false, true, true]);
let lastF; for (let i = 0; i < 45; i++) lastF = await feed('https://township.example.org/cal.ics', { tok: regTok('FeedHeavyReg') });
c('40 town calendars read an hour a registration, then "busy"', [lastF.s, lastF.j.code], [429, 'busy']);
Object.assign(process.env, { TERRAIN_BILLING: 'on', STRIPE_SECRET_KEY: 'sk_test_abc123', STRIPE_PRICE_YEAR: 'price_year1', STRIPE_PRICE_MONTH: 'price_month1' });
r = await feed('https://township.example.org/cal.ics', { tok: regTok('PlanLessReg2') });
for (const k of ['TERRAIN_BILLING', 'STRIPE_SECRET_KEY', 'STRIPE_PRICE_YEAR', 'STRIPE_PRICE_MONTH']) delete process.env[k];
c('payments on: a town calendar needs the full version', [r.s, r.j.code], [402, 'plan']);
delete globalThis.__terrainCalFetch;

console.log('\n-- the monthly sweep: calendar-sweep-1.1 --');
const S2 = makeStore();
await S2.setJSON('c/AAAAAAAAAA', { id: 'AAAAAAAAAA', at: T - 30 * 864e5, pub: 'PPPPPPPPPP' }); await S2.setJSON('u/PPPPPPPPPP', { id: 'AAAAAAAAAA' });
await S2.setJSON('u/RRRRRRRRRR', { id: 'GGGGGGGGGG' });
await S2.setJSON('c/BBBBBBBBBB', { id: 'BBBBBBBBBB', at: T - 401 * 864e5, pub: 'SSSSSSSSSS' }); await S2.setJSON('u/SSSSSSSSSS', { id: 'BBBBBBBBBB' });
await S2.setJSON('x/' + 'a'.repeat(40), { at: T - 3 * 864e5, events: [] }); await S2.setJSON('x/' + 'b'.repeat(40), { at: T - 3600e3, events: [] });
await S2.setJSON('f/2026-01-01T10/abc', 3); await S2.setJSON('f/' + new Date(T).toISOString().slice(0, 13) + '/abc', 1);
await S2.setJSON('g/2026-01-01', 30); await S2.setJSON('g/' + new Date(T).toISOString().slice(0, 10), 2);
const out = await SW.sweep(S2, T);
c('a used calendar and its way in stay; an unused one and its way in go; a way in to nothing goes; an old town calendar read and old counters go',
  [out, S2.keys()], [{ calendars: 1, counters: 2, links: 2, feeds: 1 },
    ['c/AAAAAAAAAA', 'f/' + new Date(T).toISOString().slice(0, 13) + '/abc', 'g/' + new Date(T).toISOString().slice(0, 10), 'u/PPPPPPPPPP', 'x/' + 'b'.repeat(40)]]);
c('the sweep\'s name', SW.FN, 'calendar-sweep-1.1');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
