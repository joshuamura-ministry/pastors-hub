// Terrain · shared church calendars, kept while they are used.                                        calendar-sweep-1.1
//
// v10.81.0. Runs once a month on Netlify's scheduler (the `config` export below); no URL reaches it in production. A shared calendar
// is sent again by the pastor's device whenever what it shares changes, so one nobody has updated for 400 days is no longer used: it is
// deleted (calendar.mjs already answers "no-cal" for it, and deletes it, when it is asked for). The counters of creates (k/<day>/…) and
// updates (p/<hour>/…) go after two days. Nothing is read or logged beyond the keys and the dates.
// v10.99.0 (calendar-sweep-1.1): a community page's way in (u/<PUB>) goes with its calendar; a town calendar read (x/…, kept 6 hours) after
// two days; the counters of town calendars read (f/<hour>/…, g/<day>) after two days.
import { getStore } from '@netlify/blobs';

export const config = { schedule: '@monthly' };
export const FN = 'calendar-sweep-1.1';
const KEEP_DAYS = 400, COUNTER_DAYS = 2;
const RE_CAL = /^c\/[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/;
const RE_K = /^k\/(\d{4}-\d{2}-\d{2})\//, RE_P = /^p\/(\d{4}-\d{2}-\d{2})T\d{2}\//;
const RE_U = /^u\/[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/, RE_X = /^x\/[0-9a-f]{40}$/;
const RE_F = /^f\/(\d{4}-\d{2}-\d{2})T\d{2}\//, RE_G = /^g\/(\d{4}-\d{2}-\d{2})$/;
const theStore = () => globalThis.__terrainCalStore || getStore({ name: 'terrain-calendar', consistency: 'strong' });

export async function sweep(store, now = Date.now()) {
  const out = { calendars: 0, counters: 0, links: 0, feeds: 0 };
  const l = await store.list();
  const old = d => now - Date.parse(d + 'T00:00:00Z') > COUNTER_DAYS * 864e5;
  for (const b of (l && l.blobs) || []) {
    const k = b.key;
    if (RE_CAL.test(k)) {
      const rec = await store.get(k, { type: 'json' });
      if (!rec || now - (rec.at || rec.created || 0) > KEEP_DAYS * 864e5) { await store.delete(k); out.calendars++; }
      continue;
    }
    if (RE_U.test(k)) {
      // the community page's way in stays only while its calendar does (and still names it)
      const u = await store.get(k, { type: 'json' }), rec = u && u.id ? await store.get('c/' + u.id, { type: 'json' }) : null;
      if (!rec || rec.pub !== k.slice(2) || now - (rec.at || rec.created || 0) > KEEP_DAYS * 864e5) { await store.delete(k); out.links++; }
      continue;
    }
    if (RE_X.test(k)) {
      const x = await store.get(k, { type: 'json' });
      if (!x || now - (x.at || 0) > COUNTER_DAYS * 864e5) { await store.delete(k); out.feeds++; }
      continue;
    }
    const m = RE_K.exec(k) || RE_P.exec(k) || RE_F.exec(k) || RE_G.exec(k);
    if (m && old(m[1])) { await store.delete(k); out.counters++; }
  }
  return out;
}

export default async () => {
  const r = await sweep(theStore());
  console.log(JSON.stringify({ fn: FN, ...r }));
  return new Response(null, { status: 204 });
};
