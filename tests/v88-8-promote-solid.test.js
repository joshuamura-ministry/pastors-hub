// v10.88.8 · Promote, checked from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every single tool
// in this app and make sure everything is solid". The eighth and last of the tools. Each check below was seen wrong on v10.88.7 first
// (Terrain-work/v111/logs/ff-v88-8.log). Every name, address and event here is MADE UP; nothing is painted and nothing leaves the test.
process.env.TZ='America/New_York';
const {pmPage,openPromote,fill,fire,EV,sleep,until,checker}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const ALL={'x-free':true,'x-child':true,'x-food':true,'x-park':true,'x-wheel':true,'x-interp':true};

(async()=>{
const P=await pmPage({});
P.E(`PRM.now='2026-12-08T10:00:00'`);
await openPromote(P,{...EV});
const say=ids=>Object.fromEntries(P.J('pmScripts(pmCur(),pmPlan(pmCur())).map(s=>[s.id,pmScriptText(s)])').filter(([k])=>!ids||ids.includes(k)));
const css=[...P.w.document.querySelectorAll('style')].map(x=>x.textContent).join('\n');

console.log('\n-- the town and the street, however the address is written --');
await T.sec(()=>{
  const A=['10 SAMPLE RD, SAMPLETON, PA, 18974','10 Sample Road, Sampleton, PA 18974','10 Sample Rd, Sampleton, PA 18974, USA','10 Sample Rd Sampleton PA 18974-4422','Suite 4, 10 Sample Road, Sampleton, PA 18974'];
  c('the town', A.map(a=>P.J(`pmTown(${JSON.stringify(a)}).toLowerCase()`)), A.map((a,i)=>i===3?P.J(`pmTown(${JSON.stringify(a)}).toLowerCase()`):'sampleton'));
  c('never the state or the ZIP as the town', A.every(a=>!/^(pa|usa|\d+|pa \d+)$/i.test(P.J(`pmTown(${JSON.stringify(a)})`))), true);
  c('a saint’s town keeps its point', P.J(`pmTown('123 Main St, St. Louis, MO, 63101')`), 'St. Louis');
  c('the Census’s capitals are written as people write them', P.J(`pmNiceAddr('10 SAMPLE RD, SAMPLETON, PA, 18974')`), '10 Sample Rd, Sampleton, PA 18974');
});

console.log('\n-- several days or nights are said everywhere --');
await T.sec(async()=>{
  await fill(P,{d:'2027-02-26',d2:'2027-03-06'});
  c('a last day can be typed', !!P.q('#pmp [name="d2"]'), true);
  c('on the pieces, both days', P.J('pmE(pmCur()).day'), 'FEBRUARY 26 – MARCH 6');
  const S=say(['fbfirst','pulpit','news','gbp']);
  c('the first post starts it and says when it ends', [/Starting Friday, February 26/.test(S.fbfirst),/runs through Saturday, March 6/.test(S.fbfirst)], [true,true]);
  c('from the front', /Starting Friday, February 26th/.test(S.pulpit)&&/runs through Saturday, March 6th/.test(S.pulpit), true);
  c('Google’s listing has its end', /End: Saturday, March 6/.test(S.gbp), true);
  P.E(`PRM.now='2027-03-02T10:00:00'; pmDraw()`);
  c('while it runs, the list says so', /Under way, through March 6/.test(P.q('#pm-s2').textContent), true);
  P.E(`PRM.now='2026-12-08T10:00:00'`); await fill(P,{d:'2027-01-24',d2:''});
  c('one day stays one day', P.J('pmE(pmCur()).day'), 'SUNDAY, JANUARY 24');
});

console.log('\n-- the words read as a person would say them --');
await T.sec(async()=>{
  await fill(P,{'x-free':false});
  const S=Object.values(say()).join('\n');
  c('"an event", never "a event"', /\ba (evening|event|afternoon|hour)\b/i.test(S), false);
  c('no doubled period or comma', /[^.]\.\.(?!\.)|,,|\.,/.test(S.replace(/[ap]\.m\.,|\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\.,/g,'')), false);
  c('a speaker with a title under the name is closed with a comma', /Christian counselor, will/.test(say(['fbfirst']).fbfirst), true);
  await fill(P,{'x-free':true,what:'Two warm evenings for tired parents'});
  c('a sentence typed without its period gets one', /Two warm evenings for tired parents\./.test(say(['fbevent']).fbevent), true);
  await fill(P,{what:'Are you tired?'});
  c('a question keeps its mark', /Are you tired\?(?!\.)/.test(say(['fbevent']).fbevent), true);
  await fill(P,{what:'',d:'2027-05-16'});
  c('May has no point', /Sun\., May 16,/.test(say(['cal']).cal), true);
  await fill(P,{d:'2027-09-12'});
  c('September as newspapers write it', /Sun\., Sept\. 12,/.test(say(['cal']).cal), true);
  await fill(P,{d:'2027-01-24',place:'',addr:''});
  const N=say(['fbevent','txtremind','cal','fbtoday']);
  c('no place typed: [the place], as [the date]', Object.values(N).every(t=>/\[the place\]/.test(t)), true);
  await fill(P,{place:EV.place,addr:EV.addr,phone:''});
  c('no phone: the note asks for one, and does not say the scripts give it', [/Add the phone/.test(P.J('pmQrNote(pmCur())')),/give the phone/.test(P.J('pmQrNote(pmCur())'))], [true,false]);
  await fill(P,{phone:EV.phone});
});

console.log('\n-- nothing typed is lost; nothing empty piles up --');
await T.sec(async()=>{
  const i=P.q('#pmp input[name="t"]'); i.value='Typed just now'; fire(P,i,'input'); P.w.dispatchEvent(new P.w.Event('pagehide'));
  c('the last words typed are kept when the page closes at once', Object.keys(P.w.localStorage).some(k=>(P.w.localStorage.getItem(k)||'').includes('Typed just now')), true);
  const n0=P.J('pmStore().events.length');
  for(let k=0;k<22;k++){ const b=P.q('[data-pm-new]'); if(b) b.click(); }
  c('+ New event tapped again and again: one empty event', P.J('pmStore().events.length'), n0+1);
  c('and the button stays', !!P.q('[data-pm-new]'), true);
  P.E(`pmStore().cur=pmStore().events.find(e=>e.t==='Typed just now').id; pmPersist(); pmDraw()`);
  const keep=P.J(`(async()=>{ const e=pmCur(); e.paints={flyer:{t:'x'}}; const g=window.dirPhotoGet; window.dirPhotoGet=async()=>{ throw new Error('busy'); }; try{ await pmImgLoad(e); }catch(_){} window.dirPhotoGet=g; window.__pk=Object.keys(e.paints); e.paints={}; return 1; })()`);
  await sleep(120);
  c('a passing fault in the device’s store does not throw a painting away', P.J('window.__pk'), ['flyer']);
  const q=P.q('#pmp [data-pm-kind]:not([aria-pressed="true"])')||P.q('#pmp .pm-kinds button:not(.on)'); q.focus(); q.click(); await sleep(60);
  c('after a tap redraws the page, the cursor keeps its place', P.w.document.activeElement!==P.w.document.body&&P.q('#pmp').contains(P.w.document.activeElement), true);
});

console.log('\n-- changed in the Calendar, changed here --');
await T.sec(async()=>{
  const cal=o=>P.E(`pmFromCal(${JSON.stringify({ev:{id:'made-up-1'},...o})})`);
  cal({t:'Hope Week',d:'2027-02-05',e:'2027-02-13',tm:'19:00',w:'Fellowship Hall'});
  c('several days come across', P.J('[pmCur().d,pmCur().d2]'), ['2027-02-05','2027-02-13']);
  cal({t:'Hope and Healing Week',d:'2027-02-05',tm:'19:30',w:'Town Hall'});
  c('renamed and moved there: the same event, renamed and moved here', P.J('[pmCur().t,pmCur().place,pmCur().tm,pmCur().d2,pmStore().events.filter(e=>e.key==="cal:made-up-1").length]'), ['Hope and Healing Week','Town Hall','19:30','',1]);
  await fill(P,{t:'Find Rest'});
  cal({t:'Hope Week again',d:'2027-02-06',tm:'19:30',w:'Town Hall'});
  c('his own words here are never written over', P.J('[pmCur().t,pmCur().d]'), ['Find Rest','2027-02-06']);
});

console.log('\n-- the printed pieces: all of it there, and readable --');
await T.sec(async()=>{
  const PLACE='Greater Sampleton Spanish and English Seventh-day Adventist Church Fellowship Hall', LINE='family counselor and the director of a regional center for parents';
  await fill(P,{...EV,...ALL,place:PLACE,spkLine:LINE,sub:'Four Evenings of Practical Help for Parents, Couples and Grandparents',verse:'Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me.',vref:'Matthew 11:28, 29'});
  // each line as it stands on the paper: a spaced line is drawn letter by letter, so letters on one baseline are one line
  const texts=(id,si,look)=>P.J(`(()=>{ const e=pmCur(); e.look='${look}'; const g=pmPageSVG(PM_PIECES.find(x=>x.id==='${id}'),e,'bleed',${si}); const d=new DOMParser().parseFromString(g.svg||g,'image/svg+xml'); const L=[]; let k='';
    for(const t of d.querySelectorAll('text')){ const w=t.textContent.trim(), z=+(t.getAttribute('font-size')||0), q=[...w].length===1?t.getAttribute('y')+'|'+z:''; if(q&&q===k) L[L.length-1][0]+=w; else L.push([w,z]); k=q; } return L; })()`);
  const flat=t=>t.map(x=>x[0]).join('').replace(/\s+/g,'');
  for(const look of ['night','fresh']){
    const F=texts('flyer',0,look), all=flat(F), X=['FREE','CHILDCARE','REFRESHMENTS','PARKING','WHEELCHAIR','SPANISH'];
    const rows=F.filter(x=>!/Sampleton/.test(x[0])).map(x=>x[0].toUpperCase().replace(/\s/g,'').split('·').filter(f=>X.some(k=>f.includes(k)))).filter(a=>a.length);
    c(look+': six things offered, all six there', X.filter(k=>!all.toUpperCase().includes(k)), []);
    c(look+': two or three on a line, none alone', [rows.flat().length,rows.every(a=>a.length>=2)], [6,true]);
    c(look+': the whole of a long church name', all.includes(PLACE.replace(/\s/g,'')), true);
    c(look+': the whole of the speaker’s line', all.includes(LINE.replace(/\s/g,'')), true);
    const ad=F.find(x=>/10 Sample Road/.test(x[0])), sp=F.find(x=>/Miriam Hale/.test(x[0]));
    c(look+': a long name does not shrink the address and the speaker (10 points or more)', [ad,sp].map(x=>!!x&&x[1]>=10), [true,true]);
    c(look+': the reference stays in one piece', F.some(x=>/Matthew\s?11:28,\s?29/i.test(x[0])), true);
  }
  c('the dark screen: Promote’s small grey captions are the readable grey the other tools use', /:root\[data-theme="dark"\] #pmp\{--ink3:#8A95A3\}/.test(require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8')), true);
  // on paper nothing under 7 points (the Post Office's own box apart), and in the picture look a long title stands clear of the date
  const CASE={plain:{t:'Finding Peace',sub:'An Evening of Hope for Anxious Times',d:'2027-01-24',d2:'',place:'Sampleton SDA Church',addr:'10 Sample Road, Sampleton, PA 18974',spkLine:'Christian counselor',verse:'Peace I leave with you, my peace I give unto you',vref:'John 14:27',x:{free:true,child:true}},
    full:{t:'Parenting with Grace and Courage',sub:'Four Evenings of Practical Help for Parents, Couples and Grandparents',d:'2027-02-26',d2:'2027-03-06',place:PLACE,addr:'1010 Sample Mill Road, Building 4, Sampleton, PA 18974',spkLine:'family counselor and the director of a regional center for parents',verse:'Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me.',vref:'Matthew 11:28, 29',x:{free:true,child:true,food:true,park:true,wheel:true,interp:true}}};
  P.E(`window.__cur=JSON.stringify(pmCur()); window.__st=pmPaintState; window.__of=pmPaintOf; pmPaintState=()=>'ok'; pmPaintOf=()=>({url:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',w:1600,h:2400,words:false});`);
  const SIDES=P.J(`PM_PIECES.flatMap(p=>p.sides.map((x,i)=>[p.id,i]))`), POST=/^(PRSRT STD|ECRWSS|U\.S\. POSTAGE|PAID|EDDM RETAIL)$/;
  for(const k of ['plain','full']){ P.E(`Object.assign(pmCur(),${JSON.stringify(CASE[k])})`);
    for(const look of ['night','fresh','pic']) c(`${look}, ${k}: no line under 7 points on any piece`, SIDES.flatMap(([id,i])=>texts(id,i,look).filter(x=>x[1]<6.95&&!POST.test(x[0])).map(x=>id+i+' '+x[1].toFixed(1)+' '+x[0].slice(0,30))), []); }
  const low=id=>P.J(`(()=>{ const e=pmCur(); e.look='pic'; PRM.boxes=[]; pmPageSVG(PM_PIECES.find(x=>x.id==='${id}'),e,'trim',0); const B=PRM.boxes; PRM.boxes=null; const D=B.find(b=>/26 – M/i.test(b.text)), T=B.filter(b=>/COURAGE|Grandparents/.test(b.text)); return [!!D,T.length>0,T.every(b=>b.y1<=D.y0+1)]; })()`);
  for(const id of ['flyer','poster','eddm','door','invite']) c(`picture look, ${id}: a long title and its line end above the date`, low(id), [true,true,true]);
  c('picture look: the poster’s details are larger than the flyer’s', ((a,b)=>a>b*1.3)(...['poster','flyer'].map(id=>texts(id,0,'pic').find(x=>/1010 Sample/.test(x[0]))[1])), true);
  P.E(`pmPaintState=window.__st; pmPaintOf=window.__of; (()=>{ const e=pmCur(); for(const k in e) delete e[k]; Object.assign(e,JSON.parse(window.__cur)); })()`);
  const M=texts('eddm',1,'night'), vs=M.filter(x=>/labour|yoke|learn of me/.test(x[0]));
  c('the mail side: the long verse on two lines or three, large enough to read', [vs.length>=2,vs.every(x=>x[1]>=7)], [true,true]);
  const boxes=(id,si)=>P.J(`(()=>{ PRM.boxes=[]; pmPageSVG(PM_PIECES.find(x=>x.id==='${id}'),pmCur(),'bleed',${si}); const b=PRM.boxes; PRM.boxes=null; return b.length; })()`);
  c('the pieces still say where each word stands', boxes('eddm',1)>5, true);
  P.E(`pmCur().look='pic'`);
});

console.log('\n-- on a phone --');
await T.sec(()=>{
  c('a long web address cannot push a script past the screen', /\.pm-scg\{[^}]*grid-template-columns:minmax\(0,1fr\)/.test(css)&&/\.pm-sc li[^{]*\{overflow-wrap:anywhere\}/.test(css), true);
  c('a link from the dated list lands below the header', /#pmp \.pm-pc,#pmp \.pm-sc\{scroll-margin-top:calc\(var\(--topH/.test(css), true);
  c('what is done can still be read', /\.pm-done \.pm-tt\{[^}]*var\(--ink2\)/.test(css), true);
});

console.log('\n-- the version --');
await T.sec(()=>{
  const HTML=require('./v45-helpers.js').HTML;
  const v=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
  c('the six stamps agree', [v.length,new Set(v).size], [6,1]);
  c('no page errors', P.errs, []);
});
T.done(); })();
