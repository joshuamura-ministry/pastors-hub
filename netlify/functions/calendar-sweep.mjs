// Terrain · shared church calendars, kept while they are used.                                        calendar-sweep-1.0
//
// v10.81.0. Runs once a month on Netlify's scheduler (the `config` export below); no URL reaches it in production. A shared calendar
// is sent again by the pastor's device whenever what it shares changes, so one nobody has updated for 400 days is no longer used: it is
// deleted (calendar.mjs already answers "no-cal" for it, and deletes it, when it is asked for). The counters of creates (k/<day>/…) and
// updates (p/<hour>/…) go after two days. Nothing is read or logged beyond the keys and the dates.
import { getStore } from '@netlify/blobs';

export const config = { schedule: '@monthly' };
export const FN = 'calendar-sweep-1.0';
const KEEP_DAYS = 400, COUNTER_DAYS = 2;
const RE_CAL = /^c\/[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/;
const RE_K = /^k\/(\d{4}-\d{2}-\d{2})\//, RE_P = /^p\/(\d{4}-\d{2}-\d{2})T\d{2}\//;
const theStore = () => globalThis.__terrainCalStore || getStore({ name: 'terrain-calendar', consistency: 'strong' });

export async function sweep(store, now = Date.now()) {
  const out = { calendars: 0, counters: 0 };
  const l = await store.list();
  const old = d => now - Date.parse(d + 'T00:00:00Z') > COUNTER_DAYS * 864e5;
  for (const b of (l && l.blobs) || []) {
    const k = b.key;
    if (RE_CAL.test(k)) {
      const rec = await store.get(k, { type: 'json' });
      if (!rec || now - (rec.at || rec.created || 0) > KEEP_DAYS * 864e5) { await store.delete(k); out.calendars++; }
      continue;
    }
    const m = RE_K.exec(k) || RE_P.exec(k);
    if (m && old(m[1])) { await store.delete(k); out.counters++; }
  }
  return out;
}

export default async () => {
  const r = await sweep(theStore());
  console.log(JSON.stringify({ fn: FN, ...r }));
  return new Response(null, { status: 204 });
};
