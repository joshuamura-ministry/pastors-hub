// v10.93.0 · Churches nearby as closed tabs. The pastor (19 Dec 2026): "I don't like the way that churches are positioned. All I have to do is just have closed
// tabs: when you click the closed tabs it will open those churches; when you click those churches then it will open the one tab with the map to [not] break
// the flow of the screen when you're scrolling down."
// And, shown it: "my own church will show and it will show all the different churches around at the top, that's all, I like that look … then as you go
// underneath you'll see the different tabs for the different denominations … we don't have to go too deep … we do want to have a mini map when you expand every church".
// So: the map of every church, then closed tabs, one under another; a tab opens on its churches alone; a church tapped opens with its map, the one small map in the section.
// (v10.95.0: the line above the list also says "and its history"; see v95-church-history.)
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
const S='#congslot ', rows=P=>P.qa(S+'.trads .trad>.trow .tlab').map(e=>e.firstChild.textContent.trim());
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

const mini=(P,k)=>P.q(`${S}.cg-mini[data-cg-m="${k}"]`), list=(P,k)=>P.q(`${S}[data-cg="${k}"]`);
const go=(P,k,n)=>[...list(P,k).querySelectorAll('.cg-go')][n], cap=(P,k)=>mini(P,k).querySelector('.cg-cap').textContent.replace(/\s+/g,' ').trim();
const under=(P,k)=>{ const li=mini(P,k).closest('li'); return li?li.querySelector('b').textContent:'the list'; };
const nums=(P,k)=>P.J(`MAPGL.spec['cg-${k}']`).nums.map(n=>n.n).sort((a,b)=>a-b);
const open=async(P,k)=>{ list(P,k).open=true; await sleep(20); };
const tab=(P,k)=>list(P,k).querySelector('summary'), press=async(P,k)=>{ tab(P,k).click(); await sleep(30); };
const minis=P=>P.qa(S+'.cg-mini').length, maps=P=>P.qa(S+'.trads .mapbox').length, seen=(P,k)=>[...list(P,k).querySelector('.tbody').children].map(e=>e.className);

(async()=>{
  await T.sec(async()=>{
    console.log('\n-- as it opens: the map at the top, closed tabs under it --');
    const P=page({}); await ready(P); survey(P); await sleep(120); standIn(P); put(P); await sleep(80);
    P.E(`window.__moves=0; Element.prototype.scrollIntoView=function(){ window.__moves++; }; window.scrollTo=window.scrollBy=function(){ window.__moves++; };`);
    const KEYS=['adventist','baptist','evangelical','methodist','lutheran','pentecostal','presbyterian','christian-other','all'];
    c('nine tabs, one under another in one column: ours first, the traditions, Nearest first', P.qa(S+'.cg-card .cg.trads>.trad').map(d=>d.dataset.cg), KEYS);
    c('every one closed', P.qa(S+'.trad[open]').length, 0);
    c('one map, over them: his church in the middle, every church round it', [P.qa(S+'.mapbox').length,P.q(S+'.mapbox').dataset.mk,pins(P).length,!!(P.q('#cg-mapw').compareDocumentPosition(P.q(S+'.trads'))&4)], [1,'congs',15,true]);
    c('no small map, none asked for', [maps(P),minis(P),P.J('Object.keys(MAPGL.live)'),P.J('(window.__maps||[]).length')], [0,0,['congs'],1]);
    c('each is a tab he can tap or reach with the keyboard, with its name and its count', KEYS.map(k=>[tab(P,k).tagName,tab(P,k).querySelector('.tnum').textContent]), [['SUMMARY','2'],['SUMMARY','5'],['SUMMARY','3'],['SUMMARY','1'],['SUMMARY','1'],['SUMMARY','1'],['SUMMARY','1'],['SUMMARY','2'],['SUMMARY','16']]);
    c('the line above says the two taps', /Tap a tradition to see its churches\. Tap a church to see where it is from yours, and its history\./.test(P.txt(S+'.cg-card .note')), true);

    console.log('\n-- a tab tapped: its churches --');
    await press(P,'baptist');
    c('its churches, by name and distance', [...list(P,'baptist').querySelectorAll('.cg-go b')].map(b=>b.textContent), ['Grace Sample Baptist Church','First Sample Baptist Church','Calvary Sample Baptist Church','Bethel Sample Baptist','Hope Sample Baptist']);
    c('\u2026and nothing that breaks the scroll: no map, what they teach a closed line under them', [seen(P,'baptist'),maps(P),list(P,'baptist').querySelector('.cg-teach').open,P.txt(S+'.cg-teach>summary')], [['cg-list','cg-teach'],0,false,'What they teach, as they would say it']);
    c('\u2026the teaching is all still there', ['.d-teach','.d-diff','.d-common'].map(q=>!!list(P,'baptist').querySelector('.cg-teach '+q)), [true,true,true]);
    await press(P,'adventist'); await press(P,'christian-other');
    c('our own and the unrecorded: their churches, no teaching line', [seen(P,'adventist'),seen(P,'christian-other')], [['cg-list'],['cg-list']]);
    c('still no small map with three tabs open', [maps(P),P.J('Object.keys(MAPGL.live)')], [0,['congs']]);

    console.log('\n-- a church tapped: the one with the map --');
    tap(P,go(P,'baptist',1));
    c('its map opens under its name', [under(P,'baptist'),maps(P),go(P,'baptist',1).getAttribute('aria-expanded')], ['First Sample Baptist Church',1,'true']);
    tap(P,go(P,'baptist',3));
    c('another: that one opens, the first closes', [under(P,'baptist'),maps(P),go(P,'baptist',1).getAttribute('aria-expanded')], ['Bethel Sample Baptist',1,'false']);
    tap(P,go(P,'christian-other',0));
    c('a church in another tab: one small map in the whole section', [under(P,'christian-other'),maps(P),P.qa(S+'.cg-go[aria-expanded="true"]').length], ['St. James Sample Church',1,1]);
    tap(P,go(P,'christian-other',0));
    c('tapped again: it closes, its churches still there', [maps(P),minis(P),list(P,'christian-other').open,P.qa(S+'.cg-go[aria-expanded="true"]').length], [0,0,true,0]);
    tap(P,go(P,'adventist',0));
    c('his own church opens too: in the middle, the other Adventist church round it', [under(P,'adventist'),cap(P,'adventist'),nums(P,'adventist')], ['Sampleton Seventh-day Adventist Church','Your church, in the middle. Tap a number to see which church it is.',[11]]);
    c('Directions is its own link, never the map\u2019s tap', [...list(P,'baptist').querySelectorAll('.cg-list li>a')].map(a=>a.textContent), Array(5).fill('Directions'));
    await press(P,'adventist');
    c('the tab closed: its map gone with it', [maps(P),list(P,'adventist').open], [0,false]);
    c('nothing of it ever moved the page', P.J('window.__moves'), 0);

    console.log('\n-- the last tab; the section drawn again --');
    await press(P,'all');
    c('Nearest first: every church in one list, each with its tradition', [list(P,'all').querySelectorAll('.cg-go').length,P.txt(S+'[data-cg="all"] .cg-list li:nth-child(3) small').replace(/\s+/g,' ').trim()], [16,'Baptist \u00b7 0.4 mi']);
    P.E('drawCongregations()'); await sleep(30);
    c('the section drawn again: what he had open is open, the rest closed', P.qa(S+'.trad[open]').map(d=>d.dataset.cg), ['baptist','christian-other','all']);
    put(P,LIST.concat([['Sample Friends Meeting','quaker',10,1.2]])); await sleep(30);
    c('the list comes again with one more tradition: on the map with the rest', pins(P).length, 16);
    console.log('\n-- a number stands by its own church --');
    const near=[[26,-15],[30,-16],[45,-4],[48,-18],[-20,52],[-58,-12],[12,-50],[60,20],[-35,30],[5,24]], sp=P.J(`mapBadgeSpots(${JSON.stringify(near)}.map(p=>({p,e:[]})),158,18)`);
    const far=sp.map((q,i)=>Math.hypot(q[0]-near[i][0],q[1]-near[i][1])), hit=(a,b)=>Math.abs(a[0]-b[0])<36&&Math.abs(a[1]-b[1])<36;
    c('ten churches close in round his: no number on another, none on his church or its name', [sp.some((a,i)=>sp.some((b,k)=>k>i&&hit(a,b)&&(Math.hypot(a[0]-near[i][0],a[1]-near[i][1])>0||Math.hypot(b[0]-near[k][0],b[1]-near[k][1])>0))),P.J(`${JSON.stringify(sp)}.some(p=>mapHits(mapSq(p,18),mapChurchBoxes(158)))`)], [false,false]);
    c('\u2026each close to its own point (the crowd had pushed them past the 2-mile ring)', Math.max(...far)<=96, true);
    c('no page errors', P.errs, []);
  });

  await T.sec(async()=>{
    console.log('\n-- Spanish; the styles --');
    const P=page({lang:'es'}); await ready(P); survey(P); await sleep(120); P.E(`LANG='es'`); put(P);
    c('the line and the last tab in Spanish', [/Toque una tradici\u00f3n para ver sus iglesias\. Toque una iglesia para ver d\u00f3nde est\u00e1 respecto a la suya, y su historia\./.test(P.txt(S+'.cg-card .note')),...['all'].map(k=>P.txt(`${S}[data-cg="${k}"] .tlab`).replace(/\s+/g,' ').trim())], [true,'De la m\u00e1s cercana a la m\u00e1s lejanatodas las iglesias en una lista']);
    await press(P,'baptist'); await press(P,'adventist'); tap(P,go(P,'adventist',0));
    c('\u2026what they teach, and his own church', [P.txt(S+'.cg-teach>summary'),cap(P,'adventist')], ['Qu\u00e9 ense\u00f1an, dicho como ellos lo dir\u00edan','Su iglesia, en el centro. Toque un n\u00famero para ver qu\u00e9 iglesia es.']);
    c('a line of 44 px to tap, its arrow turned when open', [/\.cg-teach>summary\{[^}]*min-height:44px/.test(HTML),/\.cg-teach\[open\]>summary::after\{transform:translateY\(4px\) rotate\(225deg\)\}/.test(HTML)], [true,true]);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
