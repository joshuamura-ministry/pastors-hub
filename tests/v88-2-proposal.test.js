// v10.88.2 · The Proposal from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every single tool in
// this app and make sure everything is solid". What walking a purchase and a project from the first tap to the papers found, written
// failing-first on v10.88.1: the recommended option changed by itself when the first way to pay was typed; a plan that was short or over
// printed a Total its own lines did not add up to; the PDF waited on another site; the share panel showed an empty white square; step
// numbers that could not be read on the dark screen; British words. Made-up church and stores, no network.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const H = require('./v43-helpers.js');
const { c, page, ready, done, until, sleep, FX, SEED, ROOT, html } = H;
const DATA = { ...FX.DATA, geo: { ...FX.DATA.geo, matched: SEED('purchase')['terrain-churches-v1'].churches['sample-sampleton-sda'].address } };
const ID = 'buy-avs001';
const num = s => Number(String(s).replace(/[^0-9.]/g, ''));
(async () => {
  const pages = { en: await ready(page('purchase', 'en', { data: DATA })), es: await ready(page('purchase', 'es', { data: DATA })) };
  const { J, E } = pages.en;

  console.log('\n-- the recommended option stays the recommended option --');
  c('nothing chosen yet: "better" with no money planned, with part of it and with all of it', J(`(()=>{ const it=buyGet('${ID}'); it.pick=null; const s=n=>{ it.fund.lines=n?[{k:'budget',amount:n}]:[]; return buySuggestPick(it); }; return [s(0),s(500),s(3399),s(3400)]; })()`), ['b', 'b', 'b', 'b']);
  c('…no "better" option yet: the cheapest', J(`(()=>{ const it=buyGet('${ID}'); it.pick=null; it.options=it.options.filter(o=>o.id!=='b'); return buySuggestPick(it); })()`), 'a');
  c('…so the motion asks for the same thing before and after the first amount is typed', J(`(()=>{ const t=n=>{ const it=buyGet('${ID}'); it.pick=null; it.fund.lines=n?[{k:'budget',amount:n}]:[]; return buyMotionText(buyModel(it,'board')).split(' from Store')[0]; }; return t(0)===t(500)&&/\\(Better\\)$/.test(t(500)); })()`), true);

  console.log('\n-- the money adds up, whatever is planned --');
  // the plan of a state, then every money table it prints: the slide, the handout, the Proposal's table and its one-line form
  const plan = (L, aud, setup) => pages[L].J(`(()=>{ const it=buyGet('${ID}'); ${setup}; const m=buyModel(it,'${aud}'), d=buyDeck(m), s=d.slides.find(x=>x.job==='fund'||(x.type==='ask'&&x.rows.some(r=>/^(Total|Cost|Costo)$/.test(r[0]))));
    const h=buyPdfDoc(buyHandout(m),{jsPDF:window.jspdf.jsPDF}), Pz=buyProposal(m), p=Pz?buyProposalDoc(Pz,{jsPDF:window.jspdf.jsPDF}):null; const L=x=>x?(x.__caseLog||[]).map(l=>l.t):null, out=x=>x?(x.__caseLog||[]).filter(l=>l.x0<l.bx0-0.5||l.x1>l.bx1+0.5).map(l=>l.t):[];
    return {meter:m.meter,rows:s?s.rows:null,close:buyHandout(m).fund.close,h:L(h),p:L(p),hp:h.getNumberOfPages(),pp:p?p.getNumberOfPages():0,out:[...out(h),...out(p)],motion:Pz?Pz.motion:''}; })()`);
  const LINES = `it.fund.lines=[{k:'budget',amount:1000},{k:'offering',amount:800},{k:'designated',amount:400}]`;
  // every row above the closing ones, added up
  const sums = (rows, n) => rows.slice(0, rows.length - n).reduce((a, r) => a + num(r[1]), 0);
  { const r = plan('en', 'board', '');
    c('a plan that matches: its sources, then Total, as before', [r.rows[r.rows.length - 1], sums(r.rows, 1), r.close], [['Total', '$3,400'], 3400, [{ k: 'total', label: 'Total', amount: '$3,400' }]]); }
  const short = { en: plan('en', 'board', LINES), es: plan('es', 'board', LINES) };
  c('a plan that is short: what is still to be raised has its own row, and the rows add up to the Total', [short.en.rows.slice(-2), sums(short.en.rows, 1)], [[['Still to be raised', '$1,200'], ['Total', '$3,400']], 3400]);
  c('…in Spanish', short.es.rows.slice(-2), [['Falta por reunir', '$1,200'], ['Total', '$3,400']]);
  c('…on the handout and on the Proposal too, with the meter\'s open end named', [short.en.h.filter(t => /^Still to be raised/.test(t)), short.es.h.filter(t => /^Falta por reunir/.test(t)), short.en.p.some(t => /Still to be raised/.test(t)), short.es.p.some(t => /Falta por reunir/.test(t))],
    [['Still to be raised $1,200', 'Still to be raised'], ['Falta por reunir $1,200', 'Falta por reunir'], true, true]);
  c('…and the motion says it, so the board does not vote on money nobody has', [/\(\$400\), with \$1,200 still to be raised; never from tithe/.test(short.en.motion), /\(\$400\), con \$1,200 todavía por reunir; nunca del diezmo/.test(short.es.motion)], [true, true]);
  const OVER = `it.fund.lines=[{k:'budget',amount:2000},{k:'offering',amount:1000},{k:'designated',amount:900}]`;
  const over = { en: plan('en', 'board', OVER), es: plan('es', 'board', OVER) };
  c('a plan over the cost: the sum planned, then the cost', [over.en.rows.slice(-2), sums(over.en.rows, 2), over.es.rows.slice(-2)], [[['Planned in all', '$3,900'], ['Cost', '$3,400']], 3900, [['Suma de lo planeado', '$3,900'], ['Costo', '$3,400']]]);
  c('…the meter marks the cost; no motion speaks of money still to be raised', [over.en.h.includes('Cost $3,400'), over.es.h.includes('Costo $3,400'), /still to be raised|por reunir/.test(over.en.motion + over.es.motion)], [true, true, false]);
  { const r = plan('en', 'board', LINES + `; it.fund.phases={amount:700}`);
    c('phase 2 and a short plan: the lines, phase 2 and the gap make the Total', [sums(r.rows, 1), r.rows.slice(-3).map(x => x[1])], [3400, ['$700', '$500', '$3,400']]); }
  { const all = `it.fund.lines=['budget','offering','designated','match','sell','grant','other'].map((k,i)=>({k,amount:100+i*10,...(k==='other'?{note:{en:'A yard sale on Sunday'}}:{})})); it.fund.phases={amount:500}`;
    const r = plan('en', 'board', all), q = plan('en', 'congregation', all);
    c('seven sources, phase 2 and a gap: still seven rows on the slide, adding up', [r.rows.length, sums(r.rows, 1), q.rows.length <= 7], [7, 3400, true]);
    c('…the papers: two pages at most, no line outside its box', [r.hp <= 2, r.pp <= 2, r.out], [true, true, []]); }
  c('no line outside its box in any of these papers', [short.en, short.es, over.en, over.es].flatMap(r => r.out), []);
  c('nothing planned yet: only the Total', J(`(()=>{ const it=buyGet('${ID}'); it.fund.lines=[]; return typeof buyFundClose==='function'?buyFundClose(buyModel(it,'board')).map(r=>r.label+' '+r.amount):null; })()`), ['Total $3,400']);

  console.log('\n-- the step bar says what is done --');
  c('step 5 is not done while the money is still short', J(`(()=>{ const on=BUY_ST.id; BUY_ST.id='${ID}'; const full=buyStepState().done; const it=buyGet('${ID}'), was=it.fund.lines; const g=buyCur; buyCur=()=>({...it,fund:{...it.fund,lines:was.slice(0,1)}}); const s=buyStepState().done; buyCur=g; BUY_ST.id=on; return [full,s]; })()`), [[true, true, true, true, true], [true, true, false, false, false]]);

  console.log('\n-- the PDF library comes from Terrain\'s own site --');
  const lib = path.join(ROOT, 'lib', 'jspdf.umd.min.js'), has = fs.existsSync(lib);
  c('lib/ holds jsPDF and its license, and the file is the one its integrity value names', [has, fs.existsSync(path.join(ROOT, 'lib', 'LICENSE-jspdf.txt')), has && 'sha512-' + crypto.createHash('sha512').update(fs.readFileSync(lib)).digest('base64') === E('GF_JSPDF_SRI')], [true, true, true]);
  c('the site\'s copy takes lib/', /cp -R lib site\//.test(fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8')), true);
  { const P = await ready(page('purchase', 'en', { data: DATA })); delete P.w.jspdf; P.w.eval('window.jspdf=undefined');
    P.E(`window.__r=null; gfLoadJsPDF().then(J=>{window.__r='ok '+(typeof J)},e=>{window.__r='no '+e.message}); 1`);
    const tag = () => [...P.w.document.querySelectorAll('script[src*="jspdf"]')];
    c('the first ask goes to this site, pinned', tag().map(s => [s.src, s.getAttribute('integrity') === P.E('GF_JSPDF_SRI')]), [['https://pastorshub.org/lib/jspdf.umd.min.js', true]]);
    tag()[0].dispatchEvent(new P.w.Event('error')); await until(() => tag().some(s => /cdnjs/.test(s.src)), 2000);
    c('if it cannot load, the other copy is asked for, pinned the same way', tag().map(s => [s.src.split('/')[2], s.getAttribute('integrity') === P.E('GF_JSPDF_SRI'), s.getAttribute('crossorigin')]), [['cdnjs.cloudflare.com', true, 'anonymous']]);
    if (tag()[0]) { P.w.jspdf = require('jspdf'); tag()[0].dispatchEvent(new P.w.Event('load')); await until(() => P.w.__r, 2000); }
    c('…and the PDF is made', P.w.__r, 'ok function'); }

  console.log('\n-- the share panel: never an empty white square --');
  { const P = pages.en, w = P.w;
    P.E(`window.__box=document.createElement('div'); document.body.appendChild(window.__box); window.__q=[]; window.__lq=gfLoadQR; gfLoadQR=()=>new Promise((ok,no)=>window.__q.push({ok,no}));
      window.__P={deck:{title:'Sample',slides:[]},r:{room:'SAMPLEROOM',key:'k',code:'GSC7DQ',url:'https://terrain.church/#live=SAMPLEROOM',expires:Date.now()+864e5,mode:'follow',pdf:'none'}}; prLinkInto(window.__box,window.__P,{}).catch(e=>{window.__qe=String(e)}); 1`);
    await sleep(30); const box = () => w.__box.querySelector('[data-pr-qr]');
    c('while the code is on its way the box says so', box() ? [box().textContent.trim(), box().classList.contains('wait')] : w.__qe, ['Drawing the QR code…', true]);
    w.__q[0].no(new Error('timeout')); await until(() => w.__q.length > 1, 1500);
    c('a first try that fails is made once more before the panel gives up', [w.__q.length, box() && !box().hidden], [2, true]);
    if (w.__q[1]) w.__q[1].no(new Error('timeout')); await until(() => box() && box().hidden, 1500);
    c('…then the box goes and the panel says the link works all the same', [box() && box().hidden, /The QR code could not be drawn/.test((w.__box.querySelector('[data-pr-lmsg]') || {}).textContent || '')], [true, true]);
    P.E(`gfLoadQR=window.__lq; window.__box.remove(); 1`);
    c('in Spanish too', pages.es.E(`prU('qrWait')`), 'Dibujando el código QR…'); }

  console.log('\n-- the dark screen: every step number and small caption can be read --');
  { const d = pages.en.w.document, was = d.documentElement.getAttribute('data-theme'); d.documentElement.setAttribute('data-theme', 'dark');
    const t = d.createElement('div'); t.className = 'cs'; t.innerHTML = '<button class="cs-st done view"><i>1</i></button><button class="cs-st view"><i>2</i></button><label class="bx-stage on"><span class="bx-sn">1</span></label><div class="bx-stage bx-stconf on"><span class="bx-sn">+</span></div>'; d.body.appendChild(t);
    const col = s => pages.en.w.getComputedStyle(t.querySelector(s)).color;
    c('a finished step that is on screen: dark ink on its filled circle (it was the circle\'s own color)', col('.cs-st.done.view i'), 'rgb(27, 18, 6)');
    c('…one not finished keeps the color on the plain circle', /var\(--case\)/.test(html.match(/\.cs-st\.view:not\(\.done\) i\{[^}]*\}/) || ''), true);
    c('who decides: the stage numbers in dark ink (white on violet read at 2.7 to 1)', [col('.bx-stage.on:not(.bx-stconf) .bx-sn'), col('.bx-stconf .bx-sn')], ['rgb(27, 18, 6)', 'rgb(27, 18, 6)']);
    t.remove(); if (was === null) d.documentElement.removeAttribute('data-theme'); else d.documentElement.setAttribute('data-theme', was); }
  // contrast of a hex on a hex (WCAG)
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  { const g = (html.match(/:root\[data-theme="dark"\] \.cs\{--ink3:(#[0-9A-Fa-f]{6})\}/) || [])[1], dark = html.slice(html.indexOf(':root[data-theme="dark"]{')), gr = k => (dark.match(new RegExp('--' + k + ':\\s*(#[0-9A-Fa-f]{6})')) || [])[1];
    c('the Proposal\'s small captions read at 4.5 to 1 or better on every dark ground', g ? ['bg', 'panel', 'panel2'].map(k => cr(g, gr(k)) >= 4.5) : 'not set', [true, true, true]); }

  console.log('\n-- the small places --');
  c('a phone in Spanish: the version tag steps aside so the light and language buttons stay on the first row', /@media\(max-width:420px\)\{ html\[lang="es"\] \.top #vtag\{display:none\} \}/.test(html), true);
  c('the letter asking for a quote writes the address as an address, not in capitals', J(`(()=>{ const t=buyRfq(buyGet('${ID}'),'en',{}); return [/\\(100 Sample Rd, Sampleton, PA 18999\\)/.test(t),/SAMPLE RD/.test(t)]; })()`), [true, false]);
  c('no card alone on a row: five kinds as three and two, an odd last date the whole row', [/\.bx-tiles\.bx-subs\.bx-n5>:nth-child\(n\+4\)\{grid-column:span 3\}/.test(html), /\.bx-dgrid>:last-child:nth-child\(odd\)\{grid-column:1\/-1\}/.test(html)], [true, true]);

  console.log('\n-- from a need: the finding\'s own figure, and the card\'s room --');
  // a card of two findings; the idea came from the second (a made-up need, stood in for the survey's)
  c('"Why here" is the figure of the finding the idea came from, as its sheet said (it was always the card\'s first)', J(`(()=>{ const was=nsNeedById, back=NS.back;
    const A={id:'first-one',title:'First',topic:'First',evidence:'First figure.'}, B={id:'second-one',title:'Second',topic:'Second',evidence:'Second figure.'};
    nsNeedById=()=>({id:'card',cat:'Seniors',kind:'people',title:'Card',evidence:'First figure.',lines:['First figure.','Second figure.'],finds:[A,B]});
    const why=f=>{ NS.back={need:'card',find:f,idea:'community-dinner',plan:'community-dinner'}; const d=document.createElement('div'); d.innerHTML=casePropHTML(); const e=d.querySelector('.ns-why'); return e?e.textContent:null; };
    const out=[why('first-one'),why('second-one'),why('card')]; nsNeedById=was; NS.back=back; return out; })()`), ['First figure.', 'Second figure.', 'First figure.']);
  { const d = pages.en.w.document, t = d.createElement('div');
    t.innerHTML = '<div class="cs"><div class="cs-prop"><p class="cs-lead"></p></div></div><div class="cn-sheethead"></div><div class="cn-seg2"><button></button></div><p class="bx-stmsg">Saved</p>'; d.body.append(t);
    const g = s => pages.en.w.getComputedStyle(t.querySelector(s));
    c('the proposal card has room under the line above it', g('.cs-prop .cs-lead').margin, '6px 0px 16px');
    c('the connection card: Close stays at the top right (it wrapped under the title on a phone)', [g('.cn-sheethead').display, g('.cn-sheethead').gridTemplateColumns], ['grid', 'minmax(0,1fr) auto']);
    c('"Two per letter page" keeps clear of the line under it', [g('.cn-seg2 button').paddingTop, g('.cn-seg2 button').paddingBottom, /\.cn-seg2 button\{[^}]*font:600 \.82rem\/1\.25 /.test(html)], ['7px', '9px', true]);
    c('what a button did is said a little below it', g('.bx-stmsg').marginTop, '10px');
    t.remove(); }
  c('"Reunión administrativa" clear of its tab\'s edge on a phone', /\.cs-tabs\.bx-stabs:not\(\.bx-n4\) \.cs-tab\{padding:8px 4px;font-size:\.82rem\}/.test(html), true);

  console.log('\n-- the connection card: the neighbor\'s phone and the pastor\'s list --');
  { // the phone's form on a made-up card; what is missing is said, and the message goes as soon as it is filled in
    const r = J(`(()=>{ const host=document.createElement('div'); document.body.append(host);
      const card={id:'TESTCARD01',church:'Sampleton SDA Church',kind:'health',look:'health',cadence:'event',title:{en:'Health fair',es:'Feria de salud'},opts:[{k:'next',contact:true,en:'Cooking school',es:'Escuela de cocina'},{k:'prayer'},{k:'visit',contact:true}]};
      cnFormMount(host,card,'en',async()=>({ok:true}),'form'); const q=s=>host.querySelector(s), send=()=>host.querySelector('form').onsubmit({preventDefault(){}}), say=()=>q('#cn-err').textContent, put=(s,v)=>{ const e=q(s); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); };
      const out=[]; send(); out.push(!!say()); put('#cn-name','Maria'); out.push(say(),q('#cn-name').hasAttribute('aria-invalid'));
      const v=q('input[name="pick"][value="visit"]'); v.checked=true; v.dispatchEvent(new Event('change',{bubbles:true})); send(); out.push(!!say()); put('#cn-reach','215 555 0142'); out.push(say());
      send(); out.push(!!say()); const k=q('#cn-consent'); k.checked=true; k.dispatchEvent(new Event('change',{bubbles:true})); out.push(say(),q('#cn-err').className); host.remove(); return out; })()`);
    c('the name, the phone and the consent: each message goes as soon as it is answered (it stayed under Send)', r, [true, '', false, true, '', true, '', 'cn-status']); }
  c('one new person is "1 nueva." in Spanish', J(`[0,1,2].map(n=>CN_UI.es.pulled(n))`), ['Nada nuevo.', '1 nueva.', '2 nuevas.']);
  { const d = pages.en.w.document, t = d.createElement('div');
    t.innerHTML = '<div class="cnp"><div class="cn-done" tabindex="-1"></div><div class="cn-note"><p class="cn-hint"></p></div></div><div class="cn-acts"><button class="btn"></button></div><fieldset class="cn-f"><label class="cn-pp"><input type="checkbox"></label></fieldset><div class="cn-opt off"></div>'; d.body.append(t);
    const g = s => pages.en.w.getComputedStyle(t.querySelector(s));
    c('a paper card\'s boxes stand beside their words (a text field\'s height pushed them under)', [parseFloat(g('.cn-pp input').minHeight), parseFloat(g('.cn-pp input').padding)], [0, 0]);
    c('a long button wraps inside the sheet (the Spanish Export ran off it)', [g('.cn-acts .btn').whiteSpace, g('.cn-acts .btn').maxWidth], ['normal', '100%']);
    c('the line under the private note is clear of the box\'s ring', g('.cn-note .cn-hint').marginTop, '10px');
    c('a choice turned off can still be read', +g('.cn-opt.off').opacity >= .8, true);
    t.remove(); }
  c('no ring round a heading the page moves to by itself', /\.cnp \[tabindex="-1"\]:focus-visible\{outline:0\}/.test(html), true);

  console.log('\n-- the header never cuts a name --');
  // jsdom has no layout: the rules are held here, the widths were measured in Chrome (320 to 1366, English and Spanish)
  c('short of room, the conference steps aside whole before a name is cut', [/@media\(min-width:561px\)\{ \.whoami \.whotxt\{display:flex;flex-wrap:wrap;/.test(html), /\.whoami \.whotxt:has\(\.whoname\)\{flex:0 10000 auto;min-width:min-content\}/.test(html)], [true, true]);
  c('a tablet as a phone: the church\'s name whole, Change and Tester code as pictures', /@media\(min-width:561px\) and \(max-width:899\.98px\)\{\s*\.whoami \.whotxt\{display:none\}\s*\.whoami #regchange \.rc-t,\.whoami #codebtn \.cb-t\{display:none\}/.test(html), true);

  console.log('\n-- American words --');
  // every English word the tools say, read from the page's own data (Scripture and Ellen White keep theirs)
  const BRIT = /\b(neighbours?\w*|programmes?|itemised|enrolments?|counsell\w+|licences?|practis\w+|organis(?:e|ed|er|ers|ing|ation|ations)|recognis\w+|rotas?|fortnight\w*|nappies|leaflet drop|diaris\w+|worshipp\w+|baptis(?:e|ed|ing)|evangelis(?:e|ed|ing)|labelled|minibus\w*|colours?|favourites?|centres?|kerbs?|paediatric\w*|sceptic\w*)\b/i;
  const said = J(`(()=>{ const out=[], add=(w,t)=>{ if(typeof t==='string') out.push([w,t]); };
    SIGNATURE.forEach(x=>{ ['n','d','p'].forEach(k=>add(x.id,x[k])); (HOW[x.id]||[]).forEach(t=>add(x.id,t)); }); Object.entries(IDEAS).forEach(([k,v])=>v.forEach(i=>['n','d','p'].forEach(f=>add(k,i[f]))));
    return out; })()`);
  c(`the ministries' own words (${said.length > 500 ? 'hundreds of lines' : said.length})`, said.filter(([w, t]) => BRIT.test(t)).map(([w, t]) => w + ': ' + t.match(BRIT)[0]), []);
  const papers = ['food-pantry', 'lift-rota', 'pathfinders', 'community-dinner', 'homework-club'].flatMap(id => ['board', 'finance', 'congregation'].map(g => J(`(()=>{ const G=CASE_GROUPS.find(z=>z.id==='${g}'); const m=caseModel('${id}',{type:G.type,group:G.id},{timing:'options'}), d=caseDeck(m); return JSON.stringify([d.slides,caseHandout(m,d,{}),caseProposal(m,d,{})]).replace(/"(verse|egw|quote|id|part|key|k|hue|job)":("[^"]*"|\\{[^}]*\\})/g,''); })()`)));
  // left out: a slide's own ids, and Proverbs 11:14 in the King James
  c('the slides, the handout and the Proposal of five ministries, for three groups', [...new Set(papers.flatMap(t => (t.match(new RegExp(BRIT.source, 'gi')) || [])))].filter(w => !/^(neighbours|rota|counsellors)$/.test(w)), []);
  const lib2 = []; for (const f of fs.readdirSync(path.join(ROOT, 'tools', 'ideas-src', 'themes'))) for (const x of JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'ideas-src', 'themes', f), 'utf8')).ideas) for (const t of [x.en.n, x.en.d, ...x.en.how]) if (BRIT.test(t)) lib2.push(x.id + ': ' + t.match(BRIT)[0]);
  c('the Idea Library\'s English', lib2, []);
  c('no page errors', [pages.en.errs, pages.es.errs], [[], []]);
  done();
})().catch(e => { console.log('  FAIL  ' + (e.stack || e)); process.exit(1); });
