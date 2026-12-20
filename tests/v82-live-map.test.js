// v10.82.0 · the maps, sharp and moving. The pastor (7 Dec 2026), after v10.78.0's + and −: "it's good that I can zoom in or out with the
// map but the map is … not very clear. It's blurry and I would rather have the ability to have the hand that grabs and drags around and when
// you scroll I can zoom out or in … the map is really not nice looking it's cheap. I want a very high-quality looking map."
// Each map (Where to look, the Planner's handbill map, Mail and doors) is now drawn by a map engine (MapLibre GL JS) over vector streets,
// where the engine can run; everywhere else the v10.78.0 picture stays exactly as it was. jsdom has no WebGL and no IntersectionObserver,
// so the engine here is a STAND-IN (window.maplibregl below) that records what the page asks of it; the real engine was checked in Chrome
// with WebGL (~/Ministry Work/Terrain-work/v94/shots82.mjs). The census areas are MADE UP. Nothing here reaches the internet.
// v10.82.1: Mail and doors is no longer a map of its own: its rings are drawn on the Planner's "Where the handbills go" (one flyer map).
// The pastor (8 Dec 2026): "So I'm wondering if the flyers map should be here on the on the front on the first part … or should the Flyers part like the radius in the map? Should it be somewhere else like when it comes to outreach?"; then "Yeah, I think that's probably better".
// So the checks of the Mail and doors map read the Planner's map, and one more section watches its rings arrive on the live map.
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
const RINGS=[{r:0.5,homes:900,pop:2000},{r:1,homes:3000,pop:7000},{r:2,homes:9000,pop:21000},{r:3,homes:16000,pop:38000},{r:5,homes:40000,pop:90000}];
// a small street style, in the shape of OpenFreeMap's positron (the night colours are given by layer id)
const STYLE={version:8,sources:{openmaptiles:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},glyphs:'x',layers:[
  {id:'background',type:'background',paint:{'background-color':'#f2f3f0'}},{id:'water',type:'fill',paint:{'fill-color':'#c2c8ca'}},
  {id:'highway_minor',type:'line',paint:{'line-color':'#fff'}},{id:'highway-shield-non-us',type:'symbol',layout:{},paint:{}},
  {id:'label_city',type:'symbol',paint:{'text-color':'#333'}}]};

/* the stand-in engine and IntersectionObserver, put on a page that is already running */
function standIn(P,o){
  o=o||{};
  P.E(`(()=>{ window.__maps=[]; window.__markers=[]; window.__noload=${!!o.noload};
    window.IntersectionObserver=class{ constructor(cb,op){ this.cb=cb; this.op=op; window.__ioop=op; } observe(t){ setTimeout(()=>this.cb([{isIntersecting:true,target:t}]),0); } unobserve(){} disconnect(){} };
    class Map{ constructor(op){ this.o=op; this.z=op.zoom; this.c={lng:op.center[0],lat:op.center[1]}; this.h={}; this.layers=[]; this.src={}; this.filters={}; this.removed=false; this.rot=0;
        this.touchZoomRotate={disableRotation:()=>{ this.rot++; }}; this.keyboard={disableRotation:()=>{ this.rot++; }};
        this.cv=document.createElement('canvas'); op.container.appendChild(this.cv); window.__maps.push(this);
        if(!window.__noload) setTimeout(()=>this.fire('load'),5); }
      on(e,f){ (this.h[e]=this.h[e]||[]).push(f); return this; } fire(e){ (this.h[e]||[]).forEach(f=>f()); }
      getStyle(){ return this.o.style; }
      addSource(id,s){ const S=this.src; S[id]={data:s.data,sets:0,setData(d){ this.data=d; this.sets++; }}; }
      getSource(id){ return this.src[id]; }
      addLayer(l,before){ this.layers.push({id:l.id,before:before||null,l}); }
      addImage(id,im){ (this.imgs=this.imgs||{})[id]={w:im.width,h:im.height,n:im.data.length,lit:Array.prototype.some.call(im.data,v=>v!==0)}; } hasImage(id){ return !!(this.imgs&&this.imgs[id]); }
      setFilter(id,f){ this.filters[id]=f; }
      getZoom(){ return this.z; } getCenter(){ return this.c; }
      zoomIn(){ this.z+=1; this.fire('zoomend'); this.fire('moveend'); } zoomOut(){ this.z-=1; this.fire('zoomend'); this.fire('moveend'); }
      easeTo(e){ this.eased=e; this.z=e.zoom; this.c={lng:e.center[0],lat:e.center[1]}; this.fire('zoomend'); this.fire('moveend'); }
      panTo(p){ this.c={lng:p[0],lat:p[1]}; this.fire('moveend'); }
      jumpTo(e){ this.jumped=e; this.z=e.zoom; this.c={lng:e.center[0],lat:e.center[1]}; this.fire('zoomend'); this.fire('moveend'); }
      getCanvas(){ return this.cv; } resize(){ this.resized=(this.resized||0)+1; } remove(){ this.removed=true; } }
    class Marker{ constructor(op){ this.el=op.element; this.el.setAttribute('role','button'); this.el.setAttribute('aria-label','Map marker'); this.el.setAttribute('tabindex','0'); }
      setLngLat(p){ this.p=p; return this; } addTo(m){ m.o.container.appendChild(this.el); this.m=m; window.__markers.push(this); return this; }
      getElement(){ return this.el; } remove(){ this.el.remove(); this.gone=true; } }
    window.maplibregl={Map,Marker};
    if(${!!o.coarse}) window.matchMedia=q=>({matches:/coarse/.test(q),media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    MAPGL.webgl=true; MAPGL.failed=false; MAPGL.styleP=Promise.resolve(${JSON.stringify(STYLE)});
    MAPGL.give=${o.give||12000}; })()`);
}
const drawZ=P=>P.E(`ZONES={all:${JSON.stringify(Z)},scored:${JSON.stringify(Z)},church:${JSON.stringify(CH)},radius:1.8}; ZONES_STATE='ready'; drawZones();`);
// v10.82.1: Mail and doors' rings are the Planner's now: the homes counted for the church, then the Planner opened on its demo
const drawPlan=async P=>{ P.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:${CH.lon},y:${CH.lat}}}); REACH={church:${JSON.stringify(CH)},rings:${JSON.stringify(RINGS)}}; REACH_STATE='ready';`);
  P.E("openTool('planner')"); await sleep(150); P.q('#pl-demo').click(); await sleep(250); };
const G=(P,k)=>P.E(`(()=>{ const g=MAPGL.live[${JSON.stringify(k)}]; return g?{ready:g.ready,idx:window.__maps.indexOf(g.map),inBox:g.box.contains(g.div),connected:g.box.isConnected}:null; })()`);
// the fit, worked out here apart from the page: the frame round the church fitted to a box (20 px margin), 0.6 of a step out, plus his steps
const fitOf=(S,W,H)=>{ const p=20, cs=Math.cos(S.church.lat*Math.PI/180);
  const k=Math.min((W-2*p)*360/(2*S.fr.dx*512),(H-2*p)*360*cs/(2*S.fr.dy*512)); return Math.max(3,Math.min(18,Math.log2(k)-0.6+(S.step||0))); };
const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6);

(async()=>{
  await T.sec(async()=>{
    console.log('\n-- where the engine cannot run (jsdom as it is): the picture, exactly as before --');
    const P=page({}); await ready(P); survey(P); await sleep(150); drawZ(P); await sleep(60);
    c('no IntersectionObserver here: the live map is not tried', P.J('mapGlCan()'), false);
    const tiles=P.qa('#zoneslot .mapbox img.tile');
    c('the picture\'s tiles load as they did (src, never held back)', [tiles.length>0,tiles.every(i=>i.getAttribute('src')&&!i.hasAttribute('data-src'))], [true,true]);
    c('…the map boxes never marked for the live map, nothing live', [P.qa('.mapbox[data-gl]').length,P.J('Object.keys(MAPGL.live).length')], [0,0]);
    c('…no engine or street style asked for (no script, no stylesheet, no fetch)', [P.qa('script[src*="maplibre"],link[data-mapgl]').length,P.J('window.__fetched.filter(u=>/openfreemap|maplibre/.test(u)).length')], [0,0]);
    c('…the picture and its own credit as they were', [!!P.q('#zoneslot .mapbox svg.mapsvg'),/OpenStreetMap/.test(P.txt('#zoneslot .mapbox .mapcredit')||'')], [true,true]);

    console.log('\n-- what each map hands the live map --');
    const S=P.J('MAPGL.spec.zones');
    c('Where to look: the church, its name, the frame round it, the steps (+ and −)', [S.church,S.name,S.fr.dx>0&&S.fr.dy>0,S.step,S.at], [CH,'Bucks County SDA',true,0,CH.lat+','+CH.lon]);
    c('…every block of the reach, shaded or not, as the picture draws them', [S.blocks.length,S.blocks.filter(b=>b.on).length,P.qa('#zoneslot svg.mapsvg path').filter(p=>p.getAttribute('fill')!=='none'&&!p.closest('g.chmark')).length], [8,4,4]);
    c('…the numbered blocks marked 1–4, their strength from 0 to 1, none for a block left plain', [S.blocks.filter(b=>b.r).map(b=>b.r).sort(),S.blocks.every(b=>b.t>=0&&b.t<=1),S.blocks.filter(b=>!b.on).every(b=>b.t===0)], [[1,2,3,4],true,true]);
    c('…the numbers on their blocks\' centres, and the ½ and 1 mile rings', [S.nums.map(n=>n.n),S.nums.every(n=>Z.some(z=>near(z.lat,n.lat)&&near(z.lon,n.lon))),S.rings.map(r=>r.label)], [[1,2,3,4],true,['½ mi','1 mi']]);
    c('…named for a screen reader, in the dark colours (the app opens dark)', [S.title,S.dark,typeof S.col.a,typeof S.col.acc], ['Streets around the church with the priority blocks shaded',true,'string','string']);
    // v10.82.1 (stale, not a regression): Mail and doors' map is the Planner's handbill map now (one flyer map): its two rings, not five
    await drawPlan(P);
    const R=P.J('MAPGL.spec.plan'), A=P.J('reachAdvice(REACH.rings)');
    c('the Planner\'s flyer map (Mail and doors in it): the mail circle filled, the door ring and the mail ring strong, the four busiest areas numbered', [R.fillMi,R.rings.map(r=>r.mi),R.rings.filter(r=>!r.dash).map(r=>r.mi),R.nums.map(n=>n.n)], [A.mail,[A.door,A.mail],[A.door,A.mail],[1,2,3,4]]);
    c('…its frame is the mail circle\'s, with a little room', [R.fr.dy>(R.fillMi+0.3)/69,R.fr.dy<(R.fillMi+0.5)/69], [true,true]);
    P.E(`ZVIEW='language'; drawZones();`); await sleep(20);
    const S2=P.J('MAPGL.spec.zones');
    c('another measure: the spec follows it (the language blocks shaded)', [S2.blocks.filter(b=>b.on).length,JSON.stringify(S2.blocks.map(b=>b.t))!==JSON.stringify(S.blocks.map(b=>b.t))], [4,true]);
    P.E(`ZVIEW='need'; MAPZ.zones=2; drawZones();`); await sleep(10);
    c('+ twice on the picture: the spec carries the steps', P.J('MAPGL.spec.zones.step'), 2);
    P.E(`MAPZ.zones=0; drawZones();`);
    c('Spanish: the live map is named in Spanish', (()=>{ P.E(`LANG='es'; drawZones();`); const t=P.J('MAPGL.spec.zones.title'); P.E(`LANG='en'; drawZones();`); return t; })(), 'Calles alrededor de la iglesia, con las cuadras prioritarias sombreadas');

    console.log('\n-- the frame fitted to the box --');
    const ZS=P.J('MAPGL.spec.zones');
    const fz=(W,H)=>P.J(`mapGlFitZ(MAPGL.spec.zones,{clientWidth:${W},clientHeight:${H}})`);
    c('a computer (1002 × 735): the frame fitted, 0.6 of a step out', near(fz(1002,735),fitOf(ZS,1002,735),1e-9), true);
    c('a phone (360 × 360): the frame fitted the same way', near(fz(360,360),fitOf(ZS,360,360),1e-9), true);
    c('…the phone opens nearer than v10.81.0\'s picture scale would (it opened too far out: the church covered the numbers)', fz(360,360)>ZS.z+Math.log2(360/1280)+0.5, true);
    c('…a wider box opens nearer, a shorter one further out', [fz(1002,735)>fz(640,470),fz(640,300)<fz(640,470)], [true,true]);
    c('…his + and − steps carried (a step is a whole zoom level)', near(P.J(`mapGlFitZ({...MAPGL.spec.zones,step:1},{clientWidth:640,clientHeight:470})`),fz(640,470)+1,1e-9), true);
    c('…never past the streets there are (3 to 18)', [P.J(`mapGlFitZ({...MAPGL.spec.zones,step:40},{clientWidth:640,clientHeight:470})`),P.J(`mapGlFitZ({...MAPGL.spec.zones,step:-40},{clientWidth:640,clientHeight:470})`)], [18,3]);
    c('…a map with no frame keeps the picture\'s scale', P.J(`mapGlFitZ({z:13,church:{lat:40,lon:-75}},{clientWidth:640,clientHeight:470})`), 12);
    c('the CSS: the live map fills the box (its own rule beats the engine\'s position:relative)', /\.mapbox>\.mapgl\{position:absolute;inset:0;/.test(P.w.document.documentElement.outerHTML), true);
    c('…on a phone the map is square, the picture in its own shape in the middle, nothing cut off', /@media \(max-width:560px\)\{\.mapbox\{aspect-ratio:1\/1\}\.mapbox::before\{padding-top:100%\}\s*\.mapbox>\.mapinner\{inset:auto 0;top:50%;height:auto;aspect-ratio:640\/470;transform:translateY\(-50%\)\}\}/.test(P.w.document.documentElement.outerHTML), true);
    c('…the engine pinned: cdnjs, its version, an SRI hash for the script and the stylesheet', P.J(`[/^https:\\/\\/cdnjs\\.cloudflare\\.com\\/ajax\\/libs\\/maplibre-gl\\/5\\.24\\.1\\/maplibre-gl\\.min\\.js$/.test(MAPGL.js),/^sha512-/.test(MAPGL.jsSri),/^sha512-/.test(MAPGL.cssSri),MAPGL.style]`), [true,true,true,'https://tiles.openfreemap.org/styles/positron']);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the live map, on a computer --');
    const P=page({}); await ready(P); survey(P); await sleep(150); standIn(P);
    drawZ(P);
    const held=P.qa('#zoneslot .mapbox img.tile');
    c('the picture\'s tiles wait (data-src) while the live map comes', [held.length>0,held.every(i=>!i.hasAttribute('src')&&i.hasAttribute('data-src'))], [true,true]);
    await until(()=>P.J('!!(MAPGL.live.zones&&MAPGL.live.zones.ready)'),3000);
    c('watched from 600 px before it comes on screen', P.J('window.__ioop.rootMargin'), '600px 0px');
    const box=P.q('#zoneslot .mapbox');
    // v10.82.1: Mail and doors' map is the Planner's now (its own section below)
    c('Where to look live', [box.classList.contains('live'),box.getAttribute('data-gl')], [true,'live']);
    c('…and the picture\'s tiles never loaded (the live map came first)', P.qa('#zoneslot .mapbox img.tile').every(i=>!i.hasAttribute('src')), true);
    const O=P.E(`(()=>{ const o=MAPGL.live.zones.map.o; return {style:o.style.layers.map(l=>l.id).join(','),center:o.center,minZoom:o.minZoom,maxZoom:o.maxZoom,dragRotate:o.dragRotate,touchPitch:o.touchPitch,maxPitch:o.maxPitch,coop:o.cooperativeGestures,attr:o.attributionControl,worlds:o.renderWorldCopies,rot:MAPGL.live.zones.map.rot,zoom:o.zoom}; })()`);
    c('the hand: drag and the scroll wheel are the engine\'s own; north stays up (no rotating, no tilting)', [O.dragRotate,O.touchPitch,O.maxPitch,O.rot], [false,false,0,2]);
    c('…on a computer the wheel zooms the map at once (no two-finger rule)', O.coop, false);
    c('…zoom 3 to 18, one world, the credit drawn by Terrain', [O.minZoom,O.maxZoom,O.worlds,O.attr], [3,18,false,false]);
    c('it opens on the church, at the frame fitted to its box', [O.center,near(O.zoom,P.J(`mapGlFitZ(MAPGL.spec.zones,document.querySelector('#zoneslot .mapbox'))`),1e-9)], [[CH.lon,CH.lat],true]);
    c('the dark streets: the night colours, the road shields hidden', [O.style,P.J(`MAPGL.live.zones.map.o.style.layers[0].paint['background-color']`),P.J(`MAPGL.live.zones.map.o.style.layers[3].layout.visibility`)], ['background,water,highway_minor,highway-shield-non-us,label_city','#111923','none']);
    const L=P.J(`MAPGL.live.zones.map.layers.map(l=>[l.id,l.before])`);
    // v10.82.1: tr-keepb, a clear shape on each numbered badge, so a town's name gives way to the badges too ("Ho4am", 8 Dec 2026)
    // v10.96.0: tr-area, the town's or the county's border on Churches nearby's map (his "the map will expand out"), a line under the
    // street names like the blocks' edges; on every other map its filter matches nothing
    c('the blocks, the rings and the numbers drawn on it: the shading under the street names, the labels and numbers on top', L, [['tr-dim','highway-shield-non-us'],['tr-shade','highway-shield-non-us'],['tr-edge','highway-shield-non-us'],['tr-area','highway-shield-non-us'],['tr-mail','highway-shield-non-us'],['tr-ring','highway-shield-non-us'],['tr-ringd','highway-shield-non-us'],['tr-ringlab',null],['tr-num',null],['tr-numt',null],['tr-keepb',null],['tr-keep',null],['tr-keepn',null]]);
    /* 7 Dec 2026: the town's name showed through the church picture in Chrome; the church now keeps the street map's names off it */
    const K=P.J(`(()=>{ const m=MAPGL.live.zones.map, L=id=>m.layers.find(x=>x.id===id).l, f=m.src['tr-church'].data.features; return {c:L('tr-keep'),n:L('tr-keepn'),imc:m.imgs['tr-keep'],imn:m.imgs['tr-keepn'],pt:f.length===1?f[0].geometry.coordinates:null,last:m.layers.slice(-2).map(l=>l.id),pw:mapGlPillW(MAPGL.spec.zones),cw:mapGlChurchW(MAPGL.spec.zones)}; })()`);
    c('the church keeps the street names off it: two clear shapes on its point, the church and its name, the top layers (placed first)',
      [K.c.source,K.n.source,K.pt,K.last,K.c.layout['icon-image'],K.n.layout['icon-image'],K.c.layout['icon-allow-overlap'],K.c.layout['icon-ignore-placement'],K.n.layout['icon-allow-overlap'],K.n.layout['icon-ignore-placement']],
      ['tr-church','tr-church',[CH.lon,CH.lat],['tr-keep','tr-keepn'],'tr-keep','tr-keepn',true,false,true,false]);
    c('…the church 44 × 56 over its drawing, the name as wide as its pill ("Bucks County SDA": 16 letters, 132 + 8) under the point; both pictures empty',
      [K.imc.w,K.imc.h,K.c.layout['icon-offset'],K.pw,K.imn.w,K.imn.h,K.n.layout['icon-offset'],K.imc.lit,K.imn.lit,K.cw], [44,56,[0,-20],132,140,29,[0,20.5],false,false,140]);
    const D=P.J(`(()=>{ const s=MAPGL.live.zones.map.src; return {blocks:s['tr-blocks'].data.features.length,on:s['tr-blocks'].data.features.filter(f=>f.properties.on).length,nums:s['tr-nums'].data.features.map(f=>f.properties.n),rings:s['tr-rings'].data.features.length,first:s['tr-rings'].data.features[0].geometry.coordinates.length}; })()`);
    c('…every block, the four shaded, the numbers, the two rings as circles', [D.blocks,D.on,D.nums,D.rings,D.first>90], [8,4,[1,2,3,4],2,true]);
    const mk0=P.q('#zoneslot .mapbox .glchurch');
    c('the church: the picture\'s own drawing, on its point, a picture only (not a button "Map marker")', [!!mk0&&!!mk0.querySelector('g.chmark'),mk0&&mk0.getAttribute('aria-hidden'),mk0&&mk0.getAttribute('role'),mk0&&mk0.getAttribute('aria-label'),mk0&&mk0.getAttribute('tabindex'),P.J(`window.__markers[0].p`)], [true,'true',null,null,null,[CH.lon,CH.lat]]);
    c('the map named for a screen reader; the credit OpenFreeMap · OpenMapTiles · OpenStreetMap', [P.q('#zoneslot .mapbox canvas').getAttribute('aria-label'),P.txt('#zoneslot .mapbox .glcredit')], ['Streets around the church with the priority blocks shaded','OpenFreeMap © OpenMapTiles · © OpenStreetMap contributors']);
    const zb=()=>P.qa('#zoneslot .mapbox .mapzoom button');
    c('+, − and "Back to the church" (a church picture, named for a screen reader)', zb().map(b=>b.getAttribute('aria-label')), ['Zoom in','Zoom out','Back to the church']);

    console.log('\n-- + and −, Back to the church, the camera kept --');
    const z0=P.J('MAPGL.live.zones.map.z');
    zb()[0].click(); await sleep(10);
    c('+ zooms the live map one step (smoothly), the picture\'s steps untouched, the box never drawn again', [P.J('MAPGL.live.zones.map.z')-z0,P.J('MAPZ.zones||0'),P.q('#zoneslot .mapbox')===box], [1,0,true]);
    zb()[1].click(); zb()[1].click(); await sleep(10);
    c('− twice: one step out from where it opened', P.J('MAPGL.live.zones.map.z')-z0, -1);
    c('…the camera kept for the session (this church)', P.J(`[MAPGL.cam.zones.at,MAPGL.cam.zones.z]`), [CH.lat+','+CH.lon,z0-1]);
    // v10.82.1: no zoom filter on the ring labels any more ("Doors ½ mi" never showed); the numbers and the rings' names are placed again for
    // the zoom he is at, where they fit clear of the church (mapGlMarks)
    c('…the numbers and the ring labels placed again for the new zoom', P.J(`(()=>{ const m=MAPGL.live.zones.map, K=typeof mapGlMarks==='function'?mapGlMarks(MAPGL.spec.zones,m.z):{};
      return [m.filters['tr-ringlab']===undefined,JSON.stringify(m.src['tr-ringlab'].data)===JSON.stringify(K.ringlab),JSON.stringify(m.src['tr-nums'].data)===JSON.stringify(K.nums)]; })()`), [true,true,true]);
    P.E(`MAPGL.live.zones.map.panTo([-75.2,40.3])`);
    zb()[2].click(); await sleep(10);
    c('Back to the church: centred again at the frame\'s zoom', P.J(`[MAPGL.live.zones.map.eased.center,Math.abs(MAPGL.live.zones.map.eased.zoom-mapGlFitZ(MAPGL.spec.zones,document.querySelector('#zoneslot .mapbox')))<1e-9]`), [[CH.lon,CH.lat],true]);
    P.E(`MAPGL.live.zones.map.zoomIn()`); const zk=P.J('MAPGL.live.zones.map.z');
    c('at the ends + and − rest', P.J(`(()=>{ const m=MAPGL.live.zones.map; m.z=18; m.fire('zoomend'); const a=[...document.querySelectorAll('#zoneslot .mapzoom button')].map(b=>b.disabled); m.z=3; m.fire('zoomend'); const b=[...document.querySelectorAll('#zoneslot .mapzoom button')].map(b=>b.disabled); m.z=${zk}; m.fire('zoomend'); m.fire('moveend'); return [a,b]; })()`), [[true,false,false],[false,true,false]]);

    console.log('\n-- the map drawn again (a measure): the same live map moves in --');
    const n0=P.J('window.__maps.length');
    P.q('#zoneslot .zviews [data-v="language"]').click(); await sleep(60);
    const nb=P.q('#zoneslot .mapbox');
    c('a new box, the same live map inside it (no new map, no flash)', [nb!==box,P.J('window.__maps.length'),G(P,'zones').inBox,nb.classList.contains('live'),nb.getAttribute('data-gl')], [true,n0,true,true,'live']);
    c('…its blocks given the new measure\'s shading', P.J(`(()=>{ const s=MAPGL.live.zones.map.src['tr-blocks']; return [s.sets,s.data.features.filter(f=>f.properties.on).length]; })()`), [1,4]);
    c('…where he left it, kept', P.J('MAPGL.live.zones.map.z'), zk);
    c('…the church drawn again, still a picture only', [P.qa('#zoneslot .mapbox .glchurch').length,P.q('#zoneslot .mapbox .glchurch').getAttribute('role'),P.J('window.__markers.filter(m=>m.gone).length')>=1], [1,null,true]);
    c('…+ and − with "Back to the church" again', P.qa('#zoneslot .mapbox .mapzoom button').length, 3);

    console.log('\n-- light screen: the light streets, the camera kept, the old map let go --');
    const oldIdx=G(P,'zones').idx;
    P.E('setLight(true)'); await until(()=>P.J('!!(MAPGL.live.zones&&MAPGL.live.zones.ready&&window.__maps.indexOf(MAPGL.live.zones.map)!==' + oldIdx + ')'),3000);
    c('a new live map for the light streets (positron as it is)', [P.J('MAPGL.spec.zones.dark'),P.J(`MAPGL.live.zones.map.o.style.layers[0].paint['background-color']`)], [false,'#f2f3f0']);
    c('…the old one let go', P.J(`window.__maps[${oldIdx}].removed`), true);
    c('…it opens where he was', [P.J('MAPGL.live.zones.map.o.zoom'),P.J('MAPGL.live.zones.map.o.center')], [zk,[CH.lon,CH.lat]]);
    P.E('setLight(false)'); await sleep(50);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the Planner\'s one flyer map, live: the rings come with the homes --');
    // v10.82.1: the pastor (8 Dec 2026), "So I'm wondering if the flyers map should be here on the on the front on the first part … or should the Flyers part like the radius in the map? Should it be somewhere else like when it comes to outreach?"; then
    // "Yeah, I think that's probably better". The homes are counted when the Planner asks; the live map it already shows takes the rings in place
    const P=page({}); await ready(P); survey(P); await sleep(150); standIn(P);
    drawZ(P); P.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:${CH.lon},y:${CH.lat}}}); window.__env=[]; fetchNearbyShapes=(c,R)=>{ window.__env.push(R); return new Promise(()=>{}); };`);
    P.E("openTool('planner')"); await sleep(150); P.q('#pl-demo').click(); await sleep(250);
    await until(()=>P.J('!!(MAPGL.live.plan&&MAPGL.live.plan.ready)'),3000);
    const box0=P.q('#pl-mapbox'), n0=P.J('window.__maps.length'), z0=P.J('MAPGL.live.plan.map.z');
    c('the handbill map live while the homes are counted: the four areas, the plain rings, no mail circle yet', [box0.classList.contains('live'),P.J('window.__env'),P.txt('#pl-reach'),P.J(`MAPGL.live.plan.map.src['tr-nums'].data.features.length`),P.J(`MAPGL.live.plan.map.src['tr-ringlab'].data.features.map(f=>f.properties.label)`),P.J(`MAPGL.live.plan.map.src['tr-fill'].data.features.length`)], [true,[5.3],'Counting the homes around the church…',4,['½ mi','1 mi'],0]);
    P.E(`REACH={church:${JSON.stringify(CH)},rings:${JSON.stringify(RINGS)}}; REACH_STATE='ready'; drawReach();`); await sleep(80);
    const A=P.J('reachAdvice(REACH.rings)'), nb=P.q('#pl-mapbox');
    c('the homes counted: the part drawn again, the same live map moved in (no new map)', [nb!==box0,P.J('window.__maps.length'),G(P,'plan').inBox,nb.classList.contains('live'),P.qa('#pl-reach .rfig').length], [true,n0,true,true,2]);
    // v10.82.1: both rings named (the door ring's name placed where it fits, 8 Dec 2026); the labels' padding 2, their spots chosen by Terrain
    c('…the mail circle filled, the door ring and the mail ring drawn and named (the mail ring\'s placed first)', [P.J(`MAPGL.live.plan.map.src['tr-fill'].data.features.length`),P.J(`MAPGL.live.plan.map.src['tr-rings'].data.features.length`),P.J(`MAPGL.live.plan.map.src['tr-ringlab'].data.features.slice().sort((a,b)=>a.properties.k-b.properties.k).map(f=>f.properties.label)`),P.J(`MAPGL.live.plan.map.layers.find(x=>x.id==='tr-ringlab').l.layout['text-padding']`)], [1,2,['Mail '+A.mail+' mi','Doors ½ mi'],2]);
    c('…opened again on the frame that holds the mail ring, once', [P.J('MAPGL.live.plan.map.jumped.center'),Math.abs(P.J('MAPGL.live.plan.map.jumped.zoom')-P.J(`mapGlFitZ(MAPGL.spec.plan,document.querySelector('#pl-mapbox'))`))<1e-9,P.J('MAPGL.spec.plan.refit'),P.J('MAPGL.live.plan.map.z')<z0], [[CH.lon,CH.lat],true,false,true]);
    // v10.82.1, the check of the one flyer map in Chrome (8 Dec 2026): "Area 2's number is hidden under the church marker … On the phone (7,
    // 8) the 2 is under the church and the 3 is half under the church's name pill … The numbers must always be readable"; "Area 4 sits on
    // "Horsham" and it reads "Ho4am""; "The door ring's "Doors ½ mi" label never shows on the live map (only "Mail 3 mi" does)". Measured
    // here in screen pixels from the church at the map's zoom (the engine's world 512 × 2^z wide), against the church as it is drawn:
    // the church 35.5 × 42.9 above its door, its name's pill ("Bucks County SDA": 132 wide) from 9 to 32 below.
    const W=z=>512*Math.pow(2,z), my=l=>{ const r=l*Math.PI/180; return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2; };
    const px=(z,q)=>[(q[0]-CH.lon)/360*W(z),(my(q[1])-my(CH.lat))*W(z)];
    const body={x0:-17.8,y0:-42.9,x1:17.8,y1:0}, pill={x0:-66,y0:9,x1:66,y1:32};
    const hitC=(b,o,r)=>Math.hypot(Math.max(o.x0-b[0],0,b[0]-o.x1),Math.max(o.y0-b[1],0,b[1]-o.y1))<r;
    const boxOf=(p,an,w,h)=>{ const hx=/left/.test(an)?0:/right/.test(an)?-w:-w/2, hy=/^top/.test(an)?0:/^bottom/.test(an)?-h:-h/2; return {x0:p[0]+hx,y0:p[1]+hy,x1:p[0]+hx+w,y1:p[1]+hy+h}; };
    const ov=(a,o)=>a.x0<o.x1&&a.x1>o.x0&&a.y0<o.y1&&a.y1>o.y0;
    const near1=(q,ring)=>{ const pts=ring.map(v=>v); let ins=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const a=pts[i],b=pts[j];
        if(((a[1]>q[1])!==(b[1]>q[1]))&&(q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])) ins=!ins; } if(ins) return 0;
      let d=Infinity; for(let i=0;i+1<pts.length;i++){ const a=pts[i],b=pts[i+1],vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*vx+(q[1]-a[1])*vy)/(vx*vx+vy*vy||1)));
        d=Math.min(d,Math.hypot(q[0]-a[0]-t*vx,q[1]-a[1]-t*vy)); } return d; };
    const look=(z,K)=>{ const S=P.J('MAPGL.spec.plan'), B=K.nums.features.map(f=>px(z,f.geometry.coordinates));
      const shp=n=>(n.rings&&n.rings[0])||[];
      const under=S.nums.map(n=>shp(n).length>0&&shp(n).every(v=>{ const q=px(z,v); return hitC(q,{x0:body.x0-4,y0:body.y0-4,x1:body.x1+4,y1:body.y1+4},18)||hitC(q,pill,18); }));
      const lab=K.ringlab.features.map(f=>({t:f.properties.label,an:f.properties.an,p:px(z,f.geometry.coordinates)}));
      const door=lab.find(l=>/^Doors/.test(l.t)), db=door&&boxOf(door.p,door.an,10*6.5,14), rDoor=px(z,[CH.lon+0.5/69/Math.cos(CH.lat*Math.PI/180),CH.lat])[0];
      return {n:B.length,clear:B.every(b=>!hitC(b,body,17.5)&&!hitC(b,pill,17.5)),apart:B.every((a,i)=>B.every((b,j)=>j<=i||Math.hypot(a[0]-b[0],a[1]-b[1])>=34)),
        onBlock:B.every((b,i)=>under[i]||near1(b,shp(S.nums[i]).map(v=>px(z,v)))<=18.5),
        door:!!door,doorClear:!!door&&!ov(db,body)&&!ov(db,pill)&&!B.some(b=>hitC(b,db,17.5)),doorNear:!!door&&Math.hypot(door.p[0],door.p[1])-rDoor<=52,rDoor}; };
    const zN=P.J('MAPGL.live.plan.map.z'), K0=P.J('MAPGL.live.plan.map.src[\'tr-nums\'].data'), R0=P.J('MAPGL.live.plan.map.src[\'tr-ringlab\'].data'), L0=look(zN,{nums:K0,ringlab:R0});
    c('the live map at its opening zoom: four badges, none under the church or its name, none on another', [L0.n,L0.clear,L0.apart], [4,true,true]);
    c('…each badge on its block or touching it (unless the whole block lies under the church)', L0.onBlock, true);
    c('…"Doors ½ mi" shown, clear of the church, its pill and the badges, beside its gold ring', [L0.door,L0.doorClear,L0.doorNear], [true,true,true]);
    const LY=P.J(`(()=>{ const m=MAPGL.live.plan.map, l=id=>m.layers.find(x=>x.id===id), r=l('tr-ringlab'), b=l('tr-keepb'), ids=m.layers.map(x=>x.id);
      return {f:r&&r.l.filter===undefined,an:r&&JSON.stringify(r.l.layout['text-anchor']),off:r&&r.l.layout['text-offset']===undefined,src:b&&b.l.source,im:m.imgs&&m.imgs['tr-keepb'],
        ov:b&&[b.l.layout['icon-allow-overlap'],b.l.layout['icon-ignore-placement']],top:ids.indexOf('tr-keepb')>ids.indexOf('tr-numt')&&ids.indexOf('tr-keepb')<ids.indexOf('tr-keep')}; })()`);
    c('the ring labels: no zoom filter, each anchored where Terrain placed it', [LY.f,LY.an,LY.off], [true,JSON.stringify(['get','an']),true]);
    c('the badges keep the street map\'s names off them: a clear shape on each (36 × 36, empty), among the top layers, placed first',
      [LY.src,LY.im&&[LY.im.w,LY.im.h,LY.im.lit],LY.ov,LY.top], ['tr-nums',[36,36,false],[true,false],true]);
    const zs=[-1.5,-1,-0.5,0,0.5,1,1.5,2,2.5,3].map(d=>zN+d);
    const SW=zs.map(z=>look(z,P.J(`typeof mapGlMarks==='function'?mapGlMarks(MAPGL.spec.plan,${z}):{nums:{features:[]},ringlab:{features:[]}}`)));
    c('from 1.5 steps out (a phone opens about one step further out) to 3 steps in: every badge clear of the church and its name', SW.map(x=>x.n===4&&x.clear), zs.map(()=>true));
    c('…and of each other', SW.map(x=>x.n===4&&x.apart), zs.map(()=>true));
    c('…on its block or touching it, unless the block lies under the church', SW.map(x=>x.n===4&&x.onBlock), zs.map(()=>true));
    c('…"Doors ½ mi" named wherever its ring is 10 px or more from the church, always clear and beside it', SW.map(x=>x.rDoor<10||(x.door&&x.doorClear&&x.doorNear)), zs.map(()=>true));
    const z1=P.J('MAPGL.live.plan.map.z');
    P.q('#pl-mapbox [data-mz="1"]').click(); await sleep(10);
    c('+ : the numbers and the names placed again for the new zoom', P.J(`(()=>{ const m=MAPGL.live.plan.map, K=typeof mapGlMarks==='function'?mapGlMarks(MAPGL.spec.plan,m.z):null;
      return !!K&&JSON.stringify(m.src['tr-nums'].data)===JSON.stringify(K.nums)&&JSON.stringify(m.src['tr-ringlab'].data)===JSON.stringify(K.ringlab); })()`), true);
    c('+ still zooms the live map in place', [P.J('MAPGL.live.plan.map.z')-z1,P.q('#pl-mapbox')===nb], [1,true]);
    P.q('#pl-mapbox [data-mhome]').click(); await sleep(10);
    c('Back to the church: the frame with the mail ring', [P.J('MAPGL.live.plan.map.eased.center'),Math.abs(P.J('MAPGL.live.plan.map.eased.zoom')-P.J(`mapGlFitZ(MAPGL.spec.plan,document.querySelector('#pl-mapbox'))`))<1e-9], [[CH.lon,CH.lat],true]);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- on a phone --');
    const P=page({}); await ready(P); survey(P); await sleep(150); standIn(P,{coarse:true});
    drawZ(P); await until(()=>P.J('!!(MAPGL.live.zones&&MAPGL.live.zones.ready)'),3000);
    const o=P.J(`(()=>{ const o=MAPGL.live.zones.map.o; return [o.cooperativeGestures,o.locale['CooperativeGesturesHandler.MobileHelpText']]; })()`);
    c('one finger scrolls the page, two move the map (the map says so)', o, [true,'Use two fingers to move the map']);
    P.E(`LANG='es'; MAPGL.live.zones&&mapGlDrop('zones'); drawZones();`); await until(()=>P.J('!!(MAPGL.live.zones&&MAPGL.live.zones.ready)'),3000);
    c('…in Spanish', P.J(`MAPGL.live.zones.map.o.locale['CooperativeGesturesHandler.MobileHelpText']`), 'Use dos dedos para mover el mapa');
    c('…"Back to the church" in Spanish', P.q('#zoneslot .mapbox [data-mhome]').getAttribute('aria-label'), 'Volver a la iglesia');
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- when the live map does not come: the picture --');
    const P=page({}); await ready(P); survey(P); await sleep(150); standIn(P,{noload:true,give:120});
    drawZ(P); await until(()=>P.q('#zoneslot .mapbox[data-gl="off"]'),3000);
    const box=P.q('#zoneslot .mapbox');
    c('the streets never load in time: the picture\'s tiles shown, the live map let go', [box.getAttribute('data-gl'),box.classList.contains('live'),P.qa('#zoneslot .mapbox img.tile').every(i=>i.getAttribute('src')&&!i.hasAttribute('data-src')),P.J('!!MAPGL.live.zones'),P.qa('#zoneslot .mapbox .mapgl').length], ['off',false,true,false,0]);
    // v10.82.1: the next map is the Planner's flyer map (Mail and doors is in it now)
    await drawPlan(P);
    c('…not tried again this visit (the next map is a picture at once)', [P.J('mapGlCan()'),P.qa('#pl-mapbox img.tile').length>0&&P.qa('#pl-mapbox img.tile').every(i=>i.getAttribute('src'))], [false,true]);
    c('…+ and − draw the picture a step nearer, as in v10.78.0', (P.q('#zoneslot .mapbox [data-mz="1"]').click(),P.J('MAPZ.zones')), 1);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the engine or the streets cannot be had --');
    const P=page({}); await ready(P); survey(P); await sleep(150); standIn(P);
    P.E(`MAPGL.styleP=Promise.reject(new Error('style 503')); MAPGL.styleP.catch(()=>{}); window.fetch=async()=>({ok:false,status:503,json:async()=>null});`);
    drawZ(P); await until(()=>P.q('#zoneslot .mapbox[data-gl="off"]'),3000);
    c('the street style refused: the picture, at once', [P.q('#zoneslot .mapbox').getAttribute('data-gl'),P.qa('#zoneslot .mapbox img.tile').every(i=>i.getAttribute('src')),P.J('window.__maps.length')], ['off',true,0]);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
