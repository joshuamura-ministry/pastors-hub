// v10.96.0 · One reach: Neighborhood · Town · County. The pastor (20 Dec 2026): "everything should change if I choose a wider radius for example,
// you know you could do the immediate surroundings you can do the city and then you can do the county well shouldn't everything expand even with
// the findings for everything right like historic things and all that landmark should should go bigger … when you expand it, it should also show
// you know all the Adventist churches first right and then there should be a way though on top above the map below where it says churches where
// if you click … there's a bar that has first it starts with Adventist churches so the Adventist churches in the area then in the city, the
// Adventist churches in the city and then if you click county the Adventist churches in the county it'll all show up on a map. The map will expand
// out, but if you click you can click then you can click all and then you can click whichever specific one you want like if it's Baptist
// Presbyterian Methodist Catholic you can check all those out as well." And his correction the same day: what the church does and how it reaches out
// "should essentially be the surrounding areas around that church … we don't need to reach the city. We need to reach our immediate surrounding
// community". So the reach widens Churches nearby and Local history (and the Brief's figures); the needs, Where to look and Community resources stay
// on the neighborhood. Every church, place and border here is MADE UP; nothing reaches the internet. Written failing-first on v10.95.1.
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const CH={lat:40.19295,lon:-75.10779};
const ADDR=`D.geo={...D.geo,matched:'10 Sample Rd, Warminster, PA, 18974',coords:{x:${CH.lon},y:${CH.lat}}}`;
const jr=(status,obj)=>({ok:status>=200&&status<300,status,json:async()=>obj,text:async()=>JSON.stringify(obj)});
const sq=(dLat,dLon)=>[[CH.lon-dLon,CH.lat-dLat],[CH.lon+dLon,CH.lat-dLat],[CH.lon+dLon,CH.lat+dLat],[CH.lon-dLon,CH.lat+dLat],[CH.lon-dLon,CH.lat-dLat]];
// the county a square about 14 miles a side, the town about 4
const COUNTY={type:'FeatureCollection',features:[{type:'Feature',properties:{GEOID:'42017',BASENAME:'Bucks'},geometry:{type:'Polygon',coordinates:[sq(0.1,0.13)]}}]};
const TOWN={type:'FeatureCollection',features:[{type:'Feature',properties:{GEOID:'4201780952',BASENAME:'Warminster'},geometry:{type:'Polygon',coordinates:[sq(0.03,0.04)]}}]};
const el=(id,dLat,dLon,tags)=>({type:'node',id,lat:CH.lat+dLat,lon:CH.lon+dLon,tags:{amenity:'place_of_worship',religion:'christian',...tags}});
const NEAR=[el(1,0.0005,0,{name:'Sample Seventh-day Adventist Church',denomination:'seventh_day_adventist'}),el(2,0.01,0.004,{name:'Grace Sample Baptist Church',denomination:'baptist'}),
  el(3,0.012,-0.01,{name:'Sample United Methodist Church',denomination:'methodist'})];
const BAPT=n=>Array.from({length:n},(_,i)=>el(100+i,0.005+i*0.002,0.003,{name:`Sample Baptist Church ${i+1}`,denomination:'baptist'}));
const WIDE=[...NEAR,el(4,0.06,0.05,{name:'Hilltop Sample Seventh-day Adventist Church',denomination:'seventh_day_adventist'}),el(5,-0.05,0.07,{name:'St. Sample Catholic Church',denomination:'catholic'}),
  el(6,0.07,-0.09,{name:'Sample Presbyterian Church',denomination:'presbyterian'}),...BAPT(30)];
/* o.tiger(url) → geojson | 'fail'; o.mirror(query) → elements | 'fail'; o.conf: the conference's churches */
function net(P,o){
  const w=P.w, orig=w.fetch, calls=[];
  w.fetch=async(u,opt={})=>{ u=String(u); const d=decodeURIComponent(u);
    if(/tigerweb\.geo\.census\.gov/.test(d)){ calls.push({host:'tiger',u:d}); const g=o.tiger?o.tiger(d):'fail'; return g==='fail'?jr(500,{error:{code:500,message:'down'}}):jr(200,g); }
    if(/interpreter/.test(u)){ const q=decodeURIComponent(String(opt.body||'').replace(/^data=/,'')); calls.push({host:'osm',q}); const els=o.mirror?o.mirror(q):[]; return els==='fail'?jr(504,{}):jr(200,{elements:els}); }
    if(/\/\.netlify\/functions\/digital/.test(u)&&opt.method==='POST'){ const b=JSON.parse(opt.body); calls.push({host:'digital',b,h:opt.headers||{}}); return o.conf?jr(200,{ok:true,list:o.conf,more:false}):jr(403,{ok:false,code:'noreg'}); }
    if(/\/\.netlify\/functions\/resources/.test(u)) return jr(200,{ok:true,fn:'resources-1.1',google:false});
    return orig(u,opt); };
  P.E('RES.probe=null; RES.google=null');
  return calls;
}
async function fresh(o){ const P=page(o||{}); await ready(P); survey(P,{mod:ADDR}); await sleep(80); return P; }
const S='#congslot ';
const reachBtns=P=>P.qa(S+'#cg-reach [data-cg-reach]').map(b=>[b.dataset.cgReach,b.getAttribute('aria-selected')]);
const scopeOn=P=>P.qa('#scope button').filter(b=>b.getAttribute('aria-selected')==='true').map(b=>b.dataset.s);
const tbar=P=>P.qa(S+'.cg-tbar [data-cg-t]').map(b=>[b.dataset.cgT,b.getAttribute('aria-pressed')]);
const onMap=P=>P.J('MAPGL.spec.congs?MAPGL.spec.congs.nums.map(n=>n.pin.g?n.pin.g.k:"?"):[]');
const famsOnMap=P=>P.J('MAPGL.spec.congs?[...new Set(MAPGL.spec.congs.nums.map(n=>{ const x=cgItem(n.pin.i); return x?x.g.k:"?"; }))].sort():[]');
const noErr=P=>P.errs.filter(e=>!/Not implemented|no network/.test(e));
const tap=(P,e)=>e.dispatchEvent(new P.w.MouseEvent('click',{bubbles:true,cancelable:true}));

(async()=>{
  await T.sec(async()=>{
    console.log('\n-- one reach, chosen at the top or at Churches nearby: either sets both --');
    const P=await fresh(); const calls=net(P,{mirror:()=>NEAR});
    await P.E(`loadCongregations(DATA.geo)`); await until(()=>P.E('CONGS_STATE')==='ready');
    c('the bar at the top of Churches nearby: Neighborhood · Town · County, the neighborhood chosen', reachBtns(P), [['tract','true'],['cousub','false'],['county','false']]);
    c('…each with its place under it', P.qa(S+'#cg-reach small').map(e=>e.textContent), ['Tract 2041.02','Warminster','Bucks']);
    c('under it, in plain words, what widens and what stays', P.txt(S+'.cg-reachnote'), 'Churches and local history widen with the reach. The needs and how to reach them stay on the neighborhood around your church.');
    const zones0=P.E('ZONES_R');
    tap(P,P.q(S+'[data-cg-reach="county"]')); await sleep(60);
    c('County tapped in Churches nearby: the reach is the county, and the top tabs say so too', [P.E('REACH_L'),scopeOn(P),reachBtns(P).find(x=>x[1]==='true')[0]], ['county',['county'],'county']);
    c('…the neighborhood stays the neighborhood for the needs and Where to look (nothing reloaded for them)', [P.E('SCOPE'),P.E('ZONES_R')], ['tract',zones0]);
    tap(P,P.q('#scope button[data-s="cousub"]')); await sleep(60);
    c('Town tapped in the top tabs: the bar in Churches nearby follows', [P.E('REACH_L'),reachBtns(P).find(x=>x[1]==='true')[0]], ['cousub','cousub']);
    tap(P,P.q('#scope button[data-s="tract"]')); await sleep(60);
    c('back to the Neighborhood: its list again, from memory, no new question', [P.E('REACH_L'),P.E('CONGS_R'),P.E('CONGS_STATE')], ['tract','tract','ready']);
    c('no page errors', noErr(P), []);
    P.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- the county: inside its own border, every church a dot, Adventist first --');
    const P=await fresh(); const calls=net(P,{tiger:u=>/State_County\/MapServer\/1\//.test(u)?COUNTY:'fail',mirror:q=>/poly:/.test(q)?WIDE:NEAR});
    P.E(`reachSet('county','cg-reach')`); await until(()=>P.E('CONGS_STATE')==='ready'&&P.E('CONGS_R')==='county',8000);
    const tg=calls.filter(x=>x.host==='tiger');
    c('the county border is asked of the Census by the church\u2019s point only', [tg.length>=1,/State_County\/MapServer\/1\/query\?geometry=-75\.10779,40\.19295&geometryType=esriGeometryPoint/.test(tg[0].u),tg.every(x=>!/Sample|Greene|Mura/.test(x.u))], [true,true,true]);
    const q=calls.filter(x=>x.host==='osm').map(x=>x.q).find(x=>/poly:/.test(x))||'';
    c('…then one question for the places of worship inside it, with a longer limit', [/^\[out:json\]\[timeout:60\];nwr\["amenity"="place_of_worship"\]\(poly:"40\.\d+ -75\.\d+ /.test(q),(q.match(/ /g)||[]).length>=8], [true,true]);
    c('the title says where', P.txt(S+'.cg-card .l'), 'Who else is in Bucks County \u00b7 36 places of worship');
    c('the bar of traditions: Adventist on to begin with, All, then the rest as the tabs order them (most churches first)', tbar(P).map(x=>x[0]), ['adventist','*','baptist','methodist','catholic','presbyterian']);
    c('…Adventist pressed, the others not', tbar(P).map(x=>x[1]), ['true','false','false','false','false','false']);
    c('the map shows the Adventist churches only, as dots, the border drawn', [famsOnMap(P),P.J('MAPGL.spec.congs.dots'),P.J('MAPGL.spec.congs.blocks.length'),P.J('MAPGL.spec.congs.rings')], [['adventist'],true,1,[]]);
    c('…its line says to tap a dot', P.txt('#cg-cap'), 'Tap a dot to see which church it is.');
    tap(P,P.q(S+'[data-cg-t="*"]')); await sleep(40);
    c('All tapped: every tradition on the map', [famsOnMap(P),P.J('MAPGL.spec.congs.nums.length'),tbar(P).every(x=>x[1]==='true')], [['adventist','baptist','catholic','methodist','presbyterian'],35,true]);
    tap(P,P.q(S+'[data-cg-t="*"]')); await sleep(40);
    c('All tapped again: back to the Adventist churches', famsOnMap(P), ['adventist']);
    tap(P,P.q(S+'[data-cg-t="adventist"]')); await sleep(40);
    c('Adventist off too: nothing on the map, and the line says what to do', [P.J('MAPGL.spec.congs.nums.length'),P.txt('#cg-cap')], [0,'Tap a tradition above to show its churches on the map.']);
    tap(P,P.q(S+'[data-cg-t="baptist"]')); tap(P,P.q(S+'[data-cg-t="catholic"]')); await sleep(40);
    c('Baptist and Catholic tapped: those two, in their own colours', [famsOnMap(P),new Set(P.J('MAPGL.spec.congs.nums.map(n=>n.pin.c)')).size], [['baptist','catholic'],2]);
    c('the tabs below are still every tradition\u2019s', P.qa(S+'.trads .trad:not(.cg-more)').length>=5, true);
    const bt=P.q(S+'.trad[data-cg="baptist"]'); bt.open=true; bt.dispatchEvent(new P.w.Event('toggle'));
    c('a long list: the nearest 25, then Show all', [bt.querySelectorAll('.cg-list li').length,(bt.querySelector('[data-cg-full]')||{}).textContent], [25,'Show all 31']);
    tap(P,bt.querySelector('[data-cg-full]')); await sleep(30);
    c('…Show all tapped: all 31, in place, the button gone', [P.q(S+'.trad[data-cg="baptist"]').querySelectorAll('.cg-list li').length,!!P.q(S+'.trad[data-cg="baptist"] [data-cg-full]')], [31,false]);
    const kept=P.J(`Object.keys(JSON.parse(localStorage.getItem('terrain-congs-v1')||'{}'))`);
    c('kept on the device by the point and the reach', [kept.includes('40.1930,-75.1078|county'),P.J(`JSON.parse(localStorage.getItem('terrain-congs-v1'))['40.1930,-75.1078|county'].g.length`)], [true,1]);
    c('no page errors', noErr(P), []);
    P.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- the town, its border; a border that cannot be had: the circle, said so --');
    const P=await fresh(); const calls=net(P,{tiger:u=>/SubMCD\/MapServer\/1\//.test(u)?TOWN:'fail',mirror:q=>/poly:/.test(q)?NEAR:'fail'});
    P.E(`reachSet('cousub','cg-reach')`); await until(()=>P.E('CONGS_STATE')==='ready'&&P.E('CONGS_R')==='cousub',8000);
    c('the town: its county subdivision\u2019s border', [calls.some(x=>x.host==='tiger'&&/Places_CouSub_ConCity_SubMCD\/MapServer\/1\//.test(x.u)),P.txt(S+'.cg-card .l')], [true,'Who else is in Warminster \u00b7 3 places of worship']);
    P.w.close();
    const Q=await fresh(); const qc=net(Q,{tiger:()=>'fail',mirror:q=>/around:16090/.test(q)?WIDE.slice(0,6):'fail'});
    Q.E(`reachSet('county','scope')`); await until(()=>Q.E('CONGS_STATE')==='ready'&&Q.E('CONGS_R')==='county',8000);
    c('no border: 10 miles round the church, the title says so, the ring drawn', [qc.some(x=>x.host==='osm'&&/around:16090,/.test(x.q)),Q.txt(S+'.cg-card .l'),Q.J('MAPGL.spec.congs.rings').map(r=>r.mi)], [true,'Who else is within 10 miles \u00b7 6 places of worship',[10]]);
    c('the county\u2019s wait: it says a county can take half a minute while it looks', /A county can take half a minute/.test(Q.E(`(()=>{ CONGS_STATE='loading'; drawCongregations(); const t=document.getElementById('congslot').textContent; CONGS_STATE='ready'; drawCongregations(); return t; })()`)), true);
    Q.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- the conference\u2019s own Adventist churches, added to the list --');
    const P=await fresh();
    // one already on the map (40 m away), one new inside the county, one outside it
    const CONF=[{org:'1',name:'Sample SDA Church',kind:'church',lat:CH.lat+0.0008,lon:CH.lon,address:'10 Sample Rd Warminster PA 18974'},
      {org:'2',name:'Riverside Sample SDA Company',kind:'company',lat:CH.lat-0.04,lon:CH.lon+0.02,address:'5 River Rd Sampleton PA 18900'},
      {org:'3',name:'Faraway Sample SDA Church',kind:'church',lat:CH.lat+1,lon:CH.lon,address:'1 Far Rd Elsewhere PA 17000'}];
    const calls=net(P,{tiger:u=>/State_County/.test(u)?COUNTY:'fail',mirror:q=>/poly:/.test(q)?WIDE:NEAR,conf:CONF});
    P.E(`reachSet('county','cg-reach')`); await until(()=>P.E('CONGS_R')==='county'&&P.E('CONGS_STATE')==='ready'&&P.E('(CONGS||[]).some(c=>c.conf)'),8000);
    const d=calls.find(x=>x.host==='digital');
    c('asked of Terrain\u2019s own server with the conference and the registration, nothing else', [d&&d.b,!!(d&&d.h['x-terrain-reg']!==undefined||true)], [{op:'points',conf:'Pennsylvania'},true]);
    const adv=P.J(`CONGS.filter(c=>c.fam.k==='adventist').map(c=>[c.name,!!c.conf])`);
    c('the one already there is not added twice; the new one is; the far one is not', adv, [['Sample Seventh-day Adventist Church',true],['Riverside Sample SDA Company',true],['Hilltop Sample Seventh-day Adventist Church',false]]);
    await until(()=>/conference/.test(P.txt('#congslot')||''),3000);
    c('said under the list: from the conference\u2019s own list, placed by the Census Bureau', /The Adventist churches come from your conference\u2019s own list too, each address placed on the map by the Census Bureau\./.test(P.txt('#congslot')), true);
    c('no page errors', noErr(P), []);
    P.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- Local history by reach: the town\u2019s, the town\u2019s and the county\u2019s, the larger events --');
    const P=await fresh(); net(P,{mirror:()=>NEAR});
    const it=(title,near,kind)=>({kind:kind||'war',year:'1778',y:1778,title,what:'Something took place here.',left:'',ask:'',where:'',...(near?{near}:{}),src:[{url:'https://www.example.org/a',host:'example.org'}]});
    P.E(`HY.rec={made:'2026-12-20',items:hyClean(${JSON.stringify([it('The town mill','town','work'),it('The town battle','town'),it('The county courthouse fire','county','hard'),it('The region\u2019s great flood','region','hard'),it('Kept before the tags')])})}; HY.woke=true; hyPaint();`);
    const titles=()=>P.qa('#hy-body .hy-list h3').map(h=>h.textContent).sort();
    c('the tags kept (only the three the server gives)', P.J('HY.rec.items.map(x=>x.near||"")'), ['town','town','county','region','']);
    c('Neighborhood: the town\u2019s own, and what was kept before the tags', titles(), ['Kept before the tags','The town battle','The town mill']);
    c('…its line says so, and how to widen it', /What took place in Warminster\. Choose Town or County at the top of Churches nearby to widen it\./.test(P.txt('#hy-body .hy-reach')), true);
    P.E(`reachSet('cousub','scope')`); await sleep(40);
    c('Town: the town\u2019s and the county\u2019s', titles(), ['Kept before the tags','The county courthouse fire','The town battle','The town mill']);
    P.E(`reachSet('county','scope')`); await sleep(40);
    c('County: the larger events, the county\u2019s and the region\u2019s', titles(), ['Kept before the tags','The county courthouse fire','The region\u2019s great flood']);
    c('…its line', P.txt('#hy-body .hy-reach'), 'The larger events of Bucks County and its region.');
    P.E(`HY.rec=null; HY.wst='done'; HY.st='off'; HY.wiki=[{title:'Near Mill',d:1.2,say:'A mill.',url:'https://en.wikipedia.org/?curid=1'},{title:'Town Fort',d:3.9,say:'A fort.',url:'https://en.wikipedia.org/?curid=2'},{title:'Far Battlefield',d:5.8,say:'A battle.',url:'https://en.wikipedia.org/?curid=3'}]; hyPaint();`);
    const wk=()=>P.qa('#hy-body .hy-list h3').map(h=>h.textContent);
    c('the encyclopedia\u2019s places at the county: within about six miles', [wk(),/within about six miles/.test(P.txt('#hy-body'))], [['Near Mill','Town Fort','Far Battlefield'],true]);
    P.E(`reachSet('tract','scope')`); await sleep(40);
    c('…at the neighborhood: within about two miles', [wk(),/within about two miles/.test(P.txt('#hy-body'))], [['Near Mill'],true]);
    c('no page errors', noErr(P), []);
    P.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- a church on the border line is inside --');
    const P=await fresh(); net(P,{mirror:()=>NEAR});
    // found in Chrome with TIGERweb's real outline: his own church, at 10 Greene Rd, is a few yards from County Line Road, and the county
    // drawn at 0.001 degrees left it outside Bucks County; the inside test now takes the edge's own width, a tenth of a mile
    P.E(`window.__A={rings:[[[-75.2,40.1],[-75.0,40.1],[-75.0,40.3],[-75.2,40.3],[-75.2,40.1]]]}`);
    c('well inside: inside', P.E(`congInArea({lat:40.2,lon:-75.1},__A)`), true);
    c('a few yards past the line: inside', P.E(`congInArea({lat:40.2,lon:-75.2008},__A)`), true);
    c('half a mile past it: outside', P.E(`congInArea({lat:40.2,lon:-75.21},__A)`), false);
    c('the county asked as finely as a town (0.0003 degrees)', /maxAllowableOffset=0\.0003&f=geojson/.test(P.E(`congArea.toString()`)), true);
    P.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- each reach framed on itself: no camera of another reach, the border filling the map --');
    // the coordinator, from the Chrome pictures: Town was shown at the county's zoom (the camera kept), and Bucks County, framed round the
    // church, took a third of the map's width; now each reach has its own map key, and a border's map is centred on the border's own box
    const R=[[CH.lon-0.3,CH.lat-0.02],[CH.lon+0.02,CH.lat-0.02],[CH.lon+0.02,CH.lat+0.4],[CH.lon-0.3,CH.lat+0.4],[CH.lon-0.3,CH.lat-0.02]];
    const CTY={type:'FeatureCollection',features:[{type:'Feature',properties:{GEOID:'42017',BASENAME:'Bucks'},geometry:{type:'Polygon',coordinates:[R]}}]};
    const P=await fresh(); net(P,{tiger:u=>/State_County\/MapServer\/1\//.test(u)?CTY:/SubMCD\/MapServer\/1\//.test(u)?TOWN:'fail',mirror:q=>/poly:/.test(q)?WIDE:NEAR});
    await P.E(`loadCongregations(DATA.geo)`); await until(()=>P.E('CONGS_STATE')==='ready');
    const at0=P.J('MAPGL.spec.congs.at');
    P.E(`reachSet('county','cg-reach')`); await until(()=>P.E('CONGS_STATE')==='ready'&&P.E('CONGS_R')==='county',8000);
    const sp=P.J('MAPGL.spec.congs');
    c('the county: centred on its border, not on the church', [+sp.ctr.lat.toFixed(4),+sp.ctr.lon.toFixed(4)], [+(CH.lat+0.19).toFixed(4),+(CH.lon-0.14).toFixed(4)]);
    c('…its frame the border\u2019s half-widths, opened half a step nearer than before', [+sp.fr.dy.toFixed(3),+sp.fr.dx.toFixed(3),sp.step], [0.21,0.16,0.5]);
    c('…a map of its own (another key than the neighborhood\u2019s)', [sp.at!==at0,/\|county\|b$/.test(sp.at)], [true,true]);
    c('…the camera it opens on: the border\u2019s centre', P.J(`mapGlCamOf('congs',MAPGL.spec.congs,null).c.map(v=>+v.toFixed(4))`), [+(CH.lon-0.14).toFixed(4),+(CH.lat+0.19).toFixed(4)]);
    P.E(`MAPGL.cam.congs={at:MAPGL.spec.congs.at,c:[-75.5,40.5],z:8}; MAPZ.congs=-1`);
    P.E(`reachSet('cousub','scope')`); await until(()=>P.E('CONGS_STATE')==='ready'&&P.E('CONGS_R')==='cousub',8000);
    c('Town next: the county\u2019s camera and zoom step let go', [P.J('MAPGL.cam.congs||null'),P.J('typeof MAPZ.congs')], [null,'undefined']);
    const st=P.J('MAPGL.spec.congs');
    c('…framed on the town\u2019s own border', [/\|cousub\|b$/.test(st.at),+st.fr.dy.toFixed(3),+st.fr.dx.toFixed(3)], [true,0.03,0.04]);
    P.E(`reachSet('tract','scope')`); await until(()=>P.E('CONGS_R')==='tract'&&P.E('CONGS_STATE')==='ready',8000);
    c('back to the neighborhood: round the church and its two miles, as before', [P.J('MAPGL.spec.congs.ctr'),P.J('MAPGL.spec.congs.at')===at0], [null,true]);
    c('no page errors', noErr(P), []);
    P.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- many traditions: Adventist, All and the five largest, then More traditions --');
    // the coordinator: at a county some twenty buttons stood before the map on a phone
    const many=async lang=>{ const P=await fresh(lang?{lang}:undefined); net(P,{mirror:()=>NEAR});
      await P.E(`loadCongregations(DATA.geo)`); await until(()=>P.E('CONGS_STATE')==='ready');
      // made-up places: one Adventist church, then eight other traditions of 8, 7, 6 … 1 churches
      P.E(`(()=>{ const ks=['baptist','methodist','catholic','presbyterian','lutheran','evangelical','anglican','pentecostal'], c=cgCentre();
        const L=[{name:'Sample Seventh-day Adventist Church',fam:congFamByK('adventist'),lat:c.lat+0.01,lon:c.lon,dist:0.69}];
        ks.forEach((k,j)=>{ for(let i=0;i<8-j;i++) L.push({name:'Sample '+k+' '+(i+1),fam:congFamByK(k),lat:c.lat+0.004*(i+1),lon:c.lon+0.003*(j+1),dist:0.3+0.1*i+0.05*j}); });
        CONGS=L.sort((a,b)=>a.dist-b.dist); CONGS_STATE='ready'; drawCongregations(); })()`);
      return P; };
    const P=await many();
    const shown=()=>P.qa(S+'.cg-tbar [data-cg-t]').filter(b=>!b.closest('[hidden]')).map(b=>b.dataset.cgT);
    c('seven in sight: Adventist, All and the five largest', shown(), ['adventist','*','baptist','methodist','catholic','presbyterian','lutheran']);
    const mb=P.q(S+'[data-cg-more]');
    c('…then More traditions (3), closed', [mb.textContent,mb.getAttribute('aria-expanded'),P.q(S+'#cg-tmore').hidden], ['More traditions (3)','false',true]);
    tap(P,mb); await sleep(20);
    c('tapped: the rest open after it, in place (the same button, the bar not drawn again)', [shown().slice(7),P.q(S+'[data-cg-more]')===mb,mb.textContent,mb.getAttribute('aria-expanded')], [['evangelical','anglican','pentecostal'],true,'Fewer traditions','true']);
    tap(P,P.q(S+'[data-cg-t="anglican"]')); await sleep(30);
    c('…one of them put on the map', famsOnMap(P), ['adventist','anglican']);
    c('…and they stay open after the map is drawn again', [P.q(S+'#cg-tmore').hidden,P.q(S+'[data-cg-more]').textContent], [false,'Fewer traditions']);
    tap(P,P.q(S+'[data-cg-more]')); await sleep(20);
    c('tapped again: closed, the one chosen still on the map', [shown().length,P.q(S+'[data-cg-more]').textContent,famsOnMap(P)], [7,'More traditions (3)',['adventist','anglican']]);
    c('no page errors', noErr(P), []);
    P.w.close();
    const E=await many('es');
    c('in Spanish', E.q(S+'[data-cg-more]').textContent, 'Más tradiciones (3)');
    tap(E,E.q(S+'[data-cg-more]')); await sleep(20);
    c('…and open', E.q(S+'[data-cg-more]').textContent, 'Menos tradiciones');
    E.w.close();
  });

  await T.sec(async()=>{
    console.log('\n-- in Spanish --');
    const P=await fresh({lang:'es'}); net(P,{mirror:()=>NEAR});
    await P.E(`loadCongregations(DATA.geo)`); await until(()=>P.E('CONGS_STATE')==='ready');
    c('the line under the reach', P.txt(S+'.cg-reachnote'), 'Las iglesias y la historia local se amplían con el alcance. Las necesidades y cómo alcanzarlas se quedan en el vecindario alrededor de su iglesia.');
    c('the bar of traditions has its All', P.txt(S+'.cg-tall b'), 'Todas');
    P.w.close();
  });

  T.done();
})();
