// v10.89.0 · The first page's map: pressed, it stays still; pinched or scrolled, it comes nearer. The pastor (19 Dec 2026): "When I click on
// the map, it jumps down or … the screen jumps up to the top. It shouldn't move at all. It should just highlight the state"; and "instead
// of having all those buttons for the Tiny states underneath the map … make it so you can just zoom in". Written failing-first on v10.88.9.
// Real presses, pinches, wheel turns and drags were tried in Chrome (Terrain-work/v113: move.mjs, zoom.mjs), not in Safari; here the rules
// behind them. No network.
const {HTML,sleep,checker,page}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const open=async o=>{ const P=page(o); for(let i=0;i<200&&!(P.q('#gate')&&P.q('#gate').classList.contains('show')&&P.q('#clist .crow'));i++) await sleep(25); return P; };
const tap=(P,sel)=>P.q(sel).dispatchEvent(new P.w.Event('click',{bubbles:true,cancelable:true}));
const near=P=>+P.E('typeof UMZ==="undefined"?"0":UMZ.k');
const settle=()=>sleep(40);
(async()=>{
  let P=null;
  await T.sec(async()=>{
    console.log('\n-- no buttons for the small states --');
    P=await open({reg:false});
    c('none under the map, none beside it; Canada, Bermuda and Guam stay', [P.qa('.um-small,.um-small button').length,P.qa('.um-call').length,P.qa('.um-more button').length], [0,0,3]);
    c('the small ones are pressed on the map like every other', ['RI','DE','DC','NJ','CT'].filter(st=>{ const x=P.q(`#usmap path[data-st="${st}"]`); return x.getAttribute('role')!=='button'||x.getAttribute('aria-hidden')==='true'; }), []);
    c('how to come nearer, said once under the map', P.q('#umtip')?[P.q('#umtip .t-touch').textContent,P.q('#umtip .t-mouse').textContent]:null, ['Pinch to zoom in on a small state.','Scroll on the map to zoom in on a small state.']);
  });
  await T.sec(async()=>{
    console.log('\n-- pressed, the page stays still --');
    P.w.eval(`window.__mv=[]; for(const n of ['scrollTo','scrollBy','scroll']) window[n]=(...a)=>window.__mv.push(n); Element.prototype.scrollIntoView=function(){ window.__mv.push('scrollIntoView'); }; 1`);
    // a page as a browser lays it out: the list's rows make its length, and the room kept at the foot of the box adds to it
    P.w.eval(`window.scrollY=window.pageYOffset=700; Object.defineProperty(window,'scrollY',{value:700,writable:true,configurable:true}); Object.defineProperty(window,'innerHeight',{value:800,writable:true,configurable:true});
      window.__low=9e9; window.__len=()=>1000+Math.min(6,document.querySelectorAll('#clist .crow').length)*90+(parseFloat(document.getElementById('gate').style.paddingBottom)||0);
      Object.defineProperty(document.documentElement,'scrollHeight',{get(){ return window.__len(); },configurable:true}); 1`);
    const ends=[];
    for(const sel of ['#usmap path[data-st="PA"]','#usmap path[data-st="CA"]','#usmap [data-um="bm"]','#usmap [data-um="gmm"]','#usmap path[data-st="TX"]']){ tap(P,sel); ends.push(P.w.eval('window.__len()')>=700+800); }
    c('nothing scrolls the page', P.w.eval('window.__mv.join()'), '');
    c('and it never gets shorter than where one stands (Bermuda has one conference)', ends, [true,true,true,true,true]);
    tap(P,'#usmap [data-um="bm"]'); const kept=P.q('#gate').style.paddingBottom; P.w.eval('window.scrollY=0'); tap(P,'#usmap path[data-st="PA"]');
    c('the room is kept only while it is needed', [parseFloat(kept)>0,P.q('#gate').style.paddingBottom], [true,'']);
    c('the state is marked, and the line under the map says it', [P.qa('#usmap .sel').map(x=>x.dataset.st),P.q('.um-on').getAttribute('d')===P.E('USMAP.s.PA'),P.q('#umtip')&&P.q('#umtip').textContent], [['PA'],true,'Pennsylvania: choose your conference below.']);
  });
  await T.sec(async()=>{
    console.log('\n-- nearer --');
    const us=P.q('.um-us'), W=(dy,o={})=>{ const e=new P.w.WheelEvent('wheel',{deltaY:dy,bubbles:true,cancelable:true,clientX:5,clientY:5,...o}); (o.at||us).dispatchEvent(e); return e.defaultPrevented; };
    const later=()=>P.w.eval('window.__now=(window.__now||Date.now())+1000; Date.now=()=>window.__now; 1');
    later(); c('the wheel down over the whole map is the page\u2019s', [W(100),near(P)], [false,1]);
    later(); c('the wheel up brings the map nearer, and the page stays', [W(-100),near(P)>1.2], [true,true]);
    later(); W(100,{at:P.w.document.body}); const k0=near(P); c('a scroll begun on the page goes on past the map', [W(-100),near(P)===k0], [false,true]);
    later(); for(let i=0;i<40;i++) W(-100); const far=near(P); c('as near as the smallest place\u2019s letters need, and no nearer', [far===P.w.eval('umMax()'),far>=10&&far<=30], [true,true]);
    await settle(); c('then every letter shows, the District of Columbia\u2019s too', [P.qa('.um-names text.off').length,P.q('[data-uz="1"]').disabled], [0,true]);
    for(let i=0;i<60;i++) W(100); await settle();
    c('all the way out: the whole map, its frame as it was', [near(P),P.q('.um-z').getAttribute('transform'),us.classList.contains('near'),P.q('[data-uz="-1"]').disabled], [1,'',false,true]);
    c('the smallest are left without letters until they fit', P.qa('.um-names text.off').map(t=>t.textContent).sort(), ['DC','DE','HI','MD','NJ','RI']);
  });
  await T.sec(async()=>{
    console.log('\n-- two fingers, + and \u2212 --');
    const us=P.q('.um-us'), el=P.q('#usmap path[data-st="KS"]');
    const F=(type,pts)=>{ const e=new P.w.Event(type,{bubbles:true,cancelable:true}); e.touches=pts.map(([x,y])=>({clientX:x,clientY:y,target:el})); el.dispatchEvent(e); return e.defaultPrevented; };
    c('two fingers apart: three times as near, the page not zoomed', [F('touchstart',[[100,100],[200,100]]),F('touchmove',[[0,100],[300,100]]),near(P)], [true,true,3]);
    F('touchend',[]); const x0=P.w.eval('UMZ.x');
    F('touchstart',[[100,100]]); c('one finger trembling is still a press', F('touchmove',[[103,102]]), false);
    c('one finger moving moves the map', F('touchmove',[[140,120]]), true); F('touchend',[]);
    P.w.eval('window.__now+=1000'); tap(P,'#usmap path[data-st="OH"]'); c('a press after it chooses', P.qa('#usmap .sel').map(x=>x.dataset.st), ['OH']);
    c('one finger on the whole map is left to the page', (()=>{ P.w.eval('umPut(1,0,0,0,0)'); F('touchstart',[[100,100]]); const r=F('touchmove',[[100,40]]); F('touchend',[]); return r; })(), false);
    tap(P,'#usmap path[data-st="RI"]'); P.q('[data-uz="1"]').click(); P.q('[data-uz="1"]').click(); await settle();
    const at=P.J('(()=>{ const a=UM_FIT.RI; return [a[0]>UMZ.x&&a[0]<UMZ.x+UM_W/UMZ.k,a[1]>UMZ.y&&a[1]<UMZ.y+UM_H/UMZ.k]; })()');
    c('+ twice: four times as near, toward the state that is marked', [near(P),at], [4,[true,true]]);
    P.q('[data-uz="-1"]').click(); P.q('[data-uz="-1"]').click(); c('\u2212 twice: the whole map', near(P), 1);
    c('the two buttons are named', P.qa('[data-uz]').map(b=>b.getAttribute('aria-label')), ['Zoom in','Zoom out']);
    c('no page errors', P.errs, []);
  });
  await T.sec(async()=>{
    console.log('\n-- in Spanish, and the version --');
    const S=await open({reg:false,lang:'es'});
    c('the line under the map', S.q('#umtip .t-touch').textContent, 'Pellizque para acercar un estado peque\u00f1o.');
    tap(S,'#usmap [data-um="can"]'); c('\u2026and once chosen', S.q('#umtip').textContent, 'Canad\u00e1: elija su asociaci\u00f3n abajo.');
    c('+ and \u2212', S.qa('[data-uz]').map(b=>b.getAttribute('aria-label')), ['Acercar','Alejar']);
    const v=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
    c('the six stamps agree', [v.length,new Set(v).size], [6,1]);
    c('no page errors', S.errs, []);
  });
  T.done();
})();
