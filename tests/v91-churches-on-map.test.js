// v10.91.0 · Churches nearby, on a map. The pastor (19 Dec 2026), with a picture of the section on his phone: "This section is kind of strange
// because it highlights our church or [Adventist] churches, but there's nothing you can do, it's just always highlighted and it's in the middle.
// It probably should be at the top and the other churches should probably, when you expand it, you can add them and show them where they are on the map."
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
const put=(P,list,at)=>P.E(`(()=>{ const c=${JSON.stringify(at||CH)}, F=k=>{ const d=DENOM_FAMILIES.find(x=>x.k===k); return d?{k:d.k,label:d.label,ours:!!d.ours}:{k,label:'Christian, denomination not recorded',ours:false}; };
  if(!document.getElementById('congslot')){ const d=document.createElement('div'); d.id='congslot'; document.body.append(d); }
  CONGS_REQ={c}; CONGS=${JSON.stringify(list||LIST)}.map(([name,k,deg,mi])=>{ const t=deg*Math.PI/180; return {name,fam:F(k),lat:c.lat+mi*Math.cos(t)/69,lon:c.lon+mi*Math.sin(t)/(69*Math.cos(c.lat*Math.PI/180)),dist:mi}; }).sort((x,y)=>x.dist-y.dist);
  CONGS_STATE='ready'; CONGS_SRC='osm'; drawCongregations(); })()`);
const S='#congslot ', rows=P=>P.qa(S+'.trads .trad>.trow .tlab').map(e=>e.firstChild.textContent.trim());
const pins=P=>P.J('MAPGL.spec.congs').nums.map(n=>n.n).sort((a,b)=>a-b);
const chips=P=>P.qa('#cg-on .cg-chip').map(b=>b.textContent.replace('\u00d7','').trim());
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
    c('every row opens, his own and the unrecorded too: no flat row, no row boxed for good', [P.qa(S+'.trow').length,P.qa(S+'details.trad>summary.trow').length,P.qa(S+'.trow.flat').length,P.qa(S+'.trow.ours').length], [8,8,0,0]);
    c('his own row says so, and what it opens on', P.txt(S+'.trad[data-cg="adventist"] .tcue'), 'your own \u00b7 where they are');
    c('the others: where they are, what they teach', P.txt(S+'.trad[data-cg="baptist"] .tcue'), 'where they are \u00b7 what they teach');
    c('the unrecorded: only where they are', P.txt(S+'.trad[data-cg="christian-other"] .tcue'), 'where they are');
    c('an arrow on each row, turned when it is open', [/\.cg \.trow::after\{content:""/.test(HTML),/\.cg \.trad\[open\]>\.trow::after\{/.test(HTML)], [true,true]);

    console.log('\n-- a row opened: its churches by name and distance --');
    const li=k=>[...row(P,k).querySelectorAll('.cg-list li')].map(x=>[x.querySelector('.cg-n').textContent.trim(),x.querySelector('b').textContent,x.querySelector('small').textContent.trim()]);
    c('Baptist: five, nearest first, each with its number (its place by distance) and its miles', li('baptist'), [['2','Grace Sample Baptist Church','0.4 mi'],['5','First Sample Baptist Church','0.9 mi'],['8','Calvary Sample Baptist Church','1.3 mi'],['13','Bethel Sample Baptist','1.7 mi'],['15','Hope Sample Baptist','1.9 mi']]);
    c('his own: at the middle of the map, drawn as the church, no number; the other Adventist church numbered', [li('adventist').map(x=>x[0]),li('adventist')[0][2],!!row(P,'adventist').querySelector('.cg-here .cg-n svg')], [['','11'],'your church, in the middle of the map',true]);
    c('a church with no name recorded is said so', li('christian-other').map(x=>x[1]), ['St. James Sample Church','Name not recorded']);
    c('each has its directions, opened apart', [...row(P,'baptist').querySelectorAll('.cg-list a')].every(a=>/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=40\.\d+,-75\.\d+$/.test(a.getAttribute('href'))&&a.target==='_blank'&&/noopener/.test(a.rel)), true);
    c('what they teach follows its churches', [...row(P,'baptist').querySelectorAll('.cg-list,.d-teach')].map(e=>e.className), ['cg-list','dsec d-teach']);
    c('nothing is taught about our own, and nothing made up for the unrecorded', [!!row(P,'adventist').querySelector('.dsec'),row(P,'christian-other').querySelectorAll('.d-diff').length], [false,0]);

    console.log('\n-- the map: ours on it, the others added and taken off --');
    c('a map in the section, in the same card as the rows, before them', [!!P.q(S+'.cg-card .cg>#cg-mapw+.trads'),P.q(S+'.mapbox').getAttribute('data-mk')], [true,'congs']);
    c('it opens with our own on it', [pins(P),chips(P)], [[11],['Show every church','Seventh-day Adventist']]);
    c('1 and 2 miles round the church, the church itself in the middle', [P.J('MAPGL.spec.congs').rings.map(r=>r.mi),P.J('MAPGL.spec.congs').church,!!P.q(S+'.mapsvg g.chmark')], [[1,2],CH,true]);
    const add=k=>row(P,k).querySelector('.cg-add');
    c('Baptist says Show on the map', add('baptist').textContent, 'Show on the map');
    row(P,'baptist').open=true; await sleep(10); tap(P,add('baptist'));
    c('added: its five join ours, each where it is', [pins(P),P.J('MAPGL.spec.congs').nums.every(n=>Math.abs(n.lat-CH.lat)<.03&&Math.abs(n.lon-CH.lon)<.04)], [[2,5,8,11,13,15],true]);
    c('\u2026drawn on the picture too, the same numbers', P.qa(S+'.mapsvg [data-cg-pin] text').map(t=>+t.textContent).sort((a,b)=>a-b), [2,5,8,11,13,15]);
    c('\u2026named under the map with its colour, and the button now takes it off', [chips(P),add('baptist').textContent], [['Show every church','Seventh-day Adventist','Baptist'],'Take off the map']);
    c('\u2026the row he opened stays open', row(P,'baptist').open, true);
    const col=P.J('MAPGL.spec.congs').nums.reduce((o,n)=>(o[n.pin.c]=(o[n.pin.c]||0)+1,o),{});
    c('two traditions, two colours', Object.values(col).sort(), [1,5]);
    tap(P,[...P.qa('#cg-on .cg-chip')].find(b=>/Baptist/.test(b.textContent)));
    c('its name under the map tapped: taken off', [pins(P),add('baptist').textContent], [[11],'Show on the map']);
    tap(P,P.q('#cg-on .cg-all'));
    c('Show every church: all of them, his own drawn as the church', [pins(P),chips(P)[0]], [Array.from({length:15},(_,i)=>i+1),'Only our own']);
    tap(P,P.q('#cg-on .cg-all'));
    c('Only our own: back as it opened', [pins(P),chips(P)], [[11],['Show every church','Seventh-day Adventist']]);
    tap(P,add('adventist'));
    c('our own can be taken off as well', [pins(P),P.txt('#cg-cap')], [[],'Open a tradition and tap Show on the map.']);
    tap(P,add('adventist'));

    console.log('\n-- which church is which --');
    tap(P,[...row(P,'baptist').querySelectorAll('.cg-go')][2]);
    c('a name tapped: its tradition on the map, the church named under it', [pins(P).includes(8),P.txt('#cg-cap').replace(/\s+/g,' ')], [true,'8 \u00b7 Calvary Sample Baptist ChurchBaptist \u00b7 1.3 mi \u00b7 Directions']);
    c('\u2026its number the one that stands out', P.J('MAPGL.spec.congs').nums.filter(n=>n.pin.pk).map(n=>n.n), [8]);
    tap(P,P.qa(S+'.mapsvg [data-cg-pin]').find(g=>g.textContent==='11'));
    c('a number on the map tapped: which church it is', /^11 \u00b7 Slavic Sample Seventh-day Adventist Church/.test(P.txt('#cg-cap')), true);
    tap(P,[...P.qa('#cg-on .cg-chip')].find(b=>/Adventist/.test(b.textContent)));
    c('its tradition taken off: nothing is named that is not on the map', P.J('CG.pick'), -1);

    console.log('\n-- colours, words, names that try to be more than names --');
    put(P,LIST.map(x=>x[1]==='lutheran'?['<img src=x onerror=window.__bad=1>Sample',x[1],x[2],x[3]]:x));
    tap(P,P.q('#cg-on .cg-all')); tap(P,row(P,'lutheran').querySelector('.cg-go')); await sleep(20);
    c('a name from OpenStreetMap is only ever words', [P.qa(S+'img:not(.tile)').length,P.J('window.__bad||0'),/<img src=x/.test(P.txt('#cg-cap'))], [0,0,true]);
    const v=P.J('CG.G.map(g=>[g.k,g.v])');
    c('the four largest others a colour each, ours its own, the rest grey', [new Set(v.slice(0,5).map(x=>x[1])).size,v.slice(5).map(x=>x[1])], [5,['--ink2','--ink2','--ink2']]);
    c('\u2026told apart on the light screen as on the dark (no two the same)', ['light','dark'].map(t=>{ P.E(`document.documentElement.setAttribute('data-theme','${t}')`); return new Set(v.slice(0,5).map(x=>P.E(`cssVar('${x[1]}')`))).size; }), [5,5]);
    P.E(`document.documentElement.setAttribute('data-theme','dark')`);
    c('the list of every church, nearest first, each with its tradition', [P.txt(S+'details.ideas>summary'),P.qa(S+'details.ideas .cg-list li').length,P.qa(S+'details.ideas .cg-list small')[1].textContent.replace(/\s+/g,' ').trim()], ['Nearest first: all 16',16,'Christian, denomination not recorded \u00b7 0.3 mi']);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- none of our own, another church, and no place to centre a map on --');
    const P=page({}); await ready(P); survey(P); await sleep(120); put(P,LIST.filter(x=>x[1]!=='adventist'));
    c('no other Adventist church: said at the top, over the rows', P.q(S+'.trads').firstElementChild.textContent, 'No other Adventist congregation is recorded within 2 miles.');
    c('\u2026the map is there for the others', [pins(P),P.txt('#cg-cap')], [[],'Open a tradition and tap Show on the map.']);
    tap(P,row(P,'baptist').querySelector('.cg-add'));
    c('\u2026and they go on it', pins(P).length, 5);
    put(P,null,{lat:40.3,lon:-75.2});
    c('another church: it begins again, ours on the map, nothing open', [chips(P),P.qa(S+'.trad[open]').length], [['Show every church','Seventh-day Adventist'],0]);
    P.E(`CONGS_REQ=null; if(DATA&&DATA.geo) DATA.geo.coords=null; drawCongregations();`);
    c('no point known: the rows and names without a map, nothing broken', [P.qa(S+'.mapbox').length,P.qa(S+'.cg-add').length,rows(P).length,P.qa(S+'.cg-go').length], [0,0,8,0]);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the live map --');
    const P=page({}); await ready(P); survey(P); await sleep(120); standIn(P); put(P);
    c('live', await until(()=>P.J('!!(MAPGL.live.congs&&MAPGL.live.congs.ready)'),3000), true);
    const M='MAPGL.live.congs.map', ids=P.J(`${M}.layers.map(l=>l.id)`);
    c('the pins take their tradition\u2019s colour, a name under each where there is room', [P.J(`${M}.layers.find(l=>l.id==='tr-num').paint['circle-color']`),P.J(`${M}.layers.find(l=>l.id==='tr-name').layout['text-field']`),ids.includes('tr-keepp'),ids.includes('tr-keepb')], [['get','c'],['get','nm'],true,false]);
    P.E(`document.querySelector('#congslot .trad[data-cg="baptist"]').open=true;`); await sleep(20);
    const maps=()=>P.J('window.__maps.filter(m=>m.o.container.closest("#congslot")).length');
    P.E(`window.__scrolls=0; Element.prototype.scrollIntoView=function(){ window.__scrolls++; }; ${M}.inView=false;`);
    tap(P,row(P,'baptist').querySelector('.cg-add')); await sleep(80);
    c('a tradition added: the same live map, its pins joined, never made again', [maps(),P.J(`${M}.src['tr-nums'].data.features.length`),P.J('MAPGL.live.congs.box.isConnected')], [1,6,true]);
    c('\u2026drawn back to the church when one of them lay outside', P.J(`${M}.eased.center`).map(v=>+v.toFixed(4)), [CH.lon,CH.lat]);
    P.E(`${M}.inView=true; ${M}.eased=null;`);
    tap(P,row(P,'lutheran').querySelector('.cg-add')); await sleep(40);
    c('\u2026left where he has it when they are all in view', P.J(`${M}.eased`), null);
    const g=row(P,'baptist').querySelectorAll('.cg-go')[1], x=P.J('cgItem('+g.dataset.cgGo+').c'); tap(P,g); await sleep(40);
    const e=P.J(`${M}.eased`);
    c('a name tapped: his church and that one together, halfway between them', [Math.abs(e.center[0]-(CH.lon+x.lon)/2)<1e-6,Math.abs(e.center[1]-(CH.lat+x.lat)/2)<1e-6,e.zoom<=15&&e.zoom>10], [true,true,true]);
    P.E(`${M}.eased=null; window.__scrolls=0; ${M}.hit=[{properties:{i:CG.G[0].items.find(x=>!x.own).i}}]; ${M}.fire('click',{point:{x:100,y:100}});`); await sleep(40);
    c('a number tapped on it: named, and nothing moves (the map or the page)', [/^11 \u00b7 Slavic/.test(P.txt('#cg-cap')),P.J(`${M}.eased`),P.J('window.__scrolls')], [true,null,0]);
    c('\u2026with room to spare for a thumb', P.J(`${M}.asked`), [[[92,92],[108,108]],{layers:['tr-num']}]);
    c('the rows stay as he left them', row(P,'baptist').open, true);
    P.E(`drawCongregations()`); await sleep(40);
    c('the section drawn again: what is open and on the map stays', [row(P,'baptist').open,chips(P).slice(1,4)], [true,['Seventh-day Adventist','Baptist','Lutheran']]);
    P.E(`(()=>{ const b=document.querySelector('#congslot .mapbox.live'); Object.defineProperty(b,'offsetWidth',{value:1000}); Object.defineProperty(b,'offsetHeight',{value:700}); window.dispatchEvent(new Event('beforeprint')); })()`);
    c('printed: every live map in a box of its own size, made to fit the page (it stood in a corner of a black box)', [['--pw','--ph','--pz'].map(k=>P.q(S+'.mapbox.live').style.getPropertyValue(k)),/@media print\{[^@]*\.mapbox\.live\{width:var\(--pw,100%\);height:var\(--ph,auto\);zoom:var\(--pz,1\)/.test(HTML)], [['1000px','700px','0.620'],true]);
    c('\u2026and the bars\u2019 grounds are light on paper, from the dark screen too', /@media print\{:root,:root\[data-theme="dark"\]\{[^}]*--panel2:#eee/.test(HTML), true);
    c('the other maps keep their own pins (one colour, no names)', /:\{'circle-radius':15,'circle-color':C\.a,/.test(HTML), true);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- Spanish, print, the phone --');
    const P=page({lang:'es'}); await ready(P); survey(P); await sleep(120); P.E(`LANG='es'`); put(P);
    c('the traditions and what to do, in Spanish', [rows(P).slice(0,3),row(P,'baptist').querySelector('.cg-add').textContent,P.txt('#cg-on .cg-all'),P.txt(S+'.cg-list a')], [['Adventista del S\u00e9ptimo D\u00eda','Bautista','Evang\u00e9lica y no denominacional'],'Mostrar en el mapa','Mostrar todas','C\u00f3mo llegar']);
    c('on a computer the map stays beside the list', /@media\(min-width:960px\)\{\.cg\{grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)[^}]*\}\s*\.cg-mapw\{position:sticky/.test(HTML), true);
    c('printed: no buttons, no "tap a number", the map in its place', /@media print\{\.cg-add,\.cg-all,\.cg-chip em,\.cg \.trow::after,\.cg-list li>a,\.cg-dir,\.cg-cap:not\(:has\(b\)\)\{display:none\}\.cg-mapw\{position:static\}\}/.test(HTML), true);
    const st=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
    c('the six stamps agree', [st.length,new Set(st).size], [6,1]);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
