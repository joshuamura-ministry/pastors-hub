// v10.95.0 · each church's own history, in Churches nearby, and a question to ask in Local history. The pastor (19 Dec 2026): "especially you know when it comes to
// churches maybe in the Church's section will be where you know the history of that church as much as possible will be written or revealed"; "any like historical
// event … that could impact the way people act or even something that can spark conversation". The server's own checks are in church-history-function.test.mjs.
// Every church here is MADE UP; nothing reaches the internet. Written failing-first on v10.94.0.
const fs=require('fs'), path=require('path');
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const ADDR="D.geo={...D.geo,matched:'118 Bristol Rd, Warminster, PA, 18974',coords:{x:-75.0996,y:40.2048}}";
const CH={lat:40.2048,lon:-75.0996};
const LIST=[['Sampleton Seventh-day Adventist Church','adventist',0,.01,'118 Bristol Rd, Sampleton'],['Grace Sample Baptist Church','baptist',40,.4,'12 Sample Street, Sampleton'],['First Sample Baptist Church','baptist',95,.9],['Grace Sample Baptist Church','baptist',180,1.2,'900 Other Road, Sampleton'],
  ['St. James Sample Church','christian-other',60,.3],['Unnamed place of worship','christian-other',340,1.65]];
const put=P=>P.E(`(()=>{ const c=${JSON.stringify(CH)}, F=k=>{ const d=DENOM_FAMILIES.find(x=>x.k===k); return d?{k:d.k,label:d.label,ours:!!d.ours}:{k,label:'Christian, denomination not recorded',ours:false}; };
  CONGS_REQ={c}; CONGS=${JSON.stringify(LIST)}.map(([name,k,deg,mi,addr])=>{ const t=deg*Math.PI/180; return {name,fam:F(k),lat:c.lat+mi*Math.cos(t)/69,lon:c.lon+mi*Math.sin(t)/(69*Math.cos(c.lat*Math.PI/180)),dist:mi,...(addr?{addr}:{})}; }).sort((x,y)=>x.dist-y.dist);
  CONGS_STATE='ready'; CONGS_SRC='osm'; drawCongregations(); })()`);
const U=u=>[{url:u,host:'x'}];
const STORY={began:'1746',story:'Eleven farming families began it in a barn, because the nearest church was a day away.',src:U('https://www.gracesample.example.org/our-history'),
  events:[{year:'1918',y:1918,title:'A hospital in the hall',what:'The hall held beds for the town during the influenza.',src:U('https://samplehistory.example.org/a')},{year:'1841',y:1841,title:'The stone meetinghouse',what:'The members raised the walls themselves.',src:U('https://samplehistory.example.org/b')},
    {year:'1850',y:1850,title:'A link that is not https',what:'This one must not be shown at all.',src:U('http://insecure.example.org')},{year:'1851',y:1851,title:'<img src=x onerror=alert(1)>',what:'This one must not be shown at all.',src:U('https://samplehistory.example.org/c')}],
  ask:['What story does the church love to tell about its beginning?','Not a question']};
const J202={status:202,json:{ok:true,job:'J'.repeat(22),key:'K'.repeat(43)}}, DONE={status:200,json:{ok:true,status:'done',made:'2026-12-19',church:STORY}}, RUN={status:200,json:{ok:true,status:'running'}};
function fake(P,plan){ const orig=P.w.fetch; P.calls=[];
  P.w.fetch=async(u,o)=>{ u=String(u); if(/wikipedia/.test(u)) return {ok:false,status:429,json:async()=>({})};
    if(/\/functions\/advise$/.test(u)){ if(!o||!o.method||o.method==='GET') return {ok:true,status:200,json:async()=>({enabled:true,history:plan.on!==false})};
      const b=JSON.parse(o.body); P.calls.push({b,h:o.headers||{}}); if(b.mode!=='church-history'&&b.mode!=='history-status') return {ok:false,status:401,json:async()=>({ok:false,code:'locked'})};
      const r=b.mode==='history-status'?plan.status(b):plan.ask(b); return {ok:r.status<300,status:r.status,json:async()=>JSON.parse(JSON.stringify(r.json))}; }
    return orig(u,o); }; }
const asked=P=>P.calls.filter(x=>x.b.mode==='church-history');
async function up(o,plan){ const P=page({needs:'file',...o}); await ready(P); fake(P,plan); P.E("typeof CHH==='object'&&(CHH.poll=20)"); survey(P,{mod:ADDR}); await sleep(150); put(P); await sleep(30); return P; }
const tab=async(P,k)=>{ const d=P.q(`#congslot [data-cg="${k}"]`); if(!d.open){ d.open=true; await sleep(20); } return d; };
const open=async(P,k,n)=>{ const d=await tab(P,k), b=[...d.querySelectorAll('.cg-go')][n]; if(b.getAttribute('aria-expanded')!=='true') b.click(); await sleep(20); };
const box=P=>P.q('#congslot .cg-mini .chh'), txt=P=>box(P)?box(P).textContent.replace(/\s+/g,' ').trim():'(none)', btn=P=>box(P)&&box(P).querySelector('button');
const KEY={'terrain-ai-pass':'open-sesame'};

(async()=>{ await T.sec(async()=>{
  console.log('\n-- a church tapped: its map, and a button for its history; nothing asked yet --');
  let go=false; const P=await up({store:KEY},{ask:()=>J202,status:()=>go?DONE:RUN});
  c('the section says a church has its history', /Tap a church to see where it is from yours, and its history\./.test(P.txt('#congslot')), true);
  await open(P,'baptist',0);
  c('the map, its line, then the button', [!!P.q('#congslot .cg-mini .mapbox'),/Grace Sample Baptist Church/.test(P.txt('#congslot .cg-mini .cg-cap')),txt(P),asked(P).length], [true,true,'History of this church',0]);
  btn(P).click(); await until(()=>asked(P).length===1);
  const q=asked(P)[0];
  c('asked with that church’s public name, tradition and address, and the place’s names only', [Object.keys(q.b).sort(),q.b.church,q.b.place,q.h['x-terrain-pass']], [['church','device','fresh','lang','mode','place'],{name:'Grace Sample Baptist Church',trad:'Baptist',addr:'12 Sample Street, Sampleton'},{town:'Warminster Township',county:'Bucks County',state:'PA'},'open-sesame']);
  c('while it looks: said in plain words', txt(P), 'Looking for its history… a minute or two. You can keep reading.');
  await open(P,'baptist',1);
  c('another church opened meanwhile has its own button', txt(P), 'History of this church');
  go=true; await until(()=>P.E("Object.values(CHH.st).join()")==='done'); await sleep(40);
  c('and the first one’s story does not land in it', txt(P), 'History of this church');
  await open(P,'baptist',0);
  c('back at the first: its story is there, nothing asked again', [P.q('#congslot .chh h4').textContent,/Eleven farming families/.test(txt(P)),asked(P).length], ['Its story, since 1746',true,1]);
  c('what took place, by year; what no safe page says is left out', P.qa('#congslot .chh-ev').map(e=>[e.querySelector('.hy-y').textContent,e.querySelector('h5').textContent]), [['1841','The stone meetinghouse'],['1918','A hospital in the hall']]);
  c('each with its page, opened apart', P.qa('#congslot .chh a').map(a=>[a.textContent,a.target,a.rel].join(' ')), ['gracesample.example.org _blank noopener noreferrer','samplehistory.example.org _blank noopener noreferrer','samplehistory.example.org _blank noopener noreferrer']);
  c('a question to ask its pastor; what is not a question is left out', P.q('#congslot .chh .hy-ask').textContent, 'To ask its pastor or a longtime memberWhat story does the church love to tell about its beginning?');
  c('the day it was gathered, and to open the page before quoting; words stay words; never "AI"', [/Gathered 19 Dec 2026 from the pages linked\. Open the page before you quote a date\./.test(txt(P)),P.qa('#congslot .chh img').length,/insecure|\bAI\b|Claude/.test(box(P).innerHTML)], [true,0,false]);
  await open(P,'baptist',2); c('another church of the same name, at another address, is another church', [txt(P),asked(P).length], ['History of this church',1]); await open(P,'baptist',0);
  P.E('drawCongregations()'); await sleep(60);
  c('the section drawn again: still there, nothing asked', [/Eleven farming families/.test(txt(P)),asked(P).length], [true,1]);
  btn(P).click(); await until(()=>asked(P).length===2);
  c('Look again asks anew, the story staying meanwhile', [asked(P)[1].b.fresh,/Eleven farming families/.test(txt(P))], [true,true]);
  await until(()=>!/Looking again/.test(txt(P)));

  console.log('\n-- his own church, and one with no name --');
  await open(P,'adventist',0); btn(P).click(); await until(()=>asked(P).length===3);
  c('his own: its name and tradition, never its address', asked(P)[2].b.church, {name:'Sampleton Seventh-day Adventist Church',trad:'Seventh-day Adventist'});
  await until(()=>/To ask a longtime member/.test(txt(P))); c('and the question is for a longtime member', /To ask a longtime member/.test(txt(P)), true);
  await open(P,'christian-other',0); btn(P).click(); await until(()=>asked(P).length===4);
  c('a tradition not recorded is not guessed', asked(P)[3].b.church, {name:'St. James Sample Church'});
  await open(P,'christian-other',1); c('a place whose name is not recorded has no button', txt(P), '');
  const kept=P.w.localStorage.getItem('terrain-church-history-v1'); c('no page errors', P.errs, []); P.w.close();

  console.log('\n-- the next visit; a device that is not unlocked --');
  { const Q=await up({store:{'terrain-church-history-v1':kept}},{ask:()=>J202,status:()=>DONE}); await open(Q,'baptist',0);
    c('kept on the device: there as soon as the church opens, nothing asked, no Look again', [/Eleven farming families/.test(txt(Q)),asked(Q).length,!!btn(Q)], [true,0,false]); Q.w.close(); }
  { const Q=await up({},{ask:()=>({status:200,json:{ok:true,cached:true,made:'2026-12-19',church:STORY}}),status:()=>DONE}); await open(Q,'baptist',0); btn(Q).click(); await until(()=>/Eleven/.test(txt(Q)));
    c('one already gathered is given to every registered pastor', /Eleven farming families/.test(txt(Q)), true); Q.w.close(); }
  { const Q=await up({},{ask:()=>({status:401,json:{ok:false,code:'locked'}}),status:()=>DONE}); await open(Q,'baptist',0); btn(Q).click(); await until(()=>/not been gathered/.test(txt(Q)));
    c('one not gathered yet: said kindly, never "locked"', txt(Q), 'Its history has not been gathered yet. Its pastor or a longtime member may love to tell it.'); Q.w.close(); }

  console.log('\n-- nothing found, a fault, the day’s limit --');
  { let n=0; const Q=await up({store:KEY},{ask:()=>J202,status:()=>({status:200,json:{ok:true,status:'done',made:'2026-12-19',none:true}})}); await open(Q,'baptist',0); btn(Q).click(); await until(()=>/No page was found/.test(txt(Q)));
    c('nothing found is said, never filled in', txt(Q), 'No page was found that tells its history. Its pastor or a longtime member may love to tell it. Look again'); Q.w.close(); }
  { let n=0; const Q=await up({store:KEY},{ask:()=>(++n,J202),status:()=>n>1?DONE:{status:200,json:{ok:true,status:'failed',code:'no-result'}}}); await open(Q,'baptist',0); btn(Q).click(); await until(()=>/could not be gathered/.test(txt(Q)));
    c('a fault: one line and Try again', btn(Q).textContent, 'Try again'); btn(Q).click(); await until(()=>/Eleven/.test(txt(Q))); c('and it can be tried again', /Eleven farming families/.test(txt(Q)), true); Q.w.close(); }
  { const Q=await up({store:KEY},{ask:()=>({status:429,json:{ok:false,code:'limit-device'}}),status:()=>DONE}); await open(Q,'baptist',0); btn(Q).click(); await until(()=>/for today/.test(txt(Q)));
    c('the day’s limit: said, with no button to press in vain', [txt(Q),!!btn(Q)], ['That is all the church histories for today. Tomorrow brings more.',false]); Q.w.close(); }

  console.log('\n-- Spanish --');
  { const Q=await up({lang:'es',store:KEY},{ask:()=>J202,status:()=>DONE}); await open(Q,'baptist',0); c('the button in Spanish', txt(Q), 'Historia de esta iglesia'); btn(Q).click(); await until(()=>/Eleven/.test(txt(Q)));
    c('asked in Spanish; its headings in Spanish', [asked(Q)[0].b.lang,Q.q('#congslot .chh h4').textContent,/Para preguntarle a su pastor/.test(txt(Q))], ['es','Su historia, desde 1746',true]); c('no page errors', Q.errs, []); Q.w.close(); }

  console.log('\n-- Local history: a question to start a conversation; the address kept with a church --');
  { const Q=await up({store:KEY},{ask:()=>J202,status:()=>DONE}); const it=(y,ask)=>({kind:'work',year:String(y),y,title:'The base in '+y,what:'The base tested aircraft here.',left:'The runway is a park today.',where:'Sampleton',ask,src:U('https://samplehistory.example.org/a')});
    Q.E(`HY.rec={made:'2026-12-19',items:hyClean(${JSON.stringify([it(1944,'Did anyone in your family work at the base?'),it(1996,'Tell them about the base.'),it(1997)])})}; hyPaint();`);
    c('shown under the one that has it; what is not a question is left out; an older history without one still stands', Q.qa('#hy-body [data-hy="work"] li').map(li=>(li.querySelector('.hy-ask')||{textContent:''}).textContent), ['To start a conversationDid anyone in your family work at the base?','','']);
    Q.E(`congKeep(${JSON.stringify(CH)},CONGS,'osm')`); c('a church’s public address is kept with it', Q.J(`congKept(${JSON.stringify(CH)}).list.map(x=>x.addr||'')`), ['118 Bristol Rd, Sampleton','','12 Sample Street, Sampleton','','900 Other Road, Sampleton','']); Q.w.close(); }
  { const Q=await up({store:KEY},{ask:()=>J202,status:()=>DONE});
    const two=[...U('https://www.gracesample.example.org/a'),...U('https://samplehistory.example.org/b'),...U('https://gracesample.example.org/c')];
    c('two pages of one site are told apart, here and in Local history', [Q.E(`(()=>{const d=document.createElement('div'); d.innerHTML=chhSrc(chhPages(${JSON.stringify(two)})); return d.textContent})()`),
      Q.E(`HY.rec={made:'2026-12-19',items:hyClean(${JSON.stringify([{kind:'work',year:'1944',y:1944,title:'The base opens',what:'The base tested aircraft here.',src:two}])})}; hyPaint(); document.querySelector('#hy-body [data-hy="work"] .hy-src').textContent`)],
      Array(2).fill('gracesample.example.org · samplehistory.example.org · gracesample.example.org, page 2')); Q.w.close(); }
  c('the button stands out: the accent colour, over the plain button’s own rule', /\.chh \.btn\.chh-go\{[^}]*color:var\(--acc\)/.test(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')), true);
  const PV=fs.readFileSync(path.join(__dirname,'..','privacy.html'),'utf8');
  c('the privacy policy says what is sent for a church, and how long it is kept, in both languages', [/when you tap for it, it is sent that church’s public name and tradition, its public address \(never your own church’s address\)/,/a church’s history one year/,/nunca la de su propia iglesia/,/la de una iglesia, un año/].map(r=>r.test(PV)), [true,true,true,true]);
}); T.done(); })();
