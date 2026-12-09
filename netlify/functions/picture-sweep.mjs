// Terrain · the pictures' store, kept small.                                                            picture-sweep-1.0
//
// v10.84.0, Promote. Runs daily on Netlify's scheduler (the `config` export below); no URL reaches it in production. A painting is
// fetched by the pastor's device within minutes of being made and kept there (IndexedDB), so the server keeps a job (j/<job>) and its
// painting (i/<job>) two days, then deletes them; a painting with no job is deleted too. The day's counts (c/dev/<day>/…,
// c/site/<day>) go after two days, the month's (c/month/<YYYY-MM>) after two months. Nothing is read or logged beyond keys and dates.
import { getStore } from '@netlify/blobs';
import { JOB_KEEP_MS } from './picture.mjs';

export const config = { schedule: '@daily' };
export const FN = 'picture-sweep-1.0';
const COUNTER_DAYS = 2;
const RE_JOB = /^j\/([A-Za-z0-9_-]{22})$/, RE_IMG = /^i\/([A-Za-z0-9_-]{22})$/;
const RE_DAY = /^c\/dev\/(\d{4}-\d{2}-\d{2})\/|^c\/site\/(\d{4}-\d{2}-\d{2})$/, RE_MONTH = /^c\/month\/(\d{4})-(\d{2})$/;
const theStore = () => globalThis.__terrainPicStore || getStore({ name: 'terrain-picture', consistency: 'strong' });

export async function sweep(store, now = Date.now()) {
  const out = { jobs: 0, pictures: 0, counters: 0 };
  const l = await store.list();
  const keys = ((l && l.blobs) || []).map(b => b.key), jobs = new Set(), gone = new Set();
  for (const k of keys) {
    const m = RE_JOB.exec(k); if (!m) continue;
    const rec = await store.get(k, { type: 'json' });
    if (!rec || !(now - (rec.created || 0) <= JOB_KEEP_MS)) { await store.delete(k); await store.delete('i/' + m[1]); gone.add(m[1]); out.jobs++; }
    else jobs.add(m[1]);
  }
  const nowD = new Date(now), months = nowD.getUTCFullYear() * 12 + nowD.getUTCMonth();
  for (const k of keys) {
    const i = RE_IMG.exec(k);
    if (i) { if (!jobs.has(i[1]) && !gone.has(i[1])) { await store.delete(k); out.pictures++; } continue; }   // a job's own went with it
    const d = RE_DAY.exec(k);
    if (d) { if (now - Date.parse((d[1] || d[2]) + 'T00:00:00Z') > COUNTER_DAYS * 864e5) { await store.delete(k); out.counters++; } continue; }
    const mo = RE_MONTH.exec(k);
    if (mo && months - (+mo[1] * 12 + (+mo[2] - 1)) >= 2) { await store.delete(k); out.counters++; }
  }
  return out;
}

export default async () => {
  const r = await sweep(theStore());
  console.log(JSON.stringify({ fn: FN, ...r }));
  return new Response(null, { status: 204 });
};
