// Terrain · Make the picture, the background worker.                                                    picture-make-1.0
//
// v10.84.0, Promote. picture.mjs (op 'make') checks the registration, the plan, the words and the limits, writes the job to Netlify Blobs
// (store "terrain-picture", key j/<job>) and wakes this function with { job, worker }. A BACKGROUND function: Netlify answers 202 at once
// and this one has up to 15 minutes. The page asks picture.mjs (op 'status', then 'get') for the painting.
//
// THE MIX (the pastor's choice, 8 Dec 2026): the painter paints the scene AND the title. Then the title is read back:
//   1. paint it with the words (the prompt from picture.mjs's templates);
//   2. with ANTHROPIC_API_KEY, a small model reads the title (and the subtitle) off the picture; compared with case and spacing folded;
//   3. a mismatch: paint once more (a fresh take); read it again;
//   4. a second mismatch: paint it WITHOUT words, and Terrain sets the title itself (the page draws it, as the drawn looks do).
// No Anthropic key, or the reader cannot answer: the painting is kept with checked:false, and the page asks him to check the spelling.
// A job asked for with bare:true (a title that names the speaker) is painted without words from the start.
//
// SAFE BY CONSTRUCTION (as advise-case.mjs)
// - It runs a job only with the job's own worker token, only while the job is 'queued', after moving it to 'running' with a conditional
//   write; it never throws.
// - What goes to OpenAI: the prompt (a scene from the list, the style, the title and subtitle the page sent, already cleaned by
//   picture.mjs), the size, and a hashed device id as the safety identifier. What goes to Anthropic: the painting and the question.
//   Never a person's name, a phone, an email or an address.
// - Each painting counts (used, at most three); what a make did not use is given back to every count when it ends.
// - The painting is kept two days (i/<job>), then picture-sweep.mjs removes it. Logs carry codes and counts only.
//
// Environment: OPENAI_API_KEY (required), ANTHROPIC_API_KEY (the title check; optional).
import { MODEL, CHECK_MODEL, SHAPES, LIMITS, buildPrompt, CHECK_ASK, titleMatches, giveBack, theStore, sha, KEY, CHECK_KEY } from './picture.mjs';
import { timingSafeEqual } from 'node:crypto';

export const config = { background: true };

const FN = 'picture-make-1.0';
const RE_JOB = /^[A-Za-z0-9_-]{22}$/, RE_TOKEN = /^[A-Za-z0-9_-]{43}$/;
export const PAINT_MS = 240000, CHECK_MS = 60000, TOTAL_MS = 13 * 60e3;
export const COMPRESSION = 78;                       // a JPEG small enough that op 'get' answers under Netlify's 6 MB
const CHECK_BYTES = 4.8e6;                           // the reader's own limit for one picture is 5 MB
const isPlain = v => !!v && typeof v === 'object' && !Array.isArray(v);
function sameHash(given, storedHex) {
  if (typeof given !== 'string' || typeof storedHex !== 'string' || !/^[0-9a-f]{64}$/.test(storedHex)) return false;
  return timingSafeEqual(Buffer.from(sha(given), 'hex'), Buffer.from(storedHex, 'hex'));
}
const errName = e => e && (e.name === 'TimeoutError' || e.name === 'AbortError') ? 'timeout' : 'unavailable';

/* one painting → { b64 } or { code: refused | timeout | unavailable } */
export async function paint(rec, painted, again, ms) {
  const S = SHAPES[rec.shape];
  const body = { model: MODEL, prompt: buildPrompt(rec.shape, rec.scene, rec.words, painted, again), size: `${S.w}x${S.h}`, quality: 'high',
    output_format: 'jpeg', output_compression: COMPRESSION, n: 1, moderation: 'auto', safety_identifier: rec.safety };
  let res, data;
  try {
    res = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + KEY() }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(Math.max(1000, ms)) });
    data = await res.json().catch(() => null);
  } catch (e) { return { code: errName(e) }; }
  if (!res.ok) {
    const err = (data && data.error) || {}, said = String(err.code || '') + ' ' + String(err.type || '') + ' ' + String(err.message || '');
    if (res.status === 400 && /moderation|safety|content.?policy|blocked/i.test(said)) return { code: 'refused' };
    return { code: 'unavailable', status: res.status };
  }
  const b64 = data && Array.isArray(data.data) && data.data[0] && data.data[0].b64_json;
  return typeof b64 === 'string' && b64.length > 100 ? { b64 } : { code: 'unavailable' };
}
/* the title read back → { ok: true|false } or { code } (the reader could not answer: the painting is kept unchecked) */
export async function readBack(b64, words, shape, ms) {
  if (Buffer.byteLength(b64, 'base64') > CHECK_BYTES) return { code: 'too-big' };
  let res, data;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': CHECK_KEY(), 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: CHECK_MODEL, max_tokens: 1024, output_config: { effort: 'low' },
        messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } }, { type: 'text', text: CHECK_ASK }] }] }),
      signal: AbortSignal.timeout(Math.max(1000, ms)) });
    data = await res.json().catch(() => null);
  } catch (e) { return { code: errName(e) }; }
  if (!res.ok || !data) return { code: 'unavailable' };
  if (data.stop_reason === 'refusal') return { code: 'refusal' };
  const text = (Array.isArray(data.content) ? data.content : []).filter(b => b && b.type === 'text').map(b => b.text).join('\n');
  if (!/TITLE:/i.test(text)) return { code: 'no-result' };
  return { ok: titleMatches(text, words, shape) };
}

async function readJob(store, job) { const r = await store.getWithMetadata('j/' + job); return r ? { rec: r.data, etag: r.etag } : null; }
async function moveJob(store, job, from, patch) {
  for (let i = 0; i < 4; i++) {
    const r = await readJob(store, job);
    if (!r || !isPlain(r.rec) || r.rec.status !== from) return false;
    const w = await store.setJSON('j/' + job, { ...r.rec, ...patch }, r.etag ? { onlyIfMatch: r.etag } : undefined);
    if (!w || w.modified !== false) return true;
  }
  return false;
}
function logLine(o) { try { console.log(JSON.stringify({ fn: FN, ...o })); } catch { /* never throws */ } }

export async function runJob(job, worker, o = {}) {
  const store = theStore();
  const r = await readJob(store, job);
  if (!r || !isPlain(r.rec) || !sameHash(worker, r.rec.workerHash) || r.rec.status !== 'queued' || !SHAPES[r.rec.shape]) return 'skip';
  const started = Date.now();
  if (!(await moveJob(store, job, 'queued', { status: 'running', started }))) return 'skip';
  const rec = r.rec, deadline = started + (o.totalMs || TOTAL_MS), left = () => deadline - Date.now();
  let used = 0, tries = 0;
  const one = async (painted, again) => {
    if (used >= LIMITS.perMake || left() < 20000) return { code: 'timeout' };
    used++; await moveJob(store, job, 'running', { used });
    return paint(rec, painted, again, Math.min(o.paintMs || PAINT_MS, left()));
  };
  const check = async b64 => { tries++; return readBack(b64, rec.words, rec.shape, Math.min(o.checkMs || CHECK_MS, Math.max(1000, left() - 15000))); };
  let out = null, painted = false, checked = false, code = null;
  try {
    if (!KEY()) code = 'unavailable';
    else if (rec.bare || !rec.words) { const p = await one(false, false); if (p.b64) out = p.b64; else code = p.code; }
    else {
      let p = await one(true, !!rec.again);
      if (!p.b64) code = p.code;
      else if (!rec.check || !CHECK_KEY()) { out = p.b64; painted = true; }
      else {
        let c = await check(p.b64);
        if (c.ok) { out = p.b64; painted = true; checked = true; }
        else if (c.code) { out = p.b64; painted = true; }              // the reader could not say: kept, unchecked
        else {
          const p2 = await one(true, true);
          if (p2.b64) {
            c = await check(p2.b64);
            if (c.ok) { out = p2.b64; painted = true; checked = true; }
            else if (c.code) { out = p2.b64; painted = true; }
          }
          if (!out) {
            const p3 = await one(false, true);
            if (p3.b64) out = p3.b64; else code = p3.code;
          }
        }
      }
    }
  } catch { code = 'unavailable'; }
  const ms = Date.now() - started;
  if (out) { try { await store.setJSON('i/' + job, { b64: out, at: Date.now() }); } catch { out = null; code = 'unavailable'; } }
  const patch = out ? { status: 'done', painted, checked, used, tries, ms, finished: Date.now() }
    : { status: 'failed', code: code || 'unavailable', used, tries, ms, finished: Date.now() };
  const wrote = await moveJob(store, job, 'running', patch);
  if (wrote) for (const [, k] of rec.counts || []) await giveBack(store, k, LIMITS.perMake - used);
  logLine({ code: !wrote ? 'lost' : out ? 'done' : patch.code, shape: rec.shape, painted, checked, used, tries, ms });
  return wrote ? patch.status : 'lost';
}

export default async (request) => {
  try {
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    const raw = await request.text();
    if (raw.length > 400) return new Response(null, { status: 400 });
    let b; try { b = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
    if (!isPlain(b) || !RE_JOB.test(String(b.job || '')) || !RE_TOKEN.test(String(b.worker || ''))) return new Response(null, { status: 400 });
    await runJob(b.job, b.worker);
  } catch {
    logLine({ code: 'worker-error' });
  }
  return new Response(null, { status: 202 });
};
