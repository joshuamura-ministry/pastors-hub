// v10.88.4 · Learn from other conferences from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every
// single tool in this app and make sure everything is solid". Walked in Chrome, light and dark, computer and phone, English and Spanish.
// Failing-first on v10.88.3: five conferences left a gap beside the last two; a lone name in the chooser stretched across the whole row;
// the cards of What we could learn and Strengths stood three and two; British words in the notes; on a phone the months' first year
// was cut; the dark screen's small captions read at 3.7 to 1. Served files are the repo's own: nothing calls a network.
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
const c = (n, g, e = true) => { const ok = JSON.stringify(g) === JSON.stringify(e); console.log((ok ? '  PASS  ' : '  FAIL  ') + n); if (!ok) { console.log('    got:', JSON.stringify(g).slice(0, 400)); console.log('    want:', JSON.stringify(e).slice(0, 300)); fail++; } else pass++; };
const part = async (name, f) => { console.log('\n-- ' + name + ' --'); try { await f(); } catch (e) { console.log('  FAIL  "' + name + '" could not run: ' + (e && e.message || e)); fail++; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) {} await sleep(25); } return false; };
const REG = { name: 'Sample Pastor', email: 'pastor@example.org', church: 'Sample Church', conf: 'Pennsylvania', role: 'pastor', synced: true, tok: 'r1.AbCdEfGhIjKl.lx2abc.' + 'A'.repeat(32) };
const resp = (status, body) => ({ ok: status >= 200 && status < 300, status, text: async () => body, json: async () => JSON.parse(body) });
const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(e.message));
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://terrain.church/', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
  w.scrollTo = () => {}; w.scrollBy = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.localStorage.setItem('terrain-reg', JSON.stringify(REG));
  w.localStorage.setItem('terrain-compare', JSON.stringify({ reg: 'pennsylvania', mine: 'pennsylvania', others: ['ohio', 'texas', 'oregon', 'florida'] }));
  w.fetch = async u => { u = String(u);
    if (/functions\/census\?check=1/.test(u)) return resp(200, JSON.stringify({ required: false, ok: true, register: true, regRequired: true, regOk: true }));
    if (/functions\/register/.test(u)) return resp(503, '{"ok":false}'); if (/advise/.test(u)) return resp(200, '{"enabled":false}');
    const m = /^\/conferences\/([a-z/.-]+\.json)(\?v=[0-9a-f]+)?$/.exec(u), f = m && path.join(ROOT, 'conferences', m[1]);
    if (m) return fs.existsSync(f) ? resp(200, fs.readFileSync(f, 'utf8')) : resp(404, '{}');
    return new Promise(() => {}); }; } });
const w = dom.window, D = w.document, E = s => w.eval(s), J = s => JSON.parse(E(`JSON.stringify(${s})`)), qa = s => [...D.querySelectorAll(s)];
// a grid given a width (jsdom has no layout): the names on each row, read from the columns and spans it was given
const rowsAt = (sel, W, n) => J(`(()=>{ const g=document.querySelector(${JSON.stringify(sel)}); Object.defineProperty(g,'clientWidth',{configurable:true,get:()=>${W}});
  const kids=[...g.children]; while(g.children.length>${n}) g.lastElementChild.remove(); while(g.children.length<${n}) g.appendChild(document.createElement('div'));
  cmpCardCols(); const cols=+((/repeat\\((\\d+),/.exec(g.style.gridTemplateColumns)||[])[1]||0); let left=0; const rows=[];
  if(cols) [...g.children].forEach(k=>{ const s=+((/span (\\d+)/.exec(k.style.gridColumn)||[])[1]||1), all=/1 \\/ -1/.test(k.style.gridColumn)?cols:s; if(left<all){ rows.push({n:0,left:cols}); left=cols; } left-=all; const r=rows[rows.length-1]; r.n++; r.left=left; });
  while(g.firstChild) g.firstChild.remove(); kids.forEach(k=>g.appendChild(k)); delete g.clientWidth; cmpCardCols(); return {rows:rows.map(r=>r.n),gap:rows.some(r=>r.left>0)}; })()`);

(async () => {
  await until(() => E('ACCESS_CHECKED')); await sleep(60); E("openTool('compare')");
  await until(() => D.querySelector('#cmp-ya .cmp-tl') && qa('#cmp-cards .cmp-card').length === 5 && D.querySelector('#cmp-sources li b')); await sleep(30);

  await part('every row full: At a glance', async () => {
    c('five conferences on a computer: three and two, both rows full', rowsAt('#cmp-cards', 964, 5), { rows: [3, 2], gap: false });
    c('four: two and two', rowsAt('#cmp-cards', 964, 4), { rows: [2, 2], gap: false });
    c('seven: three, two and two', rowsAt('#cmp-cards', 964, 7), { rows: [3, 2, 2], gap: false });
    c('ten: three, three, two and two', rowsAt('#cmp-cards', 964, 10), { rows: [3, 3, 2, 2], gap: false });
    const bad = []; for (let n = 2; n <= 10; n++) for (const W of [520, 700, 964, 1240]) { const r = rowsAt('#cmp-cards', W, n); if (r.gap || Math.min(...r.rows) < Math.max(...r.rows) - 1) bad.push([n, W, r]); }
    c('two to ten conferences at four widths: no gap, no row short by more than one', bad, []);
    c('a phone: one under another, the grid\'s own', rowsAt('#cmp-cards', 332, 5).rows, []);
  });

  await part('every row full: the chooser\'s names', async () => {
    D.getElementById('cmp-addbtn').click(); await sleep(60);
    const T = '#cmp-addp .cmp-tiles';
    c('thirteen names: five, four and four (no name alone across the row)', rowsAt(T, 918, 13), { rows: [5, 4, 4], gap: false });
    c('eleven: four, four and three', rowsAt(T, 918, 11), { rows: [4, 4, 3], gap: false });
    c('twelve: four, four and four', rowsAt(T, 918, 12), { rows: [4, 4, 4], gap: false });
    c('the chooser still opens, ticks and closes', [qa('#cmp-addp [data-cmp-pick].on').length, (D.querySelector('[data-cmp-done]').click(), qa('#cmp-addp').length)], [4, 0]);
  });

  await part('every row full: the sections that open', async () => {
    c('Strengths and room to grow, five: three and two', rowsAt('#cmp-swg', 934, 5), { rows: [3, 2], gap: false });
    c('What we could learn, five: three and two', rowsAt('#cmp-learng', 934, 5), { rows: [3, 2], gap: false });
    c('drawn again when a section opens or the window changes: tsNoLone asks for them first', /function tsNoLone\(\)\{\s*if\(TOOL==='compare'\) try\{ cmpCardCols\(\)/.test(html));
  });

  await part('words', async () => {
    const B = /\b(neighbour\w*|summaris\w*|programmes?|centres?|organis(?!t)\w*|recognis\w*|colour\w*|honour\w*|favour\w*|labour\w*|counsellor\w*|travell\w*|baptis(?:e|ed|ing)|behaviour\w*|whilst|itemis\w*|specialis(?!t)\w*|prioritis\w*|subsidis\w*)\b/i;
    const bad = [], walk = (x, k) => { if (typeof x === 'string') { if (!/^https?:/.test(x) && !/\.es$/.test(k) && B.test(x)) bad.push(k + ': ' + B.exec(x)[0]); } else if (x && typeof x === 'object') for (const a in x) walk(x[a], Array.isArray(x) ? k : k + '.' + a); };
    const dir = path.join(ROOT, 'conferences'); for (const f of fs.readdirSync(dir).filter(f => /json$/.test(f))) walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f);
    for (const f of fs.readdirSync(path.join(dir, 'c'))) walk(JSON.parse(fs.readFileSync(path.join(dir, 'c', f), 'utf8')), f);
    c('every file the page loads in American English', bad.slice(0, 8), []);
  });

  await part('a phone and the dark screen', async () => {
    c('the months\' heading: a year with one month to its name is left out on a phone, never cut', /\$\{narrow&&y\.n<2\?'':y\.n<4\?/.test(html));
    const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const g = (html.match(/:root\[data-theme="dark"\] #cmp\{--ink3:(#[0-9A-Fa-f]{6})\}/) || [])[1], dark = html.slice(html.indexOf(':root[data-theme="dark"]{')), gr = k => (dark.match(new RegExp('--' + k + ':\\s*(#[0-9A-Fa-f]{6})')) || [])[1];
    c('the small captions read at 4.5 to 1 or better on every dark ground', g ? ['bg', 'panel', 'panel2'].map(k => cr(g, gr(k)) >= 4.5) : 'not set', [true, true, true]);
  });

  await part('figures on colour', async () => {
    const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, hex = v => v[0] === '#' ? v : '#' + v.match(/\d+/g).slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('');
    const was = D.documentElement.getAttribute('data-theme');
    for (const t of ['dark', 'light']) { if (t === 'dark') D.documentElement.setAttribute('data-theme', 'dark'); else D.documentElement.removeAttribute('data-theme');
      const low = []; for (let v = 0; v <= 60; v++) { const [bg, ink] = J(`(b=>[b,cmpInkOn(b[0]==='#'?b:'#'+b.match(/\\d+/g).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join(''))])(cmpHeatColor(${v}))`), r = cr(hex(bg), hex(ink)); if (r < 4.5) low.push([v, +r.toFixed(2)]); }
      c('the ' + t + ' screen: every share from 0 to 60% reads at 4.5 to 1 on its green', low, []); }
    if (was === null) D.documentElement.removeAttribute('data-theme'); else D.documentElement.setAttribute('data-theme', was);
    c('the counts on the resource tabs are full strength', /\.cmp-rtabs button \.n,\.cmp-mcats button \.n\{[^}]*opacity/.test(html), false);
  });

  c('no page errors', errs.filter(e => !/Not implemented/.test(e)), []);
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
