// v10.95.1 — open any church of the conference, the first time. The pastor (19 Dec 2026), before showing Terrain to his conference's
// leaders: "maybe we can do one where they can choose a church in the Pennsylvania conference to look at and then we can take a deep dive
// into that church". All 129 of its churches were tried on a copy first: five had an address the Census does not know, a slow Census
// stopped a survey until Map it was pressed again, a church tapped in Your churches waited for Map it, and one added from the list, then
// mapped, was on the device twice ("5645 Sr 309", the Census's "5645 STATE RTE 309"). To fixing them: "Yes, its better to do all this".
// Here: (A) the Census asked again by itself; (B) a listed church the Census does not know, mapped by its place; (C) a tap opens the church;
// (D) never a second entry; (E) Churches nearby's note in Spanish; (F) About names the nine tools. The Census and the place search are
// always stood in; addresses are public churches' or made up. Written failing-first on v10.95.0.
const {ROOT,sleep,until,checker,page,ready}=require('./v45-helpers.js');
const fs=require('fs'), path=require('path');
const T=checker(), c=T.c;
const GEO=(o)=>({result:{addressMatches:[{matchedAddress:o.m,coordinates:{x:o.x,y:o.y},geographies:geos()}]}});
const geos=()=>({'Census Tracts':[{NAME:'Census Tract 1',TRACT:'000100'}],Counties:[{NAME:'Sample County',STATE:'42',COUNTY:'001'}],'County Subdivisions':[{NAME:'Sampleton township',COUSUB:'00001'}],States:[{STUSAB:'PA'}]});
const NONE={result:{addressMatches:[]}};
/* the Census (and the place search) stood in: answer(url) → {s:status, b:body} | 'down' ; every URL asked is kept */
function stand(P,answer,places){
  P.w.__census=[]; P.w.__places=[]; const orig=P.w.fetch;
  P.w.fetch=async(u,o)=>{ u=String(u);
    if(u.startsWith('/.netlify/functions/census?cv=')){ const t=decodeURIComponent(u.split('&u=')[1]); P.w.__census.push(t);
      const a=answer(t,P.w.__census.length); if(a==='down') throw new TypeError('Failed to fetch');
      const txt=typeof a.b==='string'?a.b:JSON.stringify(a.b); return {ok:a.s<400,status:a.s,text:async()=>txt}; }
    if(u==='/.netlify/functions/places'&&o&&o.body){ const b=JSON.parse(o.body); P.w.__places.push(b); const j=places?places(b):{ok:true,list:[],google:true}; return {ok:true,status:200,json:async()=>j}; }
    return orig(u,o); };
  P.E('useProxy=true; if(typeof CENSUS_AGAIN!=="undefined") CENSUS_AGAIN.waits=[4,8];');
}
/* the survey stood in: the lookup itself and the church it is kept as, never the Census tables */
const runStub=P=>P.E(`window.__runs=0; run=(f,o)=>{ window.__runs++; window.__err=null; window.__p=Promise.resolve().then(f).then(g=>{ DATA={geo:g}; uEnsureChurch(); return true; },e=>{ window.__err=e.message; return false; }); return window.__p; };`);
const mk=(id,o)=>Object.assign({id,name:'',address:'',capacity:{},members:[],linked:[],drafts:[],selected:[],overrides:{},share:{}},o);
const store=(list,active)=>({'terrain-churches-v1':{active,churches:Object.fromEntries(list.map(x=>[x.id,x]))}});
const set=(P,list,active)=>P.E(`(()=>{ U_STORE=null; DATA=null; localStorage.setItem('terrain-churches-v1',JSON.stringify(${JSON.stringify(store(list,active)['terrain-churches-v1'])})); uStore(); })()`);
const names=P=>P.J('Object.values(uStore().churches).map(x=>x.name)');
const BUCKS={name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',pt:{x:-75.0721,y:40.1934}};
const slow={s:502,b:{error:'Upstream failed: The operation was aborted due to timeout'}};
(async()=>{ await T.sec(async()=>{
  console.log('\n-- (A) a slow Census is asked again by itself --');
  const P=page({}); await ready(P);
  let n=0; stand(P,()=>++n<3?slow:{s:200,b:GEO({m:'1 MAIN ST, SAMPLETON, PA, 19000',x:-75.1,y:40.1})});
  const g=await P.E(`geocodeAddress('1 Main St Sampleton PA 19000').then(g=>g.matched,e=>e.message)`);
  c('timed out twice, answered the third time: the address is found, nothing said to press', [g,n], ['1 MAIN ST, SAMPLETON, PA, 19000',3]);
  n=0; stand(P,()=>++n<2?'down':{s:200,b:[['NAME'],['Tract 1']]});
  c('the connection dropped for a moment: asked again', [await P.E(`getJSON('https://api.census.gov/data?x=1','Test').then(r=>r[1][0],e=>e.message)`),n], ['Tract 1',2]);
  n=0; stand(P,()=>{ n++; return slow; });
  c('down for good: three tries, then it says so, as before', [await P.E(`getJSON('https://api.census.gov/data?x=1','Neighborhood').catch(e=>e.message)`),n], ['Neighborhood: Upstream failed: The operation was aborted due to timeout',3]);
  n=0; stand(P,()=>{ n++; return {s:401,b:{error:'nocode'}}; });
  c('a refusal is an answer, never asked again', [await P.E(`getJSON('https://api.census.gov/data?x=1','Test').catch(e=>e.message)`),n], ['NOCODE',1]);
  n=0; stand(P,()=>{ n++; return {s:200,b:NONE}; });
  c('"no match" is an answer too: asked once', [await P.E(`geocodeAddress('nowhere').catch(e=>[/^No match for that address/.test(e.message),e.nomatch])`),n], [[true,true],1]);
  // the line under the box while it tries again, and never on a quiet reload
  const says=async(es,quiet)=>{ const S=page(es?{lang:'es'}:{}); await ready(S); let k=0; stand(S,()=>++k===1?slow:'down'); S.E("CENSUS_AGAIN.waits=[300,8]; openTool('survey')");
    S.E(`run(()=>geocodeAddress('1 Main St Sampleton PA 19000'),{quiet:${!!quiet}}); 0`); await sleep(120); const t=S.txt('#status'); return t; };
  c('…the line says so meanwhile, in English and Spanish', [await says(false),await says(true)], ['The Census is slow just now. Trying again…','El Censo está lento en este momento. Intentando de nuevo…']);
  c('…nothing on a quiet reload', /slow/.test(await says(false,true)), false);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (B) a listed church whose address the Census does not know --');
  const P=page({}); await ready(P); P.E("openTool('survey')");
  // the Census knows no address here; a point is always in a neighborhood
  const pts=()=>P.w.__census.filter(u=>/\/coordinates\?/.test(u)).map(u=>[+/[?&]x=([-\d.]+)/.exec(u)[1],+/[?&]y=([-\d.]+)/.exec(u)[1]]);
  const answer=u=>/\/coordinates\?/.test(u)?{s:200,b:{result:{geographies:geos()}}}:{s:200,b:NONE};
  stand(P,answer); runStub(P);
  const FIVE=[['200 S Washington St Mechanicsburg PA 17055-3774',-77.01,40.21],['522 Derrick Road Derrick City PA 16727',-78.57,41.97],['203 Drive in Ln Everett PA 15537-6327',-78.44,40.03],['2 N Edmonds Ave Havertown PA 19083-5024',-75.31,39.96],['60 Canal Road Ext York PA 17406-6032',-76.77,40.05]];
  for(const [a,x,y] of FIVE){
    P.w.__census.length=0; set(P,[mk('home',BUCKS)],'home');
    P.E(`acPick(${JSON.stringify({src:'dir',name:'Sample '+a.split(' ')[1]+' SDA Church',address:a})})`); await P.E('window.__p');
    const p=pts()[0]||[0,0];
    c(`${a}: mapped by its place, its own name and address kept, his church untouched`, [P.E('window.__err'),Math.abs(p[0]-x)<.02&&Math.abs(p[1]-y)<.02,P.J('[uChurch().name,uChurch().address]'),names(P).length], [null,true,['Sample '+a.split(' ')[1]+' SDA Church',a],2]);
  }
  c('…with no place search asked', P.w.__places.length, 0);
  // the same five from the conference's list (Your churches), where the address alone is known
  set(P,[mk('home',BUCKS),mk('dc',{name:'Derrick City SDA Church',address:'522 Derrick Road Derrick City PA 16727',dir:{org:'ANBIDC',conf:'Pennsylvania'}})],'dc');
  P.E(`$('addr').value=uChurch().address; $('go').click()`); await P.E('window.__p');
  c('a church added from the list, then Map it: mapped, still one entry', [P.E('window.__err'),P.J('[uStore().active,uChurch().name]'),names(P).length], [null,['dc','Derrick City SDA Church'],2]);
  P.w.__census.length=0; P.E(`(()=>{ uChurch().pt={x:-78.5,y:41.9}; uPersist(); DATA=null; })()`); await P.E(`acGeo(uChurch().address)`);
  c('opened again later: by the point kept with it', pts(), [[-78.5,41.9]]);

  console.log('\n-- (B) any other listed church: the place search --');
  const want='77 Hollow Pike Ln Newplace PA 19099-1000';
  const G=addr=>b=>b.op==='suggest'?{ok:true,google:true,list:[{src:'dir',name:'x',address:'x'},{src:'g',id:'ChIJsample00077',name:'77 Hollow Pike Ln',place:'Newplace, PA'}]}:{ok:true,address:addr,lat:40.5,lon:-75.5};
  const via=async(addr,dir)=>{ const Q=page({}); await ready(Q); Q.E("openTool('survey')"); stand(Q,answer,G(addr)); runStub(Q);
    if(dir) Q.E(`acPick(${JSON.stringify({src:'dir',name:'Newplace SDA Church',address:want})})`); else Q.E(`$('addr').value=${JSON.stringify(want)}; $('go').click()`);
    await Q.E('window.__p'); return {err:Q.E('window.__err'),asked:Q.w.__places.slice(),name:Q.E('uChurch().name'),pt:Q.J('uChurch().pt||null')}; };
  const ok=await via('77 Hollow Pike Ln, Newplace, PA 19099, USA'.replace(', USA',''),true);
  c('asked about the listed address only, then that place; mapped there', [ok.err,ok.asked.map(b=>[b.op,b.op==='suggest'?b.q:b.id]),ok.pt,ok.name], [null,[['suggest',want],['pick','ChIJsample00077']],{x:-75.5,y:40.5},'Newplace SDA Church']);
  for(const [why,addr] of [['another house','79 Hollow Pike Ln, Newplace, PA 19099'],['another street','77 Main St, Newplace, PA 19099'],['another state','77 Hollow Pike Ln, Newplace, OH 44099']]){
    const r=await via(addr,true); c(`…${why} is never taken for it: the Census's own answer`, /^No match for that address/.test(r.err||''), true); }
  const typed=await via('77 Hollow Pike Ln, Newplace, PA 19099',false);
  c('an address he types himself: no place search, "No match" as before', [/^No match for that address/.test(typed.err||''),typed.asked.filter(b=>b.op==='pick').length], [true,0]);
  // a slow Census is not an unknown address
  const Z=page({}); await ready(Z); Z.E("openTool('survey')"); stand(Z,()=>slow); runStub(Z);
  Z.E(`acPick(${JSON.stringify({src:'dir',name:'Sample SDA Church',address:FIVE[0][0]})})`); await Z.E('window.__p');
  c('the Census down: it says so, never a place guessed', [/aborted due to timeout/.test(Z.E('window.__err')||''),Z.w.__places.length], [true,0]);
  c('no page errors', [P.errs,Z.errs], [[],[]]);
}); await T.sec(async()=>{
  console.log('\n-- (C) a church tapped in Your churches opens --');
  const READ={name:'Reading SDA Church',address:'400 Sample Ave Reading PA 19601-1000',dir:{org:'ANBZ21',conf:'Pennsylvania'}};
  const P=page({store:store([mk('home',BUCKS),mk('rd',READ),mk('no',{name:'No Address Yet SDA'}),mk('loc',{name:'Our Plant',address:'Coordinates -75.2,40.3',label:'Sampleton'})],'home')}); await ready(P);
  stand(P,u=>/\/coordinates\?/.test(u)?{s:200,b:{result:{geographies:geos()}}}:/GREENE/i.test(decodeURIComponent(u))?{s:200,b:GEO({m:BUCKS.address,x:-75.0721,y:40.1934})}:{s:200,b:GEO({m:'400 SAMPLE AVE, READING, PA, 19601',x:-75.9,y:40.3})}); runStub(P);
  const tap=async id=>{ P.E('showWho()'); P.q('#chbtn').click(); await sleep(20); P.q(`#ch-sheet [data-ch-go="${id}"]`).click(); await sleep(20); if(P.w.__p) await P.E('window.__p'); await sleep(10); };
  P.E("openTool('survey')"); P.w.__runs=0;
  await tap('rd');
  c('Reading tapped: its survey loads, no Map it', [P.w.__runs,P.E('uStore().active'),P.E('TOOL'),P.E('!!DATA'),P.q('#addr').value,/#a=400%20Sample/.test(P.w.location.hash)], [1,'rd','survey',true,READ.address,true]);
  await tap('home');
  c('…and back to his own church in one tap', [P.w.__runs,P.E('uStore().active'),P.E('uChurch().name'),P.E('DATA.geo.matched')], [2,'home','Bucks County SDA',BUCKS.address]);
  P.E("showHub()"); await tap('home');
  c('from the main menu, the church already loaded: its survey, not loaded again', [P.w.__runs,P.E('TOOL')], [2,'survey']);
  await tap('no');
  c('a church with no address yet: the address box, nothing asked', [P.w.__runs,P.E('uStore().active'),P.q('.ask').style.display!=='none'], [2,'no',true]);
  await tap('loc');
  c('a church mapped by its point ("Use my location"): by that point, still itself', [P.w.__runs,P.E('uStore().active'),P.E('uChurch().name'),P.w.location.hash], [3,'loc','Our Plant','#ll=40.3,-75.2']);
  c('four churches before, four after', names(P).length, 4);
  P.E("openTool('gifts')"); await sleep(30); const r0=P.w.__runs; await tap('rd');
  c('inside Spiritual Gifts a tap keeps him there', P.E('TOOL'), 'gifts');
  c('no page errors', P.errs, []);

  // a lookup still under way for the church he left
  const Q=page({store:store([mk('home',BUCKS),mk('rd',READ)],'home')}); await ready(Q); Q.E("openTool('survey')");
  Q.E(`window.__go=null; run(()=>new Promise(r=>{ window.__go=r; })); 0`); await sleep(10);
  const busy=Q.q('#go').disabled; Q.E(`uSwitch('rd')`); await sleep(10);
  c('he taps another church while one is still loading: that lookup is dropped, the button is his again', [busy,Q.E('RUN_ON'),Q.q('#go').disabled,Q.txt('#status')], [true,0,false,'']);
  c('no page errors there', Q.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (D) never a second entry --');
  const LIST='5645 Sr 309 Beaumont PA 18618-7000', CENSUS='5645 STATE RTE 309, MONROE TWP, PA, 18618';
  const fresh=()=>[mk('home',BUCKS),mk('bm',{name:'Beaumont SDA Church',address:LIST,dir:{org:'ANBZ31',conf:'Pennsylvania'}})];
  const P=page({}); await ready(P); P.E("openTool('survey')");
  stand(P,()=>({s:200,b:GEO({m:CENSUS,x:-76.06,y:41.4})})); runStub(P);
  c('the two ways of writing it are not one address by their words', P.E(`chSamePlace(${JSON.stringify(LIST)},${JSON.stringify(CENSUS)})`), false);
  set(P,fresh(),'bm'); P.E(`$('addr').value=uChurch().address; $('go').click()`); await P.E('window.__p');
  c('added from the list, then mapped: the same church, its name and its listing kept', P.J(`[Object.keys(uStore().churches).length,uStore().active,uChurch().name,uChurch().dir.org,uChurch().address]`), [2,'bm','Beaumont SDA Church','ANBZ31',CENSUS]);
  // opened by name from his own church: the entry already here
  set(P,fresh(),'home'); P.E(`acPick(${JSON.stringify({src:'dir',name:'Beaumont SDA Church',address:LIST})})`); await P.E('window.__p');
  c('typed by name while another church is open: the entry already here', P.J(`[Object.keys(uStore().churches).length,uStore().active]`), [2,'bm']);
  // mapped by its address first, then added from the list
  set(P,[mk('home',BUCKS)],'home'); P.E(`acPick(${JSON.stringify({src:'dir',name:'Beaumont SDA Church',address:LIST})})`); await P.E('window.__p');
  const r=P.J(`(()=>{ const ch=chAddDir({org:'ANBZ31',name:'Beaumont SDA Church',address:${JSON.stringify(LIST)}}); return [Object.keys(uStore().churches).length,ch&&ch.dir&&ch.dir.org,ch&&ch.address]; })()`);
  c('mapped first, then added from the list: the same church again', r, [2,'ANBZ31',CENSUS]);
  // a copy made before this release is still found
  c('a copy already on the device is offered to Combine', P.J(`(()=>{ const s=uStore(); s.churches.old=${JSON.stringify(mk('old',{name:'Beaumont SDA Church',address:LIST}))}; uPersist(); return chDupPairs().length; })()`), 1);
  // two congregations in one building
  set(P,[mk('a',{name:'First SDA Church',address:CENSUS,dir:{org:'ANBZ41'}}),mk('b',{name:'Second Company',address:CENSUS,dir:{org:'ANBZ42'}})],'b'); P.E(`$('addr').value=uChurch().address; $('go').click()`); await P.E('window.__p');
  c('two congregations in one building: the one that is open stays open', P.J(`[uStore().active,Object.keys(uStore().churches).length,uChurch().name]`), ['b',2,'Second Company']);
  c('another house on the same road is another church', P.J(`(()=>{ uStore().churches.b.asked=${JSON.stringify(LIST)}; return [chAt(uStore().churches.b,'5645 Sr 309 Beaumont PA 18618'),chAt(uStore().churches.b,'5700 Sr 309 Beaumont PA 18618')]; })()`), [true,false]);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (E) Churches nearby, its note in Spanish --');
  const get=async(lang,l,src)=>{ const P=page(lang?{lang}:{}); await ready(P); return P.E(`(()=>{ try{ const d=document.createElement('div'); d.innerHTML=congregationsHTML(${l},2,'Sample County',${JSON.stringify(src||'')}); return d.textContent.replace(/\\s+/g,' '); }catch(e){ return 'ERR '+e.message; } })()`); };
  const rows=`[{name:'Grace Fellowship',fam:{k:'unknown',label:'Denomination not recorded'},dist:1,lat:40.2,lon:-75.1}]`;
  const es=await get('es',rows), en=await get('',rows), none=await get('es','[]'), noneEn=await get('','[]');
  c('in Spanish, no English left in the note', [/Lea esto antes de sacar conclusiones\./.test(es),/mantienen voluntarios/.test(es),/El propósito es ver qué ya está cubierto/.test(es),/Read this|volunteers maintain|Storefront|The purpose is/.test(es)], [true,true,true,false]);
  c('in English, the same words as before', [/Read this before drawing conclusions\. These points come from OpenStreetMap, which volunteers maintain\. Storefront churches, congregations renting school halls/.test(en),/A neighboring church doing good work is a partner to know, not a competitor to outflank\./.test(en)], [true,true]);
  c('nothing recorded nearby: said in both', [/^OpenStreetMap no registra lugares de culto a menos de 2 millas/.test(none.trim()),/^No places of worship are recorded in OpenStreetMap within 2 miles/.test(noneEn.trim())], [true,true]);
}); await T.sec(async()=>{
  console.log('\n-- (F) About Terrain: the nine tools --');
  const A=fs.readFileSync(path.join(ROOT,'about.html'),'utf8');
  const part=(a,b)=>{ const s=A.slice(A.indexOf(a)); return s.slice(0,s.indexOf(b)); };
  const en=part('id="tools"','id="who"'), es=part('id="herramientas"','id="para-quien"'), h=s=>[...s.matchAll(/<h3>([^<]*)<\/h3>/g)].map(m=>m[1]);
  c('English: nine, in the main menu\'s order and words', [/>Nine tools</.test(en),h(en)], [true,['Community Survey','Spiritual Gifts','Proposal','Evangelism Planner','Learn from other conferences','Compare your churches','Church Directory','Church Calendar','Promote']]);
  c('Spanish: the same nine', [/>Nueve herramientas</.test(es),h(es)], [true,['Encuesta comunitaria','Dones espirituales','Propuesta','Plan de evangelismo','Aprenda de otras asociaciones','Compare sus iglesias','Directorio de la iglesia','Calendario de la iglesia','Promover']]);
  c('the tool\'s old name is gone', /Make the Case|Presente su propuesta|Six tools|Seis herramientas/.test(A), false);
  c('three across or one: never one alone on a row', [/\.cards\.tools\{grid-template-columns:repeat\(3,/.test(A),/max-width:680px\)\{\.cards\.tools\{grid-template-columns:minmax\(0,1fr\)\}/.test(A),(A.match(/class="cards tools"/g)||[]).length], [true,true,2]);
}); T.done(); })();
