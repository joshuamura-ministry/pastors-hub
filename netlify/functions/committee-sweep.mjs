// Terrain · the nominating committee's shared files, kept only for their season.                     committee-sweep-1.0
//
// v10.85.0. Runs once a day on Netlify's scheduler (the `config` export below); no URL reaches it in production. A file the pastor
// shared with named administrators (committee.mjs) is kept until he stops sharing it or its 120 days end: a link past its end is
// deleted here (committee.mjs already answers "gone" for it). The counters of creates (k/<day>/…), updates (p/<hour>/…) and opens
// (o/<hour>/…, u/<hour>/…) go after two days. Nothing is read or logged beyond the keys and the dates.
import { getStore } from '@netlify/blobs';

export const config = { schedule: '@daily' };
export const FN = 'committee-sweep-1.0';
const COUNTER_DAYS = 2;
const RE_LINK = /^l\/[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/;
const RE_COUNTER = /^(?:k\/(\d{4}-\d{2}-\d{2})|[pou]\/(\d{4}-\d{2}-\d{2})T\d{2})\//;
const theStore = () => globalThis.__terrainCommitteeStore || getStore({ name: 'terrain-committee', consistency: 'strong' });

export async function sweep(store, now = Date.now()) {
  const out = { links: 0, counters: 0 };
  const l = await store.list();
  for (const b of (l && l.blobs) || []) {
    const k = b.key;
    if (RE_LINK.test(k)) {
      const rec = await store.get(k, { type: 'json' });
      if (!rec || !(now <= rec.expires)) { await store.delete(k); out.links++; }
      continue;
    }
    const m = RE_COUNTER.exec(k);
    if (m && now - Date.parse((m[1] || m[2]) + 'T00:00:00Z') > COUNTER_DAYS * 864e5) { await store.delete(k); out.counters++; }
  }
  return out;
}

export default async () => {
  const r = await sweep(theStore());
  console.log(JSON.stringify({ fn: FN, ...r }));
  return new Response(null, { status: 204 });
};
