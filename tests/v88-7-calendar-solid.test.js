// v10.88.7 · the Church Calendar checked from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every
// single tool in this app and make sure everything is solid". Each fault below was seen on v10.88.6 first, in Chrome and in its PDFs.
// Written failing-first on v10.88.6. The date is set (CAL.now, HS.now), never today's; made-up events, the server a stand-in.
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {jsPDF}=require('jspdf');
const {ROOT,HTML,REG,sleep,until,checker,page,ready}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const ID='ABCDEFGHJK', KEY='k'.repeat(43);
const TOKREG={...REG,tok:'r1.SampleSample.1.'+'s'.repeat(32)};
const EVENTS=[
  {id:'wed00001',t:'Sample prayer meeting',d:'2026-11-04',tm:'19:00',et:'20:15',w:'Sample hall',r:'w'},
  {id:'sab00001',t:'Sample worship service',d:'2026-11-07',tm:'11:00',r:'w'},
  {id:'mon00001',t:'Sample board',d:'2026-11-16',tm:'19:00',r:'m'},
  {id:'week0001',t:'Sample week of prayer',d:'2026-12-13',e:'2026-12-19',tm:'19:00',et:'20:00',n:'https://example.org/sample-week'},
  {id:'kor00001',t:'\uC0D8\uD50C \uBAA8\uC784',d:'2026-12-20',tm:'14:00'},
  {id:'one00001',t:'Sample potluck',d:'2026-12-12'}];
function server(w,o){ const S={calls:[],down:false,conf:!(o&&o.confDown)}, base=w.fetch, J=j=>({ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(j))});
  w.fetch=async(u,init)=>{ u=String(u);
    if(/^\/conferences\//.test(u)&&!S.conf) throw new Error('offline');
    if(/^\/conferences\/index\.json/.test(u)) return J(JSON.parse(fs.readFileSync(path.join(ROOT,'conferences/index.json'),'utf8')));
    if(/^\/conferences\/ahead\.json/.test(u)) return J({window:{from:'2026-11-01',to:'2027-10-31'},today:'2026-12-01',nad:[],world:[],unions:{}});
    if(/^\/conferences\/c\//.test(u)) return J({slug:'pennsylvania',ahead:{through:'2027-10',note:'',undated:[],ly:{},own:[],conf:[{t:'Sample youth rally',s:'2026-12-12'}],dl:[]}});
    if(u.startsWith('/.netlify/functions/calendar')){ const b=init&&init.body?JSON.parse(init.body):null; S.calls.push({body:b,keepalive:!!(init&&init.keepalive)});
      const R=(st,j)=>({ok:st<300,status:st,json:async()=>j});
      if(S.down) return R(503,{ok:false,code:'busy'});
      if(b&&b.op==='put') return R(200,b.id?{ok:true,id:ID,at:Date.UTC(2026,11,7,16)}:{ok:true,id:ID,key:KEY,at:Date.UTC(2026,11,7,15)});
      return R(400,{ok:false,code:'bad'}); }
    return base(u,init); };
  return S; }
async function opened(o){ o=o||{};
  const P=page({...o,store:{'terrain-reg':TOKREG}}); await ready(P); const S=server(P.w,o);
  P.E("CAL.now='2026-12-07'; HS.now='2026-12-07'; CAL.delay=20; if(CAL.waits) CAL.waits=[60,60,60];");
  P.E(`(()=>{ const C=calStore(); C.events=${JSON.stringify(o.events||EVENTS)}; C.hide={hs:true,conf:true,nad:true,plan:true,prop:true}; ${o.share?`C.share=${JSON.stringify(o.share)};`:''} calStoreSet(C); })()`);
  P.E("showHub()"); P.q('#hubcal').click(); await until(()=>P.q('#calp .cal-d'),6000); await sleep(40);
  return {P,S}; }
const evs=P=>P.J('uChurch().calendar.events');
const ev=(P,id)=>evs(P).find(e=>e.id===id);
const row=(P,re)=>P.qa('#calp .cal-list .cal-row').find(r=>re.test(r.textContent));
const set=(P,n,v)=>{ const e=P.q(`#cal-sheet [name="${n}"]`); if(e.type==='checkbox') e.checked=v; else e.value=v; e.dispatchEvent(new P.w.Event('change')); };
const save=P=>P.q('#cal-sheet form').dispatchEvent(new P.w.Event('submit',{cancelable:true}));

(async()=>{
await T.sec(async()=>{
  console.log('\n-- one day off a repeating event --');
  const {P}=await opened();
  P.qa('#calp .cal-list .cal-row').filter(r=>/prayer meeting/.test(r.textContent))[3].click(); await sleep(30);
  const b=P.q('#cal-sheet [data-cal-once]');
  c('its sheet offers "Not on this day" beside Delete', [txt(b),P.txt('#cal-sheet [data-cal-del]')], ['Not on this day','Delete every one']);
  b.click(); await sleep(30);
  c('that one day goes, the others stay', [ev(P,'wed00001').x,P.J(`['2026-12-16','2026-12-23','2026-12-30'].map(d=>calOcc(uChurch().calendar.events[0],d,d).length)`)], [['2026-12-23'],[1,0,1]]);
  c('the status says so', /Dec(ember)? 23/.test(P.txt('#cal-stat')), true);
  row(P,/prayer meeting/).click(); await sleep(20); P.q('#cal-sheet [data-cal-edit]').click(); await sleep(30);
  c('Edit says a change is for every one, and names the day off', [/every/i.test(P.txt('#cal-sheet .cal-rep,#cal-sheet form')),/Dec 23/.test(P.txt('#cal-sheet .cal-off'))], [true,true]);
  P.q('#cal-sheet [data-cal-back]').click(); save(P); await sleep(30);
  c('"Put them back" does', ev(P,'wed00001').x||null, null);
  row(P,/potluck/).click(); await sleep(30);
  c('an event of one day: no such button, "Delete"', [P.q('#cal-sheet [data-cal-once]'),P.txt('#cal-sheet [data-cal-del]')], [null,'Delete']);
  c('days off are made sound: real days, in order, once each', P.J(`calEvClean({id:'smpl0001',t:'Sample',d:'2026-12-02',r:'w',x:['2026-12-16','no','2026-12-09','2026-12-16','2020-01-01']}).x`), ['2026-12-09','2026-12-16']);
  c('no page errors', P.errs, []);
});
await T.sec(async()=>{
  console.log('\n-- the month, the list and the keyboard --');
  const {P}=await opened();
  const L=P.qa('#calp .cal-list .cal-row').map(txt);
  c('an event of a week is one line in the list, with its days', [L.filter(t=>/week of prayer/.test(t)).length,/Dec 13 – Dec 19/.test(L.find(t=>/week of prayer/.test(t)))], [1,true]);
  c('…and still on each of its days in the month', ['2026-12-13','2026-12-16','2026-12-19'].map(d=>P.q(`#calp .cal-d[data-cal-day="${d}"]`).textContent.includes('Sample week of prayer')), [true,true,true]);
  const t=P.q('#calp [data-cal-go="1"],#calp [data-cal-next]')||P.qa('#calp .cal-bar button').find(x=>/next/i.test(x.getAttribute('aria-label')||''));
  t.focus(); t.click(); await sleep(30);
  const a=P.w.document.activeElement;
  c('after "next month" the keyboard is still on that button', [a!==P.w.document.body,/next/i.test(a.getAttribute('aria-label')||'')], [true,true]);
  P.q('#calp [data-cal-today]').click(); await sleep(30);
  row(P,/week of prayer/).click(); await sleep(30);
  P.q('#cal-sheet [data-cal-edit]').click(); await sleep(30);
  set(P,'d','2027-01-10');
  c('the first day moved: the last day moves with it', P.q('#cal-sheet [name="e"]').value, '2027-01-16');
  save(P); await sleep(30);
  c('…and it saves', [ev(P,'week0001').d,ev(P,'week0001').e], ['2027-01-10','2027-01-16']);
  c('no page errors', P.errs, []);
});
await T.sec(async()=>{
  console.log('\n-- the members\' calendar never falls behind quietly --');
  const {P,S}=await opened();
  P.q('#calp [data-cal-share]').click(); await sleep(30); P.q('#cal-sheet [data-cal-make]').click();
  await until(()=>S.calls.length===1&&P.q('#cal-sheet .cal-cprow'),4000); await sleep(30);
  const ws=S.calls[0].body.cal.events;
  c('a weekly event goes as one, with its repeat', ws.filter(e=>/prayer meeting/.test(e.t)).map(e=>[e.u,e.r]), [['o-wed00001','w']]);
  P.E(`(()=>{ const C=calStore(); C.events.find(e=>e.id==='wed00001').x=['2026-12-23']; calStoreSet(C); })()`);
  const cut=P.J(`calPayload({conf:false,hs:false,nad:false,plan:false,biz:false}).events.filter(e=>/prayer meeting/.test(e.t))`);
  c('with a day off it goes in two stretches, the day in neither', cut.map(e=>[e.u,e.d,e.r,e.u2||'']), [['o-wed00001','2026-11-04','w','2026-12-16'],['o-wed00001-s1','2026-12-30','w','']]);
  await sleep(120); S.calls.length=0; S.down=true;
  P.E(`(()=>{ const C=calStore(); C.events.find(e=>e.id==='one00001').t='Sample potluck lunch'; calStoreSet(C); })()`);
  await until(()=>S.calls.length>=1,4000); await sleep(20);
  c('the server down: the calendar says the members\' copy is behind', /has not been updated yet/.test(P.txt('#cal-stat')), true);
  await until(()=>S.calls.length>=2,3000);
  c('…and it tries again by itself', S.calls.length>=2, true);
  S.down=false; const n=S.calls.length; await until(()=>S.calls.length>n,3000); await sleep(60);
  c('…until it arrives, and the line goes', [S.calls.slice(-1)[0].body.cal.events.some(e=>e.t==='Sample potluck lunch'),/has not been updated yet/.test(P.txt('#cal-stat'))], [true,false]);
  c('no page errors', P.errs, []);
});
await T.sec(async()=>{
  console.log('\n-- the conference\'s dates not loading holds no change back quietly --');
  const {P,S}=await opened({confDown:true,share:{id:ID,key:KEY,at:1,sig:'old',inc:{hs:false,conf:true,nad:false,plan:false,biz:false}}});
  await until(()=>/has not been updated yet/.test(P.txt('#cal-stat')||''),3000);
  c('his change could not go: said, and nothing sent without the conference\'s dates', [/has not been updated yet/.test(P.txt('#cal-stat')),S.calls.length], [true,0]);
  S.conf=true; await until(()=>S.calls.length,4000); await sleep(60);
  c('…the dates asked for again by itself, then his change sent with them', [S.calls.length&&S.calls[0].body.cal.events.some(e=>e.t==='Sample youth rally'),S.calls.length&&S.calls[0].body.cal.events.some(e=>/potluck/.test(e.t)),/has not been updated yet/.test(P.txt('#cal-stat'))], [true,true,false]);
  c('no page errors', P.errs, []);
});
await T.sec(async()=>{
  console.log('\n-- the PDFs --');
  const {P}=await opened(); const saved=[];
  P.w.jspdf={jsPDF:function(opt){ const d=new jsPDF(opt), lines=[]; let size=0, face=''; const tx=d.text.bind(d), fs0=d.setFontSize.bind(d), ft=d.setFont.bind(d);
    d.setFontSize=n=>{ size=n; return fs0(n); }; d.setFont=(...a)=>{ face=a[1]||'normal'; return ft(...a); };
    d.text=(t,x,y,...r)=>{ [].concat(t).forEach(s=>lines.push({s:String(s),x,y,size,face,p:d.getNumberOfPages()})); return tx(t,x,y,...r); };
    d.save=n=>{ saved.push({n,lines,pages:d.getNumberOfPages()}); return d; }; return d; }};
  P.E(`(()=>{ const C=calStore(); for(let i=0;i<8;i++) C.events.push({id:'t'+String(1000000+i),t:'Sample table number '+i+' in the fellowship hall',d:'2026-12-12'}); calStoreSet(C); })()`);
  P.q('#calp [data-cal-pdf]').click(); await until(()=>saved.length,6000);
  const M=saved[0], on2=M.lines.filter(l=>l.p===2);
  c('the month\'s second page: what comes every week said once', on2.filter(l=>/prayer meeting/.test(l.s)).map(l=>l.s.replace(/\s+/g,' ')), ['Every Wednesday 7:00 pm - 8:15 pm Sample prayer meeting · Sample hall']);
  c('…the week of prayer once, with its days', on2.filter(l=>/week of prayer/.test(l.s)).map(l=>/^Dec 13 - Dec 19/.test(l.s)), [true]);
  c('a name in letters the PDF does not have is never an empty line', M.lines.some(l=>/2:00 pm\s+\(Our events\)/.test(l.s)), true);
  c('…and he is told, by its name', [/\uC0D8\uD50C/.test(P.txt('#cal-stat')),/letters/.test(P.txt('#cal-stat'))], [true,true]);
  c('the key names only the colors on the page', M.lines.filter(l=>l.p===1&&/^(Our events|Holidays and seasons|Conference and union|NAD and world church|Evangelism plan|Proposals)$/.test(l.s)).map(l=>l.s), ['Our events']);
  P.E(`(()=>{ const C=calStore(); for(let i=0;i<150;i++) C.events.push({id:'y'+String(1000000+i),t:'Sample dated event number '+i,d:calAdd('2027-01-03',i*2)}); calStoreSet(C); CAL.view='year'; CAL.y=2027; calDraw(); })()`);
  P.q('#calp [data-cal-pdf]').click(); await until(()=>saved.length>1,8000);
  const Y=saved[1], body=Y.lines.filter(l=>l.p>1);
  c('the year: each weekly event once, under "Every week"', [body.filter(l=>l.s==='Every week').length,body.filter(l=>/worship service/.test(l.s)).length], [1,1]);
  const ev1=body.filter(l=>/number \d+$/.test(l.s)), sz=[...new Set(ev1.map(l=>l.size+' '+l.face))];
  c('…every event\'s line in one small plain face, first lines of a page too', [ev1.length,sz.length,/normal$/.test(sz[0]||'')&&parseFloat(sz[0])<9], [150,1,true]);
  const heads=body.filter(l=>/^[A-Z][a-z]+ 2027$/.test(l.s)), below=h=>body.some(l=>l.p===h.p&&Math.abs(l.x-h.x)<14&&l.y>h.y&&l.y<h.y+30);
  c('…no month\'s name alone at the foot of a column', heads.every(below), true);
  c('no page errors', P.errs, []);
});
await T.sec(async()=>{
  console.log('\n-- the members\' page --');
  const mpage=async extra=>{ const errs=[], vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
    const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://terrain.church/#cal='+ID,pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){ w.scrollTo=()=>{};
      w.fetch=async u=>String(u)==='/.netlify/functions/calendar?id='+ID?{ok:true,status:200,json:async()=>({ok:true,id:ID,name:'Sample Church',lang:'en',tz:'America/New_York',at:Date.UTC(2026,11,7,15),events:extra})}:new Promise(()=>{}); }});
    const w=dom.window, q=s=>w.document.querySelector(s), qa=s=>[...w.document.querySelectorAll(s)];
    await until(()=>q('#calm .calm-list li'),6000); w.eval("CAL.now='2026-12-07'; calBoot()"); await sleep(120); return {q,qa,errs}; };
  const W=[{u:'o-a',t:'Sample prayer meeting',d:'2026-11-04',tm:'19:00',r:'w',s:'own',u2:'2026-12-16'},{u:'o-a-s1',t:'Sample prayer meeting',d:'2026-12-30',tm:'19:00',r:'w',s:'own'}];
  const A=await mpage([...W,{u:'o-b',t:'Sample potluck',d:'2026-12-19',s:'own'}]);
  const li=A.qa('#calm .calm-list li').map(txt);
  c('a weekly event is one line, not fifty', li.filter(t=>/prayer meeting/.test(t)).length, 1);
  c('…with its day, its time and the day it is off', [/Every Wednesday/.test(li[0]),/7:00 pm/.test(li[0]),/Not on.*Dec 23/.test(li[0])], [true,true,true]);
  c('…over what is coming', [A.qa('#calm .calm-list h2').map(txt)[0],A.qa('#calm .calm-list h3').map(txt)], ['Every week',['December 2026']]);
  const B=await mpage(W);
  c('only weekly events: it says there is nothing else, never an empty page', [B.qa('#calm .calm-list li').length,txt(B.q('#calm .calm-list[aria-labelledby="calm-lh"]')).length>12], [1,true]);
  c('no page errors', [A.errs,B.errs], [[],[]]);
});
await T.sec(async()=>{
  console.log('\n-- Spanish, and the looks --');
  const {P}=await opened({lang:'es'});
  const H=P.qa('#calp .cal-list h4').map(txt);
  c('each day\'s heading starts with a capital', [H.length>3,H.every(t=>/^[A-Z\u00C0-\u00DD]/.test(t))], [true,true]);
  row(P,/week of prayer/).click(); await sleep(30);
  c('a note\'s web address is a link in its sheet', [P.q('#cal-sheet .cal-shb a[href="https://example.org/sample-week"],#cal-sheet a[href="https://example.org/sample-week"]')!==null], [true]);
  const css=HTML.slice(0,HTML.indexOf('</style>',HTML.indexOf('.cal-byhand')));
  c('the first and last days of a season fit one thing or two, in both languages', P.J("[CAL_T.begins,CAL_T.ends]"), [['· first day','· primer día'],['· last day','· último día']]);
  c('on a phone a button\'s words never run out of it', /\.cal-bar \.btn\{[^}]*height:auto;min-height:42px/.test(css), true);
  c('the dark screen\'s small captions read (4.5 to 1)', /:is\(#calp,#cal-sheet\)\{--ink3:#8A95A3\}/.test(css), true);
  const v=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
  c('the six stamps agree', [v.length,new Set(v).size], [6,1]);
  c('no page errors', P.errs, []);
});
T.done(); })();
