// Draws the first page's map (USMAP in index.html) from the official outlines. Run it only if a border or a territory changes.
//   node tools/us-map/make-map.mjs <folder> <out.json>       (the folder holds the four files below; none is kept in the repo)
// us20m.json  the states: tigerweb.geo.census.gov, Generalized_ACS2023/State_County, layer 9 (States 20M), where 1=1, outSR 4326, geojson
// us5m.json   Guam, finer: the same service, layer 8 (States 5M)
// ca.json     the provinces: geo.statcan.gc.ca, 2021/Cartographic_boundary_files, layer 0, maxAllowableOffset 0.05, geojson (Statistics
//             Canada Open Licence: named at the foot of the first page)
// bm.json     Bermuda: OpenStreetMap through Overpass, way["natural"="coastline"](32.2,-64.95,32.45,-64.6);out geom; (ODbL: named there too)
// Neighbours share one line (the borders are cut into arcs once and simplified once), so no gap or overlap shows between two states.
import { readFileSync, writeFileSync } from 'node:fs';
const [dir = 'geo', out = 'map.json'] = process.argv.slice(2), J = f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
const R = Math.PI / 180;
const conic = (p1, p2, lon0, lat0, k, x0, y0) => { const n = (Math.sin(p1 * R) + Math.sin(p2 * R)) / 2, C = Math.cos(p1 * R) ** 2 + 2 * n * Math.sin(p1 * R), r0 = Math.sqrt(C - 2 * n * Math.sin(lat0 * R)) / n;
  return ([lon, lat]) => { const r = Math.sqrt(Math.max(0, C - 2 * n * Math.sin(lat * R))) / n, t = n * (lon - lon0) * R; return [x0 + k * r * Math.sin(t), y0 + k * (r * Math.cos(t) - r0)].map(v => Math.round(v * 100) / 100); }; };
const polys = g => g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(a / 2); };
const key = p => p[0] + ',' + p[1];
// shared borders are cut into arcs once, so two neighbours always draw the very same line
function topo(feats, tol, minRing) {
  const rings = []; for (const f of feats) { const rs = f.polys.map(p => p.map(r => { const o = []; for (const q of r) if (!o.length || key(q) !== key(o[o.length - 1])) o.push(q); if (o.length > 1 && key(o[0]) === key(o[o.length - 1])) o.pop(); return o; })); const big = Math.max(...rs.map(p => p[0].length > 2 ? area(p[0]) : 0));
    for (const p of rs) p.forEach((r, i) => { if (r.length < 3) return; const a = area(r); if (a < minRing && !(i === 0 && a === big)) return; rings.push({ id: f.id, r, hole: i > 0 }); }); }
  const nb = new Map(); for (const { r } of rings) r.forEach((p, i) => { const k = key(p), s = nb.get(k) || nb.set(k, new Set()).get(k); s.add(key(r[(i + 1) % r.length])); s.add(key(r[(i + r.length - 1) % r.length])); });
  const owners = new Map(); rings.forEach((x, n) => x.r.forEach(p => { const k = key(p); (owners.get(k) || owners.set(k, new Set()).get(k)).add(n); }));
  const node = (p, prev) => { const k = key(p); return nb.get(k).size > 2 || (prev && [...owners.get(k)].join() !== [...owners.get(key(prev))].join()); };
  const arcs = new Map(), list = [];
  const simp = a => { if (a.length <= 2) return a; const keep = a.map((p, i) => ({ p, i, w: Infinity })); const w = (x, y, z) => Math.abs((x[0] - z[0]) * (y[1] - x[1]) - (x[0] - y[0]) * (z[1] - x[1])) / 2; const closed = key(a[0]) === key(a[a.length - 1]), min = closed ? 4 : 2; const L = keep.slice();
    for (let i = 1; i < L.length - 1; i++) L[i].w = w(L[i - 1].p, L[i].p, L[i + 1].p);
    while (L.length > min) { let m = 1; for (let i = 2; i < L.length - 1; i++) if (L[i].w < L[m].w) m = i; if (!(L[m].w < tol)) break; const mw = L[m].w; L.splice(m, 1); for (const i of [m - 1, m]) if (i > 0 && i < L.length - 1) L[i].w = Math.max(mw, w(L[i - 1].p, L[i].p, L[i + 1].p)); }
    return L.map(x => x.p); };
  const arcOf = a => { const f = a.map(key).join(' '), b = [...a].reverse().map(key).join(' '), k = f < b ? f : b; let x = arcs.get(k); if (!x) { const s = f < b ? a : [...a].reverse(); x = { n: list.length, pts: simp(s), ids: new Set() }; arcs.set(k, x); list.push(x); } return { x, rev: f >= b }; };
  const res = new Map(); for (const { id, r } of rings) { let s = r.findIndex((p, i) => node(p, r[(i + r.length - 1) % r.length])); const cuts = []; if (s < 0) { const m = r.map(key).reduce((a, k, i, A) => k < A[a] ? i : a, 0); cuts.push([...r.slice(m), ...r.slice(0, m), r[m]]); }
    else { const q = [...r.slice(s), ...r.slice(0, s), r[s]]; let cur = [q[0]]; for (let i = 1; i < q.length; i++) { cur.push(q[i]); if (i === q.length - 1 || node(q[i], q[i - 1]) || node(q[i], q[i + 1])) { cuts.push(cur); cur = [q[i]]; } } }
    const pts = []; for (const c of cuts) { const { x, rev } = arcOf(c); x.ids.add(id); const p = rev ? [...x.pts].reverse() : x.pts; pts.push(...p.slice(0, -1)); } (res.get(id) || res.set(id, []).get(id)).push(pts); }
  return { rings: res, arcs: list };
}
const n1 = v => { v = Math.round(v * 10) / 10; return String(v).replace(/^(-?)0\./, '$1.'); };
const path = (rs, close = true) => rs.map(r => { let d = '', x = 0, y = 0; r.forEach((p, i) => { const X = Math.round(p[0] * 10) / 10, Y = Math.round(p[1] * 10) / 10; if (i === 0) d += 'M' + n1(X) + ' ' + n1(Y) + 'l'; else { const a = n1(X - x), b = n1(Y - y); if (a === '0' && b === '0') return; d += (d.endsWith('l') || a[0] === '-' ? '' : ' ') + a + (b[0] === '-' ? '' : ' ') + b; } x = X; y = Y; }); return d + (close ? 'z' : ''); }).join('');
const inside = (p, rs) => { let c = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const edge = (p, rs) => { let m = 1e9; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [x1, y1] = r[j], dx = r[i][0] - x1, dy = (r[i][1] - y1) * 1.5, py = (p[1] - y1) * 1.5, px = p[0] - x1; const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(px - t * dx, py - t * dy)); } return m; };
// the roomiest point for two letters (they are wider than tall, so height counts 1.5)
const spot = rs => { const b = box(rs); let best = [0, 0, -1]; for (let i = 1; i < 60; i++) for (let j = 1; j < 60; j++) { const p = [b[0] + (b[2] - b[0]) * i / 60, b[1] + (b[3] - b[1]) * j / 60]; if (!inside(p, rs)) continue; const e = edge(p, rs); if (e > best[2]) best = [p[0], p[1], e]; } return best.map(v => Math.round(v)); };
const box = rs => { const P = rs.flat(); return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; };
// ---- the United States, 975 x 610: the lower 48 (Albers), Alaska at a third and Hawaii set in below the southwest
const P48 = conic(29.5, 45.5, -96, 37.5, 1300, 480, 322), PAK = conic(55, 65, -154, 60, 400, 142, 524), PHI = conic(8, 18, -157.5, 20.5, 1300, 322, 556);
const us = J('us20m.json').features.filter(f => f.properties.STUSAB !== 'PR').map(f => { const id = f.properties.STUSAB, pr = id === 'AK' ? p => PAK([p[0] > 0 ? p[0] - 360 : p[0], p[1]]) : id === 'HI' ? PHI : P48; return { id, polys: polys(f.geometry).map(p => p.map(r => r.map(pr))) }; });
const T = topo(us, .55, 2.2), S = {}, L = {}; for (const [id, rs] of T.rings) { S[id] = path(rs); L[id] = spot(rs); }
const UN = { atl: 'CT ME MA NH NY RI VT', col: 'DE MD NJ OH PA VA DC WV', lak: 'IL IN MI WI', mid: 'CO IA KS MN MO NE ND SD WY', npu: 'AK ID MT OR WA', pac: 'AZ CA HI NV UT', sou: 'AL FL GA KY MS NC SC TN', swu: 'AR LA NM OK TX' }, U = {}; for (const u in UN) UN[u].split(' ').forEach(s => U[s] = u);
const join = arcs => { const E = new Map(), used = new Set(), o = []; arcs.forEach(a => [a[0], a[a.length - 1]].forEach(p => (E.get(key(p)) || E.set(key(p), []).get(key(p))).push(a))); for (const a of arcs) { if (used.has(a)) continue; used.add(a); let c = a.slice(); for (const end of [1, 0]) for (;;) { const p = end ? c[c.length - 1] : c[0], nx = (E.get(key(p)) || []).find(b => !used.has(b)); if (!nx) break; used.add(nx); const q = key(nx[0]) === key(p) ? nx : [...nx].reverse(); c = end ? [...c, ...q.slice(1)] : [...[...q].reverse().slice(0, -1), ...c]; } o.push(c); } return o; };
const shared = T.arcs.filter(a => a.ids.size > 1), uline = path(join(shared.filter(a => new Set([...a.ids].map(i => U[i])).size > 1).map(a => a.pts)), false);
// ---- Canada (Albers), fitted to 300 x 250; its provinces as thin lines
const fit = (feats, w, h, pad) => { const all = feats.flatMap(f => f.polys.flatMap(p => p)); if (!all.length) return feats; let b = [1e9, 1e9, -1e9, -1e9]; for (const r of all) for (const p of r) b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; const k = Math.min((w - 2 * pad) / (b[2] - b[0]), (h - 2 * pad) / (b[3] - b[1])), ox = (w - k * (b[2] - b[0])) / 2 - k * b[0], oy = (h - k * (b[3] - b[1])) / 2 - k * b[1]; return feats.map(f => ({ ...f, polys: f.polys.map(p => p.map(r => r.map(q => [k * q[0] + ox, k * q[1] + oy].map(v => Math.round(v * 100) / 100)))) })); };
const PCA = conic(50, 70, -96, 60, 1000, 0, 0); const caF = J('ca.json').features.map(f => ({ id: f.properties.PRUID, polys: polys(f.geometry).filter(p => area(p[0]) > .02).map(p => [p[0].map(PCA)]) }));
const C = topo(fit(caF, 300, 250, 6), .5, 2), CA = [...C.rings.values()].map(r => path(r));
// ---- Bermuda: the coastline's ways joined into islands
let bmj; try { bmj = J('bm.json'); } catch (e) { bmj = { elements: [] }; console.log('NO BERMUDA YET'); } const bw = bmj.elements.map(e => e.geometry.map(g => [g.lon, g.lat])); const bj = join(bw).filter(r => r.length > 8), cosB = Math.cos(32.32 * R), bmF = [{ id: 'BM', polys: bj.map(r => [r.map(p => [p[0] * cosB * 1000, -p[1] * 1000])]) }];
const B = topo(fit(bmF, 300, 250, 34), .8, 6), BM = B.rings.get('BM') ? path(B.rings.get('BM')) : '';
// ---- Guam (U.S. Census Bureau's finer outline)
const gF = J('us5m.json').features.filter(f => f.properties.STUSAB === 'GU').map(f => ({ id: 'GU', polys: polys(f.geometry).map(p => [p[0].map(q => [q[0] * Math.cos(13.45 * R) * 1000, -q[1] * 1000])]) }));
const G = topo(fit(gF, 300, 250, 22), .8, 8), GU = path(G.rings.get('GU'));
const r = { s: S, l: Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.slice(0, 2)])), u: uline, ca: CA, bm: BM, gu: GU }; writeFileSync(out, JSON.stringify(r));
console.log('states', Object.keys(S).length, Object.values(S).join('').length, 'bytes · union lines', uline.length, '· Canada', CA.join('').length, '· Bermuda', BM.length, '· all', JSON.stringify(r).length, '· shared arcs', shared.length, 'of', T.arcs.length);
console.log('box', box([...T.rings.values()].flat()).map(Math.round), 'Guam', GU.length); console.log('roomiest (letters):', Object.entries(L).map(([k, v]) => k + v[2]).join(' '));
