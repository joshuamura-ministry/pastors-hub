// v10.89.1 · The circular graphs on the light screen. The pastor (19 Dec 2026): "the circular graphs on the light screen, not the dark mode, but the
// light mode look a little bit strange". Seen in Chrome beside the dark ones (Terrain-work/v114: circ2.mjs): a glow that reads as a smudge on white,
// cut off square; rings whose empty part could not be seen; donut slices that faded into the card; gift wheels washed out. The dark screen's look
// stays. Written failing-first on v10.89.0. Made-up figures; no network.
const {HTML,sleep,checker,page}=require('./v45-helpers.js');
const T=checker(), c=T.c;
(async()=>{
  await T.sec(async()=>{
    const P=page({reg:false}); for(let i=0;i<200&&!P.w.eval(`typeof ringsHTML==='function'`);i++) await sleep(25);
    const w=P.w, dark=on=>{ if(on) w.document.documentElement.setAttribute('data-theme','dark'); else w.document.documentElement.removeAttribute('data-theme'); };
    const L=':root:not([data-theme="dark"]) ', i0=HTML.indexOf('v10.89.1 — the pastor: "the circular graphs'), blk=i0<0?'':HTML.slice(i0,HTML.indexOf('\n}\n',i0));
    const has=(sel,decl)=>{ const i=blk.indexOf(L+sel); return i>=0&&blk.slice(i,blk.indexOf('}',i)).includes(decl); };
    const draw=()=>{ const d=w.document.createElement('div'); d.innerHTML=w.eval(`donutOf('Work',[['Office',38],['Service',22],['Sales',17],['Building',12],['Moving',8],['Other',3]],2140,'employed','hardship')`); return d; };
    const arcs=d=>[...d.querySelectorAll('.donutsvg circle')].map(x=>({s:x.getAttribute('stroke'),a:x.getAttribute('stroke-dasharray').split(' ').map(Number),o:-Number(x.getAttribute('stroke-dashoffset'))}));
    console.log('\n-- the rings --');
    c('on white a ring is whole: its own colour, pale, all the way round', has('.stat .ring .trk','stroke:color-mix(in srgb,var(--hue)'), true);
    c('no glow on white', has('.stat.out .ring .arc','filter:none'), true);
    c('the dark screen keeps its glow, no longer cut off square', [/\n\.stat\.out \.ring \.arc\{filter:drop-shadow\(0 0 5px var\(--hue\)\)\}/.test(HTML),/\.stat \.ring\{[^}]*overflow:visible/.test(HTML)], [true,true]);
    const r=w.eval(`ringsHTML({renters:40,poverty:17},{renters:33,poverty:6},null)`), d=w.document.createElement('div'); d.innerHTML=r;
    c('the county\u2019s notch has a clear space under it, in the same place', [...d.querySelectorAll('svg.ring')].map(s=>{ const a=s.querySelector('line.cmpb'), b=s.querySelector('line.cmp'); return !!a&&!!b&&a.nextElementSibling===b&&['x1','y1','x2','y2'].every(k=>a.getAttribute(k)===b.getAttribute(k)); }), [true,true]);
    c('drawn on white only', [/\n\.stat \.ring \.cmpb\{stroke:none\}/.test(HTML),has('.stat .ring .cmpb','stroke:var(--panel)')], [true,true]);
    c('the words under the rings are true on both screens (a card, not a glow)', [/highlighted card is the one figure/.test(r),/glow/.test(r)], [true,false]);
    console.log('\n-- the donuts --');
    dark(false); const lt=arcs(draw()), C=2*Math.PI*54;
    const pct=lt.map(x=>+(x.s.match(/(\d+)%/)||[])[1]);
    c('on white: from a shade darker than the hue to a tint that still shows, none see-through', [lt.length,/#000\)$/.test(lt[0].s),lt.slice(1).every(x=>/#fff\)$/.test(x.s)),pct.slice(1),lt.some(x=>/transparent/.test(x.s))], [6,true,true,[100,78,60,45,32],false]);
    c('a hair of white between the slices, each where its share begins', lt.every((x,i)=>{ const v=[38,22,17,12,8,3], at=v.slice(0,i).reduce((a,b)=>a+b,0)/100*C; return Math.abs(x.o-at)<.02&&Math.abs(x.a[0]-(C*v[i]/100-1.4))<.02&&Math.abs(x.a[0]+x.a[1]-C)<.02; }), true);
    c('the list beside it in the same colours', (()=>{ const k=draw(); return [...k.querySelectorAll('.dlg i')].map(x=>x.getAttribute('style').replace('background:','')).join('|')===lt.map(x=>x.s).join('|'); })(), true);
    dark(true); const dk=arcs(draw());
    c('the dark screen\u2019s donut as it was', [dk.map(x=>+(x.s.match(/(\d+)%, transparent\)$/)||[])[1]),Math.abs(dk[0].a[0]-C*.38)<.02], [[100,78,58,42,28,18],true]);
    c('a downloaded chart is on white: its words in dark ink from either screen', [/\.dctr\{font:700 17px 'Fraunces',Georgia,serif;fill:#0E1726\}/.test(HTML),/\.dsub\{font:400 8px system-ui;fill:#5D6A7C\}/.test(HTML)], [true,true]);
    console.log('\n-- the gift wheels --');
    c('on white the paler bars and the empty places a step stronger, large wheel and small', [has('.gfr-wheel .br.lo','opacity:.62'),blk.includes('.gfmw-b.lo{opacity:.62}'),has('.gfr-wheel .tr','var(--line) 60%'),blk.includes('.gfmw-tr{fill:')], [true,true,true,true]);
    c('for the screen only: print keeps its own', /@media screen\{\s*$/.test(blk.slice(0,blk.indexOf(L)).replace(/[^{]*$/,m=>m)), true);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
