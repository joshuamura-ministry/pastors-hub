// v10.87.1 · resources.mjs (resources-1.1) op 'worship': Churches nearby's fallback when every OpenStreetMap server fails, against an
// in-memory Netlify Blobs store and a stubbed fetch: no network, no Google lookup spent. The pastor (18 Dec 2026): "some of the things are
// not populating like the church, churches … make sure everything's populating". The places below are MADE UP. Written failing-first on
// v10.87.0 (resources-1.0 refused the op as "bad").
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
let T = Date.parse('2026-12-18T15:00:00Z'); globalThis.__terrainResNow = () => T; globalThis.__terrainDigitalNow = () => T;
const SECRET = 'x'.repeat(40); process.env.TERRAIN_REG_SECRET = SECRET;
const regTok = (id = 'AbCdEfGhIjKl') => { const iat = Math.floor(T / 1000).toString(36); return `r1.${id}.${iat}.` + createHmac('sha256', SECRET).update(`terrain-reg|r1|${id}|${iat}`, 'utf8').digest('base64url').slice(0, 32); };
const CH = { lat: 40.19295, lon: -75.08731 };
const W = (name, dLat, dLon, type = 'church', extra = {}) => ({ id: 'id-' + name.replace(/\W+/g, ''), displayName: { text: name }, formattedAddress: name.length + ' Sample Rd, Warminster, PA 18974, USA',
  location: { latitude: CH.lat + dLat, longitude: CH.lon + dLon }, primaryType: type, types: [type, 'place_of_worship', 'point_of_interest'], businessStatus: 'OPERATIONAL', ...extra });
let calls = [], G = { status: 200, places: [W('Sampleton Baptist Church', 0.01, 0), W('Sample Masjid', 0.004, 0.002, 'mosque'), W('Closed Chapel', 0.002, 0, 'church', { businessStatus: 'CLOSED_PERMANENTLY' }),
  W('Far Away Church', 0.06, 0), W('Sampleton Baptist Church', 0.01, 0), W('Bad <i>Markup</i> Temple', 0.008, 0, 'hindu_temple'), W('Beth Sample Synagogue', 0.02, 0.01, 'synagogue'), W('No Point Church', 0, 0, 'church', { location: null })] };
globalThis.fetch = async (u, o = {}) => { calls.push({ u: String(u), h: o.headers || {}, b: o.body ? JSON.parse(o.body) : null });
  return { ok: G.status === 200, status: G.status, json: async () => ({ places: G.places }) }; };
process.env.GOOGLE_PLACES_KEY = 'test-key';
const M = await import(new URL('../netlify/functions/resources.mjs', import.meta.url).href);
const call = async (body, o = {}) => { const h = { 'content-type': 'application/json' }; if (o.reg !== false) h['x-terrain-reg'] = o.tok || regTok();
  const r = await M.default(new Request('https://terrain.test/.netlify/functions/resources', { method: 'POST', headers: h, body: JSON.stringify(body) }));
  return { s: r.status, j: await r.json() }; };

try {
  console.log('\n-- the door --');
  let r = await M.default(new Request('https://terrain.test/.netlify/functions/resources'));
  c('GET says resources-1.1', (await r.json()).fn, 'resources-1.1');
  r = await call({ op: 'worship', near: CH }, { reg: false });
  c('without a registration: refused before Google is asked', [r.s, r.j.code, calls.length], [401, 'noreg', 0]);
  for (const [why, b] of [['no point', { op: 'worship' }], ['a point off the earth', { op: 'worship', near: { lat: 0, lon: 200 } }], ['a point in words', { op: 'worship', near: { lat: '40', lon: '-75' } }]]) {
    r = await call(b); c(`refused: ${why}`, [r.s, r.j.code], [400, 'bad']); }
  c('…and Google never asked', calls.length, 0);

  console.log('\n-- one nearby search, nearest first --');
  r = await call({ op: 'worship', near: CH });
  c('found', [r.s, r.j.ok, r.j.kept], [200, true, false]);
  c('nearest first; closed for good, past 2.5 miles, without a point and a second row of one place left out', r.j.list.map(p => p.name),
    ['Sample Masjid', 'Bad Markup Temple', 'Sampleton Baptist Church', 'Beth Sample Synagogue']);
  c('each: name, address (no ", USA"), its kind, its point, miles from the church\'s own point', Object.keys(r.j.list[0]).sort(), ['addr', 'lat', 'lon', 'mi', 'name', 't']);
  c('the kinds from Google\'s types', r.j.list.map(p => p.t), ['mosque', 'hindu_temple', 'church', 'synagogue']);
  c('…and the address cleaned', r.j.list[2].addr, '24 Sample Rd, Warminster, PA 18974');
  const q = calls[0];
  c('Google\'s Nearby Search (New), the key on the server', [q.u, q.h['X-Goog-Api-Key']], ['https://places.googleapis.com/v1/places:searchNearby', 'test-key']);
  c('…only Pro fields asked (no phone, website, hours or rating: those are Enterprise)', q.h['X-Goog-FieldMask'].split(',').sort(),
    ['places.businessStatus', 'places.displayName', 'places.formattedAddress', 'places.location', 'places.primaryType', 'places.types']);
  c('…places of worship (Table A types only), the 20 nearest, 4 km round the church\'s point rounded to two decimals',
    [q.b.includedTypes, q.b.maxResultCount, q.b.rankPreference, q.b.locationRestriction.circle], [['church', 'mosque', 'synagogue', 'hindu_temple', 'buddhist_temple'], 20, 'DISTANCE', { center: { latitude: 40.19, longitude: -75.09 }, radius: 4000 }]);
  c('…never the church\'s name, address or the pastor', /Sampleton SDA|Greene|pastor/i.test(JSON.stringify(q.b)), false);
  c('kept 30 days by the rounded point', S.keys('w/'), ['w/40.19,-75.09']);
  c('one counted against the month', S.peek('m/2026-12/worship'), { n: 1 });

  console.log('\n-- kept, then asked again after 30 days --');
  const near2 = { lat: 40.1915, lon: -75.0921 };
  r = await call({ op: 'worship', near: near2 });
  c('a church in the same kilometre: the kept list, no new search, the miles from its own point', [r.j.kept, calls.length, r.j.list[0].mi !== undefined], [true, 1, true]);
  T += 31 * 864e5;
  r = await call({ op: 'worship', near: CH });
  c('after 30 days: searched again', [r.j.kept, calls.length], [false, 2]);

  console.log('\n-- the limits --');
  process.env.WORSHIP_MONTH_MAX = '1';   // January now: one search made this month
  r = await call({ op: 'worship', near: { lat: 41.5, lon: -76.2 } });
  c('past the month\'s searches: "cap", and Google not asked', [r.s, r.j.code, calls.length], [429, 'cap', 2]);
  process.env.WORSHIP_MONTH_MAX = '50';
  G.status = 500; r = await call({ op: 'worship', near: { lat: 41.6, lon: -76.2 } });
  c('Google failing: "google", nothing kept', [r.s, r.j.code, S.keys('w/41.6')], [502, 'google', []]);
  G.status = 200; delete process.env.GOOGLE_PLACES_KEY;
  r = await call({ op: 'worship', near: { lat: 41.7, lon: -76.2 } });
  c('no key: "off"', [r.s, r.j.code], [503, 'off']);
  process.env.GOOGLE_PLACES_KEY = 'test-key';
  r = await call({ op: 'find', cat: 'food', near: CH });
  c('the cards\' search still works beside it', [r.s, r.j.ok, r.j.cat], [200, true, 'food']);
} catch (e) { console.log('  FAIL  crashed: ' + (e && e.stack || e)); fail++; }
console.log(`\nv87-1-worship-function: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
