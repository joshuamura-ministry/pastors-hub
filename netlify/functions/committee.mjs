// Terrain · the nominating committee's file, shared read-only with named administrators.            committee-1.1
//
// v10.85.0. The pastor (8 Dec 2026): Spiritual Gifts results should "go into a very organized file for the pastor and administrators to
// see, mainly the nominating committee and those who are electing or nominating leaders for the church"; then "Yes, build a view link for
// administrators, but we also need to confirm with someone's email. They have to register." His device makes the file (offices, then
// members A–Z: top gifts, heart areas, when free, skills, languages, confirmations; never raw answers, emails or private notes) and
// publishes a copy here; he names the people (at most 12 emails) and sends the one link himself (Terrain sends nothing).
//
//   GET                                                   → { ok, fn, auth }   auth: sign-in is set up (Firebase, account.mjs)
//   POST { op:'put', emails, file }       (x-terrain-reg) → { ok, id, key, rtok, at, expires, people }  a new link; key and rtok given once
//   POST { op:'put', id, key, emails?, file?, renew? }    → { ok, id, at, expires, people }   the list, the file, or 120 more days
//   POST { op:'status', id, key }                         → { ok, at, expires, people }       people: [{ at }] in his order, at = confirmed
//   POST { op:'stop', id, key }                           → { ok }                            the link dies at once
//   POST { op:'open', id, rtok }  (x-terrain-reg, x-terrain-session)
//        → { ok, file, at, expires }  only when the session's confirmed email is on his list
//        → 401 noreg (register first) · 401 signin (confirm your email) · 404 gone (stopped, ended or a wrong link)
//        → 403 not-listed { email: their own }   nothing else: not the church, not a count, not a member
//
// CONFIRMING AN EMAIL. Only Terrain's sign-in counts (account.mjs: Firebase's ID token checked against Google's keys, email_verified, then
// Terrain's own 30-day session, x-terrain-session). Registration's own sign-in (register.mjs) proves nothing about an address and is never
// accepted. Without Firebase's settings no link can be made (503 auth-off): the page says sign-in must be turned on first.
//
// STORAGE. Netlify Blobs "terrain-committee": l/<ID> = { v, id, keyHash, rtokHash, created, at, expires, people:[{h, at}], file } where h
// is a keyed hash of the email (lowercased, trimmed; HMAC with TERRAIN_REG_SECRET), never the address; k/<day>/<reg> creates a day,
// p/<hour>/<ID> updates an hour, o/<hour>/<ID> opens a link an hour, u/<hour>/<uid hash> opens a person an hour. A link is kept until he
// stops it or its 120 days end (committee-sweep.mjs deletes it then). Nothing is logged but codes.
//
// Environment: TERRAIN_REG_SECRET, FIREBASE_WEB_API_KEY, FIREBASE_PROJECT_ID (through account.mjs). No other variable.
import { getStore } from '@netlify/blobs';
import { randomBytes, createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { regId } from './digital.mjs';
import { billingOn, fullFor, signInOn, emailOfSession } from './account.mjs';

// v10.97.0 (committee-1.1): an office's person may carry y (said yes to this office on their report), a member w (where they would like
// to serve: words, 12 at most) and sv (where they serve now, a line); the pastor (20 Dec 2026): "the pastor will know that they actually
// wanna serve in those areas and potentially you know talk to the nominating committee to consider them"
export const FN = 'committee-1.1';
const STORE = 'terrain-committee';
export const SEASON_DAYS = 120;
export const LIMITS = { body: 2097152, emails: 12, members: 3000, offices: 80, perOffice: 40, createsDay: 5, putsHour: 60, opensHourLink: 120, opensHourPerson: 10 };
const CODE_ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ID_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/;
const KEY_RE = /^[A-Za-z0-9_-]{43}$/, RTOK_RE = /^[A-Za-z0-9_-]{32}$/;
const now = () => (globalThis.__terrainCommitteeNow ? globalThis.__terrainCommitteeNow() : Date.now());
const isPlain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const headers = { 'content-type': 'application/json', 'cache-control': 'private, no-store' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
const theStore = () => globalThis.__terrainCommitteeStore || getStore({ name: STORE, consistency: 'strong' });
const env = k => String(process.env[k] || '').trim().replace(/^["']+|["']+$/g, '').trim();
const regSecret = () => { const v = env('TERRAIN_REG_SECRET'); return v.length >= 32 ? v : ''; };
const sha = s => createHash('sha256').update(String(s), 'utf8').digest();
const shaHex = s => sha(s).toString('hex');
const secretOk = (given, hex, re) => { if (!re.test(String(given || '')) || !/^[0-9a-f]{64}$/.test(String(hex || ''))) return false;
  return timingSafeEqual(sha(given), Buffer.from(hex, 'hex')); };
function newId() { let s = ''; while (s.length < 10) for (const x of randomBytes(16)) if (x < 248 && s.length < 10) s += CODE_ALPHA[x % 31]; return s; }
class Fail extends Error { constructor(status, code, extra) { super(code); this.status = status; this.code = code; this.extra = extra; } }
const need = (ok, status, code) => { if (!ok) throw new Fail(status, code); };

/* ---- the emails: lowercased, trimmed, kept only as a keyed hash ---- */
export function emailNorm(e) {
  const s = String(e == null ? '' : e).trim().toLowerCase();
  if (s.length > 254 || !/^[^@\s<>"',;]{1,64}@[^@\s<>"',;]{1,190}\.[a-z]{2,24}$/.test(s)) return null;
  return s;
}
const emailHash = e => createHmac('sha256', regSecret() || 'terrain-committee-open').update('terrain-committee-email|' + e, 'utf8').digest('hex');

/* ---- the file: only these fields, plain words, sizes checked; one thing wrong refuses the whole file ---- */
export function plain(s, n) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
}
const dayOk = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) && Number.isFinite(Date.parse(d + 'T12:00:00Z'));
const intIn = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
function words(arr, max, n) {
  if (arr == null) return [];
  if (!Array.isArray(arr) || arr.length > max) return null;
  const out = [];
  for (const x of arr) { if (typeof x !== 'string') return null; const w = plain(x, n); if (w) out.push(w); }
  return out;
}
export function fileClean(f) {
  if (!isPlain(f) || f.v !== 1) return null;
  const church = plain(f.church, 120), date = String(f.date || '');
  if (!church || !dayOk(date) || !intIn(f.took, 0, 100000) || !intIn(f.minors == null ? 0 : f.minors, 0, 100000)) return null;
  if (!Array.isArray(f.fams) || !f.fams.length || f.fams.length > 8) return null;
  const fams = [];
  for (const x of f.fams) { if (!isPlain(x) || !/^[a-z]{2,12}$/.test(String(x.k || ''))) return null; const t = plain(x.t, 60); if (!t) return null; fams.push({ k: x.k, t }); }
  const famKeys = new Set(fams.map(x => x.k));
  if (!Array.isArray(f.offices) || f.offices.length > LIMITS.offices) return null;
  const offices = [];
  for (const o of f.offices) {
    if (!isPlain(o) || !Array.isArray(o.p) || o.p.length > LIMITS.perOffice) return null;
    const t = plain(o.t, 120); if (!t) return null;
    const p = [];
    for (const x of o.p) {
      if (!isPlain(x) || (x.s !== 'r' && x.s !== 'c')) return null;
      const n = plain(x.n, 80); if (!n) return null;
      p.push({ n, s: x.s, m: x.m === true, h: x.h === true, w: plain(x.w, 160), y: x.y === true });
    }
    offices.push({ t, y: o.y === true, p });
  }
  const empty = words(f.empty, LIMITS.offices, 120); if (!empty) return null;
  if (!Array.isArray(f.members) || f.members.length > LIMITS.members) return null;
  const members = [];
  for (const m of f.members) {
    if (!isPlain(m)) return null;
    const n = plain(m.n, 80); if (!n) return null;
    const g = words(m.g, 3, 40), h = words(m.h, 12, 40), fr = words(m.f, 14, 40), k = words(m.k, 30, 60), w = words(m.w, 12, 80);
    if (!g || !h || !fr || !k || !w) return null;
    if (m.o != null && !intIn(m.o, 0, 50)) return null;
    if (m.dt != null && m.dt !== '' && !dayOk(m.dt)) return null;
    if (m.sc != null && !isPlain(m.sc)) return null;
    const sc = {};
    for (const [key, v] of Object.entries(m.sc || {})) { if (!famKeys.has(key)) return null; if (v !== null && !intIn(v, 0, 100)) return null; sc[key] = v; }
    members.push({ n, m: m.m === true, g, h, f: fr, k, l: plain(m.l, 120), o: m.o || 0, sc, dt: m.dt || '', w, sv: plain(m.sv, 80) });
  }
  return { v: 1, lang: f.lang === 'es' ? 'es' : 'en', church, date, took: f.took, minors: f.minors || 0, fams, offices, empty, members };
}

/* ---- counters ---- */
async function bump(store, key, max) {
  for (let i = 0; i < 6; i++) {
    const cur = await store.getWithMetadata(key);
    const n = cur && Number.isFinite(+cur.data) ? +cur.data : 0;
    if (n >= max) return false;
    const r = cur ? await store.setJSON(key, n + 1, { onlyIfMatch: cur.etag }) : await store.setJSON(key, 1, { onlyIfNew: true });
    if (r && r.modified !== false) return true;
  }
  return false;
}
async function upsert(store, key, fn) {
  for (let i = 0; i < 8; i++) {
    const cur = await store.getWithMetadata(key);
    if (!cur) return null;
    const next = fn(cur.data);
    if (next == null) return cur.data;
    const r = await store.setJSON(key, next, { onlyIfMatch: cur.etag });
    if (r && r.modified !== false) return next;
  }
  throw new Fail(503, 'busy');
}
const hourOf = t => new Date(t).toISOString().slice(0, 13), dayOf = t => new Date(t).toISOString().slice(0, 10);
const peopleOut = rec => rec.people.map(p => ({ at: p.at || null }));
function peopleFrom(emails, old) {
  need(Array.isArray(emails) && emails.length >= 1 && emails.length <= LIMITS.emails, 400, 'bad');
  const out = [], seen = new Set(), had = new Map((old || []).map(p => [p.h, p.at || null]));
  for (const e of emails) { const n = emailNorm(e); need(n, 400, 'bad'); const h = emailHash(n); if (seen.has(h)) continue; seen.add(h); out.push({ h, at: had.has(h) ? had.get(h) : null }); }
  return out;
}

async function opOpen(request, store, b) {
  const ID = String(b.id || ''), rtok = String(b.rtok || '');
  need(ID_RE.test(ID) && RTOK_RE.test(rtok), 404, 'gone');
  need(regId(request.headers.get('x-terrain-reg')), 401, 'noreg');
  const rec = await store.get('l/' + ID, { type: 'json' });
  need(rec && now() <= rec.expires && secretOk(rtok, rec.rtokHash, RTOK_RE), 404, 'gone');
  const who = await emailOfSession(request.headers.get('x-terrain-session'));
  need(who, 401, 'signin');
  const t = now();
  need(await bump(store, 'u/' + hourOf(t) + '/' + shaHex('terrain-committee-uid|' + who.uid).slice(0, 24), LIMITS.opensHourPerson), 429, 'busy');
  need(await bump(store, 'o/' + hourOf(t) + '/' + ID, LIMITS.opensHourLink), 429, 'busy');
  const h = emailHash(who.email);
  if (!rec.people.some(p => p.h === h)) throw new Fail(403, 'not-listed', { email: who.email });
  if (!rec.people.find(p => p.h === h).at) await upsert(store, 'l/' + ID, cur => { const p = (cur.people || []).find(x => x.h === h); if (!p || p.at) return null; p.at = t; return cur; });
  return reply({ ok: true, file: rec.file, at: rec.at, expires: rec.expires });
}

export default async (request) => {
  try {
    if (request.method === 'GET' || request.method === 'HEAD') return reply({ ok: true, fn: FN, auth: signInOn() });
    need(request.method === 'POST', 405, 'method');
    const text = await request.text();
    need(text.length <= LIMITS.body, 413, 'too-large');
    let b; try { b = JSON.parse(text); } catch { b = null; }
    need(isPlain(b), 400, 'bad');
    const store = theStore();
    if (b.op === 'open') return await opOpen(request, store, b);
    if (b.op === 'status' || b.op === 'stop' || (b.op === 'put' && (b.id != null || b.key != null))) {
      const ID = String(b.id || '');
      need(ID_RE.test(ID), 400, 'bad');
      const rec = await store.get('l/' + ID, { type: 'json' });
      need(rec, 404, 'gone');
      need(secretOk(b.key, rec.keyHash, KEY_RE), 403, 'bad-key');
      if (b.op === 'stop') { await store.delete('l/' + ID); return reply({ ok: true }); }
      if (b.op === 'status') return reply({ ok: true, at: rec.at, expires: rec.expires, people: peopleOut(rec) });
      const file = b.file != null ? fileClean(b.file) : null;
      need(b.file == null || file, 400, 'bad');
      const people = b.emails != null ? peopleFrom(b.emails, rec.people) : null;
      need(file || people || b.renew === true, 400, 'bad');
      need(await bump(store, 'p/' + hourOf(now()) + '/' + ID, LIMITS.putsHour), 429, 'busy');
      const t = now();
      const next = await upsert(store, 'l/' + ID, cur => {
        if (people) { const old = new Map((cur.people || []).map(p => [p.h, p.at || null])); cur.people = people.map(p => ({ h: p.h, at: old.has(p.h) ? old.get(p.h) : null })); }
        if (file) { cur.file = file; cur.at = t; }
        if (b.renew === true) cur.expires = t + SEASON_DAYS * 864e5;
        return cur;
      });
      need(next, 404, 'gone');
      return reply({ ok: true, id: ID, at: next.at, expires: next.expires, people: peopleOut(next) });
    }
    need(b.op === 'put', 400, 'bad');
    need(signInOn(), 503, 'auth-off');
    const reg = regId(request.headers.get('x-terrain-reg'));
    need(reg, 401, 'noreg');
    if (billingOn() && !(await fullFor(request)).full) throw new Fail(402, 'plan');
    const file = fileClean(b.file); need(file, 400, 'bad');
    const people = peopleFrom(b.emails, null);
    need(await bump(store, 'k/' + dayOf(now()) + '/' + shaHex('terrain-committee|' + reg).slice(0, 24), LIMITS.createsDay), 429, 'busy');
    const key = randomBytes(32).toString('base64url'), rtok = randomBytes(24).toString('base64url'), t = now();
    const rec = { v: 1, id: '', keyHash: shaHex(key), rtokHash: shaHex(rtok), created: t, at: t, expires: t + SEASON_DAYS * 864e5, people, file };
    let ID = '';
    for (let i = 0; i < 6 && !ID; i++) {
      const tryId = newId();
      const r = await store.setJSON('l/' + tryId, { ...rec, id: tryId }, { onlyIfNew: true });
      if (r && r.modified !== false) ID = tryId;
    }
    need(ID, 503, 'busy');
    return reply({ ok: true, id: ID, key, rtok, at: t, expires: rec.expires, people: peopleOut(rec) });
  } catch (e) {
    if (e instanceof Fail) { console.log(JSON.stringify({ fn: FN, code: e.code })); return reply({ ok: false, code: e.code, ...(e.extra || {}) }, e.status); }
    console.log(JSON.stringify({ fn: FN, code: 'error' }));
    return reply({ ok: false, code: 'error' }, 500);
  }
};
