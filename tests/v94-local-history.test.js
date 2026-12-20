// v10.94.0 — Local history. The pastor (19 Dec 2026): "I'd like to add a section about the history of that specific area if there's any
// specific history war history, you know, signing history, you know, Adventist history in in those areas … things that took place in that
// area that have affected the community that would be awesome if you could do that a new section"; and of the churches the same day, "all I
// have to do is just have closed tabs". The server's own checks are in history-function.test.mjs. Written failing-first on v10.93.0.
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const ADDR="D.geo={...D.geo,matched:'118 Bristol Rd, Warminster, PA, 18974',coords:{x:-75.1012,y:40.2048}}";
const it=(o)=>({kind:'war',year:'1778',y:1778,title:'A battle at the tavern',what:'The militia camped here was surprised at dawn.',left:'A monument stands in the town.',where:'Sampleton',near:'town',src:[{url:'https://www.hmdb.org/m.asp?m=1',host:'hmdb.org'}],...o});
const ITEMS=[it({}),it({kind:'adventist',year:'1926',y:1926,title:'The first Adventist church here',left:null}),it({year:'1777',y:1777,title:'An encampment by the creek'}),
  it({kind:'work',year:'1944 to 1996',y:1944,title:'The Navy’s research base'}),it({kind:'signing',year:'1737',y:1737,title:'A land purchase'}),
  it({title:'A link that is not https',src:[{url:'http://insecure.example.org',host:'x'}]}),it({title:'A kind not known',kind:'politics'}),it({title:'<img src=x onerror=alert(1)>'})];
const WIKI={query:{pages:[{pageid:1,title:'Old Mill House',description:'Historic house in Pennsylvania',coordinates:[{lat:40.21,lon:-75.09}]},{pageid:2,title:'Sampleton High School',description:'Historic public school',coordinates:[{lat:40.2,lon:-75.1}]},
  {pageid:3,title:'Battle of the Tavern',description:'Historic site',coordinates:[{lat:40.2,lon:-75.1}]},{pageid:4,title:'Sampleton Township',description:'Township in Pennsylvania',coordinates:[{lat:40.2,lon:-75.1}]}]}};
const SAY={query:{pages:[{pageid:1,extract:'The Old Mill House was built in 1750.'},{pageid:3,extract:'A battle was fought here in 1778.'}]}};
function fake(P,plan){
  const orig=P.w.fetch; P.calls=[]; P.wiki=[];
  P.w.fetch=async(u,o)=>{ u=String(u);
    if(/en\.wikipedia\.org/.test(u)){ P.wiki.push(u); if(plan.wiki===false) return {ok:false,status:429,json:async()=>({})}; return {ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(/geosearch/.test(u)?WIKI:SAY))}; }
    if(/\/functions\/advise$/.test(u)){ if(!o||!o.method||o.method==='GET') return {ok:true,status:200,json:async()=>({enabled:true,history:plan.on!==false})};
      const b=JSON.parse(o.body); P.calls.push({b,h:o.headers||{}}); const r=/status/.test(b.mode)?plan.status(b):plan.ask(b); return {ok:r.status<300,status:r.status,json:async()=>JSON.parse(JSON.stringify(r.json))}; }
    return orig(u,o); };
}
const J202={status:202,json:{ok:true,job:'J'.repeat(22),key:'K'.repeat(43)}}, DONE={status:200,json:{ok:true,status:'done',made:'2026-12-19',items:ITEMS}};
const wake=async P=>{ await until(()=>P.q('[data-hy-wake]')); P.q('[data-hy-wake]').click(); };
const tabs=P=>P.qa('#hy-body .hy-tabs > details').map(d=>[d.dataset.hy,d.querySelector('.tnum').textContent,d.open]);

(async()=>{ await T.sec(async()=>{
  console.log('\n-- the section, after Churches nearby; nothing asked before it is wanted --');
  const P=page({needs:'file',store:{'terrain-ai-pass':'open-sesame'}}); await ready(P);
  let go=false; fake(P,{ask:()=>J202,status:()=>go?DONE:{status:200,json:{ok:true,status:'running'}}}); P.E('HY.poll=20');
  survey(P,{mod:ADDR}); await sleep(200);
  const hs=P.qa('#sections section.blk h2').map(h=>h.textContent.trim()), i=hs.indexOf('Local history');
  c('Local history stands right after Churches nearby, with its chip', [hs[i-1],P.qa('#secnav button').some(b=>b.textContent==='Local history')], ['Churches nearby',true]);
  c('no study and no encyclopedia yet', [P.calls.filter(x=>x.b.mode==='history').length,P.wiki.length], [0,0]);
  await wake(P); await until(()=>P.calls.some(x=>x.b.mode==='history')&&tabs(P).length===1);
  const q=P.calls.find(x=>x.b.mode==='history');
  c('asked with the town, the county and the state only', [Object.keys(q.b).sort(),q.b.place,q.h['x-terrain-pass']], [['device','fresh','lang','mode','place'],{town:'Warminster Township',county:'Bucks County',state:'PA'},'open-sesame']);
  c('while it studies: it says so in plain words, and the historic places nearby are there', [/Looking into the history of Warminster/.test(P.txt('#hy-body')),tabs(P)], [true,[['near','2',false]]]);
  c('the encyclopedia is given the point rounded to about a kilometer, nothing more', P.wiki.every(u=>{ const g=new URL(u).searchParams.get('ggscoord'); return !g||/^-?\d+\.\d\d\|-?\d+\.\d\d$/.test(g); })&&!P.wiki.some(u=>/Bristol|Bucks|Mura/.test(u)), true);
  go=true; await until(()=>tabs(P).length>1);
  c('then closed tabs in his order: war, signings, Adventist history, work; the bad ones left out', tabs(P), [['war','2',false],['signing','1',false],['adventist','1',false],['work','1',false]]);
  c('a tab says its years', P.q('#hy-body [data-hy="war"] .tcue').textContent, '1777 – 1778');
  c('inside, by year', P.qa('#hy-body [data-hy="war"] li .hy-y').map(x=>x.textContent), ['1777','1778']);
  const li=P.qa('#hy-body [data-hy="war"] li')[1], a=li.querySelector('a');
  c('each with its place, why it matters here and the page that says it, opened apart', [li.querySelector('.hy-w').textContent,/Why it matters here:/.test(li.textContent),a.href,a.target,a.rel], ['Sampleton',true,'https://www.hmdb.org/m.asp?m=1','_blank','noopener noreferrer']);
  c('words stay words', [P.qa('#hy-body img').length,/politics|insecure/.test(P.q('#hy-body').innerHTML)], [0,false]);
  c('the day it was gathered; never "AI"', [/Gathered 19 Dec 2026/.test(P.txt('#hy-body .hy-foot')),/\bAI\b|Claude|artificial/i.test(P.txt('#u-history'))], [true,false]);
  P.q('#hy-body [data-hy="war"]').open=true; await sleep(40); const n=P.calls.length; P.E('render()'); await sleep(120);
  c('drawn again: the open tab stays open, nothing asked again', [tabs(P)[0],P.calls.filter(x=>x.b.mode==='history').length,P.calls.length>=n], [['war','2',true],1,true]);
  const kept=P.w.localStorage.getItem('terrain-history-v1');
  P.q('[data-hy-again]').click(); await until(()=>P.calls.filter(x=>x.b.mode==='history').length===2);
  c('Look again asks for a new study, the one there staying meanwhile', [P.calls.filter(x=>x.b.mode==='history')[1].b.fresh,tabs(P).length], [true,4]);
  c('no page errors', P.errs, []); P.w.close();

  console.log('\n-- the next visit, and a device that is not unlocked --');
  { const Q=page({needs:'file',store:{'terrain-history-v1':kept}}); await ready(Q); fake(Q,{ask:()=>J202,status:()=>DONE}); survey(Q,{mod:ADDR}); await sleep(150);
    c('kept on the device: there at once, nothing asked', [tabs(Q).length,Q.calls.filter(x=>x.b.mode==='history').length,Q.wiki.length,!!Q.q('[data-hy-again]')], [4,0,0,false]); Q.w.close(); }
  { const Q=page({needs:'file'}); await ready(Q); fake(Q,{ask:()=>({status:200,json:{ok:true,cached:true,made:'2026-12-19',items:ITEMS}}),status:()=>DONE}); survey(Q,{mod:ADDR}); await wake(Q); await until(()=>tabs(Q).length===4);
    c('a place already studied is given to every registered pastor', tabs(Q).length, 4); Q.w.close(); }
  { const Q=page({needs:'file'}); await ready(Q); fake(Q,{ask:()=>({status:401,json:{ok:false,code:'locked'}}),status:()=>DONE}); survey(Q,{mod:ADDR}); await wake(Q); await until(()=>/From Wikipedia/.test(Q.txt('#hy-body')));
    c('one not studied yet: the historic places nearby, closest first; schools and the town itself left out', [tabs(Q),Q.qa('#hy-body li h3').map(x=>x.textContent)], [[['near','2',false]],['Battle of the Tavern','Old Mill House']]);
    c('it never says a study failed or is locked', /locked|could not|unlock/i.test(Q.txt('#hy-body')), false); Q.w.close(); }
  { const Q=page({needs:'file'}); await ready(Q); fake(Q,{on:false,wiki:false,ask:()=>J202,status:()=>DONE}); survey(Q,{mod:ADDR}); await wake(Q); await until(()=>Q.q('[data-hy-again]'));
    c('the encyclopedia not answering: one line and Try again', [/did not load/.test(Q.txt('#hy-body')),Q.calls.filter(x=>x.b.mode==='history').length], [true,0]); Q.w.close(); }
  { const Q=page({needs:'file',store:{'terrain-ai-pass':'open-sesame'}}); await ready(Q); fake(Q,{ask:()=>J202,status:()=>({status:200,json:{ok:true,status:'failed',code:'no-result'}})}); Q.E('HY.poll=20'); survey(Q,{mod:ADDR}); await wake(Q); await until(()=>/could not be gathered/.test(Q.txt('#hy-body')));
    c('a study that failed: said, with Try again, the places nearby still there', [!!Q.q('[data-hy-again]'),tabs(Q).length], [true,1]); Q.w.close(); }

  console.log('\n-- Spanish --');
  { const Q=page({needs:'file',lang:'es',store:{'terrain-ai-pass':'open-sesame'}}); await ready(Q); fake(Q,{ask:()=>J202,status:()=>DONE}); Q.E('HY.poll=20'); survey(Q,{mod:ADDR}); await wake(Q); await until(()=>tabs(Q).length===4);
    c('asked in Spanish; the section and its tabs in Spanish', [Q.calls.find(x=>x.b.mode==='history').b.lang,Q.txt('#u-history h2'),Q.qa('#hy-body .tlab').map(x=>x.firstChild.textContent)], ['es','Historia local',['Guerras y batallas','Tratados y firmas','Historia adventista','Trabajo e industria']]);
    c('no page errors', Q.errs, []); Q.w.close(); }
}); T.done(); })();
