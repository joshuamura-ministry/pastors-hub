// v10.78.0 · the maps: + and −, opening one step further out, the church drawn as a church, only the blocks that stand out shaded; a new
// part of the survey, Mail and doors (the homes within ½, 1, 2, 3 and 5 miles, and how far to go door to door and for a mail-out); and an
// open Community resources card that no longer stretches the one beside it. The pastor (7 Dec 2026): "on the maps in terrain there's no
// place to zoom in or out. It's zoomed in only and it's a little bit too close … It should be a little bit out and I like the set center,
// which is the church too. It still looks a little cheap. It should look like a church there … when it shows most people or language or
// seniors it shouldn't have the everything highlighted … just show what the areas that we're looking at … and also should show the best
// radius for for mail outs for event … how far around the church … for a mail out or … canvassing … that could be another tab"; and "when I
// clicked food pantries the minister of councils tab opens up big like that". The census areas below are MADE UP.
// v10.82.1: Mail and doors left the survey for the Evangelism Planner's "Where the handbills go" (one flyer map; v82-1-one-flyer-map holds
// the move). The pastor (8 Dec 2026): "So I'm wondering if the flyers map should be here on the on the front on the first part … or should the Flyers part like the radius in
// the map? Should it be somewhere else like when it comes to outreach?"; to one flyer map in the Planner: "Yeah, I think that's probably better". Its counting, its advice
// and its figures are checked here where they now are.
const {sleep,checker,page,ready,survey}=require('./v45-helpers.js');
const fs=require('fs'), path=require('path');
const HTML=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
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
const zOf=P=>{ const im=P.q('#zoneslot .mapbox img.tile'); const m=im&&/tile\.openstreetmap\.org\/(\d+)\//.exec(im.getAttribute('src')); return m?+m[1]:null; };

(async()=>{ await T.sec(async()=>{
  const P=page({}); await ready(P); survey(P); await sleep(150);
  P.E(`ZONES={all:${JSON.stringify(Z)},scored:${JSON.stringify(Z)},church:${JSON.stringify(CH)},radius:1.8}; ZONES_STATE='ready'; drawZones();`); await sleep(40);

  console.log('\n-- the map opens one step further out, and zooms --');
  const fit=P.E(`(()=>{ const top=[...ZONES.scored].sort((a,b)=>(VIEWS[ZVIEW].key(b)||0)-(VIEWS[ZVIEW].key(a)||0)).slice(0,4); return basemap(ZONES.church,top,ZONES.all,1.8).z; })()`);
  c('the frame that fits the reach, then one step out: the tiles are drawn one zoom level wider', zOf(P), fit-1);
  const zb=P.qa('#zoneslot .mapbox .mapzoom button');
  c('+ and − on the map, each named for a screen reader', zb.map(b=>[b.textContent,b.getAttribute('aria-label')]), [['+','Zoom in'],['−','Zoom out']]);
  zb[0].click(); await sleep(20);
  c('+ : one step nearer, the map drawn again in place (the blocks list below untouched)', [zOf(P),P.J('MAPZ.zones'),P.qa('#zoneslot .mapbox').length,P.qa('#zoneslot details.zone').length], [fit,1,1,4]);
  for(let i=0;i<6;i++){ P.q('#zoneslot .mapbox [data-mz="-1"]').click(); await sleep(5); }
  c('− as far as it goes: four steps out, then the button rests', [P.J('MAPZ.zones'),zOf(P),P.q('#zoneslot .mapbox [data-mz="-1"]').disabled,P.q('#zoneslot .mapbox [data-mz="1"]').disabled], [-4,fit-5,true,false]);
  P.E('MAPZ.zones=0'); P.E('drawZones()'); await sleep(10);
  c('a zoom step never moves the church out of the middle', P.E(`(()=>{ const b=basemap(ZONES.church,[],ZONES.all,1.8,3); const q=b.P(ZONES.church.lon,ZONES.church.lat); return [Math.round(q[0]),Math.round(q[1])].join(','); })()`), '320,235');
  c('the frame never zooms past the tiles there are (3 to 18)', P.J(`[basemap(ZONES.church,[],[],1.8,-40).z,basemap(ZONES.church,[],[],1.8,40).z]`), [3,18]);

  console.log('\n-- the church, drawn as a church, with its name --');
  const mark=P.q('#zoneslot svg g.chmark');
  c('the church: its walls and steeple, a glow at its foot, and its name in a pill under it', [!!mark,mark&&mark.querySelectorAll('path').length>=4,mark&&mark.querySelector('ellipse')!==null,mark&&mark.querySelector('text').textContent], [true,true,true,'Bucks County SDA']);
  c('…the old ring-and-cross marker is gone', P.qa('#zoneslot svg line').length, 0);
  c('a very long name is cut with an ellipsis, so the pill fits the map', P.E(`(()=>{ const x=document.createElement('div'); x.innerHTML='<svg>'+churchMarkSVG(100,100,'The Very Long Name Seventh-day Adventist Church of the Valley')+'</svg>'; return x.querySelector('text').textContent; })()`), 'The Very Long Name Seventh-day…');

  console.log('\n-- only the blocks that stand out are shaded --');
  const shaded=()=>P.qa('#zoneslot svg.mapsvg path').filter(p=>p.getAttribute('fill')!=='none'&&!p.closest('g.chmark')).length;
  const plain=()=>P.qa('#zoneslot svg.mapsvg path').filter(p=>p.getAttribute('fill')==='none').length;
  c('"Greatest need": the four numbered blocks shaded, the other four a faint outline', [shaded(),plain(),P.txt('#zoneslot .zscale span')], [4,4,'Shaded: 4 blocks']);
  for(const v of ['population','seniors','language']){ P.q(`#zoneslot .zviews [data-v="${v}"]`).click(); await sleep(15);
    c(`"${P.J('VIEWS.'+v+'.label')}": the same, the four highest on it shaded`, [shaded(),plain()], [4,4]); }
  c('the words say so', /Only the blocks that stand out on the measure you choose are shaded/.test(P.txt('#zoneslot .movehead')), true);
  c('a measure no block has any of shades nothing but the numbered ones', P.J(`zoneShown(${JSON.stringify(Z.map(z=>({...z,m:{...z.m,limEng:0,foreign:0}})))},'language',[]).n`), 0);
  c('a wider reach (40 blocks): the top quarter, twelve at most', P.J(`(()=>{ const L=Array.from({length:40},(_,i)=>({geoid:'g'+i,need:i+1,m:{}})); const L2=Array.from({length:80},(_,i)=>({geoid:'h'+i,need:i+1,m:{}})); return [zoneShown(L,'need',[]).n,zoneShown(L2,'need',[]).n]; })()`), [10,12]);

  console.log('\n-- Mail and doors: the homes ring by ring (since v10.82.1 in the Planner) --');
  // v10.82.1 (stale, not a regression): the pastor (8 Dec 2026), "So I'm wondering if the flyers map should be here on the on the front on the first part … or should the Flyers part like the radius in
  // the map? Should it be somewhere else like when it comes to outreach?"; to one flyer map in the Planner: "Yeah, I think that's probably better".
  // Mail and doors is no longer a part of the survey, nor a chip in its bar; the Planner's "Where the handbills go" draws it (below)
  const secs=P.qa('#sections section.blk h2').map(h=>h.textContent);
  c('no part of its own in the survey any more, no chip in the bar, no slot (it is in the Planner)', [secs.includes('Mail and doors'),P.qa('#secnav button').some(b=>b.textContent==='Mail and doors'),!!P.q('#reachslot')], [false,false,false]);
  // his words (7 Dec 2026): "… put under fill-in information CHURCH information in order to see how we can meet those needs … at the very end
  // you can put in the community resources that would be at the very bottom of the page"; then, of the church first: "this is a good way yes"
  const ord=P.J(`(()=>{ const at=s=>{ const e=document.querySelector(s); if(!e) return -1; const all=[...document.querySelectorAll('#sections > *')]; return all.findIndex(x=>x===e||x.contains(e)); };
    return [at('#zoneslot'),at('#u-church'),at('#u-needs'),at('#helpslot')]; })()`);
  // v10.82.1: the order without Mail and doors (now in the Planner)
  c('the order: Where to look, Your church, Neighborhood needs, then Community resources at the very bottom', [ord.every(x=>x>=0),ord.every((x,i)=>!i||x>ord[i-1]),P.J(`(()=>{ const all=[...document.querySelectorAll('#sections > *')].filter(x=>x.matches('section.blk,#u-needs')); const i=all.findIndex(x=>x.contains(document.querySelector('#helpslot'))); return all.slice(i+1).map(x=>(x.querySelector('h2')||{}).textContent||x.id); })()`)], [true,true,['Proposal']]);
  c('…"Your church" says why it comes before the needs', /Fill this in before the needs below: people, rooms and skills\. A proposal to meet a need is checked against it/.test(P.txt('#u-church')), true);
  // reachShare: the share of a block inside each circle
  const share=(lat0,lon0,d)=>P.J(`reachShare(${JSON.stringify(sq(lat0,lon0,d))},${JSON.stringify(CH)},REACH_RINGS).map(x=>Math.round(x*100))`);
  c('a small block at the church: wholly inside every circle', share(CH.lat,CH.lon,0.002), [100,100,100,100,100]);
  c('a block 8 miles off: in none', share(CH.lat+8/69,CH.lon,0.004), [0,0,0,0,0]);
  // a block centred on the church, 4 miles tall and about 3.05 wide (2/69 of a degree each way: a degree of longitude is shorter here)
  const big=share(CH.lat,CH.lon,2/69), A=4*2*(2/69)*69*Math.cos(CH.lat*Math.PI/180);
  c('a big block around the church: the share inside each circle is its area\'s (½ mile ≈ 6%, 1 mile ≈ 26%; 3 miles all of it)', [Math.abs(big[0]-Math.PI*0.25/A*100)<=1.5,Math.abs(big[1]-Math.PI/A*100)<=2,big[2]<100,big[3],big[4]], [true,true,true,100,100]);
  c('a block that straddles a ring is split, never counted whole', P.J(`(()=>{ const f=reachShare(${JSON.stringify(sq(CH.lat+1/69,CH.lon,0.5/69))},${JSON.stringify(CH)},REACH_RINGS); return [f[0],f[1]>0&&f[1]<1,f[2]]; })()`), [0,true,1]);
  // the advice
  const adv=(h05,p3)=>P.J(`reachAdvice([{r:0.5,homes:${h05},pop:0},{r:1,homes:0,pop:0},{r:2,homes:0,pop:0},{r:3,homes:0,pop:${p3}},{r:5,homes:0,pop:0}])`);
  c('a city (3,000 people a square mile or more within 3 miles): mail within 2 miles; door to door within ½ mile', [adv(400,90000).mail,adv(400,90000).kind,adv(400,90000).door], [2,'city',0.5]);
  c('the suburbs: 3 miles', [adv(400,30000).mail,adv(400,30000).kind], [3,'suburb']);
  c('the country (under 600 a square mile): 5 miles; door to door within 1 mile where ½ mile holds fewer than 150 homes', [adv(60,9000).mail,adv(60,9000).kind,adv(60,9000).door], [5,'country',1]);

  console.log('\n-- the homes counted: the blocks within 5 miles, every county they touch --');
  const SH=[{geoid:'42017101001',name:'1001',lat:CH.lat,lon:CH.lon,rings:sq(CH.lat,CH.lon,0.003)},
    {geoid:'42017101002',name:'1002',lat:CH.lat+1.5/69,lon:CH.lon,rings:sq(CH.lat+1.5/69,CH.lon,0.003)},
    {geoid:'42091200101',name:'2001',lat:CH.lat-2.5/69,lon:CH.lon,rings:sq(CH.lat-2.5/69,CH.lon,0.003)},
    {geoid:'42091200102',name:'2002',lat:CH.lat,lon:CH.lon+4.2/53,rings:sq(CH.lat,CH.lon+4.2/53,0.003)}];
  P.E(`window.__acs=[]; window.__env=[]; fetchNearbyShapes=async(c,R)=>{ window.__env.push(R); return ${JSON.stringify(SH)}; };
    getJSON=async(u,l)=>{ window.__acs.push(u); const k=/county:(\\d+)/.exec(u)[1];
      return k==='017'?[['B25001_001E','B01003_001E','state','county','tract'],['1200','3000','42','017','101001'],['800','2100','42','017','101002']]
        :[['B25001_001E','B01003_001E','state','county','tract'],['1500','3600','42','091','200101'],['-666666666','400','42','091','200102']]; };
    DATA.geo=Object.assign({},DATA.geo,{coords:{x:${CH.lon},y:${CH.lat}}}); loadReach(DATA.geo);`);
  await sleep(80);
  // v10.82.1: the figures, the table and the map are the Planner's now ("Where the handbills go"); opened on its demo, the homes already counted
  P.E("openTool('planner')"); await sleep(150); P.q('#pl-demo').click(); await sleep(250);
  c('the blocks within 5.3 miles; the homes and people of each county they are in (two here), one call each', [P.J('window.__env'),P.J('window.__acs').length,P.J('window.__acs').map(u=>/county:(\d+)/.exec(u)[1]).sort(),P.J('window.__acs').every(u=>/get=B25001_001E,B01003_001E&/.test(u))], [[5.3],2,['017','091'],true]);
  c('the rings: each block in the circles it lies in (a Census "no figure" counts as none)', P.J('REACH.rings'), [{r:0.5,homes:1200,pop:3000},{r:1,homes:1200,pop:3000},{r:2,homes:2000,pop:5100},{r:3,homes:3500,pop:8700},{r:5,homes:3500,pop:9100}]);
  c('ready, and drawn in the Planner', [P.J('REACH_STATE'),P.qa('#pl-reach .rfig').length], ['ready',2]);
  const figs=P.qa('#pl-reach .rfig').map(f=>[f.querySelector('.k').textContent,f.querySelector('b').textContent,f.querySelector('.s').textContent]);
  c('two figures: door to door (½ mile) and the mail-out (here the country: 5 miles)', figs.map(f=>f.slice(0,2)), [['Door to door','1,200'],['A mail-out for an event','3,500']]);
  c('…each says how far and why', [/homes within ½ mile: walking distance, two by two/.test(figs[0][2]),/homes within 5 miles: the homes here are far apart, so a ten-minute drive reaches farther/.test(figs[1][2])], [true,true]);
  const rows=P.qa('#pl-mailw details.rfold .rtab tbody tr').map(r=>[r.className,...[...r.querySelectorAll('td')].map(t=>t.textContent)]);
  c('the table: five rings with homes and people, the door ring and the mail ring marked', rows.map(r=>r.slice(0,4)), [['door','½ mile','1,200','3,000'],['','1 mile','1,200','3,000'],['','2 miles','2,000','5,100'],['','3 miles','3,500','8,700'],['mail','5 miles','3,500','9,100']]);
  c('…and what each is good for, no two rows the same', rows.map(r=>r[4]), ['Door to door and door hangers: walking distance, two by two.','Door hangers with a few teams, or a small mail-out.','A small mail-out, closer in.','A smaller mail-out.','A mail-out for an event: about a ten-minute drive here.']);
  const ln=P.q('#pl-mailw .pl-eddm a[href*="every-door-direct-mail"]');
  // v10.82.1: one Every Door Direct Mail line in the Planner; with the homes counted it names the mail-out ring on the map
  c('Every Door Direct Mail: choose the routes inside the mail-out ring; the price is the Post Office’s (no figure here to go stale)', [!!ln,ln&&ln.getAttribute('target'),/choose the routes inside the mail-out ring\. It shows the price for the routes you choose\./.test(P.txt('#pl-mailw .pl-eddm')),/\$\d/.test(P.txt('#pl-mailw .pl-eddm'))], [true,'_blank',true,false]);
  c('door to door: on the door, never in the mailbox; young people only with two adults', /on the door, never in the mailbox; young people only with two adults/.test(P.txt('#pl-mailw .pl-eddm')), true);
  const ringLab=()=>P.qa('#pl-mapbox svg text').filter(t=>/mi$/.test(t.textContent)).map(t=>({t:t.textContent,x:+t.getAttribute('x')})).sort((a,b)=>a.x-b.x);
  const crowd=L=>L.some((l,i)=>i&&L[i-1].x+L[i-1].t.length*7.6+6>l.x);
  // v10.82.1: one map, the Planner's: the four busiest areas with the mail-out circle filled and two rings, the door ring and the mail ring,
  // named for what they are (the survey's plain ½ and 1 mile rings give way to them; the homes ring by ring are in the table)
  const pc=()=>P.qa('#pl-mapbox svg circle').filter(x=>!x.closest('g.chmark')&&x.getAttribute('r')!=='16');
  c('…and the four busiest areas numbered on it', P.qa('#pl-mapbox svg circle[r="16"]').length, 4);
  c('the map: the mail-out circle filled, two rings (the door ring gold, the mail ring in the accent), the church and its name, + and −', [pc().length,pc().filter(x=>x.getAttribute('fill')==='var(--acc)').length,pc().some(x=>x.getAttribute('stroke')==='#E8B04B'),pc().some(x=>x.getAttribute('stroke')==='var(--acc)'),!!P.q('#pl-mapbox svg g.chmark'),P.qa('#pl-mapbox .mapzoom button').length], [3,1,true,true,true,2]);
  c('…the rings labelled on their right, never crowded, the mail ring always kept', [ringLab().every(l=>['Doors ½ mi','Mail 5 mi'].includes(l.t)),ringLab().some(l=>l.t==='Mail 5 mi'),crowd(ringLab())], [true,true,false]);
  const rz=()=>{ const im=P.q('#pl-mapbox img.tile'); return +/\.org\/(\d+)\//.exec(im.getAttribute('src'))[1]; }, r0=rz();
  P.q('#pl-mapbox [data-mz="1"]').click(); await sleep(15);
  c('…its zoom is its own (the survey map keeps its step)', [rz(),P.J('MAPZ.plan'),P.J('MAPZ.zones')], [r0+1,1,0]);
  c('…closer in, both rings named, still never crowded', [ringLab().map(l=>l.t).sort(),crowd(ringLab())], [['Doors ½ mi','Mail 5 mi'],false]);
  P.E('MAPZ.plan=0; plannerRender(PLAN)'); await sleep(30);
  P.E('render(); plannerRender(PLAN)'); await sleep(60);
  c('a redraw of the report and the Planner keeps the homes counted (no second count)', [P.qa('#pl-reach .rfig').length,P.J('window.__acs').length], [2,2]);
  P.E(`loadReach(DATA.geo)`); await sleep(40);
  c('…and the same church asked again is not counted again', P.J('window.__acs').length, 2);
  // v10.82.1: another church's count fails while the Planner is drawn for it
  P.E(`fetchNearbyShapes=async()=>{ throw new Error('down'); }; DATA.geo=Object.assign({},DATA.geo,{coords:{x:-75.3,y:40.1}}); loadReach(DATA.geo)`); await sleep(40);
  c('the Census unreachable: says so plainly, with Try again', [P.J('REACH_STATE'),/could not be counted just now/.test(P.txt('#pl-reach')),!!P.q('#pl-reach [data-reach-retry]')], ['failed',true,true]);
  P.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:${CH.lon},y:${CH.lat}}})`);
  c('no page errors', P.errs, []);

  console.log('\n-- the Evangelism Planner’s map zooms too --');
  P.E("openTool('planner')"); await sleep(150); P.q('#pl-demo').click(); await sleep(250);
  const pz=()=>{ const im=P.q('#pl-mapbox img.tile'); return im?+/\.org\/(\d+)\//.exec(im.getAttribute('src'))[1]:null; }, p0=pz();
  c('"Where the handbills go": the map with + and −, the church drawn', [!!P.q('#pl-mapbox .mapzoom'),!!P.q('#pl-mapbox g.chmark')], [true,true]);
  P.q('#pl-mapbox [data-mz="-1"]').click(); await sleep(20);
  c('…a step out redraws it in place, still the planner’s map', [pz(),!!P.q('#pl-mapbox'),P.J('MAPZ.plan')], [p0-1,true,-1]);
  c('no page errors (planner)', P.errs, []);

  console.log('\n-- Spanish --');
  const S=page({lang:'es'}); await ready(S); survey(S); await sleep(150);
  S.E(`ZONES={all:${JSON.stringify(Z)},scored:${JSON.stringify(Z)},church:${JSON.stringify(CH)},radius:1.8}; ZONES_STATE='ready'; drawZones();`); await sleep(30);
  // v10.82.1: the figures are the Planner's now; the survey has no "Correo y puertas"
  S.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:${CH.lon},y:${CH.lat}}}); REACH={church:${JSON.stringify(CH)},rings:[{r:0.5,homes:900,pop:2000},{r:1,homes:3000,pop:7000},{r:2,homes:9000,pop:21000},{r:3,homes:16000,pop:38000},{r:5,homes:40000,pop:90000}]}; REACH_STATE='ready';`); await sleep(20);
  S.E("openTool('planner')"); await sleep(150); S.q('#pl-demo').click(); await sleep(250);
  c('the figures (in the Planner) and the zoom in Spanish; no "Correo y puertas" in the survey', [S.qa('#sections section.blk h2').some(h=>h.textContent==='Correo y puertas'),S.qa('#pl-reach .rfig .k').map(k=>k.textContent),S.q('#zoneslot [data-mz="1"]').getAttribute('aria-label')], [false,['Puerta a puerta','Un envío por correo para un evento'],'Acercar']);
  c('…the suburbs here (38,000 people within 3 miles): the mail-out at 3 miles', S.qa('#pl-mailw details.rfold .rtab tr.mail td')[0].textContent, '3 millas');
  c('…the rings past it in a city or suburb: the next wider, then the widest (never the same line twice)', P.E(`(()=>{ const A={mail:2,door:0.5}; return [reachUse(3,A),reachUse(5,A),reachUse(1,A)].join(' | '); })()`), 'A wider mail-out, for a big series. | The widest reach, for a large series with a larger budget. | Door hangers with a few teams, or a small mail-out.');
  c('the figures never wear the doctrines\' "Reach →" badge (their own class)', [S.q('#pl-reach').className,S.q('#pl-mailw details.rfold > div').className], ['mreach','mreach']);
  c('no page errors (es)', S.errs, []);

  console.log('\n-- a light screen, on his tap (Terrain starts dark) --');
  // his words (7 Dec 2026): "an option to go to a light screen … from dark to light … I would like it to start off dark so if they want to
  // have it light, they can click a button and we'll convert everything"
  { const D=page({}); await ready(D); survey(D); await sleep(150);
    D.E(`ZONES={all:${JSON.stringify(Z)},scored:${JSON.stringify(Z)},church:${JSON.stringify(CH)},radius:1.8}; ZONES_STATE='ready'; ZONES_R=1.8; drawZones();`); await sleep(30);
    const lb=()=>D.q('#lightbtn');
    c('it starts dark; beside the language button a sun, named "Light screen"', [D.q('html').getAttribute('data-theme'),!!lb(),lb().nextElementSibling&&lb().nextElementSibling.id,lb().getAttribute('aria-label'),/<circle/.test(lb().innerHTML),D.J("localStorage.getItem('terrain-theme')")], ['dark',true,'langbtn','Light screen',true,null]);
    lb().click(); await sleep(60);
    c('a tap: the whole app light, kept on this device, the browser told (its own controls light too), the button now a moon, "Dark screen"', [D.q('html').getAttribute('data-theme'),D.J("localStorage.getItem('terrain-theme')"),D.q('meta[name="color-scheme"]').content,lb().getAttribute('aria-label'),lb().getAttribute('aria-pressed'),/<path d="M20\.5/.test(lb().innerHTML)], ['light','light','light','Dark screen','true',true]);
    // v10.82.1: Mail and doors is in the Planner now (no #reachslot in the survey)
    c('…the survey drawn again in place (the maps and charts in the light colours), the needs still there', [!!D.q('#zoneslot .mapbox'),!!D.q('#reachslot'),!!D.q('#u-needs'),D.errs], [true,false,true,[]]);
    lb().click(); await sleep(60);
    c('another tap: dark again, nothing kept (dark is where it starts)', [D.q('html').getAttribute('data-theme'),D.J("localStorage.getItem('terrain-theme')"),D.q('meta[name="color-scheme"]').content,lb().getAttribute('aria-label')], ['dark',null,'dark','Light screen']); }
  { const D2=page({store:{'terrain-theme':'light'}}); await ready(D2);
    c('a device that chose light opens light, before anything is drawn (set in the head)', [D2.q('html').getAttribute('data-theme'),D2.q('meta[name="color-scheme"]').content,D2.q('#lightbtn').getAttribute('aria-label')], ['light','light','Dark screen']);
    const D3=page({lang:'es'}); await ready(D3);
    c('in Spanish: "Pantalla clara"', D3.q('#lightbtn').getAttribute('aria-label'), 'Pantalla clara');
    c('the head sets it only off a neighbour\'s card page (the card keeps its own look)', /if\(\/\^#connect=\/i\.test\(location\.hash\|\|''\)\)\{[^}]*return;\}\s*\/\* v10\.78\.0: a light screen/.test(HTML), true);
    c('no page errors (light)', [D2.errs,D3.errs], [[],[]]); }

  console.log('\n-- Community resources: an open card never stretches its neighbour --');
  // v10.82.0 (stale, not a regression): the pastor's next word (7 Dec 2026), "it's not symmetrical the food pantry is smaller": closed cards
  // stretch to their row again, and an open card and its neighbour keep their own height, which is what this check was for
  c('an open card and its neighbour keep their own height (the closed cards of a row one height)', [/#helpslot\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:10px 14px;align-items:stretch\}/.test(HTML),/#helpslot>\.suggroup\[open\]:nth-child\(odd\)\+\.suggroup\{align-self:start\}/.test(HTML)], [true,true]);
}); T.done(); })();
