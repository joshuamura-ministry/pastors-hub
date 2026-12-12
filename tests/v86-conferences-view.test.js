// v10.86.0 — Learn from other conferences, the page: circles at a glance, OneVoice27 by conference, the energy chart's note, and
// sections that open. The pastor (Dec 2026), after showing colleagues the page: honest about where each conference sits; and
//  B "each At a glance card gets a small donut (inline SVG, no library)": Caring & equipping / Reaching out / Next generation / Other,
//    the percentages in words beside it, the theme's colours; the bars stay where several conferences sit side by side;
//  C "Choose your conference at top; brief and At a glance (with circles) open; every other section becomes a list of titles, each one
//    line with a short note, opening/closing on tap; drop big step numbers in that list"; anything that jumps to a section opens it
//    first; printing opens everything; Spanish too;
//  A5 OneVoice27 (All Things New, Una Voz 27) from each conference's own pages: one short line on its card, and a row a conference in
//    Evangelism and pastoral care (its status, what was seen, where, when);
//  A6 one plain note under the energy chart: what is counted, why Pathfinders make many dated events, and that much evangelism happens in
//    local churches and never reaches a conference calendar;
//  A3 the shares count a second purpose half, said once in "How to read this" (the numbers of events stay whole).
// The served files are the repo's own (conferences/); nothing calls a network.
const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('fs'), path=require('path');
const ROOT=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
let pass=0,fail=0;
const c=(n,g,e=true)=>{const ok=JSON.stringify(g)===JSON.stringify(e);console.log((ok?'  PASS  ':'  FAIL  ')+n);if(!ok){console.log('    got:',JSON.stringify(g).slice(0,500));console.log('    want:',JSON.stringify(e).slice(0,300));fail++}else pass++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,ms=8000){ const t=Date.now(); while(Date.now()-t<ms){ try{ if(f()) return true; }catch(e){} await sleep(25); } return false; }
const TOK='r1.AbCdEfGhIjKl.lx2abc.'+'A'.repeat(32);
const REG=conf=>({name:'Sample Pastor',email:'pastor@example.org',church:'Sample Church',conf,role:'pastor',synced:true,tok:TOK});
const served=p=>{ const f=path.join(ROOT,'conferences',p); return fs.existsSync(f)?fs.readFileSync(f,'utf8'):null; };
const resp=(status,body)=>({ok:status>=200&&status<300,status,text:async()=>body,json:async()=>JSON.parse(body)});
function page(o){
  o=o||{};
  const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://terrain.church/',pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){ w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.__scrolled=[]; w.Element.prototype.scrollIntoView=function(){ w.__scrolled.push(this.id||''); };
      if(o.lang) w.localStorage.setItem('terrain-lang',o.lang);
      w.localStorage.setItem('terrain-reg',JSON.stringify(REG('Pennsylvania')));
      if(o.saved) w.localStorage.setItem('terrain-compare',JSON.stringify(o.saved));
      w.fetch=async(u)=>{ u=String(u);
        if(/functions\/census\?check=1/.test(u)) return resp(200,JSON.stringify({required:false,ok:true,register:true,regRequired:true,regOk:true}));
        if(/functions\/register/.test(u)) return resp(503,'{"ok":false}');
        if(/advise/.test(u)) return resp(200,'{"enabled":false}');
        const m=/^\/conferences\/([a-z/.-]+\.json)(\?v=[0-9a-f]+)?$/.exec(u);
        if(m){ let t=served(m[1]); if(t==null) return resp(404,'{}'); if(o.tamper){ const j=o.tamper(m[1],JSON.parse(t)); if(j) t=JSON.stringify(j); } return resp(200,t); }
        return new Promise(()=>{}); }; }});
  const w=dom.window;
  return {w,D:w.document,errs,E:s=>w.eval(s),J:s=>JSON.parse(w.eval(`JSON.stringify(${s})`)),
    q:s=>w.document.querySelector(s),qa:s=>[...w.document.querySelectorAll(s)],
    txt:s=>{ const e=w.document.querySelector(s); return e?e.textContent.replace(/\s+/g,' ').trim():null; }};
}
async function openCmp(P){ await until(()=>P.E('ACCESS_CHECKED')); await sleep(60); P.E("openTool('compare')"); await until(()=>P.q('#cmp-ya .cmp-tl')&&P.q('#cmp-ovs .cmp-ove')&&P.q('#cmp-sources li b')); await sleep(30); }
// each part on its own, so a part that cannot run (on the release before) never hides the parts after it
async function part(name,f){ console.log('\n-- '+name+' --'); try{ await f(); }catch(e){ console.log('  FAIL  "'+name+'" could not run: '+(e&&e.message||e)); fail++; } }
const NB=/\u00A0/g, T=s=>String(s==null?'':s).replace(NB,' ').replace(/\s+/g,' ').trim();

(async()=>{ try{
  const idx=JSON.parse(served('index.json')), by=Object.fromEntries(idx.conferences.map(x=>[x.slug,x]));
  const det=s=>JSON.parse(served('c/'+s+'.json'));
  // four the comparison can hold at once: taking part, mentioned, not seen with its calendar read, not seen with its calendar unread
  const MEN=idx.conferences.find(x=>x.ov==='mentioned').slug, NS=idx.conferences.find(x=>x.ov==='not-seen'&&!x.ovCal).slug, NU=idx.conferences.find(x=>x.ov==='not-seen'&&x.ovCal==='unread').slug;
  const SET=['pennsylvania',MEN,NS,NU];
  const P=page({saved:{reg:'pennsylvania',mine:'pennsylvania',others:SET.slice(1)}});
  await openCmp(P);

  await part('C: Choose at the top; the brief and At a glance open; every other section a line in a list', async()=>{
  const steps=P.qa('#cmp .cmp-step');
  c('Choose first, then the brief, then At a glance', steps.slice(0,3).map(s=>s.id), ['cmp-s1','cmp-brief','cmp-glance']);
  c('…those three open (no list line, nothing hidden), numbered 1, 2, 3', [steps.slice(0,3).some(s=>s.classList.contains('cmp-fold')),steps.slice(0,3).map(s=>T(s.querySelector('.cmp-num').textContent))], [false,['1','2','3']]);
  const folds=P.qa('#cmp .cmp-fold');
  c('every other section is a line in the list (mission, year ahead … resources, how to read this)', [folds.length,steps.length-3,folds.map(s=>s.id)], [steps.length-3,steps.length-3,
    ['cmp-mission','cmp-ahead','cmp-balance','cmp-heat','cmp-area','cmp-evpas','cmp-young','cmp-size','cmp-learn','cmp-sw','cmp-said','cmp-months','cmp-res','cmp-min','cmp-read']]);
  c('…each closed: its button says so and what it opens is hidden', folds.every(s=>s.querySelector('[data-cmp-open]').getAttribute('aria-expanded')==='false'&&s.querySelector('.cmp-fb').hidden), true);
  c('…no big step numbers in the list', P.qa('#cmp .cmp-fold .cmp-num').length, 0);
  c('…each a title (a button inside the heading) and one short note', folds.every(s=>{ const h=s.querySelector('h3.cmp-fh'), b=h&&h.querySelector('button.cmp-fbtn'), n=s.querySelector('.cmp-fhd .cmp-fn');
    return !!(b&&n&&T(n.textContent).length>10&&T(n.textContent).length<=110&&b.getAttribute('aria-controls')===s.id+'-b'&&b.getAttribute('aria-describedby')===n.id); }), true);
  c('…the titles as before', folds.map(s=>T(s.querySelector('h3').textContent)), ['Mission and calendar','The year ahead','Where the calendar\'s energy goes','Ministry by ministry','By part of the country','Evangelism and pastoral care','Young people','Size and growth','What we could learn','Strengths and room to grow','What they say, what the calendar shows','Month by month','Resources for your church','Ministries that come to your church','How to read this']);
  c('a line above the list says to tap one', T(P.txt('.cmp-listh')), 'More: tap a section to open it.');
  // a tap opens it; another closes it
  const evb=P.q('#cmp-evpas [data-cmp-open]');
  P.E("window.__cc=[]; (function(){ const o=cmpCharts; cmpCharts=function(x){ window.__cc.push(x===undefined?'all':x); return o.apply(this,arguments); }; })()");
  evb.click(); await sleep(20);
  c('a tap opens it', [evb.getAttribute('aria-expanded'),P.q('#cmp-evpas-b').hidden,P.q('#cmp-evpas').classList.contains('open')], ['true',false,true]);
  c('…and its chart is drawn again at its own width', P.J('window.__cc'), ['cmp-evpas']);
  evb.click(); await sleep(20);
  c('another tap closes it', [evb.getAttribute('aria-expanded'),P.q('#cmp-evpas-b').hidden,P.q('#cmp-evpas').classList.contains('open')], ['false',true,false]);
  P.q('#cmp-heat [data-cmp-open]').click(); await sleep(10);
  P.E("cmpRender()"); await sleep(30);
  c('a section he opened stays open when the page is drawn again (a conference added or taken out)', [P.q('#cmp-heat-b').hidden,P.q('#cmp-heat [data-cmp-open]').getAttribute('aria-expanded'),P.q('#cmp-evpas-b').hidden], [false,'true',true]);
  P.q('#cmp-heat [data-cmp-open]').click(); await sleep(10);
  await until(()=>P.q('#cmp-ovs .cmp-ove'));
  // what jumps to a section opens it first
  P.E('window.__scrolled=[]'); P.q('[data-cmp-resgo]').click(); await sleep(20);
  c('the Resources pill opens Resources for your church, then goes to it', [P.q('#cmp-res-b').hidden,P.q('#cmp-res [data-cmp-open]').getAttribute('aria-expanded'),P.J('window.__scrolled')], [false,'true',['cmp-res']]);
  const mg=P.q('[data-cmp-misgo]');
  c('the brief has its "Mission and calendar ↓" button', !!mg);
  if(mg){ P.E('window.__scrolled=[]'); mg.click(); await sleep(20);
    c('…it opens Mission and calendar, then goes to it', [P.q('#cmp-mission-b').hidden,P.J('window.__scrolled')], [false,['cmp-mission']]); }
  // printing opens everything, then they close as they were
  const before=folds.map(s=>!P.q('#'+s.id+'-b').hidden);
  P.E("window.dispatchEvent(new Event('beforeprint'))"); await sleep(20);
  c('printing (or saving as PDF) opens every section', P.qa('#cmp .cmp-fold .cmp-fb').every(b=>!b.hidden), true);
  P.E("window.dispatchEvent(new Event('afterprint'))"); await sleep(20);
  c('…and after it, each is as it was', P.qa('#cmp .cmp-fold').map(s=>!P.q('#'+s.id+'-b').hidden), before);
  c('the print stylesheet also shows a closed section (a browser that prints without the event)', /@media print\{[^}]*\.cmp-fb\[hidden\]\{display:block!important\}/.test(html));

  });
  await part('B: a ring at a glance', async()=>{
  const cards=P.qa('#cmp-cards .cmp-card');
  c('a card for each conference chosen, each with its ring', [cards.length,cards.every(cd=>!!cd.querySelector('.cmp-donut svg[role="img"]'))], [SET.length,true]);
  // the four groups by the energy chart's own names (its "Other" is "Gatherings & other"), so the ring and the bars say the same
  const G=['care','out','next','other'], GL={care:'Caring & equipping',out:'Reaching out',next:'Next generation',other:'Gatherings & other'};
  const legOf=cd=>[...cd.querySelectorAll('.cmp-dleg li')].map(li=>[T(li.querySelector('span').textContent),T(li.querySelector('.cmp-dpc').textContent)]);
  c('the percentages beside it, in words: the four groups, in order, as the data has them', SET.map((s,i)=>JSON.stringify(legOf(cards[i]))), SET.map(s=>JSON.stringify(G.map(g=>[GL[g],Math.round(by[s].groups[g].share)+'%']))));
  const pa=by.pennsylvania, paSvg=cards[0].querySelector('.cmp-donut svg');
  c('its name for a screen reader says every share', /Caring & equipping 4?\d/.test(paSvg.getAttribute('aria-label'))&&G.every(g=>paSvg.getAttribute('aria-label').includes(GL[g])));
  const segs=[...paSvg.querySelectorAll('circle:not(.cmp-dtrack)')], arcs=segs.map(cc=>parseFloat(cc.getAttribute('stroke-dasharray')));
  c('one arc a group with any events, in the energy chart\'s own colours', [segs.length,segs.map(cc=>cc.getAttribute('stroke'))], [G.filter(g=>pa.groups[g].share>0).length,G.filter(g=>pa.groups[g].share>0).map(g=>P.J('CMP_C')[g])]);
  c('…the arcs go once round (their lengths and gaps make 100)', Math.abs(arcs.reduce((a,b)=>a+b,0)+0.9*segs.filter((s,i)=>arcs[i]>1).length-100)<1);
  c('…each arc as long as its share', segs.every((cc,i)=>{ const g=G.filter(g=>pa.groups[g].share>0)[i], want=pa.groups[g].share; return Math.abs(arcs[i]+(want>=2?0.9:0)-want)<0.6; }));
  c('the ring\'s track takes the theme\'s line colour (light and dark)', /\.cmp-dtrack\{stroke:var\(--line\)\}/.test(html)&&!!paSvg.querySelector('.cmp-dtrack'));
  c('no library: the ring is the page\'s own SVG (no new script)', P.qa('script[src]').some(s=>/chart|d3|donut/i.test(s.src)), false);
  c('the bars stay where several sit side by side (Where the calendar\'s energy goes)', !!P.q('#cmp-ch-balance svg rect.cmp-mark'));
  c('a card fits a phone: one column at 390 px (each card at least 236 px)', /\.cmp-cards\{grid-template-columns:repeat\(auto-fill,minmax\(236px,1fr\)\)\}/.test(html));
  // jsdom has no layout: the count rule read with a width given (four cards in 964 px: two and two, never three and one)
  { const cols=(W,n)=>P.E(`(()=>{ const g=document.getElementById('cmp-cards');
      Object.defineProperty(g,'clientWidth',{configurable:true,get:()=>${W}}); const kids=[...g.children]; while(g.children.length>${n}) g.lastElementChild.remove();
      cmpCardCols(); const v=g.style.gridTemplateColumns; kids.forEach(k=>g.appendChild(k)); delete g.clientWidth; cmpCardCols(); return v; })()`);
    c('the cards a row by their count: 4 in 964 px two and two, 3 three across, 2 two, a phone one (the grid\'s own)', [cols(964,4),cols(964,3),cols(964,2),cols(332,4)], ['repeat(2,minmax(0,1fr))','repeat(3,minmax(0,1fr))','repeat(2,minmax(0,1fr))','']); }

  });
  await part('A5: OneVoice27 on each card and in Evangelism and pastoral care', async()=>{
  const cards=P.qa('#cmp-cards .cmp-card');
  const ovl=cards.map(cd=>T(cd.querySelector('.cmp-ov')&&cd.querySelector('.cmp-ov').textContent));
  c('one short line on each card, by its status', ovl, ['OneVoice27: taking part','OneVoice27: mentioned on its website','OneVoice27: not seen on its calendar or website','OneVoice27: not seen on its website; its calendar could not be read']);
  const rows=P.qa('#cmp-ovs .cmp-ovr');
  c('Evangelism and pastoral care: a row a conference, in his order', rows.map(r=>r.getAttribute('data-cmp-ov')), SET);
  c('…its heading and where it is read from', [T(P.txt('#cmp-ovs h4')),/never from what the General Conference, the NAD or a union say/.test(P.txt('#cmp-ovs > .note'))], ['OneVoice27 on each conference’s own calendar and website',true]);
  c('…the status words', rows.map(r=>T(r.querySelector('.cmp-ovst').textContent)), ['Taking part','Mentioned','Not seen on its calendar or website','Not seen on its website; its calendar could not be read']);
  c('…what was seen, as the conference\'s own line says', rows.slice(0,2).map(r=>T(r.querySelector('.cmp-ove').textContent)), SET.slice(0,2).map(s=>T(det(s).emphasis.en)));
  c('…nothing claimed where nothing was seen', rows.slice(2).map(r=>!!r.querySelector('.cmp-ove')), [false,false]);
  const a0=rows[0].querySelector('.cmp-ovsrc a'), a3=rows[3].querySelector('.cmp-ovsrc a');
  c('…where it was seen (a new tab, noopener) and the day', [a0.getAttribute('href'),a0.getAttribute('target'),a0.getAttribute('rel'),T(a0.textContent),/checked 10 Dec 2026/.test(T(rows[0].querySelector('.cmp-ovsrc').textContent))], [det('pennsylvania').emphasis.url,'_blank','noopener','Where it is shown',true]);
  c('…for one not seen, the website that was read', [a3.getAttribute('href'),T(a3.textContent)], [det(NU).emphasis.url,'Its website']);
  P.E('CMP.det={}; cmpOvRows()');
  c('before the conferences\' files arrive, the rows say the status from the index alone', [P.qa('#cmp-ovs .cmp-ovr').length,P.qa('#cmp-ovs .cmp-ove').length,T(P.txt('#cmp-ovs .cmp-ovst'))], [SET.length,0,'Taking part']);

  });
  await part('A6 and A3: the energy chart\'s note; how an event is counted', async()=>{
  const en=P.q('#cmp-balance .cmp-enote');
  c('one plain note right under the energy chart', [!!en,en&&en.previousElementSibling&&en.previousElementSibling.id], [true,'cmp-ch-balance']);
  c('…what is counted, Pathfinders\' many dated events, evangelism in local churches', T(en.textContent), 'What is counted: the dated events on each conference’s own calendar, past 12 months. Pathfinders and children produce many dated events (Pathfinder Bible Experience alone runs at area, conference, union and NAD levels). Much evangelism happens inside local churches and never appears on a conference calendar.');
  const cv=P.qa('#cmp-caveats li').map(l=>T(l.textContent));
  c('"How to read this" says once that two purposes count half in each share, and the numbers of events stay whole', cv.filter(t=>/counts half in each share/.test(t)&&/stay whole/.test(t)&&/once a place/.test(t)).length, 1);
  c('…and the one sorting rule, nothing weighted', cv.some(t=>/one rule for all 50 conferences/.test(t)&&/Nothing is weighted/.test(t)));
  c('…no half event anywhere on the page: every count in the cards and the table is whole', [...P.qa('#cmp-tbl td')].map(td=>td.textContent).filter(t=>/\(\d+\.\d\)/.test(t)), []);
  c('the sources name where OneVoice27 was read', P.qa('#cmp-sources li').some(l=>/OneVoice27: each conference’s own calendar, news and pages/.test(T(l.textContent))));
  c('no page errors', P.errs, []);

  });
  await part('the words from the data stay words', async()=>{
  { const X=page({saved:{reg:'pennsylvania',mine:'pennsylvania',others:[MEN]},tamper:(f,j)=>{ if(f==='c/pennsylvania.json'){ j.emphasis.en='<img src=x onerror="window.__x=1">Sample'; j.emphasis.url='javascript:alert(1)'; return j; } return null; }});
    await openCmp(X);
    const r=X.q('#cmp-ovs .cmp-ovr');
    c('an evidence line with markup is shown as text', [r.querySelectorAll('img').length,/<img src=x/.test(r.querySelector('.cmp-ove').textContent),X.J('window.__x||0')], [0,true,0]);
    c('a link that is not https is never a link', r.querySelectorAll('a').length, 0); }

  });
  await part('Spanish', async()=>{
  { const S=page({lang:'es',saved:{reg:'pennsylvania',mine:'pennsylvania',others:SET.slice(1)}}); await openCmp(S);
    c('the list in Spanish: the line above it, the titles, the short notes', [T(S.txt('.cmp-listh')),S.qa('#cmp .cmp-fold h3').slice(0,3).map(h=>T(h.textContent)),T(S.txt('#cmp-evpas .cmp-fn')),T(S.txt('#cmp-res .cmp-fn'))],
      ['Más: toque una sección para abrirla.',['Misión y calendario','El año que viene','Hacia dónde va la energía del calendario'],'¿Más evangelística o más pastoral? Y Una Voz 27, asociación por asociación.','Dinero que puede solicitar, materiales gratuitos, capacitación, descuentos y herramientas gratis.']);
    c('the ring\'s words', [...S.qa('#cmp-cards .cmp-card')[0].querySelectorAll('.cmp-dleg span:not(.cmp-dpc)')].map(e=>T(e.textContent)), ['Cuidar y capacitar','Alcanzar a otros','Nueva generación','Reuniones y otros']);
    c('the card\'s line', S.qa('#cmp-cards .cmp-ov').map(e=>T(e.textContent)), ['Una Voz 27: participa','Una Voz 27: mencionada en su sitio web','Una Voz 27: no aparece en su calendario ni en su sitio web','Una Voz 27: no aparece en su sitio web; no se pudo leer su calendario']);
    const sr=S.qa('#cmp-ovs .cmp-ovr');
    c('the rows: the heading, the status, the conference\'s own Spanish line', [T(S.txt('#cmp-ovs h4')),T(sr[0].querySelector('.cmp-ovst').textContent),T(sr[0].querySelector('.cmp-ove').textContent),/revisado el 10 dic 2026/.test(T(sr[0].querySelector('.cmp-ovsrc').textContent))],
      ['Una Voz 27 en el calendario y el sitio web de cada asociación','Participa',T(det('pennsylvania').emphasis.es),true]);
    c('the energy note in Spanish', /^Lo que se cuenta: los eventos con fecha del calendario de cada asociación/.test(T(S.txt('#cmp-balance .cmp-enote'))));
    c('"Cómo leer esto" says how an event counts', S.qa('#cmp-caveats li').some(l=>/cuenta la mitad en cada parte/.test(l.textContent)));
    S.q('[data-cmp-resgo]').click(); await sleep(20);
    c('the pill opens the section in Spanish too', S.q('#cmp-res-b').hidden, false);
    c('no page errors (Spanish)', S.errs, []); }

  });
  await part('the six stamps', async()=>{
  const st=[(html.match(/TERRAIN\s+(v[\d.]+)/)||[])[1],(html.match(/data-version="(v[\d.]+)"/)||[])[1],(html.match(/name="terrain-version" content="(v[\d.]+)"/)||[])[1],(html.match(/<title>[^<]*Terrain (v[\d.]+)<\/title>/)||[])[1],(html.match(/<span id="ver">(v[\d.]+)<\/span>/)||[])[1],(html.match(/const VERSION = '(v[\d.]+)'/)||[])[1]];
  // v10.87.0 (stale, not a regression): the stamps are checked as "the six agree" (v10.86.0 or later), as the other suites do
  c('the six stamps agree (v10.86.0 or later)', [st.every(v=>v===st[0]), /^v10\.(8[6-9]|9\d|\d{3,})\.\d+$/.test(st[0]||'')], [true,true]);
  });
}catch(e){ console.log('  FAIL  crashed: '+(e&&e.stack||e)); fail++; }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0); })();
