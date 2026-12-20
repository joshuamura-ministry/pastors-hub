// v10.91.0 · Churches nearby, on a map. The pastor (19 Dec 2026), with a picture of the section on his phone: "This section is kind of strange
// because it highlights our church or [Adventist] churches, but there's nothing you can do, it's just always highlighted and it's in the middle.
// It probably should be at the top and the other churches should probably, when you expand it, you can add them and show them where they are on the map."
// v10.92.0, his next word the same day: "when you click the church where it is, it jumps up to the top every time … when you click the church,
// whatever church it may be, the list drops down and at the very bottom will be a mini map where you can see where it is in relation to the church …
// there should be a mini map in every single one": "Show on the map" is gone, each list has its own small map (v92-mini-maps.test.js). Updated here.
// v10.93.0, his third word the same day: "I don't like the way that churches are positioned. All I have to do is just have closed tabs: when you click the
// closed tabs it will open those churches; when you click those churches then it will open the one tab with the map", so that nothing breaks the flow as he
// scrolls: the large map is the last closed tab, "On one map", with every church on it when it opens (v93-closed-tabs.test.js). Updated here.
// Every church here is MADE UP. Nothing reaches the internet; the live map's engine is a stand-in (the real one was checked in Chrome).
const fs=require('fs'), path=require('path');
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c, HTML=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const CH={lat:40.2048,lon:-75.0996};
// [name, family, degrees from north, miles]: five Baptist, three nondenominational, two Adventist (one is his own, at the middle), one each of four, two not recorded
const LIST=[['Sampleton Seventh-day Adventist Church','adventist',0,.01],['Slavic Sample Seventh-day Adventist Church','adventist',200,1.62],
  ['Grace Sample Baptist Church','baptist',40,.4],['First Sample Baptist Church','baptist',95,.9],['Calvary Sample Baptist Church','baptist',160,1.3],['Bethel Sample Baptist','baptist',250,1.7],['Hope Sample Baptist','baptist',300,1.95],
  ['Open Door Sample Chapel','evangelical',20,.6],['Sample Community Church','evangelical',130,1.1],['New Life Sample Fellowship','evangelical',320,1.5],['Sample United Methodist Church','methodist',75,.8],['St. Mark Sample Lutheran','lutheran',285,1.2],
  ['Sample Tabernacle','pentecostal',220,1.4],['Sample Presbyterian Church','presbyterian',110,1.8],['St. James Sample Church','christian-other',60,.3],['Unnamed place of worship','christian-other',340,1.65]];
// v10.96.0: the map starts with the Adventist churches alone (the pastor, 20 Dec 2026: "there's a bar that has first it starts with Adventist
// churches … and then you can click all"); this suite checks the whole map, so it taps All as he would (v96-reach.test.js holds the start).
const put=(P,list,at)=>P.E(`(()=>{ const c=${JSON.stringify(at||CH)}, F=k=>{ const d=DENOM_FAMILIES.find(x=>x.k===k); return d?{k:d.k,label:d.label,ours:!!d.ours}:{k,label:'Christian, denomination not recorded',ours:false}; };
  if(!document.getElementById('congslot')){ const d=document.createElement('div'); d.id='congslot'; document.body.append(d); }
  CONGS_REQ={c}; CONGS=${JSON.stringify(list||LIST)}.map(([name,k,deg,mi])=>{ const t=deg*Math.PI/180; return {name,fam:F(k),lat:c.lat+mi*Math.cos(t)/69,lon:c.lon+mi*Math.sin(t)/(69*Math.cos(c.lat*Math.PI/180)),dist:mi}; }).sort((x,y)=>x.dist-y.dist);
  CONGS_STATE='ready'; CONGS_SRC='osm'; drawCongregations(); if(!cgAllOn()) cgToggle('*'); })()`);
const S='#congslot ', rows=P=>P.qa(S+'.trads .trad:not(.cg-more)>.trow .tlab').map(e=>e.firstChild.textContent.trim());
const pins=P=>P.J('MAPGL.spec.congs').nums.map(n=>n.n).sort((a,b)=>a-b);
const row=(P,k)=>P.q(`${S}.trad[data-cg="${k}"]`);
const tap=(P,e)=>{ e.dispatchEvent(new P.w.MouseEvent('click',{bubbles:true,cancelable:true})); };
// the live map's engine stood in, as in v82-live-map: it records what it is asked
const standIn=P=>P.E(`(()=>{ window.IntersectionObserver=class{ constructor(cb){ this.cb=cb; } observe(t){ setTimeout(()=>this.cb([{isIntersecting:true,target:t}]),0); } unobserve(){} disconnect(){} };
  class Map{ constructor(op){ this.o=op; this.z=op.zoom; this.c={lng:op.center[0],lat:op.center[1]}; this.h={}; this.layers=[]; this.src={}; this.hit=[]; this.inView=true;
      this.touchZoomRotate={disableRotation(){}}; this.keyboard={disableRotation(){}}; this.cv=document.createElement('canvas'); op.container.appendChild(this.cv); (window.__maps=window.__maps||[]).push(this); setTimeout(()=>this.fire('load'),5); }
    on(e,f){ (this.h[e]=this.h[e]||[]).push(f); return this; } fire(e,a){ (this.h[e]||[]).forEach(f=>f(a)); } getStyle(){ return this.o.style; }
    addSource(id,s){ this.src[id]={data:s.data,setData(d){ this.data=d; }}; } getSource(id){ return this.src[id]; } addLayer(l){ this.layers.push(l); }
    addImage(id,im){ (this.imgs=this.imgs||{})[id]=im.width+'x'+im.height; } hasImage(id){ return !!(this.imgs&&this.imgs[id]); } setFilter(){} setPaintProperty(){} setLayoutProperty(){}
    getZoom(){ return this.z; } getCenter(){ return this.c; } getBounds(){ return {contains:()=>this.inView}; } queryRenderedFeatures(b,o){ this.asked=[b,o]; return this.hit; }
    easeTo(e){ this.eased=e; this.z=e.zoom; this.c={lng:e.center[0],lat:e.center[1]}; this.fire('moveend'); } jumpTo(e){ this.easeTo(e); } zoomIn(){} zoomOut(){} getCanvas(){ return this.cv; } resize(){} remove(){ this.gone=true; } }
  class Marker{ constructor(op){ this.el=op.element; } setLngLat(){ return this; } addTo(m){ m.o.container.appendChild(this.el); return this; } getElement(){ return this.el; } remove(){ this.el.remove(); } }
  window.maplibregl={Map,Marker}; MAPGL.webgl=true; MAPGL.failed=false;
  MAPGL.styleP=Promise.resolve({version:8,sources:{},glyphs:'x',layers:[{id:'background',type:'background',paint:{'background-color':'#f2f3f0'}},{id:'label_city',type:'symbol',layout:{},paint:{}}]}); })()`);

(async()=>{
  await T.sec(async()=>{
    console.log('\n-- our own churches first, and nothing highlighted for good --');
    const P=page({}); await ready(P); survey(P); await sleep(120); put(P);
    c('Seventh-day Adventist at the top, then the largest first, "not recorded" last', rows(P), ['Seventh-day Adventist','Baptist','Evangelical & nondenominational','Methodist & Wesleyan','Lutheran','Pentecostal & charismatic','Presbyterian & Reformed','Christian, denomination not recorded']);
    c('every row opens, his own and the unrecorded too (and Nearest first): no flat row, no row boxed for good', [P.qa(S+'.trow').length,P.qa(S+'details.trad>summary.trow').length,P.qa(S+'.trow.flat').length,P.qa(S+'.trow.ours').length], [9,9,0,0]);
    c('his own row says so, and what it opens on', P.txt(S+'.trad[data-cg="adventist"] .tcue'), 'your own \u00b7 where they are');
    c('the others: where they are, what they teach', P.txt(S+'.trad[data-cg="baptist"] .tcue'), 'where they are \u00b7 what they teach');
    c('the unrecorded: only where they are', P.txt(S+'.trad[data-cg="christian-other"] .tcue'), 'where they are');
    c('an arrow on each row, turned when it is open', [/\.cg \.trow::after\{content:""/.test(HTML),/\.cg \.trad\[open\]>\.trow::after\{/.test(HTML)], [true,true]);

    console.log('\n-- a row opened: its churches by name and distance --');
    const li=k=>[...row(P,k).querySelectorAll('.cg-list li')].map(x=>[x.querySelector('.cg-n').textContent.trim(),x.querySelector('b').textContent,x.querySelector('small').textContent.trim()]);
    c('Baptist: five, nearest first, each with its number (its place by distance) and its miles', li('baptist'), [['2','Grace Sample Baptist Church','0.4 mi'],['5','First Sample Baptist Church','0.9 mi'],['8','Calvary Sample Baptist Church','1.3 mi'],['13','Bethel Sample Baptist','1.7 mi'],['15','Hope Sample Baptist','1.9 mi']]);
    c('his own: at the middle of the map, drawn as the church, no number; the other Adventist church numbered', [li('adventist').map(x=>x[0]),li('adventist')[0][2],!!row(P,'adventist').querySelector('.cg-go .cg-n svg')], [['','11'],'your church',true]);
    c('a church with no name recorded is said so', li('christian-other').map(x=>x[1]), ['St. James Sample Church','Name not recorded']);
    c('each has its directions, opened apart', [...row(P,'baptist').querySelectorAll('.cg-list a')].every(a=>/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=40\.\d+,-75\.\d+$/.test(a.getAttribute('href'))&&a.target==='_blank'&&/noopener/.test(a.rel)), true);
    c('what they teach follows its churches', [...row(P,'baptist').querySelectorAll('.cg-list,.d-teach')].map(e=>e.className), ['cg-list','dsec d-teach']);
    c('nothing is taught about our own, and nothing made up for the unrecorded', [!!row(P,'adventist').querySelector('.dsec'),row(P,'christian-other').querySelectorAll('.d-diff').length], [false,0]);

    console.log('\n-- the map at the top: his church and every church round it --');
    // his words (19 Dec 2026): "my own church will show and it will show all the different churches around at the top, that's all, I like that look"
    const K=[...P.q(S+'.cg-card').children].map(e=>e.className||e.id);
    c('it stands over the tabs, drawn as the section opens', [K.indexOf('cg-mapw')>0&&K.indexOf('cg-mapw')===K.indexOf('cg trads')-1,P.q(S+'#cg-mapw .mapbox').getAttribute('data-mk')], [true,'congs']);
    c('every church on it, his own drawn as the church', [pins(P),P.J('MAPGL.spec.congs').nums.every(n=>Math.abs(n.lat-CH.lat)<.03&&Math.abs(n.lon-CH.lon)<.04)], [Array.from({length:15},(_,i)=>i+1),true]);
    c('1 and 2 miles round the church, the church itself in the middle', [P.J('MAPGL.spec.congs').rings.map(r=>r.mi),P.J('MAPGL.spec.congs').church,!!P.q(S+'.mapsvg g.chmark')], [[1,2],CH,true]);
    c('\u2026drawn on the picture too, the same numbers', P.qa('#cg-mapw .mapsvg [data-cg-pin] text').map(t=>+t.textContent).sort((a,b)=>a-b), Array.from({length:15},(_,i)=>i+1));
    const col=P.J('MAPGL.spec.congs').nums.reduce((o,n)=>(o[n.pin.c]=(o[n.pin.c]||0)+1,o),{});
    c('four traditions and ours a colour each, the rest one grey', Object.keys(col).length, 6);
    c('nothing to set on it: the map and one line', [[...P.q('#cg-mapw').children].map(e=>e.id||e.className.split(' ')[0]),P.qa('#cg-mapw button:not([data-mz])').length,P.txt('#cg-cap')], [['mapbox','cg-cap'],0,'Tap a number to see which church it is.']);
    c('no button sends him up to it from a row', [P.qa(S+'.cg-add').length,/Show on the map|Mostrar en el mapa/.test(HTML.replace(/\/\*[\s\S]*?\*\//g,''))], [0,false]);

    console.log('\n-- which church is which --');
    const pin=n=>P.qa('#cg-mapw .mapsvg [data-cg-pin]').find(g=>g.textContent===String(n));
    tap(P,pin(8));
    c('a number on the large map tapped: which church it is, named under it', P.txt('#cg-cap').replace(/\s+/g,' '), '8 \u00b7 Calvary Sample Baptist ChurchBaptist \u00b7 1.3 mi \u00b7 Directions');
    c('\u2026its number the one that stands out', P.J('MAPGL.spec.congs').nums.filter(n=>n.pin.pk).map(n=>n.n), [8]);

    console.log('\n-- colours, words, names that try to be more than names --');
    put(P,LIST.map(x=>x[1]==='lutheran'?['<img src=x onerror=window.__bad=1>Sample',x[1],x[2],x[3]]:x));
    tap(P,P.qa('#cg-mapw .mapsvg [data-cg-pin]').find(g=>g.textContent==='7')); row(P,'lutheran').open=true; await sleep(20); tap(P,row(P,'lutheran').querySelector('.cg-go'));
    c('a name from OpenStreetMap is only ever words', [P.qa(S+'img:not(.tile)').length,P.J('window.__bad||0'),/<img src=x/.test(P.txt('#cg-cap')),/<img src=x/.test(row(P,'lutheran').querySelector('.cg-mini .cg-cap').textContent)], [0,0,true,true]);
    const v=P.J('CG.G.map(g=>[g.k,g.v])');
    c('the four largest others a colour each, ours its own, the rest grey', [new Set(v.slice(0,5).map(x=>x[1])).size,v.slice(5).map(x=>x[1])], [5,['--ink2','--ink2','--ink2']]);
    c('\u2026told apart on the light screen as on the dark (no two the same)', ['light','dark'].map(t=>{ P.E(`document.documentElement.setAttribute('data-theme','${t}')`); return new Set(v.slice(0,5).map(x=>P.E(`cssVar('${x[1]}')`))).size; }), [5,5]);
    P.E(`document.documentElement.setAttribute('data-theme','dark')`);
    c('the list of every church, nearest first, each with its tradition', [P.txt(S+'[data-cg="all"] .tlab').replace(/\s+/g,' ').trim(),P.txt(S+'[data-cg="all"] .tnum'),P.qa(S+'[data-cg="all"] .cg-list li').length,P.qa(S+'[data-cg="all"] .cg-list small')[1].textContent.replace(/\s+/g,' ').trim()], ['Nearest firstevery church in one list','16',16,'Christian, denomination not recorded \u00b7 0.3 mi']);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- none of our own, another church, and no place to centre a map on --');
    const P=page({}); await ready(P); survey(P); await sleep(120); put(P,LIST.filter(x=>x[1]!=='adventist'));
    c('no other Adventist church: said at the top, over the rows', P.q(S+'.trads').firstElementChild.textContent, 'No other Adventist congregation is recorded within 2 miles.');
    c('\u2026the map holds the others', [pins(P).length,P.txt('#cg-cap')], [14,'Tap a number to see which church it is.']);
    put(P,null,{lat:40.3,lon:-75.2});
    c('another church: it begins again, nothing open, the map round the new one', [P.qa(S+'.trad[open]').length,P.qa(S+'.mapbox').length,P.J('MAPGL.spec.congs').church], [0,1,{lat:40.3,lon:-75.2}]);
    P.E(`CONGS_REQ=null; if(DATA&&DATA.geo) DATA.geo.coords=null; drawCongregations();`);
    c('no point known: the rows and names without a map, nothing broken', [P.qa(S+'.mapbox').length,P.qa(S+'.cg-mini').length,rows(P).length,P.qa(S+'.cg-go').length,!!P.q('#cg-mapw')], [0,0,8,0,false]);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the live map --');
    const P=page({}); await ready(P); survey(P); await sleep(120); standIn(P); put(P);
    c('live', await until(()=>P.J('!!(MAPGL.live.congs&&MAPGL.live.congs.ready)'),3000), true);
    const M='MAPGL.live.congs.map', ids=P.J(`${M}.layers.map(l=>l.id)`);
    c('the pins take their tradition\u2019s colour, a name under each where there is room', [P.J(`${M}.layers.find(l=>l.id==='tr-num').paint['circle-color']`),P.J(`${M}.layers.find(l=>l.id==='tr-name').layout['text-field']`),ids.includes('tr-keepp'),ids.includes('tr-keepb')], [['get','c'],['get','nm'],true,false]);
    const maps=()=>P.J('window.__maps.filter(m=>m.o.container.closest("#cg-mapw")).length');
    P.E(`Element.prototype.scrollIntoView=function(){ window.__scrolls++; };`);
    P.E(`${M}.eased=null; window.__scrolls=0; ${M}.hit=[{properties:{i:CG.G[0].items.find(x=>!x.own).i}}]; ${M}.fire('click',{point:{x:100,y:100}});`); await sleep(40);
    c('a number tapped on it: named, and nothing moves (the map or the page)', [/^11 \u00b7 Slavic/.test(P.txt('#cg-cap')),P.J(`${M}.eased`),P.J('window.__scrolls')], [true,null,0]);
    c('\u2026with room to spare for a thumb', P.J(`${M}.asked`), [[[92,92],[108,108]],{layers:['tr-num']}]);
    P.E(`document.querySelector('#congslot .trad[data-cg="baptist"]').open=true;`); await sleep(20);
    P.E(`drawCongregations()`); await sleep(40);
    c('the section drawn again: what is open stays, the same live map moves in with every church', [row(P,'baptist').open,maps(),P.J('MAPGL.live.congs.box.isConnected'),P.J(`${M}.src['tr-nums'].data.features.length`)], [true,1,true,15]);
    P.E(`(()=>{ const b=document.querySelector('#cg-mapw .mapbox.live'); Object.defineProperty(b,'offsetWidth',{value:1000}); Object.defineProperty(b,'offsetHeight',{value:700}); window.dispatchEvent(new Event('beforeprint')); })()`);
    c('printed: every live map in a box of its own size, made to fit the page (it stood in a corner of a black box)', [['--pw','--ph','--pz'].map(k=>P.q('#cg-mapw .mapbox.live').style.getPropertyValue(k)),/@media print\{[^@]*\.mapbox\.live\{width:var\(--pw,100%\);height:var\(--ph,auto\);zoom:var\(--pz,1\)/.test(HTML)], [['1000px','700px','0.620'],true]);
    c('\u2026and the bars\u2019 grounds are light on paper, from the dark screen too', /@media print\{:root,:root\[data-theme="dark"\]\{[^}]*--panel2:#eee/.test(HTML), true);
    c('the other maps keep their own pins (one colour, no names)', /:\{'circle-radius':15,'circle-color':C\.a,/.test(HTML), true);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- Spanish, print, the phone --');
    const P=page({lang:'es'}); await ready(P); survey(P); await sleep(120); P.E(`LANG='es'`); put(P);
    c('the traditions and what to do, in Spanish', [rows(P).slice(0,3),P.txt('#cg-cap'),P.txt(S+'.cg-list a')], [['Adventista del S\u00e9ptimo D\u00eda','Bautista','Evang\u00e9lica y no denominacional'],'Toque un n\u00famero para ver qu\u00e9 iglesia es.','C\u00f3mo llegar']);
    c('the map stands beside nothing and follows nobody: no second column, nothing sticky', [/\.cg-mapw\{position:sticky/.test(HTML),/\.cg\{display:grid/.test(HTML)], [false,false]);
    c('printed: no buttons, no "tap a number", the map in its place', /@media print\{\.cg \.trow::after,\.cg-go::after,\.cg-list li>a,\.cg-dir,\.cg-cap:not\(:has\(b\)\)\{display:none\}\}/.test(HTML), true);
    const st=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
    c('the six stamps agree', [st.length,new Set(st).size], [6,1]);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
