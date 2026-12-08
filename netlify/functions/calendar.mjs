// Terrain · the church calendar, shared with the church.                                              calendar-1.0
//
// v10.81.0. The pastor (7 Dec 2026), asked for a calendar of his own in Terrain that fills itself from the holidays, the conference, the
// Planner and his proposals, with a month and a year PDF, a read-only link for members' phones and a calendar members add to Google, Apple
// or Outlook: "yes", then "do calendar pelase". His device keeps the calendar; this function keeps only what he chooses to share.
//
//   GET                                     → { ok, fn }
//   GET  ?id=<ID>&f=ics                     → text/calendar (public: a subscription for Google, Apple, Outlook)
//   GET  ?id=<ID>                           → { ok, name, lang, tz, at, events } (public: the members' page, #cal=<ID>)
//   POST { op:'put', cal }  (x-terrain-reg) → { ok, id, key }   a new shared calendar; the key is given once, only its hash is kept
//   POST { op:'put', id, key, cal }         → { ok, id, at }     the same link, new contents
//   POST { op:'delete', id, key }           → { ok }             the link stops at once
//      cal = { name, lang:'en'|'es', tz, events:[ev] }
//      ev  = { u (its id), t (title), d 'YYYY-MM-DD', e? (last day), tm? / et? 'HH:MM', w? (place), n? (notes), r? 'w'|'m'|'y', u2? (until), s? (source) }
//
// The store `terrain-calendar`: c/<ID> = { id, keyHash, created, at, name, lang, tz, events }, k/<day>/<reg> (creates a day), p/<hour>/<ID>
// (updates an hour). Nothing is logged but codes and counts. A calendar not updated for 400 days is gone (calendar-sweep.mjs, and at once
// when it is asked for). Once payments are on (TERRAIN_BILLING), a new shared calendar needs the full version (account.mjs's fullFor).
//
// Environment: TERRAIN_REG_SECRET (the registration token, as census, gifts, connect and present ask). No other variable.
import { getStore } from '@netlify/blobs';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { regId } from './digital.mjs';
import { billingOn, fullFor } from './account.mjs';

export const FN = 'calendar-1.0';
const STORE = 'terrain-calendar';
export const KEEP_DAYS = 400;
export const LIMITS = { events: 2000, body: 524288, title: 120, place: 120, notes: 500, name: 80, createsDay: 12, putsHour: 120, spanDays: 60 };
const CODE_ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // no 0/O, 1/I/L (as connection cards)
const ID_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/;
const KEY_RE = /^[A-Za-z0-9_-]{43}$/;
const now = () => (globalThis.__terrainCalNow ? globalThis.__terrainCalNow() : Date.now());
const isPlain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const headers = { 'content-type': 'application/json', 'cache-control': 'private, no-store' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
const fail = (code, status) => reply({ ok: false, code }, status);
const theStore = () => globalThis.__terrainCalStore || getStore({ name: STORE, consistency: 'strong' });
const sha = s => createHash('sha256').update(String(s), 'utf8').digest();
const shaHex = s => sha(s).toString('hex');
const secretOk = (given, hex) => { if (!KEY_RE.test(String(given || '')) || !/^[0-9a-f]{64}$/.test(String(hex || ''))) return false;
  return timingSafeEqual(sha(given), Buffer.from(hex, 'hex')); };
function newId() { let s = ''; while (s.length < 10) for (const x of randomBytes(16)) if (x < 248 && s.length < 10) s += CODE_ALPHA[x % 31]; return s; }
class Fail extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const need = (ok, status, code) => { if (!ok) throw new Fail(status, code); };

/* ---- plain words only ---- */
export function plain(s, n) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
}
const one = (s, n) => plain(s, n).replace(/\n+/g, ' ');
const dayOk = d => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d || ''))) return false; const x = new Date(d + 'T12:00:00Z');
  return Number.isFinite(+x) && x.toISOString().slice(0, 10) === d && +d.slice(0, 4) >= 2000 && +d.slice(0, 4) <= 2100; };
const timeOk = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t || ''));
const dayDiff = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const TZ_RE = /^[A-Za-z]+(?:\/[A-Za-z0-9_+-]+){0,2}$/;

/* one event, cleaned; null when it cannot be one */
export function evClean(e) {
  if (!isPlain(e)) return null;
  const t = one(e.t, LIMITS.title), d = String(e.d || '');
  if (!t || !dayOk(d)) return null;
  const out = { u: /^[A-Za-z0-9_-]{1,64}$/.test(String(e.u || '')) ? String(e.u) : null, t, d };
  if (!out.u) return null;
  if (e.e != null && e.e !== '' && e.e !== d) { if (!dayOk(e.e)) return null; const n = dayDiff(d, e.e); if (n < 0 || n > LIMITS.spanDays) return null; out.e = e.e; }
  if (e.tm != null && e.tm !== '') { if (!timeOk(e.tm)) return null; out.tm = e.tm;
    if (e.et != null && e.et !== '') { if (!timeOk(e.et)) return null; if (!out.e && e.et <= e.tm) return null; out.et = e.et; } }
  const w = one(e.w, LIMITS.place); if (w) out.w = w;
  const n = plain(e.n, LIMITS.notes); if (n) out.n = n;
  if (e.r != null && e.r !== '') { if (!['w', 'm', 'y'].includes(e.r)) return null; out.r = e.r;
    if (e.u2 != null && e.u2 !== '') { if (!dayOk(e.u2) || e.u2 < d) return null; out.u2 = e.u2; } }
  if (/^[a-z]{2,5}$/.test(String(e.s || ''))) out.s = e.s;
  return out;
}
export function calClean(c) {
  if (!isPlain(c) || !Array.isArray(c.events)) return null;
  if (c.events.length > LIMITS.events) return null;
  const events = [], seen = new Set();
  for (const raw of c.events) { const e = evClean(raw); if (!e) return null; if (seen.has(e.u)) return null; seen.add(e.u); events.push(e); }
  const tz = TZ_RE.test(String(c.tz || '')) ? String(c.tz) : 'America/New_York';
  return { name: one(c.name, LIMITS.name) || 'Church calendar', lang: c.lang === 'es' ? 'es' : 'en', tz, events };
}

/* ---- the calendar file (RFC 5545) ---- */
const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/* a line of at most 75 octets; the rest folded with CRLF + one space, never inside a character */
export function fold(line) {
  const b = Buffer.from(line, 'utf8'); if (b.length <= 75) return line;
  const out = []; let cur = '', size = 0, first = true;
  for (const ch of line) { const n = Buffer.byteLength(ch, 'utf8'), max = first ? 75 : 74;
    if (size + n > max) { out.push(cur); cur = ''; size = 0; first = false; }
    cur += ch; size += n; }
  out.push(cur); return out.join('\r\n ');
}
const ymd = d => d.replace(/-/g, '');
const addDay = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
/* the repeat rule: every week; every month on the same week and day (the fifth is the last); every year */
export function rrule(e) {
  if (!e.r) return '';
  const D = new Date(e.d + 'T12:00:00Z'), until = e.u2 ? ';UNTIL=' + ymd(e.u2) + (e.tm ? 'T235959' : '') : '';
  if (e.r === 'w') return 'FREQ=WEEKLY' + until;
  if (e.r === 'y') return 'FREQ=YEARLY' + until;
  const n = Math.ceil(D.getUTCDate() / 7);
  return 'FREQ=MONTHLY;BYDAY=' + (n >= 5 ? '-1' : String(n)) + WD[D.getUTCDay()] + until;
}
export function toIcs(rec) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Muraworks//Terrain ' + FN + '//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + icsText(rec.name), 'X-WR-TIMEZONE:' + rec.tz, 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H'];
  const st = stamp(rec.at || now());
  for (const e of rec.events) {
    L.push('BEGIN:VEVENT', 'UID:' + rec.id + '-' + e.u + '@terrain.church', 'DTSTAMP:' + st);
    if (e.tm) {
      L.push('DTSTART:' + ymd(e.d) + 'T' + e.tm.replace(':', '') + '00');
      const end = e.et ? (e.e || e.d) : null;
      if (end) L.push('DTEND:' + ymd(end) + 'T' + e.et.replace(':', '') + '00');
      else L.push('DURATION:PT1H');
    } else {
      L.push('DTSTART;VALUE=DATE:' + ymd(e.d), 'DTEND;VALUE=DATE:' + ymd(addDay(e.e || e.d, 1)));
    }
    const r = rrule(e); if (r) L.push('RRULE:' + r);
    L.push('SUMMARY:' + icsText(e.t));
    if (e.w) L.push('LOCATION:' + icsText(e.w));
    if (e.n) L.push('DESCRIPTION:' + icsText(e.n));
    L.push('TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

/* ---- counters ---- */
async function bump(store, key, max) {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getWithMetadata(key);
    const n = cur && Number.isFinite(+cur.data) ? +cur.data : 0;
    if (n >= max) return false;
    const r = cur ? await store.setJSON(key, n + 1, { onlyIfMatch: cur.etag }) : await store.setJSON(key, 1, { onlyIfNew: true });
    if (r && r.modified !== false) return true;
  }
  return false;
}
const expired = rec => !rec || now() - (rec.at || rec.created || 0) > KEEP_DAYS * 864e5;
async function read(store, id) {
  const rec = await store.get('c/' + id, { type: 'json' });
  if (!rec) return null;
  if (expired(rec)) { try { await store.delete('c/' + id); } catch {} return null; }
  return rec;
}

export default async (request) => {
  const url = new URL(request.url);
  try {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const id = url.searchParams.get('id');
      if (id == null) return reply({ ok: true, fn: FN });
      const ID = String(id).replace(/\.ics$/i, '').toUpperCase();
      need(ID_RE.test(ID), 404, 'no-cal');
      const rec = await read(theStore(), ID);
      need(rec, 404, 'no-cal');
      if (url.searchParams.get('f') === 'ics')
        return new Response(toIcs(rec), { status: 200, headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'public, max-age=300',
          'content-disposition': 'inline; filename="church-calendar.ics"' } });
      return new Response(JSON.stringify({ ok: true, id: rec.id, name: rec.name, lang: rec.lang, tz: rec.tz, at: rec.at, events: rec.events }),
        { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } });
    }
    need(request.method === 'POST', 405, 'method');
    const text = await request.text();
    need(text.length <= LIMITS.body, 400, 'bad');
    let b; try { b = JSON.parse(text); } catch { b = null; }
    need(isPlain(b), 400, 'bad');
    const store = theStore();
    if (b.op === 'delete') {
      const ID = String(b.id || '');
      need(ID_RE.test(ID), 400, 'bad');
      const rec = await store.get('c/' + ID, { type: 'json' });
      need(rec, 404, 'no-cal');
      need(secretOk(b.key, rec.keyHash), 403, 'bad-key');
      await store.delete('c/' + ID);
      return reply({ ok: true });
    }
    need(b.op === 'put', 400, 'bad');
    if (b.id != null || b.key != null) {
      const ID = String(b.id || '');
      need(ID_RE.test(ID), 400, 'bad');
      const rec = await read(store, ID);
      need(rec, 404, 'no-cal');
      need(secretOk(b.key, rec.keyHash), 403, 'bad-key');
      const cal = calClean(b.cal); need(cal, 400, 'bad');
      need(await bump(store, 'p/' + new Date(now()).toISOString().slice(0, 13) + '/' + ID, LIMITS.putsHour), 429, 'busy');
      const at = now();
      await store.setJSON('c/' + ID, { ...rec, ...cal, at });
      return reply({ ok: true, id: ID, at });
    }
    const reg = regId(request.headers.get('x-terrain-reg'));
    need(reg, 401, 'noreg');
    if (billingOn() && !(await fullFor(request)).full) throw new Fail(402, 'plan');   // the full version, once payments are on
    const cal = calClean(b.cal); need(cal, 400, 'bad');
    need(await bump(store, 'k/' + new Date(now()).toISOString().slice(0, 10) + '/' + shaHex('terrain-cal|' + reg).slice(0, 24), LIMITS.createsDay), 429, 'busy');
    const key = randomBytes(32).toString('base64url'), at = now();
    let ID = '';
    for (let i = 0; i < 6 && !ID; i++) {
      const tryId = newId();
      const r = await store.setJSON('c/' + tryId, { id: tryId, keyHash: shaHex(key), created: at, at, ...cal }, { onlyIfNew: true });
      if (r && r.modified !== false) ID = tryId;
    }
    need(ID, 503, 'busy');
    return reply({ ok: true, id: ID, key, at });
  } catch (e) {
    if (e instanceof Fail) { console.log(JSON.stringify({ fn: FN, code: e.code })); return fail(e.code, e.status); }
    console.log(JSON.stringify({ fn: FN, code: 'error' }));
    return fail('error', 500);
  }
};
