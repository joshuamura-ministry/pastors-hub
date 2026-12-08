// v10.82.1 · one flyer map. The pastor (8 Dec 2026): "So I'm wondering if the flyers map should be here on the on the front on the first
// part … or should the Flyers part like the radius in the map? Should it be somewhere else like when it comes to outreach?"; to moving it
// into the Evangelism Planner and making one flyer map of the two: "Yeah, I think that's probably better".
// Mail and doors (v10.78.0) leaves the Community Survey; its door-to-door and mail-out figures, its two rings and its homes ring by ring
// join the Planner's "Where the handbills go" (v10.64.0), on the same map as the four busiest areas. The homes are counted when the Planner
// asks, once a church a session. The census areas and the counts below are MADE UP; nothing here reaches the internet.
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const CH={lat:40.2048,lon:-75.0996};
const sq=(lat,lon,d)=>[[[lon-d,lat-d],[lon+d,lat-d],[lon+d,lat+d],[lon-d,lat+d],[lon-d,lat-d]]];
const mk=(i,dlat,dlon,dens,m)=>({geoid:'4201710'+i,name:'10'+i+'.0'+i,lat:CH.lat+dlat,lon:CH.lon+dlon,rings:sq(CH.lat+dlat,CH.lon+dlon,0.006),density:dens,dist:Math.hypot(dlat*69,dlon*53),home:i===1,score:10-i,need:5+i,m});
const Z=[
  mk(1,0,0,4200,{pop:5200,hh:2000,kidsShare:18,medAge:41,seniorsAlone:8,limEng:3,foreign:9,poverty:9}),
  mk(2,0.010,0.012,7800,{pop:6100,hh:2300,kidsShare:29,medAge:34,seniorsAlone:6,limEng:4,foreign:12,poverty:12}),
  mk(3,-0.012,0.006,6900,{pop:4800,hh:2100,kidsShare:14,medAge:52,seniorsAlone:15,limEng:2,foreign:6,poverty:7}),
  mk(4,0.006,-0.014,8800,{pop:7300,hh:2700,kidsShare:22,medAge:38,seniorsAlone:9,limEng:12,foreign:24,poverty:15}),
  mk(5,-0.016,-0.010,3100,{pop:3900,hh:1500,kidsShare:20,medAge:44,seniorsAlone:10,limEng:2,foreign:5,poverty:5}),
  mk(6,0.018,0.002,2500,{pop:3300,hh:1300,kidsShare:25,medAge:39,seniorsAlone:7,limEng:1,foreign:4,poverty:4}),
  mk(7,0.024,-0.020,1800,{pop:2900,hh:1100,kidsShare:19,medAge:47,seniorsAlone:12,limEng:1,foreign:3,poverty:3}),
  mk(8,-0.026,0.022,1500,{pop:2600,hh:1000,kidsShare:16,medAge:50,seniorsAlone:14,limEng:0,foreign:2,poverty:2})];
// the Census blocks within 5 miles and their homes (two counties), as v78-maps-reach counts them: ½ mile 1,200 homes, 5 miles 3,500
const SH=[{geoid:'42017101001',name:'1001',lat:CH.lat,lon:CH.lon,rings:sq(CH.lat,CH.lon,0.003)},
  {geoid:'42017101002',name:'1002',lat:CH.lat+1.5/69,lon:CH.lon,rings:sq(CH.lat+1.5/69,CH.lon,0.003)},
  {geoid:'42091200101',name:'2001',lat:CH.lat-2.5/69,lon:CH.lon,rings:sq(CH.lat-2.5/69,CH.lon,0.003)},
  {geoid:'42091200102',name:'2002',lat:CH.lat,lon:CH.lon+4.2/53,rings:sq(CH.lat,CH.lon+4.2/53,0.003)}];
const STUB=`window.__acs=[]; window.__env=[]; window.__go=null;
  fetchNearbyShapes=(c,R)=>{ window.__env.push(R); return new Promise(res=>{ window.__go=()=>res(${JSON.stringify(SH)}); }); };
  getJSON=async(u,l)=>{ window.__acs.push(u); const k=/county:(\\d+)/.exec(u)[1];
    return k==='017'?[['B25001_001E','B01003_001E','state','county','tract'],['1200','3000','42','017','101001'],['800','2100','42','017','101002']]
      :[['B25001_001E','B01003_001E','state','county','tract'],['1500','3600','42','091','200101'],['-666666666','400','42','091','200102']]; };`;
const setZ=P=>P.E(`ZONES={all:${JSON.stringify(Z)},scored:${JSON.stringify(Z)},church:${JSON.stringify(CH)},radius:1.8}; ZONES_STATE='ready'; drawZones();
  DATA.geo=Object.assign({},DATA.geo,{coords:{x:${CH.lon},y:${CH.lat}}});`);

(async()=>{ await T.sec(async()=>{
  const P=page({}); await ready(P); survey(P); await sleep(150);
  console.log('\n-- the Community Survey: no flyer map of its own --');
  const secs=P.qa('#sections section.blk h2').map(h=>h.textContent);
  c('no part "Mail and doors", no slot for it, no chip for it in the bar', [secs.includes('Mail and doors'),!!P.q('#reachslot'),P.qa('#secnav button').some(b=>b.textContent==='Mail and doors')], [false,false,false]);
  const ord=P.J(`(()=>{ const at=s=>{ const e=document.querySelector(s); if(!e) return -1; const all=[...document.querySelectorAll('#sections > *')]; return all.findIndex(x=>x===e||x.contains(e)); };
    return [at('#zoneslot'),at('#u-church')]; })()`);
  c('Where to look is followed by Your church', [ord[0]>=0,ord[1]===ord[0]+1], [true,true]);
  c('a survey loaded counts no homes (the Planner asks for them)', /loadReach\(/.test(P.E('run.toString()')), false);
  P.E(STUB); setZ(P); await sleep(30);
  c('the survey\'s own map keeps its plain ½ and 1 mile rings, no mail circle', [P.J('MAPGL.spec.zones.rings.map(r=>r.label)'),P.J('MAPGL.spec.zones.fillMi')], [['½ mi','1 mi'],0]);
  c('…and nothing counted yet', P.J('window.__env'), []);

  console.log('\n-- the Planner: Where the handbills go, the one flyer map --');
  P.E("openTool('planner')"); await sleep(150); P.q('#pl-demo').click(); await sleep(250);
  c('the Planner asks for the homes once it is drawn, and says it is counting', [P.J('window.__env'),P.txt('#pl-reach')], [[5.3],'Counting the homes around the church…']);
  c('…meanwhile the map: the four areas numbered, the plain rings', [P.J('MAPGL.spec.plan.nums.length'),P.J('MAPGL.spec.plan.rings.map(r=>r.label)'),P.J('MAPGL.spec.plan.fillMi')], [4,['½ mi','1 mi'],0]);
  P.E('window.__go()'); await sleep(100);
  c('counted: the blocks within 5.3 miles, the homes of the two counties they touch', [P.J('REACH_STATE'),P.J('window.__acs').length], ['ready',2]);
  const figs=P.qa('#pl-reach .rfig').map(f=>[f.className,f.querySelector('.k').textContent,f.querySelector('b').textContent]);
  c('two figures above the map: door to door (½ mile) and the mail-out (the country: 5 miles)', figs, [['rfig door','Door to door','1,200'],['rfig mail','A mail-out for an event','3,500']]);
  c('…each says how far and why', [/homes within ½ mile: walking distance, two by two/.test(P.txt('#pl-reach .rfig.door')),/homes within 5 miles: the homes here are far apart, so a ten-minute drive reaches farther/.test(P.txt('#pl-reach .rfig.mail'))], [true,true]);
  const order=P.J(`(()=>{ const w=document.getElementById('pl-mailw'); const at=s=>{ const e=w.querySelector(s); return e?[...w.querySelectorAll('*')].indexOf(e):-1; };
    return [at('#pl-mail h2'),at('#pl-reach'),at('#pl-mapbox'),at('.pmzs'),at('details.rfold'),at('.pl-eddm'),at('.phbs'),at('.psp')]; })()`);
  c('in order: the heading, the two figures, the map, the four areas, the homes ring by ring, Every Door Direct Mail, the handbills, Slide Preach', [order.every(x=>x>=0),order.every((x,i)=>!i||x>order[i-1])], [true,true]);
  const S=P.J('MAPGL.spec.plan');
  c('one map: the four busiest areas numbered, the mail circle filled, the door ring and the mail ring named', [S.nums.map(n=>n.n),S.fillMi,S.rings.map(r=>[r.mi,r.label,r.dash])], [[1,2,3,4],5,[[0.5,'Doors ½ mi',0],[5,'Mail 5 mi',0]]]);
  c('…the door ring gold, the mail ring in the accent (as the figures above it)', [S.rings[0].c,S.rings[1].c===S.col.acc], ['#E8B04B',true]);
  c('…framed to hold the mail ring with a little room', [S.fr.dy>(S.fillMi+0.3)/69,S.fr.dy<(S.fillMi+0.5)/69], [true,true]);
  c('…named for a screen reader', S.title, 'The four areas with the most people, the door-to-door ring and the mail-out ring');
  const circ=P.qa('#pl-mapbox svg circle').filter(x=>!x.closest('g.chmark'));
  c('the picture the same: the mail circle filled, a gold ring, an accent ring, the four numbers', [circ.some(x=>x.getAttribute('fill')==='var(--acc)'),circ.some(x=>x.getAttribute('stroke')==='#E8B04B'),circ.some(x=>x.getAttribute('stroke')==='var(--acc)'),P.qa('#pl-mapbox svg text').filter(t=>/^[1-4]$/.test(t.textContent)).length], [true,true,true,4]);
  c('the four areas, their handbills and Slide Preach, as before', [P.qa('#pl-mailw .pmz').length,P.qa('#pl-mailw .phb').length>0,!!P.q('#pl-mailw .psp a[href="https://slidepreach.com/"]')], [4,true,true]);
  const fold=P.q('#pl-mailw details.rfold');
  const rows=P.qa('#pl-mailw details.rfold .rtab tbody tr').map(r=>[r.className,...[...r.querySelectorAll('td')].map(t=>t.textContent)]);
  c('the homes ring by ring, folded under the areas', [!!fold,fold&&fold.open,P.txt('#pl-mailw details.rfold summary'),rows.map(r=>r.slice(0,3))], [true,false,'The homes ring by ring',[['door','½ mile','1,200'],['','1 mile','1,200'],['','2 miles','2,000'],['','3 miles','3,500'],['mail','5 miles','3,500']]]);
  const ln=P.q('#pl-mailw .pl-eddm a[href*="every-door-direct-mail"]');
  c('Every Door Direct Mail: choose the routes inside the mail-out ring; the price is the Post Office\'s', [!!ln,ln&&ln.getAttribute('target'),/choose the routes inside the mail-out ring\. It shows the price for the routes you choose\./.test(P.txt('#pl-mailw .pl-eddm')),/\$\d/.test(P.txt('#pl-mailw .pl-eddm'))], [true,'_blank',true,false]);
  c('door to door: on the door, never in the mailbox; young people only with two adults', /on the door, never in the mailbox; young people only with two adults/.test(P.txt('#pl-mailw .pl-eddm')), true);
  c('one flyer map in the whole app', P.qa('.mapbox').filter(b=>/^(reach)$/.test(b.dataset.mk||'')).length+P.qa('#reachbox').length, 0);

  console.log('\n-- once a church a session; + and − --');
  P.E('plannerRender(PLAN)'); await sleep(60);
  c('the Planner drawn again: nothing counted again, the figures at once', [P.J('window.__env').length,P.J('window.__acs').length,P.qa('#pl-reach .rfig').length], [1,2,2]);
  const pz=()=>{ const im=P.q('#pl-mapbox img.tile'); return im?+/\.org\/(\d+)\//.exec(im.getAttribute('src'))[1]:null; }, p0=pz();
  P.q('#pl-mapbox [data-mz="1"]').click(); await sleep(20);
  c('+ : a step nearer, drawn again in place, the rings kept', [pz(),P.J('MAPZ.plan'),!!P.q('#pl-mapbox'),P.J('MAPGL.spec.plan.fillMi')], [p0+1,1,true,5]);
  P.E('MAPZ.plan=0');

  console.log('\n-- the Census unreachable --');
  P.E(`fetchNearbyShapes=async()=>{ throw new Error('down'); }; DATA.geo=Object.assign({},DATA.geo,{coords:{x:-75.3,y:40.1}}); plannerRender(PLAN);`); await sleep(80);
  c('another church, the count fails: says so plainly, with Try again; the map without rings', [/could not be counted just now; the rest of the plan is unaffected/.test(P.txt('#pl-reach')),!!P.q('#pl-reach [data-reach-retry]'),P.J('MAPGL.spec.plan.fillMi')], [true,true,0]);
  P.E(`fetchNearbyShapes=async()=>${JSON.stringify(SH)};`);
  P.q('#pl-reach [data-reach-retry]').click(); await sleep(100);
  c('Try again: counted, the figures and the rings back', [P.J('REACH_STATE'),P.qa('#pl-reach .rfig').length,P.J('MAPGL.spec.plan.fillMi')>0], ['ready',2,true]);
  c('no page errors', P.errs, []);

  console.log('\n-- the stamps --');
  { const HTML=require('fs').readFileSync(require('path').resolve(__dirname,'..','index.html'),'utf8'), v=(HTML.match(/const VERSION = '(v[\d.]+)'/)||[])[1]||'';
    const six=[/TERRAIN {2}(v[\d.]+)/,/data-version="(v[\d.]+)"/,/name="terrain-version" content="(v[\d.]+)"/,/<title>[^<]*?(v[\d.]+)[^<]*<\/title>/,/id="ver"[^>]*>(v[\d.]+)</,/const VERSION = '(v[\d.]+)'/].map(r=>(HTML.match(r)||[])[1]||'');
    c('the six stamps agree (v10.82.1 or later)', [/^v10\.(82\.[1-9]\d*|8[3-9]\.\d+|9\d\.\d+|\d{3,}\.\d+)$/.test(v),six.every(x=>x===v)], [true,true]); }

  console.log('\n-- Spanish --');
  const E=page({lang:'es'}); await ready(E); survey(E); await sleep(150);
  c('the survey: no "Correo y puertas"', E.qa('#sections section.blk h2').some(h=>h.textContent==='Correo y puertas'), false);
  E.E(STUB); setZ(E); E.E("openTool('planner')"); await sleep(150); E.q('#pl-demo').click(); await sleep(250); E.E('window.__go&&window.__go()'); await sleep(100);
  c('the Planner\'s figures in Spanish', E.qa('#pl-reach .rfig .k').map(k=>k.textContent), ['Puerta a puerta','Un envío por correo para un evento']);
  c('no page errors (es)', E.errs, []);
}); T.done(); })();
