// v10.92.0 · Churches nearby, a small map in every list. The pastor (19 Dec 2026): "when you click the church where it is, it jumps up to the top
// every time. What I was thinking is when you click the church, whatever church it may be, the … list drops down and at the very bottom will be a
// mini map where you can see where it is in relation to the church. This way it doesn't jump back up every time, and so that means there should be a
// mini map in every single one."
// v10.93.0, his third word the same day: "All I have to do is just have closed tabs: when you click the closed tabs it will open those churches; when
// you click those churches then it will open the one tab with the map": a list opens on its churches alone, its map only when a church is tapped, and one
// small map is open in the whole section (v93-closed-tabs.test.js). Updated here.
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

const mini=(P,k)=>P.q(`${S}.cg-mini[data-cg-m="${k}"]`), list=(P,k)=>P.q(`${S}[data-cg="${k}"]`);
const go=(P,k,n)=>[...list(P,k).querySelectorAll('.cg-go')][n], cap=(P,k)=>mini(P,k).querySelector('.cg-cap').textContent.replace(/\s+/g,' ').trim();
const under=(P,k)=>{ const li=mini(P,k).closest('li'); return li?li.querySelector('b').textContent:'the list'; };
const nums=(P,k)=>P.J(`MAPGL.spec['cg-${k}']`).nums.map(n=>n.n).sort((a,b)=>a-b);
const open=async(P,k)=>{ list(P,k).open=true; await sleep(20); };

(async()=>{
  await T.sec(async()=>{
    console.log('\n-- a church tapped: its map opens under its name, the page stays --');
    const P=page({}); await ready(P); survey(P); await sleep(120); put(P);
    P.E(`window.__moves=0; Element.prototype.scrollIntoView=function(){ window.__moves++; }; window.scrollTo=window.scrollBy=function(){ window.__moves++; };`);
    const KEYS=P.J('CG.G.map(g=>g.k)').concat('all');
    for(const k of KEYS) await open(P,k);
    tap(P,go(P,'baptist',2));
    c('under the church tapped, from his church to it', [under(P,'baptist'),cap(P,'baptist')], ['Calvary Sample Baptist Church','8 \u00b7 Calvary Sample Baptist Church1.3 mi south of your church \u00b7 Directions']);
    c('\u2026a line between the two, its number the one that stands out', [mini(P,'baptist').querySelectorAll('line.cg-line').length,P.J(`MAPGL.spec['cg-baptist']`).link.lat<CH.lat,P.J(`MAPGL.spec['cg-baptist']`).nums.filter(n=>n.pin.pk).map(n=>n.n)], [1,true,[8]]);
    c('\u2026the others of its list there too, their numbers the list\u2019s', nums(P,'baptist'), [2,5,8,13,15]);
    c('\u2026his church on it, called his', [/Your church/.test(mini(P,'baptist').querySelector('g.chmark').textContent),P.J(`MAPGL.spec['cg-baptist']`).church.lat], [true,CH.lat]);
    c('\u2026said to a screen reader', [...list(P,'baptist').querySelectorAll('.cg-go')].map(b=>b.getAttribute('aria-expanded')), ['false','false','true','false','false']);
    tap(P,go(P,'baptist',4));
    c('another one: the map goes under that name; only one in the list', [under(P,'baptist'),/^15 \u00b7 Hope Sample Baptist1\.9 mi northwest of your church/.test(cap(P,'baptist')),list(P,'baptist').querySelectorAll('.mapbox').length], ['Hope Sample Baptist',true,1]);
    tap(P,go(P,'lutheran',0));
    c('a list of one: the same', [under(P,'lutheran'),cap(P,'lutheran')], ['St. Mark Sample Lutheran','7 \u00b7 St. Mark Sample Lutheran1.2 mi west of your church \u00b7 Directions']);
    tap(P,go(P,'all',7));   // his own church is the first row to tap now (v10.93.0)
    c('Nearest first too: under the name, its tradition said', [under(P,'all'),cap(P,'all')], ['St. Mark Sample Lutheran','7 \u00b7 St. Mark Sample LutheranLutheran \u00b7 1.2 mi west of your church \u00b7 Directions']);
    c('nothing scrolled the page', P.J('window.__moves'), 0);
    tap(P,go(P,'baptist',2)); tap(P,[...mini(P,'baptist').querySelectorAll('[data-cg-pin]')].find(g=>g.textContent==='5'));
    c('a number on the small map tapped: named there, the map where it was', [cap(P,'baptist'),under(P,'baptist')], ['5 \u00b7 First Sample Baptist Church0.9 mi east of your church \u00b7 Directions','Calvary Sample Baptist Church']);
    const eight=[['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]].map(x=>P.J(`cgWay({c:{lat:CG.ch.lat+Math.cos(${x[1]}*Math.PI/180)/69,lon:CG.ch.lon+Math.sin(${x[1]}*Math.PI/180)/(69*Math.cos(CG.ch.lat*Math.PI/180))}})`));
    c('all eight ways', eight, ['north','northeast','east','southeast','south','southwest','west','northwest']);

    console.log('\n-- kept, closed, another church --');
    tap(P,go(P,'baptist',1)); P.E('drawCongregations()'); await sleep(20);
    c('the section drawn again: the map still under the church he tapped', [under(P,'baptist'),!!mini(P,'baptist').querySelector('.mapbox')], ['First Sample Baptist Church',true]);
    list(P,'baptist').open=false; await sleep(20);
    c('a list closed: its map is let go, nothing left open in it', [mini(P,'baptist'),list(P,'baptist').querySelectorAll('.cg-go[aria-expanded="true"]').length], [null,0]);
    await open(P,'baptist');
    c('opened again: its churches alone', [list(P,'baptist').querySelectorAll('.cg-go').length,P.qa(S+'.trads .mapbox').length], [5,0]);
    tap(P,go(P,'baptist',1)); put(P,null,{lat:40.3,lon:-75.2});
    c('another church: every list closed, no small map left from the first', [P.qa(S+'[data-cg][open]').length,P.qa(S+'.trads .mapbox').length,P.J('Object.keys(CG.m).filter(k=>CG.m[k].pick>=0).length')], [0,0,0]);
    put(P,[LIST[0],LIST[2]]); await open(P,'adventist'); tap(P,go(P,'adventist',0));
    c('only his own church in the list, tapped: his church and its streets', [cap(P,'adventist'),nums(P,'adventist')], ['Your church and the streets around it.',[]]);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the small map live --');
    const P=page({}); await ready(P); survey(P); await sleep(120); standIn(P);
    P.E(`(()=>{ const M=maplibregl.Map; window.maplibregl={Marker:maplibregl.Marker,Map:class extends M{ constructor(o){ super(o); this.wheel=true; this.scrollZoom={disable:()=>{ this.wheel=false; }}; } }}; })()`); put(P);
    const live=k=>until(()=>P.J(`!!(MAPGL.live['${k}']&&MAPGL.live['${k}'].ready)`),3000), M="MAPGL.live['cg-baptist'].map";
    await open(P,'baptist'); await sleep(60);
    c('the large one is live at the top; a list opened has no live map until a church is tapped', [await live('congs'),P.J('Object.keys(MAPGL.live)')], [true,['congs']]);
    tap(P,go(P,'baptist',1));
    c('a church tapped: live', await live('cg-baptist'), true);
    c('the mouse\u2019s wheel scrolls the page past a small map; the large one keeps the wheel', [P.J(`${M}.wheel`),P.J('MAPGL.live.congs.map.wheel')], [false,true]);
    P.E(`${M}.eased=null`); const x=P.J(`cgItem(${go(P,'baptist',4).dataset.cgGo}).c`); tap(P,go(P,'baptist',4)); await sleep(60);
    const e=P.J(`${M}.eased`);
    c('another church tapped: the same live map moves under the name, halfway between the two', [under(P,'baptist'),P.J(`MAPGL.live['cg-baptist'].box.isConnected&&MAPGL.live['cg-baptist'].box.closest('li')!==null`),Math.abs(e.center[0]-(CH.lon+x.lon)/2)<1e-6,Math.abs(e.center[1]-(CH.lat+x.lat)/2)<1e-6,e.zoom<=15&&e.zoom>9], ['Hope Sample Baptist',true,true,true,true]);
    c('\u2026never made again', P.J(`window.__maps.filter(m=>m.o.container.closest('[data-cg="baptist"]')).length`), 1);
    const line=P.J(`${M}.src['tr-rings'].data.features.filter(f=>!f.properties.dash)`);
    c('\u2026a line from his church to it', [line.length,line[0].geometry.coordinates[0].map(v=>+v.toFixed(4)),Math.abs(line[0].geometry.coordinates[1][1]-x.lat)<1e-6], [1,[CH.lon,CH.lat],true]);
    P.E(`${M}.eased=null; ${M}.hit=[{properties:{i:cgMItems('baptist')[0].i}}]; ${M}.fire('click',{point:{x:100,y:100}});`); await sleep(40);
    c('a number tapped on it: that church named on this map, not the large one; nothing moves', [cap(P,'baptist').slice(0,9),P.J(`${M}.eased`),P.J('CG.pick'),under(P,'baptist')], ['2 \u00b7 Grace',null,-1,'Hope Sample Baptist']);
    await open(P,'lutheran'); tap(P,go(P,'lutheran',0));
    c('a church of another list tapped: that map live, the first one let go', [await live('cg-lutheran'),P.J('Object.keys(MAPGL.live)'),mini(P,'baptist')], [true,['congs','cg-lutheran'],null]);
    list(P,'lutheran').open=false; await sleep(30);
    c('a list closed: its live map let go', P.J('Object.keys(MAPGL.live)'), ['congs']);
    c('the large map draws no line', P.J(`MAPGL.live.congs.map.src['tr-rings'].data.features.every(f=>f.properties.dash===1)`), true);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- the name stays where it is; Spanish; the styles --');
    const P=page({lang:'es'}); await ready(P); survey(P); await sleep(120); P.E(`LANG='es'`); put(P); await open(P,'baptist');
    tap(P,go(P,'baptist',4));
    c('in Spanish: how far and which way', [cap(P,'baptist'),/Su iglesia/.test(mini(P,'baptist').querySelector('g.chmark').textContent)], ['15 \u00b7 Hope Sample BaptistA 1.9 mi al noroeste de su iglesia \u00b7 C\u00f3mo llegar',true]);
    // the map above the name goes: the name would rise by its height; the page gives exactly that back, at once
    P.E(`window.__by=[]; window.scrollBy=o=>window.__by.push(o); (()=>{ const b=[...document.querySelectorAll('#congslot .trad[data-cg="baptist"] .cg-go')][4]; b.getBoundingClientRect=()=>{ const w=document.querySelector('#congslot .cg-mini'), li=w&&w.closest('li'); return {top:li&&li!==b.closest('li')?700:420}; }; })()`);
    tap(P,go(P,'baptist',0)); P.E('window.__by=[]'); tap(P,go(P,'baptist',4));
    c('the map was above the name: the page gives its height back, so the name stays under his finger', P.J('window.__by'), [{top:-280,behavior:'instant'}]);
    await open(P,'adventist'); tap(P,go(P,'adventist',1)); P.E('window.__by=[]'); tap(P,go(P,'baptist',4));
    c('\u2026also when the map was in another list above it', P.J('window.__by'), [{top:-280,behavior:'instant'}]);
    P.E('window.__by=[]'); tap(P,go(P,'baptist',0));
    c('\u2026and nothing moves when the map was below', P.J('window.__by'), []);
    c('the map is the width of its list on a phone, no wider than 560 px on a computer', [/\.cg-mini\{max-width:560px;margin:4px auto 14px\}/.test(HTML),/\.cg-list li>\.cg-mini\{grid-column:1\/-1;width:100%/.test(HTML)], [true,true]);
    const st=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
    c('the six stamps agree', [st.length,new Set(st).size], [6,1]);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
