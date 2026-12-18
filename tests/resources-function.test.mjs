// v10.79.0 · resources.mjs (resources-1.0): Community resources found nearby, against an in-memory Netlify Blobs store and a stubbed fetch: no
// network, no Google lookup spent. The pastor (7 Dec 2026): "it should not send me to a search page. it should just show me the information
// immediately like places I can go … they should come whatever is the closest to that church". The places below are MADE UP. Written
// failing-first on v10.78.0 (the file did not exist).
import { createHmac } from 'node:crypto';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n); if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 700)); console.log('    want:', JSON.stringify(e).slice(0, 500)); fail++; } else pass++; };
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
    peek(k) { const v = m.get(k); return v ? JSON.parse(v.data) : null; },
    keys(p = '') { return [...m.keys()].filter(k => k.startsWith(p)).sort(); } };
}
const S = makeStore(); globalThis.__terrainResStore = S;
let T = Date.parse('2026-12-07T15:00:00Z'); globalThis.__terrainResNow = () => T; globalThis.__terrainDigitalNow = () => T;
const SECRET = 'x'.repeat(40); process.env.TERRAIN_REG_SECRET = SECRET;
const regTok = (id = 'AbCdEfGhIjKl') => { const iat = Math.floor(T / 1000).toString(36); return `r1.${id}.${iat}.` + createHmac('sha256', SECRET).update(`terrain-reg|r1|${id}|${iat}`, 'utf8').digest('base64url').slice(0, 32); };
const CH = { lat: 40.2048, lon: -75.0996 };
const P = (name, dLat, dLon, extra = {}) => ({ id: 'id-' + name.replace(/\W+/g, ''), displayName: { text: name }, formattedAddress: name.length + ' Sample St, Warminster, PA 18974, USA',
  location: { latitude: CH.lat + dLat, longitude: CH.lon + dLon }, nationalPhoneNumber: '(215) 555-01' + String(name.length).padStart(2, '0'), websiteUri: 'https://sample.example/' + name.length,
  googleMapsUri: 'https://maps.google.com/?cid=' + name.length, businessStatus: 'OPERATIONAL', regularOpeningHours: { weekdayDescriptions: ['Monday: 9 AM – 5 PM'] }, ...extra });
let calls = [], G = { status: 200, places: [P('Far Pantry', 0.09, 0), P('Near Pantry', 0.004, 0.002), P('Middle Food Bank', 0.03, 0.01), P('Closed Pantry', 0.002, 0, { businessStatus: 'CLOSED_PERMANENTLY' }),
  P('Way Out Pantry', 0.4, 0), P('Near Pantry', 0.004, 0.002), P('Bad <b>Markup</b> Pantry', 0.01, 0, { websiteUri: 'http://insecure.example', googleMapsUri: 'https://evil.example/x' })] };
globalThis.fetch = async (u, o = {}) => { calls.push({ u: String(u), h: o.headers || {}, b: o.body ? JSON.parse(o.body) : null });
  return { ok: G.status === 200, status: G.status, json: async () => ({ places: G.places }) }; };
process.env.GOOGLE_PLACES_KEY = 'test-key';
const M = await import(new URL('../netlify/functions/resources.mjs', import.meta.url).href);
const call = async (body, o = {}) => { const h = { 'content-type': 'application/json' }; if (o.reg !== false) h['x-terrain-reg'] = o.tok || regTok();
  const r = await M.default(new Request('https://terrain.test/.netlify/functions/resources', { method: o.method || 'POST', headers: h, body: o.method === 'GET' ? undefined : JSON.stringify(body) }));
  return { s: r.status, j: await r.json() }; };

console.log('\n-- the function and its door --');
let r = await M.default(new Request('https://terrain.test/.netlify/functions/resources'));
// v10.87.1 (stale, not a regression): resources-1.1 adds op 'worship' (Churches nearby's fallback); this card's search is unchanged
c('GET says its name and that Google is set up', [r.status, (await r.json())], [200, { ok: true, fn: 'resources-1.1', google: true }]);
r = await call({ op: 'find', cat: 'food', near: CH }, { reg: false });
c('a request without a registration is refused, before Google is asked', [r.s, r.j.code, calls.length], [401, 'noreg', 0]);
for (const [why, b] of [['an unknown card', { op: 'find', cat: 'casinos', near: CH }], ['no point', { op: 'find', cat: 'food' }], ['a point off the earth', { op: 'find', cat: 'food', near: { lat: 99, lon: 0 } }], ['another op', { op: 'list', cat: 'food', near: CH }]]) {
  r = await call(b); c(`refused: ${why}`, [r.s, r.j.code], [400, 'bad']); }
c('…and Google was never asked', calls.length, 0);

console.log('\n-- one search, the places closest first --');
r = await call({ op: 'find', cat: 'food', near: CH, lang: 'en' });
c('found', [r.s, r.j.ok, r.j.cat, r.j.kept], [200, true, 'food', false]);
c('closest first; a place closed for good and one past 15 miles left out; one row a place', r.j.list.map(p => p.name), ['Near Pantry', 'Bad Markup Pantry', 'Middle Food Bank', 'Far Pantry']);
const near = r.j.list[0];
c('each place: name, address (no ", USA"), phone, website, Maps, its point, its distance, its hours', [near.addr, near.phone, near.web, near.maps.startsWith('https://maps.google.com/'), typeof near.lat, near.mi, near.hours],
  ['11 Sample St, Warminster, PA 18974', '(215) 555-0111', 'https://sample.example/11', true, 'number', 0.3, ['Monday: 9 AM – 5 PM']]);
const bad = r.j.list.find(p => /Markup/.test(p.name));
c('nothing unsafe kept: no markup, no http website, no Maps link to another site', [bad.name, bad.web, bad.maps], ['Bad Markup Pantry', '', '']);
const q = calls[0];
c('the search: the kind of place, the key on the server, the fields it needs, 10 miles round the church\'s point rounded, the page\'s language',
  [q.u, q.h['X-Goog-Api-Key'], /nationalPhoneNumber/.test(q.h['X-Goog-FieldMask']), q.b.textQuery, q.b.locationBias.circle.radius, q.b.locationBias.circle.center, q.b.languageCode, q.b.regionCode],
  ['https://places.googleapis.com/v1/places:searchText', 'test-key', true, 'food pantry or food bank', 16093, { latitude: 40.2, longitude: -75.1 }, 'en', 'us']);
c('never the church\'s name, address or the pastor: only the kind of place and the rounded point', Object.keys(q.b).sort(), ['languageCode', 'locationBias', 'pageSize', 'regionCode', 'textQuery']);
c('kept for the place and the card, and counted for the month', [S.keys('k/'), S.peek('m/2026-12/find')], [['k/food/40.20,-75.10/en'], { n: 1 }]);

console.log('\n-- kept 30 days, given again at no cost --');
r = await call({ op: 'find', cat: 'food', near: { lat: 40.2041, lon: -75.0991 }, lang: 'en' });
c('the same card near the same point: the kept list, Google not asked again, the distances from this point', [r.j.kept, calls.length, r.j.list[0].name, S.peek('m/2026-12/find')], [true, 1, 'Near Pantry', { n: 1 }]);
r = await call({ op: 'find', cat: 'food', near: CH, lang: 'es' });
c('another language is its own search', [r.j.kept, calls.length, calls[1].b.languageCode], [false, 2, 'es']);
T += 31 * 864e5;
r = await call({ op: 'find', cat: 'food', near: CH, lang: 'en' });
c('after 30 days it is looked for again', [r.j.kept, calls.length], [false, 3]);

console.log('\n-- every card has its own search --');
c('twelve cards, each with what it looks for (ministeriums and ministerial associations for the pastors)', [Object.keys(M.CATS).length, M.CATS.ministers, M.CATS.housing], [12, 'ministerium or ministerial association or council of churches', 'homeless shelter or housing assistance services']);

console.log('\n-- limits and failures --');
process.env.RESOURCES_MONTH_MAX = '1';   // the clock is in January now: one search made this month
r = await call({ op: 'find', cat: 'health', near: CH });
c('past the month\'s searches: "cap", and Google not asked', [r.s, r.j.code, calls.length], [429, 'cap', 3]);
process.env.RESOURCES_MONTH_MAX = '50';
G.status = 500; r = await call({ op: 'find', cat: 'youth', near: CH });
c('Google failing: says so (502), keeps nothing', [r.s, r.j.code, S.keys('k/youth').length], [502, 'google', 0]);
G.status = 200; delete process.env.GOOGLE_PLACES_KEY;
r = await call({ op: 'find', cat: 'library', near: CH });
c('no key on the server: "off" (the page keeps its directories)', [r.s, r.j.code], [503, 'off']);
r = await M.default(new Request('https://terrain.test/.netlify/functions/resources'));
c('…and GET says google:false', (await r.json()).google, false);
process.env.GOOGLE_PLACES_KEY = 'test-key';
let last = null; for (let i = 0; i < 62; i++) last = await call({ op: 'find', cat: 'food', near: CH }, { tok: regTok('ZzZzZzZzZzZz') });
c('60 requests a registration an hour, then "busy"', [last.s, last.j.code], [429, 'busy']);
const logs = []; const L0 = console.log; console.log = (...a) => logs.push(a.join(' '));
await call({ op: 'find', cat: 'seniors', near: CH }); console.log = L0;
c('the log line carries the card and a count, never the point or a name', logs.every(l => !/40\.2|75\.1|Pantry|Sample/.test(l)) && logs.some(l => /"cat":"seniors"/.test(l)), true);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
