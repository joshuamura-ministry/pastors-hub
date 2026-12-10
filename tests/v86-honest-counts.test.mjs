// v10.86.0 — Learn from other conferences, honest counts (the data). The pastor showed colleagues the page: Pennsylvania's evangelism was
// 1 event of 52 (1.9%) while Pathfinders, youth and children were 55.8%, and its November OneVoice27 trainings were not counted at all.
// He asked that it be "more honest and consistent as to where each conference really sits in all the areas", with the same rules for all
// 50 conferences, and: "do not weight evangelism up or add any fudge factor. If Pennsylvania still leans toward young people after the
// fixes, that is what its calendar holds — leave it." Covered here (README "Sorting an event", "Counting", "OneVoice27 by conference"):
//  A1 the past 12 months take in every pass (look-ahead items dated in them), each event once;
//  A2 the same event in several places counts once a place (`sites`, `places`), a regular meeting at one place once;
//  A3 a second purpose (category2) counts half in each share, the counts stay whole, every set of shares adds to 100;
//  A4 one sorting rule: a record whose words say evangelism sorted elsewhere (or the reverse) carries its reason, or the build stops;
//     CATEGORY-REVIEW.txt is the build's own;
//  A5 OneVoice27 by conference from its own pages only: a status, its evidence, an https source, the day it was read.
// Nothing here calls a network: the data is rebuilt from tools/conferences/src in memory (and from a copy in a temporary folder).
import { readFileSync, mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = join(ROOT, 'tools', 'conferences');
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n); if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 400)); console.log('    want:', JSON.stringify(e).slice(0, 300)); fail++; } else pass++; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
const imp = async f => { try { return await import(pathToFileURL(join(T, f)).href); } catch (e) { return {}; } };
const rd = p => JSON.parse(readFileSync(p, 'utf8'));
const SRC = join(T, 'src');
const B = await imp('build.mjs'), PR = await imp('profiles.mjs'), SO = await imp('sorting.mjs');
const fn = (m, k) => typeof m[k] === 'function' ? m[k] : null;

console.log('\n-- A2: what counts as one event (unitsOf) --');
const unitsOf = fn(PR, 'unitsOf');
c('profiles.mjs exports unitsOf', !!unitsOf);
if (unitsOf) {
  const u = unitsOf({ title: 'Sample training', dates: ['2026-11-08', '2026-11-21', '2026-12-06'], sites: ['Sample North', 'Sample West', 'Sample North'] });
  c('the same training in two places: two places, each with its own dates', u.map(x => [x.site, x.dates]), [['Sample North', ['2026-11-08', '2026-12-06']], ['Sample West', ['2026-11-21']]]);
  c('places the calendar does not name count together, as one', unitsOf({ title: 'Sample rally', dates: ['2026-03-01', '2026-04-01', '2026-05-01'], sites: [null, null, 'Sample East'] }).map(x => x.site), [null, 'Sample East']);
  let threw = false; try { unitsOf({ title: 'Sample', dates: ['2026-03-01'], sites: ['A', 'B'] }); } catch (e) { threw = /sites/.test(e.message); }
  c('sites without one date each stops the build', threw);
  c('a regular meeting kept in three places counts once a place', unitsOf({ title: 'Sample area pastors\' meetings', places: ['Sample A', 'Sample B', 'Sample C'], start: '2026-01-05' }).length, 3);
  c('a regular meeting at one place counts once, whatever months it covers', unitsOf({ title: 'Sample prayer call', start: '2026-01-05', end: '2026-11-30', recurring: true }).length, 1);
}

console.log('\n-- A1: a look-ahead item that is also in the first pass counts once (sameEvent) --');
const sameEvent = fn(PR, 'sameEvent');
c('profiles.mjs exports sameEvent', !!sameEvent);
if (sameEvent) {
  c('the same title within 3 days is the same event', sameEvent({ title: 'Sample Women\'s Retreat', start: '2026-11-06' }, { title: 'Sample Women\'s Retreat 2026', start: '2026-11-07' }));
  c('one of a first-pass record\'s dates is the same event', sameEvent({ title: 'Prayer Training', start: '2026-02-14', dates: ['2026-02-14', '2026-11-09'] }, { title: 'Prayer Training #2', start: '2026-11-09' }));
  c('the same title a month apart is another event', sameEvent({ title: 'Sample Youth Day', start: '2026-10-03' }, { title: 'Sample Youth Day', start: '2026-11-07' }), false);
  c('two titles alike in nothing on the same day are two events', sameEvent({ title: 'Sample Camp Meeting', start: '2026-06-11' }, { title: 'Sample Health Expo', start: '2026-06-12' }), false);
}

console.log('\n-- A3: two purposes count half each (weightsOf) --');
const weightsOf = fn(PR, 'weightsOf');
c('profiles.mjs exports weightsOf', !!weightsOf);
if (weightsOf) {
  c('a main and a second purpose: half and half', weightsOf({ cat: 'youth-young-adults', e: { category: 'youth-young-adults', category2: 'evangelism-outreach' } }), [['youth-young-adults', 0.5], ['evangelism-outreach', 0.5]]);
  c('one purpose: whole', weightsOf({ cat: 'pathfinders', e: { category: 'pathfinders' } }), [['pathfinders', 1]]);
  c('a second purpose that is the same category: whole', weightsOf({ cat: 'children', e: { category: 'children', category2: 'children' } }), [['children', 1]]);
  c('administration is never a second purpose', weightsOf({ cat: 'pastoral-leadership', e: { category: 'pastoral-leadership', category2: 'administration' } }), [['pastoral-leadership', 1]]);
  c('a language (multilingual) is never a second purpose', weightsOf({ cat: 'family-women-men', e: { category: 'family-women-men', category2: 'multilingual' } }), [['family-women-men', 1]]);
}

console.log('\n-- A4: the sorting rule (sorting.mjs) --');
const sortFlag = fn(SO, 'sortFlag'), sortSweep = fn(SO, 'sortSweep');
c('sorting.mjs exports sortFlag and sortSweep', !!(sortFlag && sortSweep));
if (sortFlag && sortSweep) {
  c('a prophecy seminar sorted under youth, with no reason, is flagged', !!sortFlag({ title: 'Sample Prophecy Seminar', category: 'youth-young-adults' }));
  c('…with its reason recorded, it is not', sortFlag({ title: 'Sample Prophecy Seminar', category: 'youth-young-adults', sortNote: 'a youth congress on evangelism: youth first, evangelism second' }), null);
  c('the reverse: a camporee sorted as evangelism, with no reason, is flagged', !!sortFlag({ title: 'Sample Pathfinder Camporee', category: 'evangelism-outreach' }));
  c('a plain evangelism series sorted as evangelism is not flagged', sortFlag({ title: 'Sample Revelation Seminar', category: 'evangelism-outreach' }), null);
  c('a church-planting training under pastors and leaders, no reason: flagged', !!sortFlag({ title: 'Sample Church Planting Training', category: 'pastoral-leadership' }));
  const sw = sortSweep(SRC);
  c('every event of all 50 conferences follows the rule (no record flagged)', sw.flags, []);
  const moved = Object.values(sw.by).flat().filter(l => /^  moved:/.test(l));
  c('the events moved by the rule each keep their old category and reason in src (sortWas, sortNote)', moved.length >= 7 && moved.every(l => / -> /.test(l)), true);
}
// a record that breaks the rule stops the build (a copy of src in a temporary folder)
const tmp = mkdtempSync(join(tmpdir(), 'v86-src-'));
const copy = () => { rmSync(join(tmp, 'src'), { recursive: true, force: true }); cpSync(SRC, join(tmp, 'src'), { recursive: true }); return join(tmp, 'src'); };
const stops = (edit, re) => { const s = copy(); try { edit(s); } catch (e) { return 'could not edit: ' + e.message.slice(0, 80); } try { B.buildAll(s); return 'built'; } catch (e) { return re.test(e.message) ? 'stopped' : 'other: ' + e.message.slice(0, 120); } };
if (typeof B.buildAll === 'function') {
  c('a new record whose words say evangelism, sorted elsewhere with no reason, stops the build', stops(s => {
    const p = join(s, 'events', 'ohio.json'), j = rd(p); j.events.push({ title: 'Sample Prophecy Seminar', start: '2026-05-02', level: 'conference', category: 'youth-young-adults', url: 'https://example.org/', source: 'calendar' }); writeFileSync(p, JSON.stringify(j, null, 1) + '\n'); }, /sorting rule/), 'stopped');
  c('sites without one date each stops the build', stops(s => {
    const p = join(s, 'events', 'ohio.json'), j = rd(p); j.events.push({ title: 'Sample Training', start: '2026-05-02', dates: ['2026-05-02'], sites: ['A', 'B'], level: 'conference', category: 'discipleship-spiritual', url: 'https://example.org/', source: 'calendar' }); writeFileSync(p, JSON.stringify(j, null, 1) + '\n'); }, /sites/), 'stopped');
}

console.log('\n-- the data as built --');
let A = null; try { A = B.buildAll(); } catch (e) { console.log('    build failed: ' + e.message); }
if (!A) { c('the data builds', false); rmSync(tmp, { recursive: true, force: true }); done(); }
const idx = JSON.parse(A.files['index.json']), P = A.profiles.conferences;
const cfg = rd(join(SRC, 'config.json'));
c('CATEGORY-REVIEW.txt is the build\'s own (run node tools/conferences/build.mjs)', (() => { try { return readFileSync(join(T, 'CATEGORY-REVIEW.txt'), 'utf8') === A.categoryReview; } catch (e) { return false; } })());
const rev = A.categoryReview || '', revOf = name => { const i = rev.indexOf('== ' + name + '\n'); if (i < 0) return ''; const j = rev.indexOf('\n== ', i + 3); return rev.slice(i, j < 0 ? undefined : j); };
c('…it says how many moved, kept, counted once a place and taken in', /\d+ events moved to another category, \d+ kept where they are with the reason, \d+ counted once a place, \d+ taken in from the look-ahead \(\d+ found already counted\)\./.test(rev.split('\n')[2] || ''));

console.log('\n-- A1 + A2: Pennsylvania\'s November OneVoice27 trainings count, once a place --');
const paA = rd(join(SRC, 'ahead', 'pennsylvania.json')), ov = (paA.events || []).find(e => /OneVoice27 Training/i.test(e.title || ''));
c('Pennsylvania\'s look-ahead has the five OneVoice27 trainings, a place for each date', !!ov && Array.isArray(ov.sites) && ov.sites.length === ov.dates.length && ov.dates.length === 5);
const past = idx.months.slice(0, idx.past), inPast = d => past.includes(String(d).slice(0, 7));
const want = ov && Array.isArray(ov.sites) ? new Set(ov.sites.filter((s, i) => inPast(ov.dates[i]))).size : -1;
const paRev = revOf('Pennsylvania');
c('…the places whose training was in the past 12 months count, one each (' + want + ')', new RegExp('each place once: OneVoice27 Training Events[^\\n]*: ' + want + ' of 5 places').test(paRev));
c('…taken in from the look-ahead, with the reading journey, the elders\' session and Plugged In', ['OneVoice27 Training Events', 'Desire of Ages reading journey', 'Equipping Local Church Elders - Session 5', 'Plugged In'].every(t => paRev.includes('from the look-ahead: ' + t) || paRev.split('\n').some(l => l.startsWith('  from the look-ahead:') && l.includes(t))));
const pa = idx.conferences.find(x => x.slug === 'pennsylvania');
c('Pennsylvania\'s evangelism counts the trainings (more than the one event it had)', pa.lenses.evangelism.n >= 1 + want);
c('…and nothing is weighted: the share is what the calendar holds (evangelism n ≤ share × events / 100 + the halves)', pa.lenses.evangelism.share <= 100 * (pa.lenses.evangelism.n + 0.5 * pa.counts.ministryEvents) / pa.counts.ministryEvents);
c('a look-ahead item already in the first pass is counted once (Greater New York\'s second prayer training)', /already counted: Prayer Min\. Training #2/.test(revOf('Greater New York')));

console.log('\n-- the past 12 months take in every pass, for every conference --');
// every look-ahead item of a conference dated in the past 12 months (a ministry event) is either taken in or found already counted
const window12 = [cfg.checked && idx.months[0], idx.months[idx.past - 1]];
c('the window is the past 12 months of the check (' + window12.join(' to ') + ')', idx.months.length === 24 && idx.past === 12);
let taken = 0; for (const p of P) taken += (revOf(p.name).match(/^  from the look-ahead:/gm) || []).length;
c('look-ahead items dated in the past 12 months are counted (more than 20 across the conferences)', taken > 20);

console.log('\n-- A3: whole counts, half-weight shares, every set adds to 100 --');
const sum = o => Object.values(o).reduce((s, x) => s + x.share, 0);
c('every lens count is a whole number, and the lens counts add to the conference\'s events', idx.conferences.every(p => Object.values(p.lenses).every(l => Number.isInteger(l.n)) && Object.values(p.lenses).reduce((s, l) => s + l.n, 0) === p.counts.ministryEvents));
c('every conference\'s lens shares add to 100%', idx.conferences.filter(p => p.counts.ministryEvents).every(p => Math.abs(sum(p.lenses) - 100) <= 0.6));
c('every conference\'s four groups add to 100%', idx.conferences.filter(p => p.counts.ministryEvents).every(p => Math.abs(sum(p.groups) - 100) <= 0.3));
const halves = idx.conferences.filter(p => Object.values(p.lenses).some(l => Math.abs(l.share - Math.round(1000 * l.n / p.counts.ministryEvents) / 10) > 0.11));
c('a second purpose moves a share by a half (some conferences\' shares differ from n ÷ events)', halves.length > 10);
c('the definitions say how an event is counted: every pass, once a place, two purposes half each', [/every pass/.test(idx.definitions && idx.definitions.ministryEvents || A.profiles.definitions.ministryEvents), /once a place/.test(A.profiles.definitions.ministryEvents), /half/.test(A.profiles.definitions.share)], [true, true, true]);

console.log('\n-- A5: OneVoice27 by conference, from its own pages --');
let E = { conferences: {} }; try { E = rd(join(SRC, 'emphases.json')); } catch (e) { E = { conferences: {} }; }
c('src/emphases.json has one line for each of the 50 conferences', Object.keys(E.conferences).sort(), idx.conferences.map(x => x.slug).sort());
const ST = ['taking-part', 'mentioned', 'not-seen'];
c('every conference in the index has its status (ov)', idx.conferences.every(x => ST.includes(x.ov)));
const det = s => JSON.parse(A.files['c/' + s + '.json']);
const https = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u);
// the world church's, the NAD's and the unions' own sites (a conference's own subdomain, such as wi.adventist.org, is its own)
const CHURCH_WIDE = /^https:\/\/((www|gc|news|adventistreview)\.)?(adventist\.org|nadadventist\.org|onevoice27\.org|allthingsnew\.[a-z]+|adventistreview\.org|lakeunionherald\.org|columbiaunion\.org|pacificunion\.org|nputoday\.org|southernunion\.com|swuc\.org|midamericaadventist\.org|atlantic-union\.org)(\/|$)/i;
const ds = idx.conferences.map(x => [x.slug, det(x.slug).emphasis || {}]);
c('every conference\'s file carries its evidence: a status, an https source, the day it was read', ds.every(([, m]) => m && ST.includes(m.status) && https(m.url) && /^\d{4}-\d{2}-\d{2}$/.test(m.checked) && (m.also || []).every(https)));
c('taking part and mentioned say what was seen, in English and Spanish', ds.filter(([, m]) => m.status !== 'not-seen').every(([, m]) => m.en && m.es && m.en !== m.es));
c('…never a General Conference, NAD or union page as a conference\'s own evidence', ds.filter(([, m]) => m.status !== 'not-seen').filter(([, m]) => CHURCH_WIDE.test(m.url)).map(([s]) => s), []);
c('the index and the file agree', idx.conferences.every(x => (det(x.slug).emphasis || {}).status === x.ov));
c('a calendar not read in full is said (ovCal), and only then', idx.conferences.every(x => (x.ovCal || 'read') === (det(x.slug).emphasis || {}).calendar));
c('Pennsylvania is taking part, from its own pages', [pa.ov, /^https:\/\/paconference\.org\//.test((det('pennsylvania').emphasis || {}).url)], ['taking-part', true]);
c('no words of a writing assistant, and never "accept", "receive" or "offer" salvation, in the evidence', ds.every(([, m]) => !/\b(AI|IA|OpenAI|ChatGPT|Claude|Anthropic)\b|(accept|receive|offer)\w*\s+(salvation|la salvaci)/i.test((m.en || '') + ' ' + (m.es || ''))));
c('the index stays small (under 120 KB)', Buffer.byteLength(A.files['index.json']) < 120000);
// a look-ahead item taken into the past 12 months is not listed a second time from the year ahead ("What they say, what the calendar shows")
c('what they say, what the calendar shows: no event listed twice (Pennsylvania\'s OneVoice27 among them)', [P.length, P.flatMap(q => q.stated.initiatives.map(i => i.calendar.matches).filter(m => new Set(m.map(o => o.title)).size !== m.length).map(() => q.slug))], [50, []]);
c('…Pennsylvania\'s OneVoice27 matches: the reading journey, the trainings, the series in the churches', (() => { const i = P.find(q => q.slug === 'pennsylvania').stated.initiatives.find(i => /OneVoice27/.test(i.name)); return i ? i.calendar.matches.map(m => m.title.slice(0, 30)) : null; })(), ['OneVoice27: The Desire of Ages', 'OneVoice27 Training Events (fi', 'OneVoice27 evangelistic series']);
if (typeof B.buildAll === 'function') {
  c('a conference with no line stops the build', stops(s => { const p = join(s, 'emphases.json'), j = rd(p); delete j.conferences.ohio; writeFileSync(p, JSON.stringify(j, null, 1) + '\n'); }, /emphases\.json/), 'stopped');
  c('a status with no evidence stops the build', stops(s => { const p = join(s, 'emphases.json'), j = rd(p); j.conferences.ohio = { status: 'taking-part', url: 'https://example.org/', checked: '2026-12-10', calendar: 'read' }; writeFileSync(p, JSON.stringify(j, null, 1) + '\n'); }, /English and Spanish/), 'stopped');
  c('a source that is not https stops the build', stops(s => { const p = join(s, 'emphases.json'), j = rd(p); j.conferences.ohio.url = 'http://example.org/'; writeFileSync(p, JSON.stringify(j, null, 1) + '\n'); }, /https/), 'stopped');
}
rmSync(tmp, { recursive: true, force: true });
done();
