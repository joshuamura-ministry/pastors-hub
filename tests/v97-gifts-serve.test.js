// v10.97.0 · Spiritual Gifts: from result to serving. The pastor (20 Dec 2026): "after a person finishes the spiritual gifts … they can click
// a Ministry it will give them a list of ministries that their spiritual gifts can fill and then the pastor will know that they actually
// wanna serve in those areas and potentially you know talk to the nominating committee to consider them … I'd say you work on all of these".
// A: "Where I'd like to serve" on the member's report (the ministries their strongest gifts fit, a tick each, "Not right now"); the choices go
//    to the pastor with the result (gifts-1.6: `wants` on submit and update; op wants, the member's own phone with its result's token).
//    The pastor sees them on each row and report, in Across the congregation, in Who to ask, and in the nominating committee's file.
// B: from result to serving, the pastor's own record on his device: Talked with them · Asked to serve in … · Serving since …; the counts.
// C: mentor pairs: one who serves beside a newer member who shares the gift; Pair them, a check-in three months on, Undo.
// Written failing-first on v10.96.0's page. Made-up people only; the real gifts.mjs on an in-memory store; no network.
const path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {jsPDF}=require('jspdf');
const {ROOT,HTML,sleep,until,checker}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
function makeStore(){
  const m=new Map();
  return { m,
    async get(k){ const v=m.get(k); return v===undefined?null:JSON.parse(v); },
    async setJSON(k,val,o={}){ if(o.onlyIfNew&&m.has(k)) return {modified:false}; m.set(k,JSON.stringify(val)); return {modified:true}; },
    async delete(k){ m.delete(k); },
    async list({prefix=''}={}){ return {blobs:[...m.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}; },
    peek(k){ const v=m.get(k); return v?JSON.parse(v):null; } };
}
class Rec extends jsPDF{ constructor(...a){ super(...a); const own=this.text.bind(this); this.__t=[];
  this.text=(t,x,y,op)=>{ this.__t.push({p:this.getCurrentPageInfo().pageNumber,t:Array.isArray(t)?t.join(' '):String(t)}); return own(t,x,y,op); }; } }

(async()=>{
  delete process.env.TERRAIN_CODES; delete process.env.TERRAIN_REQUIRE_CODE; delete process.env.RESEND_API_KEY; delete process.env.TERRAIN_REG_SECRET;
  const store=makeStore(); globalThis.__terrainGiftsStore=store;
  globalThis.fetch=async()=>{ throw new Error('no network in tests'); };
  const handler=(await import(path.join(ROOT,'netlify','functions','gifts.mjs')+'?v97serve')).default;
  const CM=await import(path.join(ROOT,'netlify','functions','committee.mjs')+'?v97serve').catch(()=>({}));
  const calls=[];
  function mem(url,o){
    o=o||{}; const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
    const dom=new JSDOM(HTML,{runScripts:'dangerously',url,pretendToBeVisual:true,virtualConsole:vc,
      beforeParse(w){ w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.Element.prototype.scrollIntoView=function(){};
        if(o.lang) w.localStorage.setItem('terrain-lang',o.lang);
        for(const [k,v] of Object.entries(o.store||{})) w.localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
        Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async()=>{}},configurable:true});
        w.jspdf=require('jspdf');
        w.fetch=async(u,init={})=>{ u=String(u);
          if(/advise/.test(u)) return {ok:true,status:200,json:async()=>({enabled:false})};
          if(/functions\/gifts/.test(u)){
            const body=init.body?JSON.parse(init.body):{}; calls.push(body);
            if(o.fail&&body.op==='submit') throw new TypeError('Failed to fetch');
            if(o.failWants&&body.op==='wants') throw new TypeError('Failed to fetch');
            const res=await handler(new Request('https://pastorshub.org'+u,{method:init.method||'GET',headers:init.headers,body:init.body}),{});
            const t=await res.text(); return {ok:res.ok,status:res.status,json:async()=>JSON.parse(t)}; }
          return new Promise(()=>{}); }; }});
    const w=dom.window;
    return {o,w,errs,E:s=>w.eval(s),J:s=>JSON.parse(w.eval(`JSON.stringify(${s})`)),q:s=>w.document.querySelector(s),qa:s=>[...w.document.querySelectorAll(s)],t:s=>txt(w.document.querySelector(s))};
  }
  const recs=pub=>[...store.m.keys()].filter(k=>k.startsWith('r/'+pub+'/')).map(k=>store.peek(k));
  const recOf=(pub,name)=>recs(pub).find(r=>r&&r.name===name);
  const answer=(M,name,minor,strong)=>{ M.q(`.gfchip[data-age="${minor?'minor':'adult'}"]`).click();
    M.q('#gfname').value=name; M.q('#gfstart').click();
    M.E(`GIFTS.forEach(g=>{for(let k=0;k<5;k++) GFS.a[g.id+'.'+k]=${JSON.stringify(strong)}.includes(g.id)?4:1;}); GF_HEART.forEach(q=>GFS.h[q.k]=1); GFS.i=GF_TOTAL; GFS.done=true; gfSave(); gfRender();`); };
  const wantBtns=M=>M.qa('#gfwant [data-gf-want]').filter(b=>b.dataset.gfWant!=='none');

  /* ---------- the pastor's link ---------- */
  const P=mem('https://pastorshub.org/');
  await until(()=>P.E('typeof gfRender==="function"'));
  P.E(`(()=>{ const ch=uChurch(); ch.name='Sampleton SDA'; ch.share={church:'Sampleton SDA',min:{}}; uPersist(); openTool('gifts'); GF_VIEW='setup'; gfRender(); })()`);
  P.q('#gflink2').click(); await until(()=>P.q('#gflinkbox2')&&P.q('#gflinkbox2').value,8000);
  const link=P.q('#gflinkbox2').value, pub=P.E('uChurch().share.pub');
  const IDS=P.J('typeof GF_MIN_IDS!=="undefined"?GF_MIN_IDS:[]');
  const SLUG=n=>n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  const YOUTH=P.J('GF_YOUTH_MIN.map(x=>x.n)').map(SLUG);
  const NAME=id=>P.E(`(()=>{ const m=GF_MIN.find(x=>gfMinId(x.n)===${JSON.stringify(id)}); return m?gfMinName(m.n):''; })()`);

  await T.sec(async()=>{
  console.log('\n-- the ministries: one id each, the same as the server\'s --');
  c('GF_MIN_IDS: every ministry\'s slug, in GF_MIN\'s order', IDS, P.J('GF_MIN.map(m=>m.n)').map(SLUG));
  const {MINISTRY_IDS}=await import(path.join(ROOT,'netlify','functions','gifts.mjs')+'?v97serve');
  c('…the very list gifts.mjs accepts (gifts-1.6)', [...(MINISTRY_IDS||[])].sort(), [...IDS].sort());
  c('gfMinId and gfMinById', [P.E(`gfMinId("Children’s Sabbath School")`),P.E(`gfMinById(GF_MIN_IDS[0]).n===GF_MIN[0].n`),P.E(`gfMinById('nothing')`)], ['children-s-sabbath-school',true,null]);
  });

  /* ---------- A. the member: an adult ---------- */
  let M, chosen=[];
  await T.sec(async()=>{
  console.log('\n-- A. an adult member: Where I\'d like to serve --');
  M=mem(link); await until(()=>M.q('#gfstart')&&M.E('GF_SERVER&&GF_SERVER.ok'),8000);
  M.E('GF_WANT_MS=40');
  answer(M,'Maria Lopez',false,['teach','shep','wisdom']);
  await until(()=>M.E('GFS.sent===true'),8000);
  await until(()=>M.q('#gfwant [data-gf-want]'),3000);
  const box=M.q('#gfwant');
  c('a section of its own on the report, after the gift wheel and before How to get involved', [!!box,!!M.q('.gfr-ninety'),box&&!!(box.compareDocumentPosition(M.q('.gfr-ninety'))&4),box&&!!(M.q('.gfr-wheel').compareDocumentPosition(box)&4)], [true,true,true,true]);
  c('its heading and line', [M.t('#gfwant h3'),/strongest gifts/.test(M.t('#gfwant .note'))], ['Where I’d like to serve',true]);
  const B=wantBtns(M);
  c('six to ten ministries, each a tick "I’d like to serve here"', [B.length>=6&&B.length<=10,B.every(b=>/I’d like to serve here/.test(txt(b))&&b.getAttribute('aria-pressed')==='false')], [true,true]);
  c('…every one a ministry of the app, its name shown', B.every(b=>IDS.includes(b.dataset.gfWant)&&txt(b).includes(NAME(b.dataset.gfWant))), true);
  c('…the strongest fit first', M.E(`(()=>{ const L=gfWantChoices(gfScores(GFS.a),false,null); return L.every((x,i)=>!i||L[i-1].pct>=x.pct); })()`), true);
  c('"Not right now" beside them; no box to type in', [txt(M.q('#gfwant [data-gf-want="none"]')),M.qa('#gfwant input, #gfwant textarea').length], ['Not right now',0]);
  chosen=[B[0].dataset.gfWant,B[1].dataset.gfWant];
  B[0].click(); B[1].click();
  c('ticked: pressed, kept on the phone with the time', [B[0].getAttribute('aria-pressed'),B[1].getAttribute('aria-pressed'),M.J('GFS.wants'),typeof M.E('GFS.wantsAt')], ['true','true',chosen,'number']);
  await until(()=>{ const r=recOf(pub,'Maria Lopez'); return r&&JSON.stringify(r.wants)===JSON.stringify(chosen); },4000);
  const r=recOf(pub,'Maria Lopez');
  c('sent after the result went: the pastor\'s record holds the two, with when', [r.wants,typeof r.wantsAt], [chosen,'number']);
  const op=calls.filter(x=>x.op==='wants').pop();
  c('…by op wants, with this phone\'s own key to its result (never another\'s)', [!!op,op&&op.rid===M.E('GFS.rid'),op&&op.token===M.E('GFS.token'),op&&op.pub===pub], [true,true,true,true]);
  await until(()=>/Sent to your pastor/.test(M.t('#gfwantnote')),2000);
  c('the line says so', M.t('#gfwantnote'), 'Sent to your pastor: 2 chosen.');
  M.q('#gfwant [data-gf-want="none"]').click();
  await until(()=>{ const x=recOf(pub,'Maria Lopez'); return x&&Array.isArray(x.wants)&&!x.wants.length; },4000);
  c('"Not right now": nothing ticked, sent as none', [M.J('GFS.wants'),recOf(pub,'Maria Lopez').wants,wantBtns(M).some(b=>b.getAttribute('aria-pressed')==='true'),M.q('#gfwant [data-gf-want="none"]').getAttribute('aria-pressed')], [[],[],false,'true']);
  await until(()=>/not right now/.test(M.t('#gfwantnote')),2000);
  c('…and the line', M.t('#gfwantnote'), 'Sent to your pastor: not right now.');
  wantBtns(M)[0].click();
  await until(()=>{ const x=recOf(pub,'Maria Lopez'); return x&&x.wants.length===1; },4000);
  c('changed again later: the record follows', recOf(pub,'Maria Lopez').wants, [chosen[0]]);
  c('the report drawn again keeps the ticks', (M.E('gfRender()'),wantBtns(M).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.gfWant)), [chosen[0]]);
  M.E('gfWipe(true)');
  c('starting again (the same person) keeps the choice', M.J('GFS.wants'), [chosen[0]]);
  c('no page errors', M.errs, []);
  });

  /* ---------- A. not yet sent: the choices go with the result ---------- */
  await T.sec(async()=>{
  console.log('\n-- A. a result still waiting on the phone --');
  const W=mem(link,{fail:true}); await until(()=>W.q('#gfstart')&&W.E('GF_SERVER&&GF_SERVER.ok'),8000);
  W.E('GF_WANT_MS=40');
  answer(W,'Rosa Diaz',false,['helps','serve','mercy']);
  await until(()=>W.q('#gfsendnow')&&W.q('#gfwant [data-gf-want]'),8000);
  const b=wantBtns(W)[0]; b.click(); await sleep(120);
  c('ticked while the result waits: kept on the phone, said so', [W.J('GFS.wants'),W.t('#gfwantnote')], [[b.dataset.gfWant],'Saved on this phone. It goes to your pastor with your result.']);
  c('…no op wants for a result the server does not have', calls.filter(x=>x.op==='wants'&&x.rid===W.E('GFS.rid||null')).length, 0);
  W.o.fail=false; await W.E('gfPendTry()');
  await until(()=>recOf(pub,'Rosa Diaz'),4000);
  const sub=calls.filter(x=>x.op==='submit'&&x.name==='Rosa Diaz').pop();
  c('the result goes by itself, the choice inside it (submit carries wants)', [sub&&sub.wants,recOf(pub,'Rosa Diaz').wants,W.E('GFS.wantsSent===GFS.wantsAt')], [[b.dataset.gfWant],[b.dataset.gfWant],true]);
  W.o.failWants=true; wantBtns(W)[1].click();
  await until(()=>/by itself/.test(W.t('#gfwantnote')),3000);
  c('a change that cannot go now waits and says so', W.t('#gfwantnote'), 'Saved on this phone. It will go to your pastor by itself.');
  W.o.failWants=false; W.w.dispatchEvent(new W.w.Event('online'));
  await until(()=>recOf(pub,'Rosa Diaz').wants.length===2,4000);
  c('…and goes when the phone is back online', recOf(pub,'Rosa Diaz').wants.length, 2);
  c('no page errors', W.errs, []);
  });

  /* ---------- A. under 18 ---------- */
  await T.sec(async()=>{
  console.log('\n-- A. under 18: only where a young person can serve, beside an adult --');
  const Y=mem(link); await until(()=>Y.q('#gfstart')&&Y.E('GF_SERVER&&GF_SERVER.ok'),8000);
  answer(Y,'Sam Young',true,['hosp','mercy','creative']);
  await until(()=>Y.E('GFS.sent===true')&&Y.q('#gfwant [data-gf-want]'),8000);
  const ids=wantBtns(Y).map(b=>b.dataset.gfWant);
  c('every choice a youth ministry', [ids.length>0,ids.every(x=>YOUTH.includes(x))], [true,true]);
  c('…each says alongside an adult', wantBtns(Y).every(b=>/alongside an adult/.test(txt(b))), true);
  });

  /* ---------- A. Spanish ---------- */
  await T.sec(async()=>{
  console.log('\n-- A. en español --');
  const S=mem(link,{lang:'es'}); await until(()=>S.q('#gfstart')&&S.E('GF_SERVER&&GF_SERVER.ok'),8000);
  S.E('GF_WANT_MS=40');
  answer(S,'Lucía Pérez',false,['evang','encour','teach']);
  await until(()=>S.E('GFS.sent===true')&&S.q('#gfwant [data-gf-want]'),8000);
  c('the heading, the tick and "Not right now"', [S.t('#gfwant h3'),/Me gustaría servir aquí/.test(txt(wantBtns(S)[0])),txt(S.q('#gfwant [data-gf-want="none"]'))], ['Dónde me gustaría servir',true,'Ahora no']);
  wantBtns(S)[0].click();
  await until(()=>/Enviado/.test(S.t('#gfwantnote')),4000);
  c('sent, said in Spanish', S.t('#gfwantnote'), 'Enviado a su pastor: 1 elegido.');
  });

  /* ---------- A. the pastor sees them ---------- */
  let mid=null;
  await T.sec(async()=>{
  console.log('\n-- A. the pastor: rows, the report, the congregation, Who to ask --');
  await P.E('gfSync()');
  const R=P.J('gfRoster().map(r=>({n:r.name,w:r.wants||null,a:typeof r.wantsAt}))');
  c('the results come in with what each member chose', [R.find(x=>x.n==='Maria Lopez').w,R.find(x=>x.n==='Maria Lopez').a,R.find(x=>x.n==='Rosa Diaz').w.length], [[chosen[0]],'number',2]);
  c('uPeople carries them', P.J(`uPeople().find(p=>p.name==='Maria Lopez').wants`), [chosen[0]]);
  P.E(`GF_VIEW='roster'; gfRender();`); await until(()=>P.q('.gfserve'),3000);
  const row=P.qa('.gfserve').find(s=>/Maria Lopez/.test(s.dataset.gfName||'')||s.previousElementSibling&&/Maria Lopez/.test(txt(s.previousElementSibling)));
  c('her row: "Would like to serve in: …"', !!row&&txt(row).includes('Would like to serve in: '+NAME(chosen[0])), true);
  const html=P.E(`(()=>{ const a={}; GIFTS.forEach(g=>{for(let k=0;k<5;k++) a[g.id+'.'+k]=['teach','shep'].includes(g.id)?4:1;});
    const M=gfReportModel(gfScores(a),null,{own:false,name:'Ana Sample',date:'2026-12-20',heart:{},minor:false,flags:gfFlags(a),ctx:null,wants:${JSON.stringify(chosen)},wantsAt:1});
    const d=document.createElement('div'); d.innerHTML=gfReportHTML(M,false);
    const N=gfReportModel(gfScores(a),null,{own:false,name:'Ana Sample',date:'2026-12-20',heart:{},minor:false,flags:gfFlags(a),ctx:null,wants:[],wantsAt:1});
    const e=document.createElement('div'); e.innerHTML=gfReportHTML(N,false);
    return JSON.stringify({s:d.querySelector('.gfr-pastor').textContent,pdf:gfReportPDF(M,{compress:false}).__gfLog.map(l=>l.t).join(' '),none:e.querySelector('.gfr-pastor').textContent,own:gfReportModel(gfScores(a),null,{own:true,name:'Ana',wants:['x']}).pastor}); })()`);
  const H=JSON.parse(html), want='Would like to serve in: '+chosen.map(NAME).join(', ');
  c('her report, For the pastor: what she chose', H.s.replace(/\s+/g,' ').includes(want), true);
  c('…in the PDF too', H.pdf.replace(/\s+/g,' ').includes(want), true);
  c('…"Not right now" said as such', /Would like to serve in: Not right now/.test(H.none.replace(/\s+/g,' ')), true);
  c('…never on the member\'s own copy', H.own, null);
  mid=chosen[0];
  const st=P.J(`gfStaffing(gfEveryone()).find(s=>gfMinId(s.n)===${JSON.stringify(mid)}).want.map(x=>x.n)`);
  c('gfStaffing: who would like to serve in each ministry', st.includes('Maria Lopez'), true);
  const ch=P.E('gfChurchHTML()'), dv=P.w.document.createElement('div'); dv.innerHTML=ch;
  const card=[...dv.querySelectorAll('.card')].find(x=>/Would like to serve/.test(txt(x.querySelector('h3'))));
  c('Across the congregation: a card "Would like to serve", the ministry and who said yes', [!!card,card&&txt(card).includes(NAME(mid)),card&&txt(card).includes('Maria Lopez')], [true,true,true]);
  c('caseAskHTML marks one who said yes', /Would like to serve/.test(P.E(`caseAskHTML({askList:[{name:'Ana Sample',status:'could',role:'Deacons',fit:70,want:true}],askMore:0,gifts:{has:true,church:null}})`)), true);
  });

  /* ---------- A. the nominating committee's file ---------- */
  await T.sec(async()=>{
  console.log('\n-- A. the nominating committee\'s file --');
  const F=P.J('gfcModel()');
  const m=F.members.find(x=>x.n==='Maria Lopez');
  c('a member: "Would like to serve in" (names, never ids)', m&&m.w, [NAME(mid)]);
  const of=F.offices.find(o=>o.t===NAME(mid));
  c('under that office she comes first, marked', [!!of,of&&of.p[0].n,of&&of.p[0].y], [true,'Maria Lopez',true]);
  c('every office still named once: in it or "no one fits yet"', F.empty.length+F.offices.length, P.E('GF_MIN.length'));
  const csv=P.E('gfcCSV(gfcModel())'), lines=csv.replace(/^\uFEFF/,'').trim().split(/\r\n/);
  c('the spreadsheet: two new columns, a row a member', [lines[0].includes('"Would like to serve in"'),lines[0].includes('"Serving in"'),lines.length], [true,true,F.members.length+1]);
  c('…Spanish headers', /"Quiere servir en"[\s\S]*"Sirve en"/.test(P.E(`(()=>{ LANG='es'; const s=gfcCSV(gfcModel()); LANG='en'; return s; })()`)), true);
  const t=P.E('gfcPdfDoc')(Rec,F,{lang:'en'}).__t.map(x=>x.t).join(' | ');
  c('the PDF: the mark\'s key and the member\'s line', [/Would like to serve here/.test(t),t.includes('Would like to serve in: '+NAME(mid))], [true,true]);
  const sc=P.E('gfcFileHTML(gfcModel())');
  c('the screen copy: the mark and the row', [/gfc-want/.test(sc),sc.includes('Would like to serve in')], [true,true]);
  c('committee.mjs: committee-1.1', CM.FN, 'committee-1.1');
  const k=CM.fileClean?CM.fileClean(F):null;
  c('…keeps what was added (y, w, sv)', [!!k,k&&k.members.find(x=>x.n==='Maria Lopez').w,k&&k.offices.find(o=>o.t===NAME(mid)).p[0].y,k&&typeof k.members[0].sv], [true,[NAME(mid)],true,'string']);
  const bad=JSON.parse(JSON.stringify(F)); bad.members[0].w='not a list';
  c('…and refuses a "would like" that is not a list of words', CM.fileClean?CM.fileClean(bad):'none', null);
  });

  /* ---------- B. from result to serving ---------- */
  await T.sec(async()=>{
  console.log('\n-- B. Talked with them · Asked to serve in · Serving since --');
  P.E(`GF_VIEW='roster'; gfRender();`);
  const pid=P.E(`uPeople().find(p=>p.name==='Maria Lopez').id`);
  const strip=()=>P.q(`.gfserve[data-gf-sv="${pid}"]`);
  c('beside each member, the three steps', [!!strip(),!!(strip()&&strip().querySelector('[data-gf-svk="talked"]')),!!(strip()&&strip().querySelector('select[data-gf-svk="asked"]')),!!(strip()&&strip().querySelector('input[data-gf-svk="since"]'))], [true,true,true,true]);
  c('the counts at the top of See the results', P.t('.gfsvcount'), `${P.E('gfEveryone().length')} took it · 0 talked with · 0 asked · 0 serving`);
  strip().querySelector('[data-gf-svk="talked"]').click();
  c('Talked with them: today, kept for this church', [P.E(`uChurch().serving[${JSON.stringify(pid)}].talked`)===P.E('dayISO()'),strip().querySelector('[data-gf-svk="talked"]').getAttribute('aria-pressed')], [true,'true']);
  const sel=strip().querySelector('select[data-gf-svk="asked"]');
  c('Asked to serve in: what she chose comes first', sel.options[1]&&sel.options[1].value, mid);
  sel.value=mid; sel.dispatchEvent(new P.w.Event('change',{bubbles:true}));
  const inp=strip().querySelector('input[data-gf-svk="since"]'); inp.value='2026-12-20'; inp.dispatchEvent(new P.w.Event('change',{bubbles:true}));
  c('…then Serving since', P.J(`uChurch().serving[${JSON.stringify(pid)}]`), {talked:P.E('dayISO()'),asked:mid,askedAt:P.E('dayISO()'),since:'2026-12-20'});
  c('the counts follow, at once', /1 talked with · 1 asked · 1 serving/.test(P.t('.gfsvcount')), true);
  c('Spanish counts', P.E(`(()=>{ LANG='es'; const s=gfSvCountText(); LANG='en'; return /hicieron[\\s\\S]*hablaron[\\s\\S]*sirven/.test(s); })()`), true);
  c('the committee\'s file: "Serving in"', P.J('gfcModel()').members.find(x=>x.n==='Maria Lopez').sv, NAME(mid)+' (since 20 Dec 2026)');
  const ypid=P.E(`uPeople().find(p=>p.name==='Sam Young').id`);
  const ysel=P.q(`.gfserve[data-gf-sv="${ypid}"] select[data-gf-svk="asked"]`);
  c('an under-18: asked only where a young person can serve', [...ysel.options].slice(1).every(o=>YOUTH.includes(o.value)), true);
  c('nothing of it sent anywhere', calls.filter(x=>/serv/.test(JSON.stringify(x))).length, 0);
  strip().querySelector('[data-gf-svk="talked"]').click();
  c('Talked tapped again: undone', P.E(`!!uChurch().serving[${JSON.stringify(pid)}].talked`), false);
  strip().querySelector('[data-gf-svk="talked"]').click();
  });

  /* ---------- C. mentor pairs ---------- */
  await T.sec(async()=>{
  console.log('\n-- C. mentor pairs --');
  const Q=mem('https://pastorshub.org/');
  await until(()=>Q.E('typeof gfRosterAdd==="function"'));
  Q.E(`(()=>{ const ch=uChurch(); ch.name='Sampleton SDA'; ch.share={pub:'PUBSAMPLE1',key:'k'.repeat(43)}; uPersist();
    const mk=(n,mid,strong,o)=>{ o=o||{}; const chars=GIFTS.map(g=>strong.includes(g.id)?'44444':'11111').join('');
      return 'TG1-'+btoa(unescape(encodeURIComponent(JSON.stringify({v:4,date:'2026-12-01',chars,heart:GF_HEART.map(()=>'1').join(''),minor:!!o.minor,church:'Sampleton SDA',churchId:ch.id,name:n,memberId:mid,resources:o.res||{}})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''); };
    const add=(n,mid,strong,o)=>gfRosterAdd(mk(n,mid,strong,o),{pub:'PUBSAMPLE1',rid:'r-'+mid,ts:1,minor:!!(o&&o.minor)});
    add('Ana Sample','m1',['teach','shep','wisdom']); add('Ben Sample','m2',['teach','evang','encour']);
    add('Cara Youth','m3',['teach','hosp','mercy'],{minor:true}); add('Dana Sample','m4',['admin','leader','faith']);
    uChurch().serving={m1:{talked:'2026-11-01',asked:gfMinId(GF_MIN[0].n),since:'2026-11-15'}}; uPersist();
    openTool('gifts'); GF_VIEW='roster'; gfRender(); })()`);
  const sug=Q.J('gfMentorSuggest()');
  c('suggested: one who serves beside a newer member who shares a gift', sug.some(x=>x.a==='m1'&&x.b==='m2'), true);
  c('…never an under-18, never one already serving as the newer one', sug.some(x=>x.a==='m3'||x.b==='m3'||x.b==='m1'), false);
  c('…the gift they share named', sug.find(x=>x.a==='m1'&&x.b==='m2').g, 'teach');
  const card=Q.q('#gfmentors');
  c('a card in Fill the positions: Mentor pairs', [!!card,card&&txt(card.querySelector('h3'))], [true,'Mentor pairs']);
  const btn=Q.qa('#gfmentors [data-gf-pair]').find(b=>b.dataset.gfPair==='m1|m2'); btn.click();
  const pr=Q.J('uChurch().mentors');
  c('Pair them: recorded, a check-in three months on', [pr.length,pr[0].a,pr[0].b,pr[0].g,pr[0].at===Q.E('dayISO()'),pr[0].check===Q.E(`(()=>{ const d=new Date(); return dayISO(new Date(d.getFullYear(),d.getMonth()+3,d.getDate())); })()`)], [1,'m1','m2','teach',true,true]);
  const sa=txt(Q.q('.gfserve[data-gf-sv="m1"]')), sb=txt(Q.q('.gfserve[data-gf-sv="m2"]'));
  c('…shown on both rows', [/Mentor of Ben Sample/.test(sa),/Mentored by Ana Sample/.test(sb)], [true,true]);
  c('…no longer suggested', Q.J('gfMentorSuggest()').some(x=>x.b==='m2'), false);
  const data=Q.J('gfCopyData()');
  Q.E(`delete uChurch().serving; delete uChurch().mentors; uPersist();`);
  Q.E(`gfCopyMerge(${JSON.stringify(data)})`);
  c('Save a copy, Load a copy: the serving record and the pairs come back', [Q.E(`!!(uChurch().serving&&uChurch().serving.m1)`),Q.J('(uChurch().mentors||[]).length')], [true,1]);
  const cid=Q.E('uChurch().id');
  Q.E(`(()=>{ const s=uStore(); s.churches['c-copy']={id:'c-copy',name:'Sampleton SDA',serving:{m4:{talked:'2026-12-02'}},mentors:[{id:'m4|m9',a:'m4',b:'m9',g:'admin',at:'2026-12-02',check:'2027-03-02'}]}; uPersist(); chCombine(${JSON.stringify(cid)},'c-copy'); })()`);
  c('Combine: both records kept', [Q.E(`!!uChurch().serving.m1&&!!uChurch().serving.m4`),Q.J('uChurch().mentors.map(x=>x.id).sort()')], [true,['m1|m2','m4|m9']]);
  Q.E(`GF_VIEW='roster'; gfRender();`);
  Q.qa('#gfmentors [data-gf-unpair]').find(b=>b.dataset.gfUnpair==='m1|m2').click();
  c('Undo: the pair gone', Q.J('uChurch().mentors.map(x=>x.id)'), ['m4|m9']);
  c('no page errors', Q.errs, []);
  });

  c('the pastor\'s page: no page errors', P.errs, []);
  T.done();
})().catch(e=>{ console.log('  FAIL  crashed: '+(e&&e.stack||e)); process.exit(1); });
