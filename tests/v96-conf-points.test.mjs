// v10.96.0 · the conference's churches on the map (digital.mjs op `points`, digital-1.5), against an in-memory Netlify Blobs store and a
// stubbed fetch: the Census Bureau's batch geocoder is never called. The pastor (20 Dec 2026): "when you expand it, it should also show you
// know all the Adventist churches first right … if you click county the Adventist churches in the county it'll all show up on a map."
// OpenStreetMap had no Adventist church in all of Bucks County (Terrain-work/v123), so Churches nearby also reads the conference's own list
// (Digital footprint's findings) and places each address once with the Census. Every name and address below is made up.
// Written failing-first on v10.95.1 (op points did not exist: logs/ff-v96-conf-points.log).
import { createHmac } from 'node:crypto';
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n); if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 600)); console.log('    want:', JSON.stringify(e).slice(0, 300)); } ok ? pass++ : fail++; };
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
const S = makeStore(); globalThis.__terrainDigitalStore = S;
let T = Date.parse('2026-12-20T18:00:00Z'); globalThis.__terrainDigitalNow = () => T; globalThis.__terrainDigitalSleep = async () => {};
const SECRET = 'x'.repeat(40); process.env.TERRAIN_REG_SECRET = SECRET;
const regTok = (id = 'AbCdEfGhIjKl') => { const iat = Math.floor(T / 1000).toString(36); return `r1.${id}.${iat}.` + createHmac('sha256', SECRET).update(`terrain-reg|r1|${id}|${iat}`, 'utf8').digest('base64url').slice(0, 32); };

// ---- the made-up conference list (the shape digital-read.mjs keeps at c/<slug>)
const CH = [
  { org: 'ANSA01', name: 'Sampleton Seventh-day Adventist Church', kind: 'church', address: '12 Example Rd Sampleton PA 19001-1234', town: 'Sampleton', state: 'PA', zip: '19001-1234' },
  { org: 'ANSA02', name: 'Hilltop Sample SDA Company', kind: 'company', address: '400 Ridge Sample Ave Hilltop PA 19002', town: 'Hilltop', state: 'PA', zip: '19002' },
  { org: 'ANSA03', name: 'Nowhere Sample SDA Church', kind: 'church', address: '999 Unknown Ln Faraway PA 19003', town: 'Faraway', state: 'PA', zip: '19003' },
  { org: 'ANSA04', name: 'No Address Sample Group', kind: 'group', address: '', town: null, state: null, zip: null },
  { org: 'bad', name: 'A row with a bad code', kind: 'church', address: '1 Bad St Badtown PA 19004', town: 'Badtown', state: 'PA', zip: '19004' },
];
S.poke('c/pennsylvania', { at: T - 3 * 864e5, conf: 'Pennsylvania', churches: CH });

// ---- the stubbed Census: reads the CSV the function sends; 999 is never matched; `down` makes it fail
let asked = [], down = false;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.startsWith('https://geocoding.geo.census.gov/geocoder/locations/addressbatch')) {
    const fd = o.body, bench = fd && fd.get && fd.get('benchmark'), file = fd && fd.get && fd.get('addressFile');
    const csv = file ? await file.text() : '';
    asked.push({ bench, csv });
    if (down) return { ok: false, status: 503, text: async () => 'unavailable' };
    const out = csv.trim().split('\n').map((line, i) => {
      const cells = line.split('","').map(x => x.replace(/^"|"$/g, ''));
      if (/^999 /.test(cells[1])) return `"${cells[0]}","${cells.slice(1).join(', ')}","No_Match"`;
      return `"${cells[0]}","${cells.slice(1).join(', ')}","Match","Exact","${cells.slice(1).join(', ').toUpperCase()}","${(-75.1 - i / 100).toFixed(6)},${(40.2 + i / 100).toFixed(6)}","1234","L"`;
    }).join('\n');
    return { ok: true, status: 200, text: async () => out + '\n' };
  }
  return { ok: false, status: 404, text: async () => '' };
};

const D = await import('../netlify/functions/digital.mjs');
const SW = await import('../netlify/functions/digital-sweep.mjs');
const call = async (body, tok = regTok()) => {
  const req = new Request('https://terrain.church/.netlify/functions/digital', { method: 'POST', headers: { ...(tok ? { 'x-terrain-reg': tok } : {}), 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const res = await D.default(req); return { status: res.status, j: JSON.parse(await res.text()) };
};

try {
  console.log('\n-- reading the Census\'s answer --');
  c('a matched line: its id, latitude and longitude (five decimals)', D.ptsLine('"3","10 Example Rd, Sampleton, PA, 19001","Match","Exact","10 EXAMPLE RD, SAMPLETON, PA, 19001","-75.10778619795,40.192949419951","618","L"'),
    { id: '3', lat: 40.19295, lon: -75.10779 });
  c('no match: nothing', D.ptsLine('"4","999 Unknown Ln, Faraway, PA, 19003","No_Match"'), null);
  c('a tie: nothing', D.ptsLine('"5","1 Main St, X, PA, 1","Tie"'), null);
  c('a point off the earth: nothing', D.ptsLine('"6","a","Match","Exact","a","-275,40","1","L"'), null);
  c('an empty line: nothing', D.ptsLine(''), null);
  console.log('\n-- the row sent for one church --');
  c('the street alone, then the town, state and ZIP read from the list', D.ptsRow(CH[0]), ['12 Example Rd', 'Sampleton', 'PA', '19001-1234']);
  c('a town not found in the address: the whole address as the street', D.ptsRow({ address: '5 Lone Rd Elsewhere PA 1', town: 'Sampleton', state: 'PA', zip: '1' }), ['5 Lone Rd Elsewhere PA 1', 'Sampleton', 'PA', '1']);
  c('no address: no row', D.ptsRow({ address: '  ' }), null);

  console.log('\n-- the door --');
  let r = await call({ op: 'points', conf: 'Pennsylvania' }, '');
  c('no registration: 401 noreg (the list names real churches)', [r.status, r.j.code], [401, 'noreg']);
  r = await call({ op: 'points', conf: 'Atlantis' });
  c('a conference the locator does not have: supported false, nothing asked', [r.j.supported, asked.length], [false, 0]);
  process.env.DIGITAL_CONFS = 'Ohio';
  r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('a conference not switched on: 403 not-yet, nothing asked', [r.status, r.j.code, asked.length], [403, 'not-yet', 0]);
  delete process.env.DIGITAL_CONFS;
  r = await call({ op: 'points', conf: 'Ohio' });
  c('a conference not read yet: an empty list, none:true, nothing asked', [r.status, r.j.ok, r.j.list, r.j.more, r.j.none, asked.length], [200, true, [], false, true, 0]);

  console.log('\n-- the first ask --');
  r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('one batch to the Census, benchmark Public_AR_Current', [asked.length, asked[0] && asked[0].bench], [1, 'Public_AR_Current']);
  c('three rows sent: the church with no address and the bad code are not', asked[0].csv.trim().split('\n').length, 3);
  c('each row: its index, street, town, state, ZIP, quoted', asked[0].csv.split('\n')[0], '"0","12 Example Rd","Sampleton","PA","19001-1234"');
  c('no name, no pastor, no phone in what is sent', /Sampleton Seventh|Hilltop Sample|Company|pastor/i.test(asked[0].csv), false);
  c('the two placed come back, in the list\'s order', r.j.list.map(x => x.org), ['ANSA01', 'ANSA02']);
  c('each with its name, kind, point and address', r.j.list[0], { org: 'ANSA01', name: 'Sampleton Seventh-day Adventist Church', kind: 'church', lat: 40.2, lon: -75.1, address: '12 Example Rd Sampleton PA 19001-1234' });
  c('nothing more to ask; three of three tried', [r.j.ok, r.j.more, r.j.tried, r.j.total], [true, false, 3, 3]);
  const p = S.peek('p/pennsylvania');
  c('kept at p/<slug>: the reading it belongs to, a point or 0 a church', [p.v, p.readAt, p.pts.ANSA01, p.pts.ANSA03, p.failed], [1, T - 3 * 864e5, [40.2, -75.1], 0, false]);

  console.log('\n-- asked again --');
  r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('the same list, the Census not asked again', [r.j.list.length, asked.length], [2, 1]);

  console.log('\n-- a new reading of the conference --');
  S.poke('c/pennsylvania', { at: T - 864e5, conf: 'Pennsylvania', churches: [...CH, { org: 'ANSA05', name: 'Valley Sample SDA Church', kind: 'church', address: '7 Brook Sample Rd Valley PA 19005', town: 'Valley', state: 'PA', zip: '19005' }] });
  r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('a newer list is placed afresh (its churches may have moved)', [asked.length, r.j.list.map(x => x.org)], [2, ['ANSA01', 'ANSA02', 'ANSA05']]);

  console.log('\n-- the Census down --');
  S.poke('c/pennsylvania', { at: T, conf: 'Pennsylvania', churches: CH }); down = true;
  r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('a failure: an empty list, never `more` (the page does not loop)', [r.status, r.j.ok, r.j.list, r.j.more], [200, true, [], false]);
  c('the failure kept', S.peek('p/pennsylvania').failed, true);
  const n = asked.length; down = false;
  T += 3600e3; r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('within six hours: not asked again', [asked.length, r.j.list.length], [n, 0]);
  T += 6 * 3600e3; r = await call({ op: 'points', conf: 'Pennsylvania' });
  c('after six hours: asked once more, and placed', [asked.length, r.j.list.length], [n + 1, 2]);

  console.log('\n-- a long list, a chunk a call --');
  const many = Array.from({ length: 160 }, (_, i) => ({ org: '', name: 'Sample ' + i, kind: 'church', address: `${i + 1} Sample St Town${i} PA 19${String(i).padStart(3, '0')}`, town: 'Town' + i, state: 'PA', zip: '19' + String(i).padStart(3, '0') }));
  many.forEach((x, i) => { x.org = 'ANS' + String.fromCharCode(65 + Math.floor(i / 36)) + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i % 36] + 'Z'; });
  S.poke('c/ohio', { at: T, conf: 'Ohio', churches: many });
  const before = asked.length;
  r = await call({ op: 'points', conf: 'Ohio' });
  c('150 at a time: the first call places 150 and says more', [asked.length - before, asked[asked.length - 1].csv.trim().split('\n').length, r.j.list.length, r.j.more, r.j.tried, r.j.total], [1, 150, 150, true, 150, 160]);
  r = await call({ op: 'points', conf: 'Ohio' });
  c('the next call the other 10, and no more', [asked[asked.length - 1].csv.trim().split('\n').length, r.j.list.length, r.j.more], [10, 160, false]);

  console.log('\n-- a forgotten conference forgets its points --');
  S.poke('o/pennsylvania', { at: '2026-01-01' });
  await SW.sweep('https://terrain.church');
  c('the monthly sweep deletes p/<slug> with c/<slug>', [S.peek('c/pennsylvania'), S.peek('p/pennsylvania')], [null, null]);
} catch (e) { console.log('  FAIL  threw: ' + (e && e.stack || e)); fail++; }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
