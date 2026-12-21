// Terrain · the church calendar, shared with the church.                                              calendar-1.1
//
// v10.81.0. The pastor (7 Dec 2026), asked for a calendar of his own in Terrain that fills itself from the holidays, the conference, the
// Planner and his proposals, with a month and a year PDF, a read-only link for members' phones and a calendar members add to Google, Apple
// or Outlook: "yes", then "do calendar pelase". His device keeps the calendar; this function keeps only what he chooses to share.
//
// v10.99.0 (calendar-1.1). From his conference's leaders (21 Dec 2026): "Add community calendar. Calendar in township. Members only view.",
// both readings ("Both please"): (1) a township's own calendar read into his (op feed: the address he pastes, read here, never by his
// browser); (2) each event of his church Members only or Everyone: a second link, the community page, shows only the Everyone ones.
//
//   GET                                     → { ok, fn }
//   GET  ?id=<ID>&f=ics                     → text/calendar (public: a subscription for Google, Apple, Outlook; every event shared)
//   GET  ?id=<ID>                           → { ok, id, name, lang, tz, at, events } (the members' page, #cal=<ID>)
//   GET  ?p=<PUB>&f=ics                     → text/calendar of the Everyone events only; its UIDs carry <PUB>, never <ID>
//   GET  ?p=<PUB>                           → { ok, pub:true, name, lang, tz, at, events } (the community page, #events=<PUB>); never the <ID>
//   POST { op:'put', cal }  (x-terrain-reg) → { ok, id, key, pub }   a new shared calendar; the key is given once, only its hash is kept
//   POST { op:'put', id, key, cal }         → { ok, id, at, pub }    the same link, new contents (a calendar made before 1.1 gets its <PUB>)
//   POST { op:'delete', id, key }           → { ok }                 both links stop at once
//   POST { op:'feed', url, tz } (x-terrain-reg) → { ok, url, name, at, events }   a town's calendar (.ics) read for his device
//        a page that is not a calendar → 422 { ok:false, code:'not-ics', links:[{url,label}] } (the calendar links found on it)
//      cal = { name, lang:'en'|'es', tz, events:[ev] }
//      ev  = { u (its id), t (title), d 'YYYY-MM-DD', e? (last day), tm? / et? 'HH:MM', w? (place), n? (notes), r? 'w'|'m'|'y', u2? (until),
//              s? (source), v? 1 (Everyone: on the community page too) }
//
// The store `terrain-calendar`: c/<ID> = { id, keyHash, pub, created, at, name, lang, tz, events }, u/<PUB> = { id } (the community page's
// way in), k/<day>/<reg> (creates a day), p/<hour>/<ID> (updates an hour), x/<hash> (a town calendar read, kept 6 hours for anyone who
// asks for the same address), f/<hour>/<reg> (town calendars read an hour), g/<day> (the site's a day). Nothing is logged but codes and
// counts; a town calendar's address is never logged. A calendar not updated for 400 days is gone (calendar-sweep.mjs, and at once when it
// is asked for). Once payments are on (TERRAIN_BILLING), a new shared calendar and a town calendar need the full version (fullFor).
//
// A town calendar is read only over https, port 443, from a name (never a bare address), and never from an address inside a private
// network: every address the name gives is checked when the connection is made (safeLookup, so the check and the connection are one),
// and again at each of at most three redirects. 8 seconds, 3 MB, then it stops.
//
// Environment: TERRAIN_REG_SECRET (the registration token, as census, gifts, connect and present ask). No other variable.
import { getStore } from '@netlify/blobs';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import https from 'node:https';
import dns from 'node:dns';
import { isIP } from 'node:net';
import { regId } from './digital.mjs';
import { billingOn, fullFor } from './account.mjs';

export const FN = 'calendar-1.1';
const STORE = 'terrain-calendar';
export const KEEP_DAYS = 400;
export const LIMITS = { events: 2000, body: 524288, title: 120, place: 120, notes: 500, name: 80, createsDay: 12, putsHour: 120, spanDays: 60,
  feedsHour: 40, feedsDay: 3000, feedHours: 6, feedBytes: 3 * 1024 * 1024, feedMs: 8000, feedEvents: 600, feedHops: 3 };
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
  if (e.v === 1 || e.v === true) out.v = 1;   // v10.99.0: Everyone (the community page too); anything else is members only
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
/* the community page: the Everyone events only */
export const publicEvents = evs => (Array.isArray(evs) ? evs : []).filter(e => e && e.v === 1);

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

/* =====================  v10.99.0 — a town's calendar, read for his device  ===================== */

/* an address inside a private network, or one that is not a real place on the internet */
export function ipBlocked(ip) {
  ip = String(ip || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, '');
  const v = isIP(ip);
  if (v === 4) {
    const p = ip.split('.').map(Number); if (p.length !== 4 || p.some(x => !(x >= 0 && x <= 255))) return true;
    const [a, b, c] = p;
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113) || a >= 224;
  }
  if (v === 6) {
    // the IPv4 inside (::ffff:a.b.c.d, ::a.b.c.d, 64:ff9b::a.b.c.d) is checked as IPv4
    const tail = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip); if (tail && /^(::ffff:|::|64:ff9b::)/.test(ip)) return ipBlocked(tail[1]);
    const full = ip6Full(ip); if (!full) return true;
    const h = full.map(x => parseInt(x, 16));
    if (h.every(x => x === 0)) return true;                                  // ::
    if (h.slice(0, 7).every(x => x === 0) && h[7] === 1) return true;          // ::1
    if (h.slice(0, 5).every(x => x === 0) && (h[5] === 0xffff || h[5] === 0)) return ipBlocked(`${h[6] >> 8}.${h[6] & 255}.${h[7] >> 8}.${h[7] & 255}`);
    if (h[0] === 0x64 && h[1] === 0xff9b) return ipBlocked(`${h[6] >> 8}.${h[6] & 255}.${h[7] >> 8}.${h[7] & 255}`);
    if ((h[0] & 0xfe00) === 0xfc00) return true;                               // fc00::/7, private
    if ((h[0] & 0xffc0) === 0xfe80) return true;                               // fe80::/10, this link
    if ((h[0] & 0xff00) === 0xff00) return true;                               // ff00::/8, multicast
    if (h[0] === 0x2001 && h[1] === 0x0db8) return true;                       // 2001:db8::/32, documentation
    if (h[0] === 0x0100 && h[1] === 0 && h[2] === 0 && h[3] === 0) return true; // 100::/64, discard
    if (h[0] === 0x2002) return ipBlocked(`${h[1] >> 8}.${h[1] & 255}.${h[2] >> 8}.${h[2] & 255}`); // 6to4 carries an IPv4
    return false;
  }
  return true;
}
function ip6Full(ip) {
  const parts = ip.split('::'); if (parts.length > 2) return null;
  const a = parts[0] ? parts[0].split(':') : [], b = parts.length === 2 && parts[1] ? parts[1].split(':') : [];
  const fill = parts.length === 2 ? 8 - a.length - b.length : 0; if (fill < 0 || (parts.length === 1 && a.length !== 8)) return null;
  const all = [...a, ...Array(fill).fill('0'), ...b];
  return all.length === 8 && all.every(x => /^[0-9a-f]{1,4}$/.test(x)) ? all : null;
}
/* the name's addresses, checked as the connection is made (the check and the connection are one: no second asking in between) */
export function safeLookup(hostname, options, cb) {
  if (typeof options === 'function') { cb = options; options = {}; }
  const done = list => {
    if (!list.length || list.some(x => ipBlocked(x.address))) { const e = new Error('blocked'); e.code = 'EBLOCKED'; return cb(e); }
    if (options && options.all) return cb(null, list.map(x => ({ address: x.address, family: x.family })));
    cb(null, list[0].address, list[0].family);
  };
  if (globalThis.__terrainCalDns) { Promise.resolve(globalThis.__terrainCalDns(hostname)).then(l => done(l || []), () => { const e = new Error('dns'); e.code = 'ENOTFOUND'; cb(e); }); return; }
  dns.lookup(hostname, { all: true, verbatim: true }, (err, list) => { if (err) return cb(err); done(list || []); });
}
const HOST_BAD = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|onion|arpa)$/;
/* the address he pastes, made one the server may read: webcal:// and http:// read as https://; Google Calendar's page as its .ics */
export function feedUrl(raw) {
  let s = String(raw == null ? '' : raw).trim().replace(/^[<"'(]+|[>"')]+$/g, '').replace(/\s+/g, '');
  if (!s || s.length > 1000) return null;
  s = s.replace(/^webcals?:\/\//i, 'https://').replace(/^http:\/\//i, 'https://');
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s.replace(/^\/+/, '');
  let U; try { U = new URL(s); } catch { return null; }
  if (U.protocol !== 'https:' || U.username || U.password || (U.port && U.port !== '443')) return null;
  const host = U.hostname.toLowerCase().replace(/\.$/, '');
  if (!host || !host.includes('.') || isIP(host.replace(/^\[|\]$/g, '')) || HOST_BAD.test(host) || /[^a-z0-9.-]/.test(host)) return null;
  U.hash = ''; U.port = '';
  if (host === 'calendar.google.com') {
    let id = U.searchParams.get('src') || '';
    const cid = U.searchParams.get('cid');
    if (!id && cid) { try { const dec = Buffer.from(cid.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'); id = /^[^\s@]+@[^\s@]+$/.test(dec) ? dec : cid; } catch { id = cid; } }
    if (id && /^[^\s/]+$/.test(id) && !/\/ical\//.test(U.pathname)) return 'https://calendar.google.com/calendar/ical/' + encodeURIComponent(id) + '/public/basic.ics';
  }
  return 'https://' + host + U.pathname + U.search;
}
/* a page that is not a calendar: the calendar links on it (a township's "Subscribe to iCalendar"), for him to choose one */
export function findLinks(html, base) {
  const out = [], seen = new Set([base]);
  const re = /<a\b[^>]*?\bhref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi; let m, n = 0;
  while ((m = re.exec(String(html || ''))) && out.length < 8 && n++ < 4000) {
    const href = (m[2] ?? m[3] ?? m[4] ?? '').replace(/&amp;/g, '&').trim();
    if (!/\.ics(\?|$)|^webcals?:|icalendar|\/ical\b|[?&]feed=calendar|format=ical|ical=1|outlook-ical/i.test(href)) continue;
    let abs; try { abs = new URL(href.replace(/^webcals?:\/\//i, 'https://'), base).href; } catch { continue; }
    const u = feedUrl(abs); if (!u || seen.has(u)) continue; seen.add(u);
    const label = one(m[5].replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' '), 80) ||
      one(decodeURIComponent(new URL(u).pathname.split('/').filter(Boolean).pop() || new URL(u).hostname), 80);
    out.push({ url: u, label });
  }
  return out;
}
const UA = 'TerrainCalendar/1.1 (+https://terrain.church; reads a calendar a church added)';
/* one request, no redirect followed here (getFeed checks each hop) */
function fetchOnce(u) {
  if (globalThis.__terrainCalFetch) return Promise.resolve(globalThis.__terrainCalFetch(u));
  return new Promise((resolve, reject) => {
    const U = new URL(u); let settled = false;
    const end = (fn, v) => { if (!settled) { settled = true; clearTimeout(timer); fn(v); } };
    const req = https.request({ hostname: U.hostname, servername: U.hostname, port: 443, path: U.pathname + U.search, method: 'GET', lookup: safeLookup,
      headers: { 'user-agent': UA, accept: 'text/calendar, text/plain;q=0.9, text/html;q=0.5, */*;q=0.1', 'accept-encoding': 'identity' } }, resp => {
      const status = resp.statusCode || 0, location = String(resp.headers.location || ''), type = String(resp.headers['content-type'] || '');
      if (status >= 300 && status < 400) { resp.resume(); return end(resolve, { status, location, type, text: '' }); }
      const chunks = []; let size = 0;
      resp.on('data', c => { size += c.length; if (size > LIMITS.feedBytes) { req.destroy(); end(reject, new Fail(422, 'too-big')); } else chunks.push(c); });
      resp.on('end', () => { const buf = Buffer.concat(chunks); const cs = (/charset=([\w-]+)/i.exec(type) || [])[1] || 'utf-8';
        let text; try { text = new TextDecoder(cs.toLowerCase()).decode(buf); } catch { text = buf.toString('utf8'); }
        end(resolve, { status, location, type, text }); });
      resp.on('error', () => end(reject, new Fail(502, 'feed-fail')));
    });
    const timer = setTimeout(() => { req.destroy(); end(reject, new Fail(502, 'feed-fail')); }, LIMITS.feedMs);
    req.on('error', e => end(reject, e && e.code === 'EBLOCKED' ? new Fail(400, 'blocked') : new Fail(502, 'feed-fail')));
    req.end();
  });
}
/* the calendar at an address, through at most three redirects, each checked as the first */
export async function getFeed(url) {
  let u = url;
  for (let hop = 0; hop <= LIMITS.feedHops; hop++) {
    const r = await fetchOnce(u);
    if (r.status >= 300 && r.status < 400 && r.location) {
      let next; try { next = new URL(r.location.replace(/^webcals?:\/\//i, 'https://'), u).href; } catch { throw new Fail(502, 'feed-fail'); }
      const ok = feedUrl(next); need(ok, 400, 'blocked'); u = ok; continue;
    }
    need(r.status === 200, 502, 'feed-fail');
    need(String(r.text || '').length <= LIMITS.feedBytes, 422, 'too-big');
    return { url: u, text: String(r.text || ''), type: String(r.type || '') };
  }
  throw new Fail(502, 'feed-fail');
}

/* ---- reading a calendar file (RFC 5545): the events between two days, on the church's own clock ---- */
const WIN_TZ = { 'eastern standard time': 'America/New_York', 'central standard time': 'America/Chicago', 'mountain standard time': 'America/Denver',
  'us mountain standard time': 'America/Phoenix', 'pacific standard time': 'America/Los_Angeles', 'alaskan standard time': 'America/Anchorage',
  'hawaiian standard time': 'Pacific/Honolulu', 'atlantic standard time': 'America/Halifax', 'us eastern standard time': 'America/Indiana/Indianapolis',
  'utc': 'UTC', 'gmt standard time': 'Europe/London', 'coordinated universal time': 'UTC' };
const zoneOk = z => { try { new Intl.DateTimeFormat('en-US', { timeZone: z }); return true; } catch { return false; } };
function zoneOf(tzid) {
  if (!tzid) return null;
  const s = String(tzid).replace(/^"|"$/g, '').trim(), w = WIN_TZ[s.toLowerCase()]; if (w) return w;
  const m = /([A-Za-z]+\/[A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+)?)$/.exec(s); const z = m ? m[1] : s;
  return zoneOk(z) ? z : null;
}
const FMT = new Map();
function wallOf(ms, tz) {
  let f = FMT.get(tz); if (!f) { f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }); FMT.set(tz, f); }
  const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
}
const wallMs = w => Date.UTC(w.y, w.m - 1, w.d, w.h || 0, w.mi || 0, w.s || 0);
const offsetAt = (ms, tz) => wallMs(wallOf(ms, tz)) - Math.floor(ms / 1000) * 1000;
function wallToUtc(w, tz) { const g = wallMs(w); const t = g - offsetAt(g, tz); return g - offsetAt(t, tz); }
const pad = n => String(n).padStart(2, '0');
const dStr = w => `${w.y}-${pad(w.m)}-${pad(w.d)}`;
const tStr = w => `${pad(w.h)}:${pad(w.mi)}`;
function parseDt(p) {
  if (!p) return null;
  const v = String(p.value || '').trim(), m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v); if (!m) return null;
  const date = !m[4] || (p.params.VALUE || '').toUpperCase() === 'DATE';
  return { y: +m[1], m: +m[2], d: +m[3], h: date ? 0 : +m[4], mi: date ? 0 : +m[5], s: date ? 0 : +(m[6] || 0), z: !!m[7], date, zone: m[7] ? 'UTC' : zoneOf(p.params.TZID) };
}
/* a moment in its own frame to the church's wall clock */
function toChurch(w, zone, tz) {
  if (w.date) return { y: w.y, m: w.m, d: w.d, h: 0, mi: 0, s: 0, date: true };
  if (!zone || zone === tz) return { ...w, date: false };
  return { ...wallOf(wallToUtc(w, zone), tz), date: false };
}
function durMs(v) {
  const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(v || '').trim()); if (!m) return null;
  const ms = (((+(m[2] || 0) * 7 + +(m[3] || 0)) * 24 + +(m[4] || 0)) * 60 + +(m[5] || 0)) * 60e3 + +(m[6] || 0) * 1e3;
  return m[1] === '-' ? -ms : ms;
}
const unesc = s => String(s || '').replace(/\\([\\;,nN])/g, (x, c) => (c === 'n' || c === 'N' ? '\n' : c));
function parseLine(line) {
  let i = 0, q = false; for (; i < line.length; i++) { const ch = line[i]; if (ch === '"') q = !q; else if (ch === ':' && !q) break; }
  if (i >= line.length) return null;
  const head = line.slice(0, i), value = line.slice(i + 1), bits = []; let cur = '', qq = false;
  for (const ch of head) { if (ch === '"') qq = !qq; if (ch === ';' && !qq) { bits.push(cur); cur = ''; } else cur += ch; } bits.push(cur);
  const name = bits.shift().toUpperCase(), params = {};
  for (const b of bits) { const k = b.indexOf('='); if (k > 0) params[b.slice(0, k).toUpperCase()] = b.slice(k + 1).replace(/^"|"$/g, ''); }
  return { name, params, value };
}
const dayNum = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
const fromNum = n => { const x = new Date(n * 864e5); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const WDX = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
function nthWd(y, m, wd, n) {
  if (n > 0) { const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); const d = 1 + ((wd - first + 7) % 7) + (n - 1) * 7; return d <= daysIn(y, m) ? d : 0; }
  const last = daysIn(y, m), lw = new Date(Date.UTC(y, m - 1, last)).getUTCDay(); const d = last - ((lw - wd + 7) % 7) + (n + 1) * 7; return d >= 1 ? d : 0;
}
/* the days a repeat falls on, in its own frame: [{y,m,d}], from its first day, at most `max`, none after `stop` (a day number) */
export function rruleDays(start, rule, stop, max = 1000, lo = -Infinity) {
  const R = {}; for (const kv of String(rule || '').split(';')) { const k = kv.indexOf('='); if (k > 0) R[kv.slice(0, k).toUpperCase()] = kv.slice(k + 1).toUpperCase(); }
  const s0 = dayNum(start.y, start.m, start.d), iv = Math.max(1, Math.min(1000, parseInt(R.INTERVAL || '1', 10) || 1));
  const count = R.COUNT ? Math.max(0, Math.min(5000, parseInt(R.COUNT, 10) || 0)) : Infinity;
  let until = Infinity;
  if (R.UNTIL) { const m = /^(\d{4})(\d{2})(\d{2})/.exec(R.UNTIL); if (m) until = dayNum(+m[1], +m[2], +m[3]); }
  const byday = (R.BYDAY || '').split(',').filter(Boolean).map(x => { const m = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(x); return m ? { n: m[1] ? +m[1] : 0, wd: WDX[m[2]] } : null; }).filter(Boolean);
  const bymd = (R.BYMONTHDAY || '').split(',').filter(Boolean).map(Number).filter(n => n && Math.abs(n) <= 31);
  const bymon = (R.BYMONTH || '').split(',').filter(Boolean).map(Number).filter(n => n >= 1 && n <= 12);
  const out = []; let n = 0; const last = Math.min(stop, until);
  // a day before `lo` still counts toward COUNT, but is not kept (a daily repeat begun years ago never fills the list before today)
  const take = list => { for (const x of list.sort((a, b) => a - b)) { if (x < s0) continue; if (x > last || n >= count || out.length >= max) return false; n++; if (x >= lo) out.push(fromNum(x)); } return true; };
  const jump = (x, step) => (count === Infinity && x < lo - 7 * step ? x + Math.floor((lo - 7 * step - x) / step) * step : x);
  const f = R.FREQ;
  if (f === 'DAILY') {
    for (let x = jump(s0, iv), k = 0; k < 20000; x += iv, k++) { if (x > last || n >= count || out.length >= max) break; const D = fromNum(x), wd = new Date(x * 864e5).getUTCDay();
      if ((byday.length && !byday.some(b => b.wd === wd)) || (bymon.length && !bymon.includes(D.m))) continue; if (!take([x])) break; }
  } else if (f === 'WEEKLY') {
    const wds = byday.length ? byday.map(b => b.wd) : [new Date(s0 * 864e5).getUTCDay()];
    const mon = s0 - ((new Date(s0 * 864e5).getUTCDay() + 6) % 7);
    for (let w = jump(mon, 7 * iv), k = 0; k < 5000; w += 7 * iv, k++) { if (w > last || n >= count || out.length >= max) break; if (!take(wds.map(wd => w + ((wd + 6) % 7)))) break; }
  } else if (f === 'MONTHLY' || f === 'YEARLY') {
    let y = start.y, m = start.m;
    for (let k = 0; k < 3000; k++) {
      if (dayNum(y, m, 1) > last || n >= count || out.length >= max) break;
      const months = f === 'YEARLY' ? (bymon.length ? bymon : [start.m]) : [m];
      const list = [];
      for (const mm of months) {
        if (f === 'MONTHLY' && bymon.length && !bymon.includes(mm)) continue;
        if (byday.length) for (const b of byday) { if (b.n) { const d = nthWd(y, mm, b.wd, b.n); if (d) list.push(dayNum(y, mm, d)); }
          else for (let d = 1; d <= daysIn(y, mm); d++) if (new Date(Date.UTC(y, mm - 1, d)).getUTCDay() === b.wd) list.push(dayNum(y, mm, d)); }
        else if (bymd.length) for (const md of bymd) { const d = md > 0 ? md : daysIn(y, mm) + md + 1; if (d >= 1 && d <= daysIn(y, mm)) list.push(dayNum(y, mm, d)); }
        else if (start.d <= daysIn(y, mm)) list.push(dayNum(y, mm, start.d));
      }
      if (!take([...new Set(list)])) break;
      if (f === 'MONTHLY') { m += iv; while (m > 12) { m -= 12; y++; } } else y += iv;
    }
  } else take([s0]);
  return out;
}
/* the file's events between `from` and `to` ('YYYY-MM-DD'), on the clock of `tz`: [{u,t,d,e?,tm?,et?,w?,n?}], at most LIMITS.feedEvents */
export function parseIcs(text, o = {}) {
  const tz = TZ_RE.test(String(o.tz || '')) && zoneOk(o.tz) ? o.tz : 'America/New_York';
  const from = o.from, to = o.to, fromN = dayNum(+from.slice(0, 4), +from.slice(5, 7), +from.slice(8, 10)), toN = dayNum(+to.slice(0, 4), +to.slice(5, 7), +to.slice(8, 10));
  const lines = String(text || '').replace(/^\uFEFF/, '').replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  let name = '', cur = null, depth = 0; const raws = [];
  for (const line of lines) {
    if (!line) continue;
    const p = parseLine(line); if (!p) continue;
    if (p.name === 'BEGIN') { if (p.value.toUpperCase() === 'VEVENT' && !cur) { cur = { props: {}, ex: [] }; depth = 0; } else if (cur) depth++; continue; }
    if (p.name === 'END') { if (cur && depth > 0) { depth--; continue; } if (cur && p.value.toUpperCase() === 'VEVENT') { raws.push(cur); cur = null; } continue; }
    if (!cur) { if (p.name === 'X-WR-CALNAME' && !name) name = one(unesc(p.value), LIMITS.name); continue; }
    if (depth > 0) continue;   // an alarm inside the event
    if (p.name === 'EXDATE') { for (const v of p.value.split(',')) cur.ex.push({ value: v, params: p.params }); continue; }
    if (!cur.props[p.name]) cur.props[p.name] = p;
  }
  const out = [], seen = new Set(), skip = new Map();
  const key = (w, date) => dStr(w) + (date ? '' : 'T' + tStr(w));
  // a moved or cancelled day of a repeat (RECURRENCE-ID) takes that day out of the repeat
  for (const r of raws) { const rid = parseDt(r.props['RECURRENCE-ID']); const uid = String(r.props.UID ? r.props.UID.value : '');
    if (rid && uid) { const c = toChurch(rid, rid.zone, tz); if (!skip.has(uid)) skip.set(uid, new Set()); skip.get(uid).add(key(c, rid.date)); skip.get(uid).add(dStr(c)); } }
  for (const r of raws) {
    if (out.length >= LIMITS.feedEvents * 2) break;
    const P = r.props, st = parseDt(P.DTSTART); if (!st) continue;
    if (P.STATUS && /^CANCELL?ED$/i.test(P.STATUS.value.trim())) continue;
    const t = one(unesc(P.SUMMARY ? P.SUMMARY.value : ''), LIMITS.title); if (!t) continue;
    const uid = String(P.UID ? P.UID.value : t + '|' + (P.DTSTART.value || '')), isOverride = !!P['RECURRENCE-ID'];
    const w = one(unesc(P.LOCATION ? P.LOCATION.value : ''), LIMITS.place);
    const urlP = P.URL ? String(P.URL.value).trim() : '', url = /^https:\/\/[^\s<>"]+$/.test(urlP) && urlP.length <= 300 ? urlP : '';
    const desc = plain(unesc(P.DESCRIPTION ? P.DESCRIPTION.value : '').replace(/<br\s*\/?>/gi, '\n'), 300);
    const n = plain([desc, url].filter(Boolean).join('\n'), LIMITS.notes);
    const en = parseDt(P.DTEND), du = P.DURATION ? durMs(P.DURATION.value) : null;
    // its length: days for an all-day event, milliseconds for a timed one (in its own frame)
    let spanDays = 0, spanMs = null;
    if (st.date) { if (en && en.date) spanDays = Math.max(0, dayNum(en.y, en.m, en.d) - dayNum(st.y, st.m, st.d) - 1); else if (du != null) spanDays = Math.max(0, Math.round(du / 864e5) - 1); }
    else { const a = st.zone ? wallToUtc(st, st.zone) : wallMs(st);
      if (en && !en.date) { const b = en.zone ? wallToUtc(en, en.zone) : wallMs(en); spanMs = Math.max(0, b - a); } else if (du != null) spanMs = Math.max(0, du); }
    const ex = new Set(); for (const x of r.ex) { const xd = parseDt(x); if (!xd) continue; const c = toChurch(xd, xd.zone, tz); ex.add(xd.date ? dStr(c) : key(c, false)); }
    const days = P.RRULE && !isOverride ? rruleDays(st, P.RRULE.value, toN + 1, 2000, fromN - LIMITS.spanDays - 2) : [{ y: st.y, m: st.m, d: st.d }];
    const moved = !isOverride && skip.get(uid);
    for (const day of days) {
      const ws = { ...st, y: day.y, m: day.m, d: day.d };
      const c = toChurch(ws, st.zone, tz);
      if (ex.has(st.date ? dStr(c) : key(c, false)) || ex.has(dStr(c))) continue;
      if (moved && (moved.has(key(c, st.date)) || (st.date && moved.has(dStr(c))))) continue;
      const d = dStr(c); let e = '', tm = '', et = '';
      if (st.date) { if (spanDays > 0) e = addDay(d, spanDays); }
      else { tm = tStr(c);
        if (spanMs != null && spanMs > 0) {
          // the end: its moment on the church's clock (a floating time stays floating)
          const startMs = st.zone ? wallToUtc(ws, st.zone) : wallMs(ws), cE = wallOf(startMs + spanMs, st.zone ? tz : 'UTC');
          const ed = dStr(cE), etm = tStr(cE); if (ed > d) e = ed; if (ed > d || etm > tm) et = etm; } }
      const dn = dayNum(+d.slice(0, 4), +d.slice(5, 7), +d.slice(8, 10)), lastN = e ? dn + dayDiff(d, e) : dn;
      if (lastN < fromN || dn > toN) continue;
      if (e && dayDiff(d, e) > LIMITS.spanDays) { e = ''; et = ''; }
      const u = 'f' + shaHex(uid + '|' + d + '|' + tm).slice(0, 20);
      if (seen.has(u)) continue; seen.add(u);
      const ev = evClean({ u, t, d, e, tm, et, w, n }); if (ev) out.push(ev);
    }
  }
  out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0) || String(a.tm || '').localeCompare(String(b.tm || '')) || a.t.localeCompare(b.t));
  return { name, events: out.slice(0, LIMITS.feedEvents) };
}
const isIcs = text => /^\s*BEGIN:VCALENDAR/i.test(String(text || '').replace(/^\uFEFF/, '').slice(0, 4096));
/* the window a town calendar is read for: from the first day of last month, a year and a month ahead */
function feedWindow(tz) {
  const w = wallOf(now(), zoneOk(tz) ? tz : 'America/New_York');
  const from = `${w.m === 1 ? w.y - 1 : w.y}-${pad(w.m === 1 ? 12 : w.m - 1)}-01`;
  const end = new Date(Date.UTC(w.y + 1, w.m, 0));   // the last day of the same month next year, and one more month
  const to = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 2, 0)).toISOString().slice(0, 10);
  return { from, to };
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
  if (expired(rec)) { try { await store.delete('c/' + id); if (rec.pub) await store.delete('u/' + rec.pub); } catch {} return null; }
  return rec;
}
/* the community page's own id: a second unguessable link that leads to the same calendar, never to its members' id */
async function makePub(store, id) {
  for (let i = 0; i < 6; i++) { const p = newId(); const r = await store.setJSON('u/' + p, { id }, { onlyIfNew: true }); if (r && r.modified !== false) return p; }
  return null;
}
const icsResponse = text => new Response(text, { status: 200, headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'public, max-age=300',
  'content-disposition': 'inline; filename="church-calendar.ics"' } });

export default async (request) => {
  const url = new URL(request.url);
  try {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const id = url.searchParams.get('id'), pq = url.searchParams.get('p');
      if (pq != null) {
        const PUB = String(pq).replace(/\.ics$/i, '').toUpperCase();
        need(ID_RE.test(PUB), 404, 'no-cal');
        const store = theStore(), link = await store.get('u/' + PUB, { type: 'json' });
        need(link && ID_RE.test(String(link.id || '')), 404, 'no-cal');
        const rec = await read(store, link.id);
        need(rec && rec.pub === PUB, 404, 'no-cal');
        const events = publicEvents(rec.events);
        if (url.searchParams.get('f') === 'ics') return icsResponse(toIcs({ id: PUB, name: rec.name, tz: rec.tz, at: rec.at, events }));
        return new Response(JSON.stringify({ ok: true, pub: true, name: rec.name, lang: rec.lang, tz: rec.tz, at: rec.at, events }),
          { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } });
      }
      if (id == null) return reply({ ok: true, fn: FN });
      const ID = String(id).replace(/\.ics$/i, '').toUpperCase();
      need(ID_RE.test(ID), 404, 'no-cal');
      const rec = await read(theStore(), ID);
      need(rec, 404, 'no-cal');
      if (url.searchParams.get('f') === 'ics') return icsResponse(toIcs(rec));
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
      if (rec.pub && ID_RE.test(rec.pub)) await store.delete('u/' + rec.pub);
      return reply({ ok: true });
    }
    if (b.op === 'feed') {
      const reg = regId(request.headers.get('x-terrain-reg'));
      need(reg, 401, 'noreg');
      if (billingOn() && !(await fullFor(request)).full) throw new Fail(402, 'plan');
      const feed = feedUrl(b.url); need(feed, 400, 'bad-url');
      const tz = TZ_RE.test(String(b.tz || '')) && zoneOk(b.tz) ? String(b.tz) : 'America/New_York';
      const at0 = now(), hour = new Date(at0).toISOString().slice(0, 13), day = hour.slice(0, 10);
      need(await bump(store, 'f/' + hour + '/' + shaHex('terrain-calfeed|' + reg).slice(0, 24), LIMITS.feedsHour), 429, 'busy');
      const ck = 'x/' + shaHex('terrain-calfeed|' + feed + '|' + tz).slice(0, 40);
      const kept = await store.get(ck, { type: 'json' });
      if (kept && Array.isArray(kept.events) && at0 - (kept.at || 0) < LIMITS.feedHours * 3600e3)
        return reply({ ok: true, url: kept.url || feed, name: kept.name || '', at: kept.at, events: kept.events, kept: true });
      need(await bump(store, 'g/' + day, LIMITS.feedsDay), 429, 'busy');
      const got = await getFeed(feed);
      if (!isIcs(got.text)) {
        const links = /html/i.test(got.type) || /<html|<a\s/i.test(got.text.slice(0, 200000)) ? findLinks(got.text.slice(0, 2000000), got.url) : [];
        console.log(JSON.stringify({ fn: FN, code: 'not-ics', links: links.length }));
        return reply({ ok: false, code: 'not-ics', links }, 422);
      }
      const win = feedWindow(tz), parsed = parseIcs(got.text, { tz, ...win });
      const name = parsed.name || one(new URL(got.url).hostname.replace(/^www\./, ''), LIMITS.name);
      const at = now();
      await store.setJSON(ck, { at, url: got.url, name, events: parsed.events });
      console.log(JSON.stringify({ fn: FN, code: 'feed', events: parsed.events.length }));
      return reply({ ok: true, url: got.url, name, at, events: parsed.events });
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
      const pub = rec.pub && ID_RE.test(rec.pub) ? rec.pub : await makePub(store, ID);   // a calendar shared before 1.1 gets its community link now
      await store.setJSON('c/' + ID, { ...rec, ...cal, ...(pub ? { pub } : {}), at });
      return reply({ ok: true, id: ID, at, ...(pub ? { pub } : {}) });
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
    const pub = await makePub(store, ID);
    if (pub) { const rec = await store.get('c/' + ID, { type: 'json' }); await store.setJSON('c/' + ID, { ...rec, pub }); }
    return reply({ ok: true, id: ID, key, at, ...(pub ? { pub } : {}) });
  } catch (e) {
    if (e instanceof Fail) { console.log(JSON.stringify({ fn: FN, code: e.code })); return fail(e.code, e.status); }
    console.log(JSON.stringify({ fn: FN, code: 'error' }));
    return fail('error', 500);
  }
};
