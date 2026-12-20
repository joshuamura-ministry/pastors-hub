// v10.85.0 · the nominating committee's file, and a read-only link for named administrators. The pastor (8 Dec 2026): the Spiritual Gifts
// results should "go into a very organized file for the pastor and administrators to see, mainly the nominating committee and those who are
// electing or nominating leaders for the church"; then "Yes, build a view link for administrators, but we also need to confirm with someone's
// email. They have to register." Step 3 (Fill the positions) opens the file: a PDF and a spreadsheet made on his device (offices and who fits,
// then every member A–Z; never raw answers, emails or private notes), and Share with administrators (committee.mjs, stood in here). The
// administrator's page (#committee=ID.RTOK): registered first, the email confirmed through Terrain's sign-in, only a listed email sees the file.
// Written failing-first on v10.82.1. Made-up members, made-up people; no real service is called.
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {jsPDF}=require('jspdf');
const {ROOT,HTML,sleep,until,checker,page,ready}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
/* made-up people only: a pastor, a committee, members */
const SAM={name:'Sam Sample',email:'sam@example.org',church:'Sampleton SDA',conf:'Pennsylvania',role:'pastor',tok:'r1.SampleSample.1.'+'s'.repeat(32)};
const CHAIR={name:'Chair Person',email:'chair.person@example.org',church:'Sampleton SDA',conf:'Pennsylvania',role:'leader',tok:'r1.ChairPersonA.1.'+'c'.repeat(32)};
const ID='ABCDEFGHJK', KEY='k'.repeat(43), RTOK='R'.repeat(32);
const SESS_OK='s1.Y2hhaXI.zzzzzz.'+'a'.repeat(43), SESS_OTHER='s1.b3RoZXI.zzzzzz.'+'b'.repeat(43);
const AT=Date.UTC(2026,11,8,15), EXP=AT+120*864e5;

/* the members: varied gifts, a minor, a duplicate name, private words that must never travel */
const SEED=`(()=>{ const ch=uChurch(); ch.name='Sampleton SDA'; ch.share={pub:'PUBSAMPLE1',key:'k'.repeat(43)}; uPersist();
  const ids=GIFTS.map(g=>g.id);
  const mk=(n,mid,strong,o)=>{ o=o||{}; const chars=GIFTS.map(g=>strong.includes(g.id)?'44444':(o.flat||'11111')).join('');
    const heart=GF_HEART.map((q,i)=>(o.heart||[]).includes(q.k)?'2':(i%3===0?'1':'0')).join('');
    return 'TG1-'+btoa(unescape(encodeURIComponent(JSON.stringify({v:4,date:o.date||'2026-12-01',chars,heart,minor:!!o.minor,church:'Sampleton SDA',churchId:ch.id,name:n,memberId:mid,resources:o.res||{}})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''); };
  window.__mk=mk;
  const add=(n,mid,strong,o)=>gfRosterAdd(mk(n,mid,strong,o),{pub:'PUBSAMPLE1',rid:'r-'+mid,ts:1,minor:!!(o&&o.minor),observers:(o&&o.obs)||[]});
  add('Ana Sample','m1',['teach','shep','wisdom'],{res:{slots:['Tue evening','Sat afternoon'],skills:['teach','music'],languages:'English, Spanish',hours:4,willing:true,confirmed:true,leader:true,experience:'PRIVATE NOTE about Ana'},
    obs:[{name:'Obs One',ratings:{teach:3},note:'PRIVATE OBSERVER NOTE',ts:1},{name:'Obs Two',ratings:{teach:3},note:'',ts:2}],heart:['children']});
  add('Ben Sample','m2',['admin','leader','faith'],{res:{slots:['Mon evening'],skills:['admin'],hours:2,willing:true,confirmed:true}});
  add('Cara Youth','m3',['hosp','mercy','creative'],{minor:true,res:{slots:['Sat afternoon'],hours:2,willing:true,confirmed:true}});
  add('Maria Sample','m4',['evang','teach','encour']);
  add('Maria Sample','m5',['helps','serve','giving']);
  add('=Zed Formula','m6',['creative','hosp','inter']);
  add('Dana Sample','m7',['evang','encour','faith'],{res:{languages:'Spanish'}});
  add('Eli Sample','m8',['shep','mercy','helps'],{date:'2026-11-20'});
  // the pastor confirms members in Review members (a member never confirms themselves: gfDecode drops it)
  const c2=uChurch(); c2.memberReviews={m1:{confirmed:true},m2:{confirmed:true},m3:{confirmed:true}}; uPersist();
  return gfRoster().length; })()`;
const FAMS=['word','people','lead','out','hands'];

/* the committee server, a stand-in: what was asked of it, and what it answers */
function cmServer(w,o){
  o=o||{}; const S={calls:[],emails:null,file:null,people:[],conf:{},at:null,expires:null,stopped:false};
  const base=w.fetch;
  w.fetch=async(u,init)=>{ u=String(u);
    const R=(st,j)=>({ok:st<300,status:st,json:async()=>j});
    if(u.startsWith('/.netlify/functions/account')){
      const b=init&&init.body?JSON.parse(init.body):null;
      if(!b) return R(200,{ok:true,fn:'account-1.1',billing:'off',fb:o.noFb?null:{apiKey:'AIzaSyTestKey0000000000000000000000000',authDomain:'terrain-sample.firebaseapp.com',projectId:'terrain-sample'}});
      if(b.op==='session') return R(200,{ok:true,session:o.sess||SESS_OK,email:o.sessEmail||'chair.person@example.org',plan:{status:'none'}});
      if(b.op==='plan') return R(200,{ok:true,email:'chair.person@example.org',plan:{status:'none'}});
      return R(400,{ok:false,code:'bad'}); }
    if(u.startsWith('/.netlify/functions/committee')){
      const m=(init&&init.method)||'GET', b=init&&init.body?JSON.parse(init.body):null, hd=(init&&init.headers)||{};
      S.calls.push({m,b,h:hd});
      // v10.97.0: the stand-in says committee-1.1, as the server now does
      if(m==='GET') return R(200,{ok:true,fn:'committee-1.1',auth:o.auth!==false});
      if(b.op==='put'&&!b.id){ if(o.auth===false) return R(503,{ok:false,code:'auth-off'}); if(!hd['x-terrain-reg']) return R(401,{ok:false,code:'noreg'});
        S.emails=b.emails; S.file=b.file; S.at=AT; S.expires=EXP; S.people=b.emails.map(()=>({at:null}));
        return R(200,{ok:true,id:ID,key:KEY,rtok:RTOK,at:S.at,expires:S.expires,people:S.people}); }
      if(b.op==='put'){ if(S.stopped) return R(404,{ok:false,code:'gone'}); if(b.key!==KEY||b.id!==ID) return R(403,{ok:false,code:'bad-key'});
        if(b.emails){ S.emails=b.emails; } if(b.file){ S.file=b.file; S.at=AT+3600e3; } if(b.renew) S.expires=AT+3600e3+120*864e5;
        S.people=S.emails.map(e=>({at:S.conf[String(e).toLowerCase()]||null}));
        return R(200,{ok:true,id:ID,at:S.at,expires:S.expires,people:S.people}); }
      if(b.op==='status'){ if(S.stopped) return R(404,{ok:false,code:'gone'}); S.people=(S.emails||[]).map(e=>({at:S.conf[String(e).toLowerCase()]||null}));
        return R(200,{ok:true,at:S.at,expires:S.expires,people:S.people}); }
      if(b.op==='stop'){ S.stopped=true; return R(200,{ok:true}); }
      if(b.op==='open'){
        if(b.id!==ID||b.rtok!==RTOK||S.stopped) return R(404,{ok:false,code:'gone'});
        if(!hd['x-terrain-reg']) return R(401,{ok:false,code:'noreg'});
        if(!hd['x-terrain-session']) return R(401,{ok:false,code:'signin'});
        if(hd['x-terrain-session']===SESS_OTHER) return R(403,{ok:false,code:'not-listed',email:'someone.else@example.org'});
        return R(200,{ok:true,file:o.file||S.file,at:AT,expires:EXP}); }
      return R(400,{ok:false,code:'bad'}); }
    return base(u,init); };
  return S;
}
/* the administrator's phone: its own address (the link), no registration unless given */
function mpage(url,o){
  o=o||{}; const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
  const dom=new JSDOM(HTML,{runScripts:'dangerously',url,pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){ w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.Element.prototype.scrollIntoView=function(){};
      if(w.HTMLDialogElement){ w.HTMLDialogElement.prototype.showModal=function(){ this.setAttribute('open',''); };
        w.HTMLDialogElement.prototype.close=function(){ this.removeAttribute('open'); this.dispatchEvent(new w.Event('close')); }; }
      if(o.lang) w.localStorage.setItem('terrain-lang',o.lang);
      for(const [k,v] of Object.entries(o.store||{})) w.localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
      w.__fetched=[];
      w.fetch=async(u)=>{ u=String(u); w.__fetched.push(u); if(/advise/.test(u)) return {ok:true,status:200,json:async()=>({enabled:false})};
        if(/functions\/register/.test(u)) return {ok:true,status:200,json:async()=>({ok:true})};
        if(/functions\/census/.test(u)) return {ok:true,status:200,json:async()=>({ok:true,required:false})};
        return new Promise(()=>{}); }; }});
  const w=dom.window;
  return {w,E:s=>w.eval(s),errs,q:s=>w.document.querySelector(s),qa:s=>[...w.document.querySelectorAll(s)],txt:s=>txt(w.document.querySelector(s))};
}
/* jsPDF in node, recording every line of text with its page */
// jsPDF sets its methods on each instance, so the recorder wraps them in the constructor (as v45-pdf does)
class Rec extends jsPDF{ constructor(...a){ super(...a); const own=this.text.bind(this); this.__t=[];
  this.text=(t,x,y,op)=>{ this.__t.push({p:this.getCurrentPageInfo().pageNumber,t:Array.isArray(t)?t.join(' '):String(t),x,y,W:this.internal.pageSize.getWidth(),H:this.internal.pageSize.getHeight()}); return own(t,x,y,op); }; } }

(async()=>{
  const {fileClean}=await import(path.join(ROOT,'netlify','functions','committee.mjs')+'?v85nom').catch(()=>({fileClean:null}));
  let P,S;
  await T.sec(async()=>{
  console.log('\n-- step 3 opens the nominating committee\'s file --');
  P=page({store:{'terrain-reg':SAM}}); await ready(P); S=cmServer(P.w);
  c('eight made-up members on his device', P.E(SEED), 8);
  P.E(`openTool('gifts'); GF_VIEW='roster'; gfRender();`); await until(()=>P.q('#gf-positions'));
  const B=P.q('#gf-positions [data-gf-committee]');
  c('step 3, Fill the positions: "Nominating committee file"', txt(B), 'Nominating committee file');
  B.click(); await until(()=>P.q('#gfc'));
  c('its own page: the title, one line, the note that it holds names, the way back', [P.txt('#gfc h2'),!!P.q('#gfc .gfc-lead'),P.txt('#gfc .gfc-conf'),!!P.q('#gfc [data-gfc-back]')],
    ['Nominating committee file',true,'This file holds names and results: keep it with the committee.',true]);
  c('Download PDF and Download spreadsheet', [txt(P.q('#gfc [data-gfc-pdf]')),txt(P.q('#gfc [data-gfc-csv]'))], ['Download PDF','Download spreadsheet']);
  c('made on this device: nothing sent to make it (only the share section asks whether sign-in is on)', S.calls.filter(x=>x.m!=='GET').length, 0);
  });

  let F;
  await T.sec(async()=>{
  console.log('\n-- what the file holds --');
  F=P.J('gfcModel()');
  c('the shape: v1, the church, the date, how many took it, under 18', [F.v,F.church,/^\d{4}-\d{2}-\d{2}$/.test(F.date),F.took,F.minors,F.lang], [1,'Sampleton SDA',true,8,1,'en']);
  c('the five gift families in their order', F.fams.map(x=>x.k), FAMS);
  c('every member A to Z', F.members.map(m=>m.n), ['=Zed Formula','Ana Sample','Ben Sample','Cara Youth','Dana Sample','Eli Sample','Maria Sample','Maria Sample']);
  const ana=F.members.find(m=>m.n==='Ana Sample');
  c('a member: three strongest gifts, heart areas, when free, skills, languages, confirmations, date', [ana.g.length,ana.g.includes(P.E("gfName('teach')")),ana.h[0],ana.f,ana.k.length>=2,ana.l,ana.o,ana.dt],
    [3,true,'Children',['Tue evening','Sat afternoon','4 h a week'],true,'English, Spanish',2,'2026-12-01']);
  c('a score for each family, 0 to 100', FAMS.every(k=>ana.sc[k]===null||(Number.isInteger(ana.sc[k])&&ana.sc[k]>=0&&ana.sc[k]<=100)), true);
  const all=JSON.stringify(F);
  c('never the private notes, the observers\' names or notes, an email or raw answers', [/PRIVATE/.test(all),/Obs One/.test(all),/@/.test(all),/TG1-|"a":\{|chars/.test(all)], [false,false,false,false]);
  c('offices: who fits, ready or could, from the app\'s own office list', [F.offices.length>0,F.offices.every(o=>o.p.every(x=>x.s==='r'||x.s==='c')),F.offices.every(o=>P.E(`GF_MIN.some(m=>gfMinName(m.n)===${JSON.stringify(o.t)})`))], [true,true,true]);
  c('an under-18 only where a young person can serve (with an adult)', F.offices.filter(o=>o.p.some(x=>x.m)).every(o=>o.y===true&&P.E(`!!gfYouthMin(GF_MIN.find(m=>gfMinName(m.n)===${JSON.stringify(o.t)}).n)`)), true);
  c('Ana is ready for something (gifts shown, confirmed, willing, with time)', F.offices.some(o=>o.p.some(x=>x.n==='Ana Sample'&&x.s==='r')), true);
  c('offices nobody fits yet are named apart', [Array.isArray(F.empty),F.empty.length+F.offices.length], [true,P.E('GF_MIN.length')]);
  if(fileClean){ const k=fileClean(F); c('the server takes it as it is (committee.mjs fileClean)', [!!k,k&&k.members.length,k&&k.offices.length], [true,8,F.offices.length]); }
  else c('committee.mjs is there to check the file against', false, true);
  c('the same name twice is marked', P.J('[...gfcDupes(gfcModel())]'), ['Maria Sample']);
  });

  await T.sec(async()=>{
  console.log('\n-- the PDF --');
  const doc=P.E('gfcPdfDoc')(Rec,F,{lang:'en'});
  const N=doc.getNumberOfPages(), t=doc.__t||[];
  const on=(p,re)=>t.some(x=>x.p===p&&re.test(x.t));
  c('a cover: "Confidential: for the nominating committee", the church, how many took it', [on(1,/^Confidential: for the nominating committee$/i),on(1,/Sampleton SDA/),t.some(x=>x.p===1&&/8 members took it/.test(x.t))], [true,true,true]);
  c('…how to use it: a guide, the Holy Spirit and the committee decide, the Church Manual pages', [t.some(x=>x.p===1&&/a guide, not a decision/.test(x.t)),t.some(x=>x.p===1&&/Holy Spirit and the committee decide/.test(x.t)),t.some(x=>x.p===1&&/pp\. 116–120/.test(x.t))], [true,true,true]);
  c('…Acts 6:3, the app\'s own verified words', [t.some(x=>x.p===1&&/seven men of honest report/.test(x.t)),t.some(x=>x.p===1&&/Acts 6:3/.test(x.t))], [true,true]);
  c('…the screening line for work with children (Church Manual p. 181)', t.some(x=>x.p===1&&/Adventist Screening Verification/.test(x.t)), true);
  c('every page\'s foot: "Confidential · for the nominating committee · Sampleton SDA" and its number', [...Array(N)].map((_,i)=>on(i+1,/^Confidential · for the nominating committee · Sampleton SDA$/)&&on(i+1,new RegExp('^Page '+(i+1)+' of '+N+'$'))), [...Array(N)].map(()=>true));
  c('the offices, then every member A to Z', [t.some(x=>/^The offices and who fits$/.test(x.t)),t.some(x=>/^Every member, A to Z$/.test(x.t)),t.findIndex(x=>/^The offices and who fits$/.test(x.t))<t.findIndex(x=>/^Every member, A to Z$/.test(x.t))], [true,true,true]);
  c('the same name twice says so', t.some(x=>/Same name twice/.test(x.t)), true);
  c('no private words, no email', t.some(x=>/PRIVATE|@/.test(x.t)), false);
  c('nothing outside the page', t.filter(x=>!(x.x>=0&&x.x<=x.W&&x.y>=0&&x.y<=x.H)).map(x=>x.t), []);
  // v10.85.0, after the pictures were looked at: gift names were cut ("Biblical proclamation and pr..."). The committee must read the whole
  // gift (the pastor: "a very organized file for the pastor and administrators to see, mainly the nominating committee"): a gift wraps onto
  // a second line; "Drawn to" shows the first four in full, then "+N more"
  const mt=t.slice(t.findIndex(x=>/^Every member, A to Z$/.test(x.t)));
  c('every member\'s strongest gifts, each in full (wrapped, never cut)', F.members.filter(m=>!(m.g||[]).every(g=>mt.some(x=>x.t===g))).map(m=>m.n), []);
  c('…"Creative communication and craftsmanship" there whole', mt.some(x=>x.t==='Creative communication and craftsmanship'), true);
  c('"Drawn to": the first four in full', F.members.filter(m=>(m.h||[]).length&&!mt.some(x=>x.t===m.h.slice(0,4).join(', '))).map(m=>m.n), []);
  // a member drawn to seven areas: four in full, then "+3 more"
  const F7=P.J(`(()=>{ const f=gfcModel(); f.members[0]={...f.members[0],h:GF_HEART.slice(0,7).map(q=>q.en)}; return f; })()`);
  const m7=F7.members[0], t7=(P.E('gfcPdfDoc')(Rec,F7,{lang:'en'}).__t||[]);
  c('…then "+N more" for the rest ("+3 more" for seven), the fifth not written', [t7.some(x=>x.t===m7.h.slice(0,4).join(', ')),t7.filter(x=>x.t==='+3 more').length,t7.some(x=>x.t.startsWith(m7.h.slice(0,5).join(', ')))], [true,1,false]);
  c('nothing in the gifts or "Drawn to" ends cut', mt.filter(x=>/\.\.\.$/.test(x.t)&&F.members.some(m=>[...(m.g||[]),(m.h||[]).join(', ')].some(v=>v.startsWith(x.t.slice(0,-3).replace(/[\s,;·]+$/,''))))).map(x=>x.t), []);
  const big=P.J(`(()=>{ const f=gfcModel(); const one=f.members[1]; f.members=[...Array(300)].map((_,i)=>({...one,n:'Member '+String(i+1).padStart(3,'0')})); f.took=300; return f; })()`);
  const d3=P.E('gfcPdfDoc')(Rec,big,{lang:'en'});
  const n3=d3.getNumberOfPages(); console.log('    300 members: '+n3+' pages');
  c('300 members: every one in, under 40 pages', [(d3.__t||[]).filter(x=>/^Member \d{3}$/.test(x.t)).length,n3<40], [300,true]);
  const es=P.E('gfcPdfDoc')(Rec,F,{lang:'es'}), te=es.__t||[], NE=es.getNumberOfPages();
  const F7e=P.J(`(()=>{ LANG='es'; const f=gfcModel(); LANG='en'; f.members[0]={...f.members[0],h:GF_HEART.slice(0,7).map(q=>q.es)}; return f; })()`);
  c('Spanish: "+3 más" after the first four', (P.E('gfcPdfDoc')(Rec,F7e,{lang:'es'}).__t||[]).some(x=>x.t==='+3 más'), true);
  c('Spanish: "Confidencial · para la comisión de nombramientos · Sampleton SDA", "Página n de N"', [te.some(x=>x.p===1&&/^Confidencial: para la comisión de nombramientos$/i.test(x.t)),te.filter(x=>/^Confidencial · para la comisión de nombramientos · Sampleton SDA$/.test(x.t)).length,te.some(x=>x.t==='Página 1 de '+NE)], [true,NE,true]);
  });

  await T.sec(async()=>{
  console.log('\n-- the spreadsheet --');
  const csv=P.E('gfcCSV(gfcModel())');
  const lines=csv.replace(/^﻿/,'').trim().split(/\r\n/);
  c('UTF-8 with its mark, one row a member and the header', [csv.charCodeAt(0),lines.length], [0xFEFF,9]);
  const head=lines[0];
  c('the columns', ['Name','Under 18','Date taken','Confirmed by','Strongest gift 1','Strongest gift 2','Strongest gift 3','Drawn to','When free','Skills','Languages','Ready for','Could serve in, if asked','Same name twice'].every(h=>head.includes('"'+h+'"')), true);
  c('…a score column for each gift family', P.J('GF_FAMS.map(f=>f.t)').every(t=>head.includes('"'+t+' (0-100)"')), true);
  c('a name that starts like a formula is made safe', lines.some(l=>l.startsWith('"\'=Zed Formula"')), true);
  c('no private words, no email', /PRIVATE|@/.test(csv), false);
  P.E(`window.__dl=[]; download=(n,t,m)=>__dl.push({n,t,m});`);
  P.q('#gfc [data-gfc-csv]').click(); await sleep(30);
  const dl=P.J('__dl');
  c('Download spreadsheet: the file, its name and type', [dl.length,/^Sampleton-SDA-nominating-committee-\d{4}-\d{2}-\d{2}\.csv$/.test(dl[0].n),dl[0].m], [1,true,'text/csv']);
  P.w.__saved=[];
  P.w.jspdf={jsPDF:class extends jsPDF{ constructor(...a){ super(...a); this.save=n=>{ P.w.__saved.push(n); return this; }; } }};
  P.q('#gfc [data-gfc-pdf]').click(); await until(()=>P.w.__saved.length,4000);
  c('Download PDF: made here and saved', [P.w.__saved.length,/^Sampleton-SDA-nominating-committee-\d{4}-\d{2}-\d{2}\.pdf$/.test(P.w.__saved[0]||'')], [1,true]);
  const es=P.E(`(()=>{ LANG='es'; const s=gfcCSV(gfcModel()); LANG='en'; return s; })()`);
  c('Spanish headers', ['Nombre','Menor de 18','Le atrae','Cuándo puede','Habilidades','Idiomas','Listo para'].every(h=>es.includes('"'+h+'"')), true);
  });

  await T.sec(async()=>{
  console.log('\n-- Share with administrators: sign-in not set up --');
  const Q=page({store:{'terrain-reg':SAM}}); await ready(Q); const QS=cmServer(Q.w,{auth:false}); Q.E(SEED);
  Q.E(`openTool('gifts'); GF_VIEW='committee'; gfRender();`); await until(()=>/sign-in/.test(Q.txt('#gfc-share')||''));
  // v10.88.1: in plain words, with what he can do today; a setup file's name means nothing on the page
  c('says sign-in has to be turned on first, and what to do today', [/sign-in has to be turned on for Terrain first/.test(Q.txt('#gfc-share')),/download the PDF or the spreadsheet above/.test(Q.txt('#gfc-share')),/PRODUCT-SETUP/.test(Q.txt('#gfc-share')),!!Q.q('#gfc-share [data-gfc-make]')], [true,true,false,false]);
  c('…nothing sent but the question', QS.calls.map(x=>x.m), ['GET']);
  });

  await T.sec(async()=>{
  console.log('\n-- Share with administrators --');
  P.E(`GF_VIEW='committee'; gfRender();`); await until(()=>P.q('#gfc-share #gfc-mail'));
  c('the heading and what it does', [P.txt('#gfc-share h3'),/Each person registers in Terrain and confirms their email/.test(P.txt('#gfc-share')),/Terrain sends nothing/.test(P.txt('#gfc-share'))], ['Share with administrators',true,true]);
  const add=v=>{ P.q('#gfc-mail').value=v; P.q('#gfc-share [data-gfc-add]').click(); };
  add('Chair.Person@Example.org '); add('clerk@example.org'); add('not an email');
  c('two people added (lowercased), a wrong address refused in words', [P.qa('#gfc-share .gfc-person .gfc-em').map(txt),/Check the email address/.test(P.txt('#gfc-share .gfc-say'))], [['chair.person@example.org','clerk@example.org'],true]);
  add('clerk@example.org');
  c('…the same address twice, once', P.qa('#gfc-share .gfc-person').length, 2);
  P.q('#gfc-share [data-gfc-make]').click(); await until(()=>P.q('#gfc-link'));
  const put=S.calls.find(x=>x.b&&x.b.op==='put'&&!x.b.id);
  c('Make the link: the emails, the file, the registration', [put.b.emails,put.b.file.members.length,!!put.h['x-terrain-reg']], [['chair.person@example.org','clerk@example.org'],8,true]);
  c('one link to send himself, Copy link', [P.q('#gfc-link').value,txt(P.q('#gfc-share [data-gfc-copy]'))], ['https://terrain.church/#committee='+ID+'.'+RTOK,'Copy link']);
  c('each person\'s state: not opened yet', P.qa('#gfc-share .gfc-person .gfc-st').map(txt), ['Not opened yet','Not opened yet']);
  c('access ends after 120 days, "for this nominating season"', /Access ends .*2027.*for this nominating season/.test(P.txt('#gfc-share')), true);
  c('kept with the church on his device (the key, never shown)', [P.E('uChurch().committee.id'),P.E('uChurch().committee.key.length'),/k{43}/.test(P.txt('#gfc'))], [ID,43,false]);

  S.conf['chair.person@example.org']=AT;
  P.E(`GF_VIEW='committee'; gfRender();`); await until(()=>/Confirmed/.test(P.txt('#gfc-share .gfc-person .gfc-st')||''));
  c('opened again: who has confirmed, and when', P.qa('#gfc-share .gfc-person .gfc-st').map(txt), ['Confirmed 8 Dec 2026','Not opened yet']);
  c('…the file unchanged: not sent again', S.calls.filter(x=>x.b&&x.b.op==='put'&&x.b.id&&x.b.file).length, 0);

  P.qa('#gfc-share [data-gfc-rm]')[1].click(); await until(()=>P.qa('#gfc-share .gfc-person').length===1);
  const rm=S.calls.filter(x=>x.b&&x.b.op==='put'&&x.b.id&&x.b.emails).pop();
  c('Remove a person: the list sent at once without them', [rm.b.emails,P.qa('#gfc-share .gfc-person .gfc-em').map(txt)], [['chair.person@example.org'],['chair.person@example.org']]);

  P.E(`gfRosterAdd(__mk('Fay Sample','m9',['giving','admin','helps']),{pub:'PUBSAMPLE1',rid:'r-m9',ts:2});`);
  const n0=S.calls.length;
  P.E(`GF_VIEW='committee'; gfRender();`); await until(()=>S.calls.slice(n0).some(x=>x.b&&x.b.op==='put'&&x.b.file));
  c('a new result: the shared file updated by itself when the screen opens', S.calls.slice(n0).find(x=>x.b&&x.b.op==='put'&&x.b.file).b.file.members.length, 9);
  P.q('#gfc-share [data-gfc-update]').click(); await sleep(80);
  c('"Update the shared file" sends it again', S.calls.slice(n0).filter(x=>x.b&&x.b.op==='put'&&x.b.file).length, 2);
  P.q('#gfc-share [data-gfc-renew]').click(); await sleep(80);
  c('"Renew for 120 days"', [S.calls.some(x=>x.b&&x.b.renew===true),P.E('uChurch().committee.expires')], [true,AT+3600e3+120*864e5]);
  const stop=P.q('#gfc-share [data-gfc-stop]'); stop.click(); await sleep(30);
  c('Stop sharing asks first (two taps)', [S.calls.some(x=>x.b&&x.b.op==='stop'),/Tap again/.test(txt(P.q('#gfc-share [data-gfc-stop]')))], [false,true]);
  P.q('#gfc-share [data-gfc-stop]').click(); await until(()=>!P.q('#gfc-link'));
  c('…then the link ends at once, and is forgotten here', [S.calls.some(x=>x.b&&x.b.op==='stop'&&x.b.id===ID&&x.b.key===KEY),P.E('uChurch().committee==null'),!!P.q('#gfc-share #gfc-mail')], [true,true,true]);
  });

  await T.sec(async()=>{
  console.log('\n-- Spanish --');
  P.E(`LANG='es'; GF_VIEW='committee'; gfRender();`); await until(()=>P.q('#gfc-share #gfc-mail'));
  c('the page in Spanish', [P.txt('#gfc h2'),P.txt('#gfc .gfc-conf'),txt(P.q('#gfc [data-gfc-pdf]')),txt(P.q('#gfc [data-gfc-csv]')),P.txt('#gfc-share h3')],
    ['Archivo para la comisión de nombramientos','Este archivo contiene nombres y resultados: manténgalo con la comisión.','Descargar PDF','Descargar hoja de cálculo','Compartir con administradores']);
  P.E(`LANG='en'`);
  });

  await T.sec(async()=>{
  console.log('\n-- the administrator: registered first --');
  const url='https://terrain.church/#committee='+ID+'.'+RTOK;
  const A=mpage(url); const AS=cmServer(A.w,{file:F});
  await until(()=>A.E('typeof initAccess==="function"')); await sleep(300);
  c('not registered: the first page\'s registration, no file', [A.q('#gate')&&!A.q('#gate').hidden,!A.q('#cmv')||A.q('#cmv').hidden,AS.calls.filter(x=>x.b&&x.b.op==='open').length], [true,true,0]);
  c('…a line says why', /Register to open the file your pastor shared/.test(A.txt('#gate')), true);
  A.E(`regSave(${JSON.stringify(CHAIR)}); regEnter();`); await until(()=>A.q('#cmv')&&!A.q('#cmv').hidden&&/Confirm your email/.test(A.txt('#cmv')));
  c('registered: the file is not shown until the email is confirmed', [/Confirm your email/.test(A.txt('#cmv')),!!A.q('#cmv .gfc-file'),A.q('#hub').hidden], [true,false,true]);
  c('…its words', /shared this file with named people\. Sign in with the email your pastor named/.test(A.txt('#cmv')), true);
  const op=AS.calls.find(x=>x.b&&x.b.op==='open');
  c('asked with the registration, the link\'s id and token, no session yet', [!!op.h['x-terrain-reg'],op.b.id,op.b.rtok,!!op.h['x-terrain-session']], [true,ID,RTOK,false]);
  A.q('#cmv [data-cm-signin]').click(); await until(()=>A.q('#acct-sheet[open]'));
  c('"Confirm my email" opens Terrain\'s sign-in (Google, or a link by email)', [A.E('ACCT.view'),/Sign in with the email your pastor named/.test(A.txt('#acct-sheet')),!!A.q('#acct-sheet [data-acct-google]')], ['signin',true,true]);
  await A.E(`acctFromUser({getIdToken:async()=>'sample-id-token'})`);
  await until(()=>A.q('#cmv .gfc-file'));
  c('signed in with a listed email: the file, read-only', [!!A.q('#cmv .gfc-file'),A.qa('#cmv input:not([type=file]),#cmv textarea,#cmv [data-gfc-rm],#cmv [data-gfc-make]').length,A.q('#acct-sheet').hasAttribute('open')], [true,0,false]);
  c('…its head, its foot', [/Confidential: for the nominating committee/i.test(A.txt('#cmv')),/Sampleton SDA/.test(A.txt('#cmv h1')),A.txt('#cmv .cm-foot')], [true,true,'Confidential · for the nominating committee']);
  c('…Download PDF and Download spreadsheet', [txt(A.q('#cmv [data-cm-pdf]')),txt(A.q('#cmv [data-cm-csv]'))], ['Download PDF','Download spreadsheet']);
  c('…the members A to Z and the offices on the page', [A.qa('#cmv .gfc-m').length,A.qa('#cmv .gfc-off').length>0], [8,true]);
  const keys=Object.keys(A.w.localStorage), vals=keys.map(k=>A.w.localStorage.getItem(k)).join('|');
  c('nothing of the file kept on the phone (only Terrain\'s own session and registration)', [/Ana Sample|Maria Sample/.test(vals),keys.filter(k=>/committee/.test(k))], [false,[]]);
  A.E(`window.__dl=[]; download=(n,t,m)=>__dl.push({n,t,m});`); A.q('#cmv [data-cm-csv]').click(); await sleep(30);
  c('the spreadsheet downloads on the phone', [A.E('__dl.length'),/^Sampleton-SDA-nominating-committee-/.test(A.E('__dl[0].n'))], [1,true]);
  });

  await T.sec(async()=>{
  console.log('\n-- an email not on the list is refused --');
  const url='https://terrain.church/#committee='+ID+'.'+RTOK;
  const O=mpage(url,{store:{'terrain-reg':CHAIR,'terrain-session':SESS_OTHER,'terrain-plan':JSON.stringify({email:'someone.else@example.org',plan:{status:'none'},at:1})}}); const OS=cmServer(O.w,{file:F});
  await until(()=>O.q('#cmv')&&/named people only/.test(O.txt('#cmv')),6000);
  c('"This file is shared with named people only. Ask your pastor to add someone.else@example.org."', /This file is shared with named people only\. Ask your pastor to add someone\.else@example\.org\./.test(O.txt('#cmv')), true);
  c('…nothing of the file: no church, no names', [/Sampleton|Ana Sample/.test(O.txt('#cmv')),!!O.q('#cmv .gfc-file')], [false,false]);
  c('…"Use another email"', !!O.q('#cmv [data-cm-other]'), true);
  const G=mpage('https://terrain.church/#committee='+ID+'.'+'Q'.repeat(32),{store:{'terrain-reg':CHAIR,'terrain-session':SESS_OK}}); cmServer(G.w,{file:F});
  await until(()=>G.q('#cmv')&&/no longer shared/.test(G.txt('#cmv')),6000);
  c('a wrong or ended link: "This file is no longer shared."', /This file is no longer shared\./.test(G.txt('#cmv')), true);
  const NS=mpage('https://terrain.church/#committee='+ID+'.'+RTOK,{store:{'terrain-reg':CHAIR}}); cmServer(NS.w,{file:F,noFb:true});
  await until(()=>NS.q('#cmv')&&/Confirm your email/.test(NS.txt('#cmv')),6000);
  NS.q('#cmv [data-cm-signin]').click(); await until(()=>/not turned on yet/.test(NS.txt('#cmv')),4000);
  c('sign-in not set up: said plainly, ask the pastor', /Sign-in is not turned on yet\. Ask your pastor\./.test(NS.txt('#cmv')), true);
  });

  await T.sec(async()=>{
  console.log('\n-- the administrator, in Spanish --');
  const E=mpage('https://terrain.church/#committee='+ID+'.'+RTOK+'~es',{store:{'terrain-reg':CHAIR,'terrain-session':SESS_OK}}); cmServer(E.w,{file:F});
  await until(()=>E.q('#cmv .gfc-file'),6000);
  c('"Confidencial · para la comisión de nombramientos", Descargar PDF', [E.txt('#cmv .cm-foot'),txt(E.q('#cmv [data-cm-pdf]'))], ['Confidencial · para la comisión de nombramientos','Descargar PDF']);
  });

  await T.sec(async()=>{
  console.log('\n-- after a Combine (v10.83.1): each member once, in the file and in what is shared --');
  // v10.83.1 keeps a combined copy's results: its id in ch.was, its link in share.old (uBelongs). The pastor asked that people "won't be
  // lost anywhere" and that it "go into a very organized file": a member who took it through both links is one person in the file.
  const Q=page({store:{'terrain-reg':SAM}}); await ready(Q); const QS=cmServer(Q.w);
  Q.E(`(()=>{ const s=uStore(), K=uChurch(); K.name='Sampleton SDA'; K.address='1 Sample Road, Sampleton, PA'; K.share={pub:'PUBKEPT001',key:'k'.repeat(43)};
    const D=JSON.parse(JSON.stringify(K)); D.id='church-copy-1'; D.share={pub:'PUBCOPY001',key:'q'.repeat(43)}; s.churches[D.id]=D;
    const Z=JSON.parse(JSON.stringify(K)); Z.id='church-other-1'; Z.name='Otherton SDA'; Z.address='9 Other Lane, Otherton, PA'; Z.share={pub:'PUBOTHER01',key:'z'.repeat(43)}; s.churches[Z.id]=Z;
    uPersist();
    const mk=(n,mid,cid,strong,date)=>'TG1-'+btoa(unescape(encodeURIComponent(JSON.stringify({v:4,date,chars:GIFTS.map(g=>strong.includes(g.id)?'44444':'11111').join(''),
      heart:GF_HEART.map(()=>'1').join(''),minor:false,church:'Sampleton SDA',churchId:cid,name:n,memberId:mid,resources:{}})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
    const add=(n,mid,cid,pub,strong,date,obs)=>gfRosterAdd(mk(n,mid,cid,strong,date),{pub,rid:'r-'+mid+'-'+pub,ts:1,observers:obs||[]});
    add('Ana Twice','c1',D.id,'PUBCOPY001',['teach','shep','wisdom'],'2026-11-01');
    add('Ben Copy','c2',D.id,'PUBCOPY001',['admin','leader','faith'],'2026-11-02');
    add('Dee Legacy','c4',null,'PUBCOPY001',['helps','serve','giving'],'2026-11-03');
    add('Ana Twice','c1',K.id,'PUBKEPT001',['admin','leader','faith'],'2026-12-01');
    add('Cy Kept','c3',K.id,'PUBKEPT001',['evang','encour','faith'],'2026-12-02');
    // the same phone, for another church of his district (not combined): never this church's
    add('Ana Twice','c1',Z.id,'PUBOTHER01',['mercy','helps','serve'],'2026-12-05',[{name:'Obs One',ratings:{mercy:3},note:'',ts:1},{name:'Obs Two',ratings:{mercy:3},note:'',ts:2}]);
    return chCombine(K.id,D.id)?1:0; })()`);
  c('the copy combined into the church kept (v10.83.1)', Q.E(`JSON.stringify([!!uStore().churches['church-copy-1'],uChurch().was,(uChurch().share.old||[]).map(o=>o.pub)])`), JSON.stringify([false,['church-copy-1'],['PUBCOPY001']]));
  const F=Q.E(`JSON.stringify(gfcModel())`), M=JSON.parse(F);
  c('the file: four members, each once', [M.took,M.members.map(m=>m.n).join('|')], [4,'Ana Twice|Ben Copy|Cy Kept|Dee Legacy']);
  c('…the one who took it twice: the newest for this church (1 Dec), not the other church\'s (5 Dec), and no observers of that one',
    JSON.stringify(Q.E(`(()=>{ const r=gfcModel().members.find(m=>m.n==='Ana Twice'); return [r.dt,r.o||0]; })()`)), JSON.stringify(['2026-12-01',0]));
  c('…no office lists a name twice', M.offices.every(of=>new Set(of.p.map(x=>x.n)).size===of.p.length), true);
  const csv=Q.E(`gfcCSV(gfcModel())`);
  c('…the spreadsheet: a row a member, "Ana Twice" once', [csv.trim().split('\n').length,(csv.match(/"Ana Twice"/g)||[]).length], [5,1]);
  Q.E(`openTool('gifts'); GF_VIEW='committee'; gfRender();`); await until(()=>Q.q('#gfc-share #gfc-mail'));
  Q.q('#gfc-mail').value='chair.person@example.org'; Q.q('#gfc-share [data-gfc-add]').click();
  Q.q('#gfc-share [data-gfc-make]').click(); await until(()=>Q.q('#gfc-link'));
  c('what is shared: the same four, each once', QS.file&&QS.file.members.map(m=>m.n).join('|'), 'Ana Twice|Ben Copy|Cy Kept|Dee Legacy');
  });

  await T.sec(async()=>{
  console.log('\n-- Combine keeps one share link whole, and ends the other --');
  const Q=page({store:{'terrain-reg':SAM}}); await ready(Q); const QS=cmServer(Q.w);
  const k2='m'.repeat(43);
  Q.E(`(()=>{ const s=uStore(), K=uChurch(); K.name='Sampleton SDA'; K.address='1 Sample Road, Sampleton, PA';
    K.committee={id:'${ID}',key:'${KEY}',rtok:'${RTOK}',emails:['chair.person@example.org'],people:[{at:null}],at:1,expires:2,sig:'a'};
    const D=JSON.parse(JSON.stringify(K)); D.id='church-copy-2';
    D.committee={id:'MNPQRSTUVW',key:'${k2}',rtok:'S'.repeat(32),emails:['clerk.one@example.org','clerk.two@example.org'],people:[{at:5},{at:null}],at:3,expires:4,sig:'b'};
    s.churches[D.id]=D; uPersist(); return chCombine(K.id,D.id)?1:0; })()`);
  c('the kept church\'s link stays whole: its id, key and list, never mixed with the copy\'s',
    Q.E(`JSON.stringify((({id,key,emails,people})=>({id,key,emails,people}))(uChurch().committee))`),
    JSON.stringify({id:ID,key:KEY,emails:['chair.person@example.org'],people:[{at:null}]}));
  await until(()=>QS.calls.some(x=>x.b&&x.b.op==='stop'),3000).catch(()=>{});
  c('…the copy\'s link is ended on the server (no open link left that he cannot stop)', QS.calls.some(x=>x.b&&x.b.op==='stop'&&x.b.id==='MNPQRSTUVW'&&x.b.key===k2), true);
  const Q2=page({store:{'terrain-reg':SAM}}); await ready(Q2); cmServer(Q2.w);
  Q2.E(`(()=>{ const s=uStore(), K=uChurch(); K.name='Sampleton SDA'; const D=JSON.parse(JSON.stringify(K)); D.id='church-copy-3';
    D.committee={id:'${ID}',key:'${KEY}',rtok:'${RTOK}',emails:['chair.person@example.org'],people:[{at:null}],at:1,expires:2,sig:'a'};
    s.churches[D.id]=D; uPersist(); return chCombine(K.id,D.id)?1:0; })()`);
  c('only the copy had a link: the church kept takes it whole', Q2.E(`uChurch().committee&&uChurch().committee.id+'/'+uChurch().committee.emails.join(',')`), ID+'/chair.person@example.org');
  });

  await T.sec(async()=>{
  console.log('\n-- Load a copy after a Combine --');
  const Q=page({store:{'terrain-reg':SAM}}); await ready(Q);
  const r=Q.E(`(()=>{ const s=uStore(), K=uChurch(); K.name='Sampleton SDA'; K.address='1 Sample Road, Sampleton, PA'; K.share={pub:'PUBKEPT001',key:'k'.repeat(43)}; K.was=['church-copy-1']; uPersist();
    const D={id:'church-copy-1',name:'Sampleton SDA',address:'1 Sample Road, Sampleton, PA',share:{pub:'PUBCOPY001',key:'q'.repeat(43),old:[{pub:'PUBOLDER01',key:null,closed:1}]}};
    const K2={id:K.id,name:'Sampleton SDA',share:{pub:'PUBKEPT001',key:'k'.repeat(43)},was:['church-gone-9']};
    const out=gfCopyMerge({type:'terrain-churches',version:1,at:1,store:{active:K.id,churches:{[D.id]:D,[K.id]:K2}},roster:[]});
    const k=uChurch(); return JSON.stringify([!!out,Object.keys(uStore().churches).length,!!uStore().churches['church-copy-1'],(k.share.old||[]).map(o=>o.pub).sort(),(k.was||[]).slice().sort()]); })()`);
  c('a church combined here is not brought back by an older copy; its links join the church kept, and "was" is joined',
    r, JSON.stringify([true,1,false,['PUBCOPY001','PUBOLDER01'],['church-copy-1','church-gone-9']]));
  });

  console.log('\n-- the privacy policy says it --');
  { const PV=fs.readFileSync(path.join(ROOT,'privacy.html'),'utf8');
    c('the file, who opens it, how long it is kept, a result waiting on the phone, Save a copy (English and Spanish)',
      [/<h3>The nominating committee’s file<\/h3>/.test(PV),/<h3>El archivo para la comisión de nombramientos<\/h3>/.test(PV),
       /A shared nominating committee file<\/td><td>Until the pastor stops sharing it, or 120 days/.test(PV),
       /Un archivo de la comisión de nombramientos compartido<\/td><td>Hasta que el pastor deje de compartirlo, o 120 días/.test(PV),
       /it waits on the member’s phone and is sent by itself/.test(PV),/espera en el teléfono del miembro y se envía por sí solo/.test(PV),
       /“Save a copy” in Spiritual Gifts/.test(PV),/“Guardar una copia”, en Dones espirituales/.test(PV)],
      [true,true,true,true,true,true,true,true]); }

  T.done();
})();
