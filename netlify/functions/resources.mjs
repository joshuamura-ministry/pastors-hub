// Terrain · Community resources found nearby, closest first.                                        resources-1.1
//
// v10.79.0. The pastor (7 Dec 2026), of Community resources: "it should not send me to a search page. it should just show me the
// information immediately like places I can go … they should come whatever is the closest to that church. Those should be the ones that
// are looked at first"; "wherever it says search homeless services Montgomery County … when you click it it just populates within the
// app I don't wanna be sent outside"; "and then there should be the ability to print … a really nice PDF that will you can hand to
// somebody so they can just read it out of a paper and then make the calls themselves".
//
//   GET                                        → { ok, fn, google }
//   POST { op:'find', cat, near:{lat,lon}, lang }   (x-terrain-reg) → { ok, cat, list:[place], at, kept }
//      place = { name, addr, phone, web, maps, lat, lon, mi, hours:[…] }
//   POST { op:'worship', near:{lat,lon} }             (x-terrain-reg) → { ok, list:[{ name, addr, t, lat, lon, mi }], at, kept }   (v10.87.1)
//
// One Google place search a category (Places API (New), Text Search, the Enterprise fields: the phone, the website, the opening hours),
// biased to 10 miles round the church, up to 20 places; a place Google says is closed for good is left out; within 15 miles, closest first,
// 15 at most. The answer is kept 30 days for the same category and place (the church's point rounded to about a kilometre) and language,
// and given again at no cost. What goes to Google: the kind of place and the church's point, rounded; never the church's name or address,
// never the pastor. Nothing is logged but counts.
//
// Google's billing: Text Search Enterprise, 1,000 free a month across the project (Digital footprint's listings use the same SKU, at most
// PLACES_MONTH_MAX); RESOURCES_MONTH_MAX (default 600) a month for this lookup, then it says 'cap' and the page keeps its directories.
// 60 requests a registration an hour (this instance).
//
// resources-1.1 (v10.87.1, 18 Dec 2026). The pastor: "some of the things are not populating like the church, churches … make sure
// everything's populating". "Churches nearby" asks OpenStreetMap's free query servers from the page; on 18 Dec 2026 all three were down
// (one "at capacity", one broken, one timing out). op 'worship' is its fallback, used only when every one of them fails: Google's Nearby
// Search (New) for places of worship (church, mosque, synagogue, hindu_temple, buddhist_temple: Table A) round the church's point rounded
// to about a kilometre, 4 km, the 20 nearest (Google's most); within 2.5 miles of that point; each its name, address, kind and point. Kept
// 30 days a point. The fields asked are Nearby Search Pro's (5,000 free a month, a SKU of its own); WORSHIP_MONTH_MAX (default 2,000) a month.
//
// Environment: GOOGLE_PLACES_KEY (without it GET says google:false and the page keeps its directories), TERRAIN_REG_SECRET, RESOURCES_MONTH_MAX,
// WORSHIP_MONTH_MAX.
import { getStore } from '@netlify/blobs';
import { regId } from './digital.mjs';

export const FN = 'resources-1.1';
const STORE = 'terrain-resources';
const KEEP_DAYS = 30, RADIUS_M = 16093, WITHIN_MI = 15, MAX = 15, PER_HOUR = 60;
const now = () => (globalThis.__terrainResNow ? globalThis.__terrainResNow() : Date.now());
const month = () => new Date(now()).toISOString().slice(0, 7);
const KEY = () => (process.env.GOOGLE_PLACES_KEY || '').trim();
const capOf = (k, d) => { const v = parseInt(process.env[k] || '', 10); return Number.isFinite(v) && v >= 0 ? v : d; };
const isPlain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' } });
const fail = (code, status) => reply({ ok: false, code }, status);
const theStore = () => globalThis.__terrainResStore || getStore({ name: STORE, consistency: 'strong' });

/* what each card looks for (in English: Google reads the kind of place, the answer's language is the page's) */
export const CATS = {
  food: 'food pantry or food bank',
  ministers: 'ministerium or ministerial association or council of churches',
  housing: 'homeless shelter or housing assistance services',
  seniors: 'senior center or office of aging',
  health: 'community health center or free clinic',
  family: 'family services or social services agency',
  language: 'immigrant services or ESL classes',
  youth: 'youth center or boys and girls club or YMCA',
  library: 'public library or community center',
  civic: 'township building or borough hall or city hall',
  honour: 'police station or fire station',
  recovery: 'addiction recovery center or crisis counseling center'
};
const FIELDS = 'places.id,places.displayName,places.formattedAddress,places.location,places.nationalPhoneNumber,places.websiteUri,places.googleMapsUri,places.businessStatus,places.regularOpeningHours.weekdayDescriptions';

const clip = (s, n) => String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const miles = (a, b) => { const R = 3958.8, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lon - a.lon);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const httpsOr = (u, re) => { try { const x = new URL(String(u)); return x.protocol === 'https:' && (!re || re.test(x.href)) ? x.href.slice(0, 300) : null; } catch { return null; } };

/* one place from Google's answer, or null; every field cleaned, nothing else kept */
export function placeOf(p, near) {
  if (!isPlain(p)) return null;
  if (p.businessStatus === 'CLOSED_PERMANENTLY') return null;
  const loc = p.location, lat = loc && +loc.latitude, lon = loc && +loc.longitude;
  const name = clip(p.displayName && p.displayName.text, 120);
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const mi = Math.round(miles(near, { lat, lon }) * 10) / 10;
  if (mi > WITHIN_MI) return null;
  const phone = clip(p.nationalPhoneNumber, 30);
  return { name, addr: clip(String(p.formattedAddress || '').replace(/,\s*USA$/, ''), 160), phone: /\d{3}.*\d{4}/.test(phone) ? phone : '',
    web: httpsOr(p.websiteUri) || '', maps: httpsOr(p.googleMapsUri, /^https:\/\/(www\.|maps\.)?google\.[a-z.]+\//) || '',
    lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5, mi,
    hours: Array.isArray(p.regularOpeningHours && p.regularOpeningHours.weekdayDescriptions) ? p.regularOpeningHours.weekdayDescriptions.slice(0, 7).map(x => clip(x, 60)) : [] };
}
/* closest first; one row a name and address (Google can list a place twice) */
export function sortPlaces(list) {
  const seen = new Set(), out = [];
  for (const p of list.slice().sort((a, b) => a.mi - b.mi || a.name.localeCompare(b.name))) {
    const k = (p.name + '|' + p.addr).toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push(p);
  }
  return out.slice(0, MAX);
}

async function bump(store, key, max) {
  if (max <= 0) return false;
  for (let i = 0; i < 4; i++) {
    const cur = typeof store.getWithMetadata === 'function' ? await store.getWithMetadata(key, { type: 'json' }) : null;
    const n = cur && cur.data && cur.data.n || 0; if (n >= max) return false;
    const w = cur ? await store.setJSON(key, { n: n + 1 }, { onlyIfMatch: cur.etag }) : await store.setJSON(key, { n: 1 }, { onlyIfNew: true });
    if (!w || w.modified !== false) return true;
  }
  return false;
}
const SEEN = new Map();   // a registration's requests this hour (this instance)
function tooMany(reg) {
  const h = Math.floor(now() / 3600e3), k = reg + '|' + h, n = (SEEN.get(k) || 0) + 1;
  SEEN.set(k, n); if (SEEN.size > 2000) for (const key of SEEN.keys()) if (!key.endsWith('|' + h)) SEEN.delete(key);
  return n > PER_HOUR;
}
/* v10.87.1: the places of worship near the church (Churches nearby's fallback) */
export const WORSHIP_TYPES = ['church', 'mosque', 'synagogue', 'hindu_temple', 'buddhist_temple'];
const WORSHIP_FIELDS = 'places.displayName,places.formattedAddress,places.location,places.businessStatus,places.primaryType,places.types';
const WORSHIP_R_M = 4000, WORSHIP_MI = 2.5;
export function worshipOf(p, near) {
  if (!isPlain(p)) return null;
  if (p.businessStatus === 'CLOSED_PERMANENTLY') return null;
  const loc = p.location, lat = loc && +loc.latitude, lon = loc && +loc.longitude;
  const name = clip(p.displayName && p.displayName.text, 120);
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const mi = Math.round(miles(near, { lat, lon }) * 100) / 100;
  if (mi > WORSHIP_MI) return null;
  const types = [p.primaryType, ...(Array.isArray(p.types) ? p.types : [])];
  const t = WORSHIP_TYPES.find(x => types.includes(x)) || 'church';
  return { name, addr: clip(String(p.formattedAddress || '').replace(/,\s*USA$/, ''), 160), t, lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5, mi };
}
export function shapeWorship(b) {
  if (!isPlain(b) || b.op !== 'worship') return null;
  const n = b.near;
  if (!isPlain(n) || !Number.isFinite(n.lat) || !Number.isFinite(n.lon) || Math.abs(n.lat) > 90 || Math.abs(n.lon) > 180) return null;
  return { op: 'worship', near: { lat: Math.round(n.lat * 100) / 100, lon: Math.round(n.lon * 100) / 100 }, exact: { lat: n.lat, lon: n.lon } };
}
const worshipKey = s => `w/${s.near.lat.toFixed(2)},${s.near.lon.toFixed(2)}`;
const worshipNear = (list, exact) => list.map(p => ({ ...p, mi: Math.round(miles(exact, p) * 100) / 100 })).sort((a, b) => a.mi - b.mi || a.name.localeCompare(b.name));
export async function worship(store, s) {
  const kk = worshipKey(s);
  let kept = null; try { kept = await store.get(kk, { type: 'json' }); } catch { kept = null; }
  if (isPlain(kept) && Array.isArray(kept.list) && now() - (kept.at || 0) < KEEP_DAYS * 864e5) return { list: worshipNear(kept.list, s.exact), at: kept.at, kept: true };
  const key = KEY(); if (!key) return { code: 'off' };
  if (!(await bump(store, `m/${month()}/worship`, capOf('WORSHIP_MONTH_MAX', 2000)))) return { code: 'cap' };
  let j = null;
  try {
    const r = await fetch('https://places.googleapis.com/v1/places:searchNearby', { method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': WORSHIP_FIELDS },
      body: JSON.stringify({ includedTypes: WORSHIP_TYPES, maxResultCount: 20, rankPreference: 'DISTANCE', languageCode: 'en', regionCode: 'us',
        locationRestriction: { circle: { center: { latitude: s.near.lat, longitude: s.near.lon }, radius: WORSHIP_R_M } } }) });
    if (!r.ok) { console.log('resources: worship google', r.status); return { code: 'google' }; }
    j = await r.json();
  } catch { console.log('resources: worship google failed'); return { code: 'google' }; }
  const seen = new Set(), list = [];
  for (const p of (Array.isArray(j && j.places) ? j.places : []).map(x => worshipOf(x, s.near)).filter(Boolean)) {
    const k = (p.name + '|' + p.addr).toLowerCase(); if (seen.has(k)) continue; seen.add(k); list.push(p);
  }
  const at = now();
  try { await store.setJSON(kk, { at, list }); } catch { /* kept next time */ }
  console.log('resources: ' + JSON.stringify({ op: 'worship', n: list.length }));
  return { list: worshipNear(list, s.exact), at, kept: false };
}

export function shape(b) {
  if (!isPlain(b) || b.op !== 'find' || typeof b.cat !== 'string' || !Object.prototype.hasOwnProperty.call(CATS, b.cat)) return null;
  const n = b.near;
  if (!isPlain(n) || !Number.isFinite(n.lat) || !Number.isFinite(n.lon) || Math.abs(n.lat) > 90 || Math.abs(n.lon) > 180) return null;
  return { cat: b.cat, near: { lat: Math.round(n.lat * 100) / 100, lon: Math.round(n.lon * 100) / 100 }, exact: { lat: n.lat, lon: n.lon }, lang: b.lang === 'es' ? 'es' : 'en' };
}
const keptKey = s => `k/${s.cat}/${s.near.lat.toFixed(2)},${s.near.lon.toFixed(2)}/${s.lang}`;

export async function find(store, s) {
  const kk = keptKey(s);
  let kept = null; try { kept = await store.get(kk, { type: 'json' }); } catch { kept = null; }
  if (isPlain(kept) && Array.isArray(kept.list) && now() - (kept.at || 0) < KEEP_DAYS * 864e5) {
    /* the distances from this church's own point (the kept list was made from the rounded one) */
    return { list: sortPlaces(kept.list.map(p => ({ ...p, mi: Math.round(miles(s.exact, p) * 10) / 10 })).filter(p => p.mi <= WITHIN_MI)), at: kept.at, kept: true };
  }
  const key = KEY(); if (!key) return { code: 'off' };
  if (!(await bump(store, `m/${month()}/find`, capOf('RESOURCES_MONTH_MAX', 600)))) return { code: 'cap' };
  let j = null;
  try {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', { method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
      body: JSON.stringify({ textQuery: CATS[s.cat], pageSize: 20, languageCode: s.lang, regionCode: 'us',
        locationBias: { circle: { center: { latitude: s.near.lat, longitude: s.near.lon }, radius: RADIUS_M } } }) });
    if (!r.ok) { console.log('resources: google', r.status); return { code: 'google' }; }
    j = await r.json();
  } catch { console.log('resources: google failed'); return { code: 'google' }; }
  const list = sortPlaces((Array.isArray(j && j.places) ? j.places : []).map(p => placeOf(p, s.near)).filter(Boolean));
  const at = now();
  try { await store.setJSON(kk, { at, list }); } catch { /* kept next time */ }
  console.log('resources: ' + JSON.stringify({ cat: s.cat, n: list.length }));
  return { list: sortPlaces(list.map(p => ({ ...p, mi: Math.round(miles(s.exact, p) * 10) / 10 })).filter(p => p.mi <= WITHIN_MI)), at, kept: false };
}

export default async function handler(request) {
  if (request.method === 'GET') return reply({ ok: true, fn: FN, google: !!KEY() });
  if (request.method !== 'POST') return fail('method', 405);
  const reg = regId(request.headers.get('x-terrain-reg'));
  if (!reg) return reply({ ok: false, code: 'noreg', error: 'Register on the first page to use Terrain.' }, 401);
  let b = null; try { b = await request.json(); } catch { b = null; }
  const w = shapeWorship(b);
  if (w) {
    if (tooMany(reg)) return fail('busy', 429);
    const out = await worship(theStore(), w);
    if (out.code) return fail(out.code, out.code === 'cap' ? 429 : out.code === 'off' ? 503 : 502);
    return reply({ ok: true, list: out.list, at: out.at, kept: out.kept });
  }
  const s = shape(b);
  if (!s) return fail('bad', 400);
  if (tooMany(reg)) return fail('busy', 429);
  const out = await find(theStore(), s);
  if (out.code) return fail(out.code, out.code === 'cap' ? 429 : out.code === 'off' ? 503 : 502);
  return reply({ ok: true, cat: s.cat, list: out.list, at: out.at, kept: out.kept });
}
