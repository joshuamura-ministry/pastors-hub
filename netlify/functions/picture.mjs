// Terrain · Make the picture: an event's painting, its title painted in.                               picture-1.0
//
// v10.84.0, Promote (DESIGN-PROMOTE.md §8, Terrain-work/v95). The pastor (8 Dec 2026), of the pictures: "No obvious this is not open AI
// doing the pictures. This is a very generic. You're not the best at doing pictures. Let's be honest." Then, of the look: "the color should
// not be what AI looks like right now … they need to look like HBO." Then he chose "the mix": the painter paints the picture AND the title,
// and Terrain sets everything else quietly (the date, the place, the QR code). On screen it is only "Make the picture"; the privacy policy
// alone names the service.
//
//   GET                                          → { ok, fn, picture, titleCheck, shapes, kinds, scenes }   (never a key)
//   POST { op:'make', ev, shape, scene, words:{title, sub}, device, again?, bare? }   (x-terrain-reg)
//                                                  bare:true paints no words at all (a title naming the speaker: Terrain sets it)
//                                                → 202 { ok, job, key, poll }   the painting queued; picture-make.mjs paints it
//   POST { op:'status', job, key }               → { ok, status:'queued'|'running'|'done'|'failed', code?, words?, checked? }
//   POST { op:'get', job, key }                  → { ok, mime:'image/jpeg', b64, w, h, shape, words, checked }
//
// WHAT IS SENT. The page sends the event's title and subtitle (the speaker's name taken out of them first), a scene from the list below,
// the piece's shape and a hashed device id. Never a person's name, the speaker, a phone number or an email. This function builds the
// prompt itself, from the templates in the one marked place below.
//
// A PAINTED TITLE IS CHECKED. picture-make.mjs paints it, then (with ANTHROPIC_API_KEY) asks a small model to read the title and subtitle
// back; a painting that doesn't read exactly as typed is painted once more, and if that one fails too, the picture is painted without
// words and Terrain sets the title itself. Without ANTHROPIC_API_KEY the check is skipped and GET says titleCheck:false.
//
// LIMITS (each painting counts, the second try and the one without words too): per device 12 a day, PICTURE_DAY_MAX
// for the site (default 60) and PICTURE_MONTH_MAX (default 300); the OpenAI project's own monthly limit stands behind all of them. A make
// takes three from each count (the most one painting can use) and gives back what it didn't use. Once payments are on (TERRAIN_BILLING),
// a painting needs the full version (account.mjs's fullFor), as the calendar's share does.
//
// The store `terrain-picture`: j/<job> (the job), i/<job> (the painting, base64, kept two days), c/… (the counts). picture-sweep.mjs
// clears them. Nothing is logged but codes and counts.
//
// Environment: OPENAI_API_KEY (required for any painting), ANTHROPIC_API_KEY (the title check), PICTURE_DAY_MAX, PICTURE_MONTH_MAX,
// TERRAIN_REG_SECRET (the registration token, as calendar.mjs asks).
import { getStore } from '@netlify/blobs';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { regId } from './digital.mjs';
import { billingOn, fullFor } from './account.mjs';

export const FN = 'picture-1.0';
export const MODEL = 'gpt-image-2.6-flare';      // the one engine (OpenAI Images, POST /v1/images/generations); never gpt-image-2
export const CHECK_MODEL = 'claude-haiku-5-5';   // reads a painted title back (one picture in, the words out)
const STORE = 'terrain-picture';
export const LIMITS = { deviceDay: 12, perMake: 3, title: 80, sub: 120, body: 4096 };
export const JOB_KEEP_MS = 2 * 864e5, STUCK_MS = 15 * 60e3;
const num = (v, d, max) => { const n = parseInt(v, 10); return Number.isInteger(n) && n >= 0 && n <= max ? n : d; };
export const dayMax = () => num(process.env.PICTURE_DAY_MAX, 60, 100000);
export const monthMax = () => num(process.env.PICTURE_MONTH_MAX, 300, 1000000);
export const KEY = () => (process.env.OPENAI_API_KEY || '').trim();
export const CHECK_KEY = () => (process.env.ANTHROPIC_API_KEY || '').trim();
const now = () => (globalThis.__terrainPicNow ? globalThis.__terrainPicNow() : Date.now());
export const theStore = () => globalThis.__terrainPicStore || getStore({ name: STORE, consistency: 'strong' });
const headers = { 'content-type': 'application/json', 'cache-control': 'private, no-store' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
const isPlain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const sha = s => createHash('sha256').update(String(s), 'utf8').digest('hex');
const rand = n => randomBytes(n).toString('base64url');
const RE_JOB = /^[A-Za-z0-9_-]{22}$/, RE_KEY = /^[A-Za-z0-9_-]{43}$/, RE_DEV = /^[A-Za-z0-9_-]{22}$/;
export const hashOk = (given, hex) => { if (typeof given !== 'string' || !/^[0-9a-f]{64}$/.test(String(hex || ''))) return false;
  return timingSafeEqual(Buffer.from(sha(given), 'hex'), Buffer.from(hex, 'hex')); };
class Fail extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const need = (ok, status, code) => { if (!ok) throw new Fail(status, code); };

/* ======================================================================================================================================
   THE PICTURE TEMPLATES: the one place the painting's words live (the scenes, the style, the shapes, the lettering).
   The pastor's choice (8 Dec 2026): "the mix". The painter paints the scene and the title (and the subtitle); Terrain sets the rest.
   His standing rule for every template (8 Dec 2026): "they need to look like HBO" — a prestige-drama still, real adults in a quiet
   moment, muted natural colour; never the bright gold, sunset and glow that every thumbnail has now.
   ====================================================================================================================================== */
// Each piece is painted at its own shape (a painted title can't be cropped): trim + bleed's proportions, multiples of 16, inside the
// model's limits (each edge ≤ 3840, the ratio between 1:3 and 3:1, at most 8,294,400 pixels). The banner (3 × 6 ft) is not here: at its
// size the largest painting is about 53 pixels an inch, so it keeps the drawn looks.
export const SHAPES = {
  flyer:  { w: 2528, h: 3248 },              // 8.5 × 11 in (8.75 × 11.25 with bleed): about 289 pixels an inch
  half:   { w: 2320, h: 3552 },              // the handbill 5.5 × 8.5 and the poster 11 × 17 (the same proportion)
  invite: { w: 2368, h: 3488 },              // 4 × 6 in
  door:   { w: 1536, h: 3840, top: 0.23 },   // 4.25 × 11 in: no lettering in the top 2.5 in, where the hole is cut
  eddm:   { w: 3776, h: 2176 },              // 11 × 6.25 in, the front only (the mail side is always Terrain's)
  yard:   { w: 3312, h: 2496, titleOnly: true }   // 24 × 18 in: three lines from a car, so the title alone is painted
};
export const STYLE = 'It looks like a still from a prestige HBO drama, shot on 35 mm film: a muted, natural palette with low saturation, ' +
  'gentle film grain, soft window light or overcast daylight, honest texture, ordinary real places. Real adults in a quiet, real moment, ' +
  'in modest everyday clothes, with no jewelry. No children. Never glowing gold, never an orange or pink sunset, no lens flare, no HDR, ' +
  'no light rays, no fantasy glow, nothing glossy or postcard-like. No real person\'s likeness.';
export const CALM = 'Keep the lower third calm and uncluttered (a table top, the ground, snow or soft shadow), neither faded nor black, ' +
  'so a few lines of small text can sit there later.';
export const KINDS = [
  { id: 'hope', en: 'Hope and worry', es: 'Esperanza y preocupación' },
  { id: 'health', en: 'Health', es: 'Salud' },
  { id: 'family', en: 'Family and marriage', es: 'Familia y matrimonio' },
  { id: 'bible', en: 'The Bible', es: 'La Biblia' },
  { id: 'worship', en: 'Worship and revival', es: 'Adoración y avivamiento' },
  { id: 'meal', en: 'A meal together', es: 'Una comida juntos' },
  { id: 'music', en: 'Music', es: 'Música' }
];
export const SCENES = [
  { id: 'kitchen', kind: 'hope', en: 'At the kitchen table', es: 'En la mesa de la cocina',
    text: 'a woman in her forties sits at her kitchen table late on a winter evening, both hands around a mug of tea, looking out a rain-streaked window, a small lamp beside her; her face is tired but quietly calm' },
  { id: 'snowwalk', kind: 'hope', en: 'A walk in the snow', es: 'Un paseo en la nieve',
    text: 'a husband and wife in their sixties walk arm in arm along a quiet small-town sidewalk on a snowy January evening, toward a small brick church whose windows are softly lit' },
  { id: 'market', kind: 'health', en: 'At the market', es: 'En el mercado',
    text: 'a man and a woman in their fifties choose vegetables at a small farmers\' market stall on an overcast morning, canvas bags on their arms, talking with the grower' },
  { id: 'parkwalk', kind: 'health', en: 'A morning walk', es: 'Una caminata matutina',
    text: 'two women in their sixties walk briskly along a wooded park path on a cool gray morning, talking, their breath just visible' },
  { id: 'porch', kind: 'family', en: 'On the porch', es: 'En el porche',
    text: 'a husband and wife in their thirties sit close together on the steps of their front porch at dusk, his arm around her shoulders, in quiet conversation' },
  { id: 'supper', kind: 'family', en: 'Supper together', es: 'La cena juntos',
    text: 'three generations of adults, a grandmother, her grown son and his wife, share a simple supper of vegetables and bread around a worn wooden table, mid-laugh' },
  { id: 'desk', kind: 'bible', en: 'Reading by the window', es: 'Leyendo junto a la ventana',
    text: 'an older man reads an open Bible at a wooden desk by a window on a gray afternoon, reading glasses on, a notebook and a pencil beside him' },
  { id: 'study', kind: 'bible', en: 'A study at home', es: 'Un estudio en casa',
    text: 'four adults sit around a living-room table with open Bibles, one of them reading aloud, an ordinary home with a lamp on' },
  { id: 'pews', kind: 'worship', en: 'A quiet church', es: 'Una iglesia tranquila',
    text: 'the inside of a small, plain church on an overcast afternoon, wooden pews, soft daylight from tall clear windows, two adults sitting near the front with their heads bowed' },
  { id: 'steps', kind: 'worship', en: 'Arriving at church', es: 'Llegando a la iglesia',
    text: 'people in winter coats arriving at the front steps of a small white country church on a cold evening, the doors open and the light on inside' },
  { id: 'soup', kind: 'meal', en: 'Soup for neighbors', es: 'Sopa para los vecinos',
    text: 'volunteers in aprons serve bowls of soup to neighbors at long tables in a church fellowship hall, ordinary people in conversation' },
  { id: 'bread', kind: 'meal', en: 'A table laid', es: 'Una mesa puesta',
    text: 'an older woman sets a basket of fresh bread on a long, simple table laid for a community supper, the room just before the guests arrive' },
  { id: 'choir', kind: 'music', en: 'A small choir', es: 'Un coro pequeño',
    text: 'a small community choir of adults in plain dark clothes sings in a modest church, their faces lit by soft daylight' },
  { id: 'piano', kind: 'music', en: 'At the piano', es: 'Al piano',
    text: 'a woman in her fifties plays an upright piano in a quiet church hall on an afternoon, sheet music open, nobody else in the room' }
];
/* the lettering asked for; painted:false asks for no lettering at all (the fallback, when the painted title didn't read as typed) */
export function wordsText(shape, words, painted) {
  if (!painted) return 'No words, letters, numbers, signs or logos anywhere in the picture.';
  const S = SHAPES[shape], sub = S.titleOnly ? '' : words.sub;
  let t = `Paint this title into the picture, spelled exactly as given: "${words.title}".`;
  if (sub) t += ` Beneath it, smaller, paint this subtitle, spelled exactly as given: "${sub}".`;
  t += ' Set the title in wide-tracked, off-white capitals of a refined sans-serif' + (sub ? ', and the subtitle in a quiet serif italic' : '') +
    ', like the opening titles of a film: restrained editorial type, with no glow, no bevel, no drop shadow and no gold. Keep the lettering ' +
    'in the upper two-thirds of the picture, with wide margins, well inside the frame.';
  if (S.top) t += ` Keep the top ${Math.round(S.top * 100)} percent of the picture free of any lettering.`;
  return t + ' Nothing else is written anywhere: no date, no place, no address, no QR code, no logo.';
}
export function buildPrompt(shape, scene, words, painted, again) {
  const S = SHAPES[shape], sc = SCENES.find(x => x.id === scene) || SCENES[0];
  return [`${S.w > S.h ? 'A wide, landscape' : 'A tall, portrait'} photograph: ${sc.text}.`, STYLE, CALM, wordsText(shape, words, painted),
    again ? 'A fresh take on the scene: a different moment, angle and framing from any earlier version.' : ''].filter(Boolean).join(' ');
}
/* the title check: what the reader is asked, and how its answer is compared (case and spacing folded, as wide-tracked capitals read) */
export const CHECK_ASK = 'A title, and perhaps a subtitle, are painted into this picture. Return exactly the words you see, as written, on two lines and nothing else:\nTITLE: <the title>\nSUBTITLE: <the subtitle, or NONE>';
export const fold = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―]/g, '-').replace(/\s+/g, '');
export function titleMatches(read, words, shape) {
  const m = /TITLE:\s*(.*)/i.exec(String(read || '')), s = /SUBTITLE:\s*(.*)/i.exec(String(read || ''));
  if (!m) return false;
  const gotT = m[1].trim(), gotS = s ? s[1].trim() : '';
  if (fold(gotT) !== fold(words.title)) return false;
  const wantS = SHAPES[shape] && SHAPES[shape].titleOnly ? '' : (words.sub || '');
  if (!wantS) return !gotS || /^none$/i.test(gotS);
  return fold(gotS) === fold(wantS);
}
/* ===================================================== end of the templates ===================================================== */

/* the words sent: one line each, no markup, no quotation marks (they'd break the prompt's own), nothing that looks like an address */
export function wordsClean(w) {
  if (!isPlain(w)) return null;
  const one = (s, n) => String(s == null ? '' : s).normalize('NFC').replace(/<[^>]*>/g, ' ').replace(/["“”«»]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, n);
  const title = one(w.title, LIMITS.title), sub = one(w.sub, LIMITS.sub);
  if (!title) return null;
  if ([title, sub].some(x => /https?:|www\.|@|\.(com|org|net|church)\b/i.test(x))) return null;
  return { title, sub };
}

/* ---- counters: n at a time, each under its own most ---- */
export async function bumpN(store, key, n, max) {
  for (let i = 0; i < 6; i++) {
    const cur = await store.getWithMetadata(key);
    const have = cur && Number.isFinite(+cur.data) ? +cur.data : 0;
    if (have + n > max) return false;
    const r = cur ? await store.setJSON(key, have + n, { onlyIfMatch: cur.etag }) : await store.setJSON(key, n, { onlyIfNew: true });
    if (r && r.modified !== false) return true;
  }
  return false;
}
export async function giveBack(store, key, n) {
  if (!key || !(n > 0)) return;
  for (let i = 0; i < 6; i++) {
    const cur = await store.getWithMetadata(key);
    if (!cur) return;
    const have = Number.isFinite(+cur.data) ? +cur.data : 0;
    const r = await store.setJSON(key, Math.max(0, have - n), { onlyIfMatch: cur.etag });
    if (r && r.modified !== false) return;
  }
}
// one count a device (12 a day), then the site's day and month; no count by event, so the page never sends one
export const countKeys = (t, device) => {
  const d = new Date(t).toISOString(), day = d.slice(0, 10), month = d.slice(0, 7);
  return [['dev', 'c/dev/' + day + '/' + sha('terrain-picture-dev|' + device).slice(0, 24), LIMITS.deviceDay],
    ['site', 'c/site/' + day, dayMax()], ['month', 'c/month/' + month, monthMax()]];
};

async function readJob(store, job) {
  const r = await store.getWithMetadata('j/' + job);
  return r ? { rec: r.data, etag: r.etag } : { rec: null, etag: null };
}

export default async (request) => {
  try {
    if (request.method === 'GET' || request.method === 'HEAD')
      return reply({ ok: true, fn: FN, picture: !!KEY() && dayMax() > 0 && monthMax() > 0, titleCheck: !!CHECK_KEY(),
        shapes: Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, { w: v.w, h: v.h }])),
        kinds: KINDS, scenes: SCENES.map(({ id, kind, en, es }) => ({ id, kind, en, es })) });
    need(request.method === 'POST', 405, 'method');
    const text = await request.text();
    need(text.length <= LIMITS.body, 400, 'bad');
    let b; try { b = JSON.parse(text); } catch { b = null; }
    need(isPlain(b), 400, 'bad');
    const store = theStore(), t = now();

    if (b.op === 'status' || b.op === 'get') {
      need(typeof b.job === 'string' && RE_JOB.test(b.job), 404, 'gone');
      need(typeof b.key === 'string' && RE_KEY.test(b.key), 403, 'bad-key');
      let { rec, etag } = await readJob(store, b.job);
      need(rec && typeof rec.created === 'number' && t - rec.created <= JOB_KEEP_MS, 404, 'gone');
      need(hashOk(b.key, rec.keyHash), 403, 'bad-key');
      // a job nobody finished (never picked up, or running past 15 minutes) fails here, and its counts go back
      if ((rec.status === 'queued' || rec.status === 'running') && t - (rec.started || rec.created) > STUCK_MS) {
        const next = { ...rec, status: 'failed', code: rec.status === 'running' ? 'timeout' : 'unavailable', finished: t };
        const w = await store.setJSON('j/' + b.job, next, etag ? { onlyIfMatch: etag } : undefined);
        if (!w || w.modified !== false) { rec = next; for (const [, k] of rec.counts || []) await giveBack(store, k, LIMITS.perMake - (rec.used || 0)); }
      }
      if (b.op === 'status') {
        const out = { ok: true, status: rec.status, ms: (rec.finished || t) - rec.created };
        if (rec.status === 'done') Object.assign(out, { shape: rec.shape, words: !!rec.painted, checked: !!rec.checked });
        if (rec.status === 'failed') out.code = typeof rec.code === 'string' ? rec.code : 'unavailable';
        return reply(out);
      }
      need(rec.status === 'done', 409, 'not-ready');
      const img = await store.get('i/' + b.job, { type: 'json' });
      need(img && typeof img.b64 === 'string', 404, 'gone');
      const S = SHAPES[rec.shape] || {};
      return reply({ ok: true, mime: 'image/jpeg', b64: img.b64, w: S.w, h: S.h, shape: rec.shape, words: !!rec.painted, checked: !!rec.checked });
    }

    need(b.op === 'make', 400, 'bad');
    const reg = regId(request.headers.get('x-terrain-reg'));
    need(reg, 401, 'noreg');
    if (billingOn() && !(await fullFor(request)).full) throw new Fail(402, 'plan');   // the full version, once payments are on
    need(KEY() && dayMax() > 0 && monthMax() > 0, 503, 'off');
    need(typeof b.device === 'string' && RE_DEV.test(b.device), 400, 'bad');
    need(typeof b.shape === 'string' && Object.prototype.hasOwnProperty.call(SHAPES, b.shape), 400, 'bad');
    need(typeof b.scene === 'string' && SCENES.some(s => s.id === b.scene), 400, 'bad');
    const bare = b.bare === true, words = bare ? null : wordsClean(b.words); need(bare || words, 400, 'bad');
    const keys = countKeys(t, b.device), taken = [];
    for (const [name, k, max] of keys) {
      if (!(await bumpN(store, k, LIMITS.perMake, max))) {
        for (const tk of taken) await giveBack(store, tk, LIMITS.perMake);
        throw new Fail(429, 'limit-' + name);
      }
      taken.push(k);
    }
    const job = rand(16), key = rand(32), worker = rand(32);
    const rec = { v: 1, status: 'queued', created: t, keyHash: sha(key), workerHash: sha(worker), shape: b.shape, scene: b.scene, words, bare,
      again: b.again === true, check: !!CHECK_KEY(), safety: sha('terrain-picture-safety|' + b.device).slice(0, 48),
      counts: keys.map(([n, k]) => [n, k]), used: 0 };
    const w = await store.setJSON('j/' + job, rec, { onlyIfNew: true });
    if (w && w.modified === false) { for (const k of taken) await giveBack(store, k, LIMITS.perMake); throw new Fail(503, 'busy'); }
    let woke = false;
    try {
      const res = await fetch(new URL('/.netlify/functions/picture-make', request.url), { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ job, worker }), signal: AbortSignal.timeout(5000) });
      woke = !!res && res.status === 202;
    } catch { woke = false; }
    if (!woke) {
      // failed only while still queued: a worker that already took it paints, and its counts stay spent
      const cur = await store.getWithMetadata('j/' + job);
      if (cur && cur.data && cur.data.status === 'queued') {
        const f = await store.setJSON('j/' + job, { ...cur.data, status: 'failed', code: 'unavailable', finished: now() }, { onlyIfMatch: cur.etag });
        if (f && f.modified !== false) { for (const k of taken) await giveBack(store, k, LIMITS.perMake); throw new Fail(502, 'unavailable'); }
      }
    }
    console.log(JSON.stringify({ fn: FN, code: 'queued', shape: b.shape }));
    return reply({ ok: true, fn: FN, job, key, poll: 5000 }, 202);
  } catch (e) {
    if (e instanceof Fail) { console.log(JSON.stringify({ fn: FN, code: e.code })); return reply({ ok: false, code: e.code }, e.status); }
    console.log(JSON.stringify({ fn: FN, code: 'error' }));
    return reply({ ok: false, code: 'error' }, 500);
  }
};
