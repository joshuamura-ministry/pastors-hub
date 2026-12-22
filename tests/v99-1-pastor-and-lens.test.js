// v10.99.1 — two things the pastor noticed on 21 Dec 2026, when a conference colleague looked at her churches with him:
// "when we looked at her churches map when it goes to the most people the most children that kind of thing it didn't move. The map didn't
// change it didn't shift is that because everything is in those two sections only"; and "when you compare Church … it thinks that all the
// churches there need to have my name or the Pastor's name or whoever is registered to that account's name to fit in you know the digital
// footprint areas which is not true because other churches … shouldn't have my name they have other own pastors".
// (1) Digital footprint: a church mapped by its address was drawn as one's own (dfMine), and its site was then judged against the registered
// name. Now the registered name is looked for only where the church is surely theirs (dfNameMine): the listing names them; or, for a pastor,
// the church named at sign-up, or "Your church" filled in there. Every other church is judged by its own listed pastor.
// (2) Where to look: at a country church only two or three Census areas cover the reach, so every measure shades the same ones. Each area's
// line now leads with the measure's own figure, and a line says why when there are four areas or fewer.
// Written failing-first on v10.99.0. The churches and their pastors are the helpers' made-up ones (v62-digital-helpers.js).
const {sleep,until,checker,page,ready,survey,FX}=require('./v45-helpers.js');
const {FIND62,dfFetch62}=require('./v62-digital-helpers.js');
const T=checker(), c=T.c;
const FIND=()=>{ const F=FIND62();
  const addr={ANBZ01:'10 Main St Sampleton PA 19000',ANBZ02:'22 Brook Rd Brookfield PA 19001',ANBZ03:'3 Fall Ave Allfail PA 19002',ANBZ04:'4 Old Ln Olden PA 19003',ANBZ05:'5 Nowhere St Nosite PA 19004'};
  F.churches.forEach(x=>{ x.address=addr[x.org]; x.aka=null; });
  return F; };
const row=(P,org)=>P.J(`(()=>{ const r=DF.rows.find(r=>r.c.org===${JSON.stringify(org)}); if(!r) return null; const p=r.J.areas.pastor;
  return {own:!!r.own,mine:!!r.mine,rec:r.J.rec||null,s:p.s,mura:/Mura/.test(JSON.stringify(p)),words:dfWordsFor(r.c,r.J,DF.my)}; })()`);
const cardPastor=(P,name)=>{ const a=P.qa('#chc-df .df-own').find(x=>(x.querySelector('h3')||{}).textContent===name); const b=a&&a.querySelector('header b'); return b?b.textContent:null; };
const addByAddress=(P,name,address,cap)=>P.J(`(()=>{ const s=uStore(), id=uId(); s.churches[id]={id,name:${JSON.stringify(name)},address:${JSON.stringify(address)},capacity:${JSON.stringify(cap||{})},members:[],linked:[],drafts:[],selected:[],overrides:{},share:{}}; uPersist(); dfPaint(); return id; })()`);
const drop=(P,id)=>P.E(`(()=>{ delete uStore().churches[${JSON.stringify(id)}]; uPersist(); dfPaint(); })()`);
const setReg=(P,o)=>P.E(`(()=>{ const r=regGet(); Object.assign(r,${JSON.stringify(o)}); regSave(r); dfPaint(); })()`);

(async()=>{ await T.sec(async()=>{
  console.log('\n-- Digital footprint: whose name each church\'s site should show --');
  const P=page(); await ready(P); dfFetch62(P,{findings:FIND()});
  survey(P); await sleep(60); P.E(`capSave(${JSON.stringify(FX.MEDIUM)})`);
  P.E(`openTool('churches')`); await until(()=>P.q('#chc-df .df-own')); await sleep(40);
  const reg=P.J('(()=>{ const r=regGet(); return {name:r.name,church:r.church,role:r.role}; })()');
  c('the registration: a made-up pastor of Bucks County SDA', reg, {name:'Joshua Mura',church:'Bucks County SDA',role:'pastor'});
  c('his own churches (the listing names him): his name is the one their sites should show', [row(P,'ANBZ01').rec,row(P,'ANBZ02').rec,row(P,'ANBZ01').mine], ['Joshua Mura','Joshua Mura',true]);

  // Olden mapped by typing its address (the way a conference worker, an elder or a pastor looking at a neighbor's church maps it)
  let id=addByAddress(P,'Olden SDA Church','4 Old Ln Olden PA 19003'); await sleep(60);
  let O=row(P,'ANBZ04');
  c('Olden, mapped by its address, is still drawn among the churches on this device (as before)', O&&O.own, true);
  c('…but it is not surely his: the listing names Carl Day, and it is not the church he signed up with', O&&O.mine, false);
  c('…so its pastor of record is its own listed pastor, Carl Day, never the registered name', O&&O.rec, 'Carl Day');
  c('…Carl Day is named on its site: Current, and the registered name is never mentioned', O&&[O.s,O.mura], ['ok',false]);
  c('…its card says "pastor of record: Carl Day"', cardPastor(P,'Olden'), 'Carl Day');
  c('…the words to paste name Carl Day, not the registered person', O&&[/Pastor: Carl Day/.test(O.words),/Mura/.test(O.words)], [true,false]);
  c('the in-depth review by itself is only for a church that is surely his', /filter\(r=>r\.mine\)/.test(P.E('dfDeepAuto.toString()')), true);
  { P.E(`window.__dfB=[]; window.__dfF0=window.fetch; window.fetch=async(u,o)=>{ window.__dfB.push(o&&o.body?JSON.parse(o.body):null); return {ok:false,status:403,json:async()=>({ok:false,code:'disabled'})}; };
      try{ dfDeepStart(DF.rows.find(r=>r.c.org==='ANBZ04'),false); }catch(e){}`);
    await until(()=>P.J('window.__dfB.length')>0,3000).catch(()=>0); await sleep(30);
    const sent=P.J(`(()=>{ window.fetch=window.__dfF0; const b=window.__dfB.find(x=>x&&x.op==='review'); return b?{own:b.own}:null; })()`);
    c('…and a review asked for Olden tells the server it is not his (own:false), so its listed pastor is the pastor of record there too', sent, {own:false}); }
  drop(P,id); await sleep(30);

  // the same church, but the one he named when he signed up
  setReg(P,{church:'Olden SDA Church'}); id=addByAddress(P,'Olden SDA Church','4 Old Ln Olden PA 19003'); await sleep(60); O=row(P,'ANBZ04');
  c('a pastor whose sign-up church is Olden: it is his, and his name is the one its site should show', O&&[O.mine,O.rec], [true,'Joshua Mura']);
  setReg(P,{role:'conference'}); await sleep(40); O=row(P,'ANBZ04');
  c('…Conference staff who typed Olden at sign-up: they are not its pastor, so Carl Day stays the pastor of record', O&&[O.mine,O.rec,O.s], [false,'Carl Day','ok']);
  setReg(P,{role:'leader'}); await sleep(40); O=row(P,'ANBZ04');
  c('…an elder or church leader of Olden: Carl Day stays its pastor of record', O&&[O.mine,O.rec], [false,'Carl Day']);
  drop(P,id); setReg(P,{church:'Bucks County SDA',role:'pastor'}); await sleep(30);

  // "Your church" filled in by hand at a church mapped by its address
  id=addByAddress(P,'Olden SDA Church','4 Old Ln Olden PA 19003',{confirmed:true,members:60}); await sleep(60); O=row(P,'ANBZ04');
  c('a pastor who has filled in "Your church" there: it is his', O&&[O.mine,O.rec], [true,'Joshua Mura']);
  P.E(`(()=>{ uStore().churches[${JSON.stringify(id)}].capacity={confirmed:true,demo:true,members:60}; uPersist(); dfPaint(); })()`); await sleep(40); O=row(P,'ANBZ04');
  c('…the demo filled in there does not make it his', O&&[O.mine,O.rec], [false,'Carl Day']);
  drop(P,id); await sleep(30);
  c('his own churches unchanged at the end', [row(P,'ANBZ01').rec,row(P,'ANBZ02').rec], ['Joshua Mura','Joshua Mura']);
  c('no page errors', P.errs, []);
});

await T.sec(async()=>{
  console.log('\n-- Where to look: what a measure changes --');
  const P=page(); await ready(P); survey(P); await sleep(80);
  const area=(i,o)=>Object.assign({geoid:String(i),name:'90'+i+'.01',home:i===1,lat:40.2+i*0.004,lon:-75.1+i*0.004,dist:i===1?0:0.4*i,need:20+i*7,density:500+i*300,
    m:{pop:2000+i*100,kids:500+i*20,medAge:38,snap:4,uninsured:3,rent50:8,noCar:2,singleParent:10,poverty:5+i*3,kidsShare:30-i*2,seniorsAlone:6+((i*7)%11),limEng:1+((i*5)%7),foreign:3+i}},o||{});
  const zones=n=>`ZONES={church:{lat:40.2,lon:-75.1},radius:1.8,all:[${Array.from({length:n},(_,k)=>JSON.stringify(Object.assign(area(k+1),{rings:[[[-75.1+k*0.004,40.2],[-75.096+k*0.004,40.2],[-75.096+k*0.004,40.204],[-75.1+k*0.004,40.2]]]}))).join(',')}],
    scored:[${Array.from({length:n},(_,k)=>JSON.stringify(area(k+1))).join(',')}]}; ZONES_STATE='ready'; ZVIEW='need'; drawZones();`;
  const lines=()=>P.qa('#zoneslot .zone .zd').map(e=>e.textContent.trim());
  const tap=async v=>{ const b=P.q(`#zoneslot .zviews button[data-v="${v}"]`); if(b) b.click(); await sleep(30); };
  P.E(zones(6)); await sleep(40);
  c('the section draws with six areas', !!P.q('#zoneslot .zviews')&&P.qa('#zoneslot .zone').length, 4);
  c('…each area\'s line leads with the figure of the measure chosen (Greatest need: poverty)', lines().every(t=>/^\d+% in poverty · /.test(t)), true);
  await tap('children');
  c('Young families: each line shows its share under 18', lines().every(t=>/^\d+% under 18 · /.test(t)), true);
  await tap('population');
  c('Most people: each line shows its people per square mile', lines().every(t=>/^[\d,]+\/sq mi · /.test(t)), true);
  c('…the church\'s own area says so, not "your own block"', [P.J('zoneLine(ZONES.scored.find(z=>z.home),VIEWS.population)'),/your own block/.test(P.txt('#zoneslot'))], ['800/sq mi · the church’s own area',false]);
  c('with six areas there is no "only N areas" line', !!P.q('#zoneslot .zfew'), false);
  P.E(zones(2)); await sleep(40);
  const few=P.q('#zoneslot .zfew');
  c('a country church with two areas: a line says why every measure shades the same two', few&&few.textContent, 'Only 2 Census areas cover the 1.8 miles around this church, so every measure shades the same 2. A measure changes which comes first and the figure each one shows.');
  await tap('seniors');
  c('…the line stays when a measure is tapped, and the figures follow it', [!!P.q('#zoneslot .zfew'),lines().every(t=>/seniors alone · /.test(t))], [true,true]);
  P.E(`LANG='es'; ZVIEW='children'; drawZones();`); await sleep(40);
  c('in Spanish: the line and the figures', [ (P.q('#zoneslot .zfew')||{}).textContent||'', lines().every(t=>/menores de 18 · /.test(t))],
    ['Solo 2 áreas del Censo cubren las 1.8 millas alrededor de esta iglesia, así que cada medida sombrea las mismas 2. Una medida cambia cuál va primero y la cifra de cada una.',true]);
  P.E(`LANG='en'; drawZones();`);
  c('no page errors', P.errs, []);
}); T.done(); })();
