// v10.88.3 · The Evangelism Planner from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every single
// tool in this app and make sure everything is solid". What walking it from the first box to the printed sheets found, written
// failing-first on v10.88.2: building the plan again wiped the names on the roster; a new opening night, or the church's name spelled
// another way, hid everyone in the record book; a backup could not be opened on a new device and brought back no plan; Tab lost the
// cursor on Track; a person stayed "(no name)"; a form printed after a report printed the report over it, the sign-up sheet fifteen blank
// pages after it; British words. Made-up people only, no network.
const fs = require('fs'), path = require('path');
const H = require('./v45-helpers.js');
const { checker, page, ready, sleep, until } = H, { c, done } = checker();
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const OWN = { church: 'Sampleton Church', members: 60, leaders: 8, workers: 20, date: '2028-04-07', nights: 15, perweek: 5, seats: 120, file: 30, budget: 9000, bw: 1 };
const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };

// a page on the Planner; every question is answered by P.yes and kept, every print kept as what the sheet would hold
async function open(store) {
  const P = page({ store: store || {} }); await ready(P); P.yes = true; P.asks = []; P.prints = [];
  P.w.confirm = m => { P.asks.push(m); return P.yes; };
  P.w.print = () => { const r = P.q('#printroot'); P.prints.push({ kind: P.w.document.body.dataset.print || '', root: !!r, roots: P.qa('#printroot').length, sheets: P.qa('#formsheet').length, text: r ? r.textContent.replace(/\s+/g, ' ').trim() : '', h1: r ? [...r.querySelectorAll('h1')].map(h => h.textContent.trim()) : [], html: r ? r.innerHTML : '' }); };
  P.E("openTool('planner')"); await sleep(120);
  P.fire = (el, t) => el.dispatchEvent(new P.w.Event(t, { bubbles: true }));
  P.type = (sel, v) => { const el = typeof sel === 'string' ? P.q(sel) : sel; el.value = v; P.fire(el, 'input'); };
  P.tap = sel => { const el = P.q(sel); if (!el) throw new Error('missing ' + sel); el.click(); };
  P.build = async (o, type) => { if (type) P.tap('#pl-type [data-pt="' + type + '"]'); for (const [k, v] of Object.entries(o)) { const el = P.q('#pl-' + k); if (el) { el.value = String(v); P.fire(el, 'input'); P.fire(el, 'change'); } } P.tap('#pl-build'); await sleep(90); };
  P.mode = async m => { P.tap('#pmode [data-m="' + m + '"]'); await sleep(40); };
  P.tab = async t => { P.tap('#ptrack .tsub [data-t="' + t + '"]'); await sleep(40); };
  P.count = t => ((P.qa('#ptrack .tsub button').find(b => b.dataset.t === t) || {}).textContent || '').replace(/\s+/g, ' ').trim();
  P.person = async n => { await P.tab('people'); P.tap('#t-add'); await sleep(80); P.type('#ptrack [data-f="name"]', n); };
  P.book = () => JSON.parse(P.w.localStorage.getItem('terrain-records') || '{}');
  P.load = (o, sel) => { const f = new P.w.File([typeof o === 'string' ? o : JSON.stringify(o)], 'backup.json', { type: 'application/json' }), inp = P.q(sel); Object.defineProperty(inp, 'files', { configurable: true, get: () => [f] }); P.fire(inp, 'change'); return sleep(140); };
  return P;
}
const step = async (name, f) => { console.log('\n-- ' + name + ' --'); try { await f(); } catch (e) { c(name + ': ran to its end', String(e && e.message || e).slice(0, 160), 'yes'); } };

(async () => {
  let pack = null; const errs = [];

  await step('the names on the roster stay', async () => {
    const P = await open(); await P.build(OWN); const inp = () => P.q('#pout input.rname'), id = inp().dataset.role;
    P.type(inp(), 'Ann Sample'); await P.build({ seats: 130 });
    c('a plan built again with one number changed keeps the name typed', [inp().value, P.J('uChurch().plan.roster')[id]], ['Ann Sample', 'Ann Sample']);
    P.type(inp(), 'Ben Sample');
    c('…a name typed after it was drawn is on the paper too', P.q('#plandoc').textContent.includes('Ben Sample') && !P.q('#plandoc').textContent.includes('Ann Sample'), true);
    const P2 = await open(); P2.tap('#pl-demo'); await sleep(80); P2.type('#pout input.rname', 'Demo Name'); await P2.build(OWN);
    c('…the demo\'s own names never reach his plan', P2.J('Object.values(uChurch().plan.roster||{})'), []); errs.push(...P.errs, ...P2.errs);
  });

  await step('Track: typing keeps its place', async () => {
    const P = await open(); await P.build(OWN); await P.mode('track');
    const att = P.q('#ptrack [data-n="0"][data-f="att"]'), non = P.q('#ptrack [data-n="0"][data-f="non"]'); att.focus(); P.type(att, '42'); P.fire(att, 'change'); non.focus();
    c('Attendance typed, then Tab: the next box is still there and has the cursor', [att.isConnected, P.w.document.activeElement === non, non.isConnected], [true, true, true]);
    c('…the night is marked done and the tab counts it', [!!att.closest('.tnight.done'), P.count('nights')], [true, 'Nights 1/15']);
    P.type(att, '-5'); c('…never a number below none', P.book()['sampleton-church|2028-04-07'].nights['0'].att, null); P.type(att, '42');
    await P.person('Maria Sample');
    c('a name typed shows at once on its line and on the tab', [P.q('#ptrack .ph b').textContent, P.count('people')], ['Maria Sample', 'People 1']);
    c('…one guest, no members: said so', P.txt('#t-count').replace(/\u00a0/g, ' '), '1 guest · 0 members');
    const n1 = P.q('#ptrack [data-att="0:0"]'); n1.focus(); n1.click();
    c('a night tapped stays under the finger, pressed, and the line counts it', [n1.isConnected, n1.getAttribute('aria-pressed'), n1.classList.contains('on'), P.txt('#ptrack .ph .pc')], [true, 'true', true, '1 night']);
    const head = P.q('#ptrack .ph'); c('the line is a button that says whether it is open', [head.tagName, head.getAttribute('aria-expanded')], ['BUTTON', 'true']);
    P.tap('#ptrack [data-mem="0"]'); c('marked a church member: the line and the counts follow', [P.txt('#ptrack .ph i'), P.txt('#t-count').replace(/\u00a0/g, ' ')], ['member', '0 guests · 1 member']); P.tap('#ptrack [data-mem="0"]');
    P.type('#ptrack [data-f="name"]', '<img src=x onerror=1>'); c('a name is words, never markup', [P.q('#ptrack .ph img'), P.q('#ptrack .ph b').textContent], [null, '<img src=x onerror=1>']);
    P.yes = false; P.type('#ptrack [data-f="name"]', 'Maria Sample'); P.tap('#ptrack [data-del="0"]'); c('Remove names the person and asks first', [P.asks[P.asks.length - 1].includes('Maria Sample'), P.J('RECS.people.length')], [true, 1]);
    P.yes = true; P.tap('#ptrack [data-del="0"]'); c('…then removes them', P.J('RECS.people.length'), 0); errs.push(...P.errs);
  });

  await step('who has missed two nights', async () => {
    const P = await open(); await P.build(OWN); await P.mode('track');
    // four nights held by their attendance; who came is marked for the first two only
    const why = J => P.J(`(()=>{ RECS.nights={0:{att:40},1:{att:38},2:{att:35},3:{att:36}}; RECS.people=${JSON.stringify(J)}; return visitQueue(PLAN).rows.map(r=>r.person.name+': '+/miss/i.test(r.why||'')); })()`);
    c('nights nobody has been marked on yet are not nights missed', why([{ name: 'A', att: { 0: true, 1: true } }, { name: 'B', att: { 1: true } }]).filter(x => / true/.test(x)), []);
    const w = why([{ name: 'A', att: { 0: true } }, { name: 'B', att: { 0: true, 1: true, 2: true, 3: true } }]);
    c('…two marked nights missed still puts them on the list', P.J('visitQueue(PLAN).rows.find(r=>r.person.name==="A")') !== null && w.length >= 1, true);
    P.E("RECS.people=[{name:'C',addr:'1 Sample St',att:{0:true},req:{visit:true}}]; TVIEW='visits'; trackRender()");
    c('an address with no phone still shows on the list', P.q('#ptrack').textContent.includes('1 Sample St'), true); errs.push(...P.errs);
  });

  await step('the record book goes with the meetings', async () => {
    const P = await open(); await P.build(OWN); await P.mode('track'); P.type('#ptrack [data-n="0"][data-f="att"]', '42'); await P.person('Maria Sample');
    await P.mode('plan'); await P.build({ date: '2028-04-14' });
    c('opening night moved a week: the book moves, and the line says so', [Object.keys(P.book()), P.txt('#pl-status')], [['sampleton-church|2028-04-14'], 'Saved on this device. Your record book moved with it.']);
    await P.mode('track'); c('…its night and its person are on Track', [P.count('nights'), P.count('people')], ['Nights 1/15', 'People 1']);
    await P.mode('plan'); await P.build({ church: 'Sampleton Adventist Church' }); await P.mode('track'); c('the church\'s name spelled another way: the same', [P.count('people'), Object.keys(P.book())], ['People 1', ['sampleton-adventist-church|2028-04-14']]);
    P.tap('#pl-backup2, [data-x="none"], #pmode [data-m="plan"]'); errs.push(...P.errs);
    // meetings already held, and the next series months later: a new book, the old one kept
    const past = day(-60), next = day(200), Q = await open(); await Q.build({ ...OWN, date: past }); await Q.mode('track'); await Q.person('Maria Sample'); await Q.mode('plan'); await Q.build({ date: next }); await Q.mode('track');
    c('a later series starts its own book and the last one is kept', [Q.count('people'), Object.keys(Q.book()).includes('sampleton-church|' + past)], ['People 0', true]);
    c('…and is offered, in words', /Another record book is on this device:.*Sampleton Church.*0 nights and 1 person/.test(Q.txt('#ptrack .tbook') || ''), true);
    Q.tap('#t-bring'); await sleep(40); c('…brought here on a tap', [Q.count('people'), Q.q('#ptrack .tbook')], ['People 1', null]); errs.push(...Q.errs);
    const R = await open({ 'terrain-records': '["not a book"]' }); await R.build(OWN); await R.mode('track'); c('storage that holds nonsense: an empty book, no error', [R.count('people'), R.errs], ['People 0', []]);
  });

  await step('a backup brings everything back, on any device', async () => {
    const P = await open(); await P.build(OWN); P.type('#pout input.rname', 'Ann Sample'); await P.mode('track'); P.type('#ptrack [data-n="0"][data-f="att"]', '42'); await P.person('Maria Sample');
    pack = P.J("({terrain:'record-book',v:1,version:VERSION,plan:PLAN,records:RECS})"); errs.push(...P.errs);
    const Q = await open(); c('a device with no plan has the door', [!!Q.q('#pl-backup') && !Q.q('#pl-backup').hidden, Q.txt('#pl-backup')], [true, 'Open a backup']);
    await Q.load(pack, '#pl-backupf');
    c('the plan is back, its names with it, nothing asked', [Q.J('[PLAN.church,PLAN.date,PLAN.nights]'), Q.q('#pout input.rname').value, Q.asks], [['Sampleton Church', '2028-04-07', 15], 'Ann Sample', []]);
    c('…and it says what it opened', Q.txt('#pl-status'), 'Opened: 1 night and 1 person. Tap Track at the top to see them.');
    await Q.mode('track'); c('…the records too', [Q.count('nights'), Q.count('people')], ['Nights 1/15', 'People 1']);
    await Q.tab('reports'); Q.yes = false; await Q.load(pack, '#rep-file'); c('records already here: asked first, and left alone on No', [Q.asks.length, Q.txt('#rep-msg')], [1, 'Left alone.']);
    Q.yes = true; await Q.load(pack, '#rep-file'); c('…on Yes the message is still there afterwards', Q.txt('#rep-msg'), 'Opened: 1 night and 1 person.');
    await Q.load('{"a":1}', '#rep-file'); c('another file', Q.txt('#rep-msg'), 'That file is not a Terrain backup.'); await Q.load('not json', '#rep-file'); c('…and one that cannot be read', Q.txt('#rep-msg'), 'That file could not be read.'); errs.push(...Q.errs);
    const R = await open(); await R.build({ ...OWN, church: 'Another Church', date: '2028-09-01' }); R.yes = false; await R.mode('track'); await R.tab('reports'); await R.load(pack, '#rep-file');
    c('his own plan is never replaced without asking', [R.J('PLAN.church'), R.asks.length, R.asks[0].includes('Another Church') && R.asks[0].includes('Sampleton Church')], ['Another Church', 1, true]); errs.push(...R.errs);
    const bad = { terrain: 'record-book', v: 1, plan: { ...pack.plan, nights: 1e9, perweek: 'x', roster: { coord: { a: 1 }, treas: '<b>x</b>' } }, records: { id: '__proto__', nights: { 0: { att: '12', subject: { a: 1 } }, zz: 5 }, people: [null, 'x', { name: '<img src=x>', att: 'no', beliefs: [], phone: 5 }] } }, S = await open(); await S.load(bad, '#pl-backupf'); await S.mode('track'); await S.tab('people');
    c('a file changed by hand is made sound before it is used', [S.J('PLAN.nights<=60&&PLAN.perweek>=1'), S.J('RECS.people.length'), S.q('#ptrack img'), S.q('#pout b b'), S.errs], [true, 1, null, null, []]);
  });

  await step('what is printed is what was asked for', async () => {
    const P = await open(); await P.build({ ...OWN, church: '' }); P.tap('#pl-doc'); await sleep(40); const a = P.prints[0] || {};
    c('the plan: one printing sheet, with the plan on it', [a.roots, /evangelistic plan$/.test((a.h1 || [])[0] || '')], [1, true]);
    P.tap('#en-print'); await sleep(40); const b = P.prints[1] || {}; c('the sign-up sheet alone, not the plan behind it', [b.roots, /evangelistic series sign-up/.test(b.text || ''), /countdown/i.test(b.text || 'countdown')], [1, true, false]);
    await P.mode('track'); P.type('#ptrack [data-n="0"][data-f="att"]', '42'); await P.tab('reports'); P.tap('#ptrack [data-rep="board"]'); await sleep(40); const r = P.prints[2] || {}; c('the report for the board', r.h1, ['Campaign report']);
    c('…with no church named, no line starts with a bare "·"', /class="(foot|sub)">\s*·/.test(r.html || 'class="foot"> ·'), false);
    await P.mode('forms'); P.tap('#pforms [data-print="visitcard"]'); await sleep(40); const f = P.prints[3] || {}; c('a form after a report prints the form alone', [f.h1, f.roots, f.sheets <= 1], [['Visitation card'], 1, true]);
    c('on paper only the printing sheet is drawn', html.includes('body[data-print]>*:not(#printroot){display:none!important}'), true);
    const d = P.q('#plandoc') || { innerHTML: '' }; c('the plan flows: no heading forced onto a new page, the countdown no longer a narrow table', [/class="pg"/.test(d.innerHTML), /class="dt"/.test(d.innerHTML), P.qa('#plandoc .ph').length > 5], [false, false, true]);
    c('a role nobody has yet has a line to write on', P.qa('#plandoc td .wl').length > 5, true); errs.push(...P.errs);
    const V = await open(); await V.build({ church: 'Sampleton Church', members: 60, leaders: 8, workers: 20, date: '2028-04-07', nights: 5, perweek: 5 }, 'revival'); V.tap('#pl-doc'); await sleep(40); c('the revival\'s plan prints the same way', [(V.prints[0] || {}).roots, /class="dt"/.test((V.prints[0] || { html: 'class="dt"' }).html), V.qa('#plandoc .ph').length > 2], [1, false, true]); errs.push(...V.errs);
  });

  await step('the rest of it', async () => {
    const P = await open(); await P.build(OWN); await P.mode('forms'); c('no promise of forms that are not there', /coming next/i.test(P.txt('#pforms')), false);
    P.tap('#pforms [data-prev="enlist"]'); await sleep(30); const bar = P.q('#fprev'); c('a form previewed has its own Print and Close', [!!bar && !bar.hidden, bar ? [...bar.querySelectorAll('button')].map(b => b.textContent.trim()) : null], [true, ['Print', 'Close']]);
    if (bar) bar.querySelector('[data-fp="close"]').click(); c('…and closes', [bar && bar.hidden, P.q('#formsheet') && P.q('#formsheet').innerHTML], [true, '']);
    c('the three pages say which is open', P.qa('#pmode button').map(b => b.getAttribute('aria-pressed')), ['false', 'false', 'true']);
    const at = html.indexOf('const PLAN_SPEAK='), parts = [html.slice(html.indexOf('function planTargets('), html.indexOf('function wireHub(){')), html.slice(html.indexOf('function plannerBuild('), html.indexOf('function planTargets('))].join('\n').split('\n').filter(l => !/^\s*(\/\/|\/\*)/.test(l)).join('\n');
    const british = ['telephon', 'a lift ', 'no transport', 'posted to me', 'in the post', 'post on or before', 'Cots,', 'calling round', 'to hand,', 'furthest', 'Christ-centred', 'drivers rota', 'tick every', 'Disillusion with'].filter(w => parts.toLowerCase().includes(w.toLowerCase())).concat(/(^|[^a-z])ring the/i.test(parts) ? ['Ring the'] : []);
    c('American words on every sheet and screen of it', [at > 0, british], [true, []]);
    errs.push(...P.errs); c('no page errors', errs, []);
  });
  done();
})().catch(e => { console.log('  FAIL  ' + (e.stack || e)); process.exit(1); });
