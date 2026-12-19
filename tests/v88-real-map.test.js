// v10.88.0 · The first page's map is the real one. The pastor (18 Dec 2026): "Do you think it's possible to have the real [map look] for the
// United States and the other territories rather than just squares it'll look more professional that way." The outlines are the Census
// Bureau's (the states, Guam), Statistics Canada's (the provinces) and OpenStreetMap's (Bermuda), drawn by tools/us-map/make-map.mjs; no
// network here. Written failing-first on v10.87.2 (the squares).
const {HTML,sleep,checker,page}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const css=HTML.slice(HTML.indexOf('<style>'),HTML.indexOf('</style>',HTML.indexOf('.tsvg'))).replace(/\/\*[\s\S]*?\*\//g,'');
// a path's rings as points (M x y, then l steps, then z)
const rings=d=>d.split('M').filter(Boolean).map(r=>{ const [m,l]=r.replace('z','').split('l'), n=s=>(s.match(/-?\d*\.?\d+/g)||[]).map(Number); let [x,y]=n(m); const o=[[x,y]], q=n(l||''); for(let i=0;i<q.length;i+=2){ x=Math.round((x+q[i])*10)/10; y=Math.round((y+q[i+1])*10)/10; o.push([x,y]); } return o; });
const inside=(p,rs)=>{ let k=false; for(const r of rs) for(let i=0,j=r.length-1;i<r.length;j=i++) if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0]) k=!k; return k; };
const box=rs=>{ const P=rs.flat(), x=P.map(p=>p[0]), y=P.map(p=>p[1]); return {l:Math.min(...x),r:Math.max(...x),t:Math.min(...y),b:Math.max(...y),cx:(Math.min(...x)+Math.max(...x))/2,cy:(Math.min(...y)+Math.max(...y))/2}; };
const hsl=(h,s,l)=>{ s/=100; l/=100; const f=n=>{ const k=(n+h/30)%12; return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)); }; return [f(0),f(8),f(4)]; };
const lum=r=>r.map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((t,v,i)=>t+v*[.2126,.7152,.0722][i],0);
const tap=(P,sel)=>P.q(sel).dispatchEvent(new P.w.Event('click',{bubbles:true}));
const rows=P=>P.qa('#clist .crow').map(x=>x.dataset.c);
const open=async o=>{ const P=page(o); for(let i=0;i<200&&!(P.q('#gate')&&P.q('#gate').classList.contains('show')&&P.q('#clist .crow'));i++) await sleep(25); return P; };

(async()=>{
  let P=null, M=null;
  await T.sec(async()=>{
    console.log('\n-- the outlines --');
    P=await open({reg:false}); M=JSON.parse(P.E('JSON.stringify(USMAP)'));
    const R=Object.fromEntries(Object.entries(M.s).map(([k,d])=>[k,rings(d)])), B=Object.fromEntries(Object.entries(R).map(([k,r])=>[k,box(r)]));
    c('the fifty states and D.C., each one of a union', Object.keys(M.s).sort(), JSON.parse(P.E('JSON.stringify(Object.keys(STATE_UNION).sort())')));
    c('every shape closed, and within its frame', Object.entries(M.s).filter(([k,d])=>!/^M[^M]*z(M[^M]*z)*$/.test(d)||B[k].l<0||B[k].t<0||B[k].r>975||B[k].b>610).map(x=>x[0]), []);
    c('a map, not squares: the shapes have hundreds of points', Object.values(R).flat(2).length>3000, true);
    c('where they lie: west of, north of', [['WA','ME'],['CA','FL'],['OH','PA'],['PA','NJ'],['HI','TX']].map(([a,b])=>B[a].cx<B[b].cx).concat([['WA','CA'],['NY','PA'],['GA','FL'],['ND','TX']].map(([a,b])=>B[a].cy<B[b].cy)), Array(9).fill(true));
    const wide=k=>B[k].r-B[k].l;
    c('how large: Texas, Pennsylvania, Delaware', [wide('TX')>wide('PA')*2,wide('PA')>wide('DE')*4], [true,true]);
    const shared=(a,b)=>{ const s=new Set(R[a].flat().map(String)); return R[b].flat().filter(p=>s.has(String(p))).length; };
    c('neighbours share one line', [['PA','NY'],['PA','OH'],['IL','IN'],['TX','OK'],['CA','NV'],['GA','FL']].filter(([a,b])=>shared(a,b)<2), []);
    c('states apart share none', [['PA','CA'],['FL','TX']].map(([a,b])=>shared(a,b)), [0,0]);
    c('each state\u2019s letters stand on it', Object.entries(M.l).filter(([k,p])=>k!=='DC'&&!inside(p,R[k])).map(x=>x[0]), []);
    c('Canada\u2019s thirteen provinces and territories, Bermuda and Guam', [M.ca.length,M.bm.length>400,M.gu.length>200], [13,true,true]);
    c('the whole map is light (under 80 KB)', JSON.stringify(M).length<80000, true);
    c('the squares are gone', [/const GRID=/.test(HTML),/usmapwrap/.test(HTML),/mapswipe|mapSwipeNote/.test(HTML)], [false,false,false]);
  });
  await T.sec(async()=>{
    console.log('\n-- the colours: white letters read on every union, light and dark --');
    const vars=sel=>{ const i=css.indexOf(sel), b=css.slice(i,css.indexOf('}',i)); return Object.fromEntries([...b.matchAll(/--u-([a-z]+):hsl\((\d+) (\d+)% (\d+)%\)/g)].map(m=>[m[1],hsl(+m[2],+m[3],+m[4])])); };
    const ids=JSON.parse(P.E('JSON.stringify(UNIONS.map(u=>u.id))'));
    for(const [n,sel] of [['light','.um,.ulegend,.clist{'],['dark',':root[data-theme="dark"] .um,']]){ const V=vars(sel);
      c(n+': a colour for each union, 4.5 to 1 under white', ids.map(k=>[k,V[k]?1.05/(lum(V[k])+.05):0]).filter(x=>x[1]<4.5).map(x=>x[0]+' '+x[1].toFixed(2)), []); }
    const ground=[[255,255,255],[16,20,28]].map(g=>lum(g.map(v=>v/255))), V=vars(':root[data-theme="dark"] .um,');
    c('dark: each stands out from the panel, 3 to 1', ids.filter(k=>(lum(V[k])+.05)/(ground[1]+.05)<3), []);
  });
  await T.sec(async()=>{
    console.log('\n-- on the page --');
    c('every state drawn, named, and pressed by finger, mouse or keyboard', [P.qa('#usmap path[data-st]').length,P.qa('#usmap path[data-st][role="button"][tabindex="0"]').length,P.q('#usmap path[data-st="PA"]').getAttribute('aria-label'),P.q('#usmap path[data-st="PA"] title').textContent], [51,41,'Pennsylvania','Pennsylvania']);
    const small=JSON.parse(P.E('JSON.stringify(UM_SMALL)'));
    c('the ten too small for a finger: letters beside the map, and a button each on a phone', [small.length,small.filter(st=>!P.q(`.um-calls [data-st="${st}"][role="button"]`)||!P.q(`.um-small button[data-st="${st}"]`))], [10,[]]);
    c('their shapes are not read twice', small.filter(st=>P.q(`#usmap path[data-st="${st}"]`).getAttribute('aria-hidden')!=='true'), []);
    c('the other 41 wear their letters on the map', [P.qa('.um-names text').length,P.qa('.um-names text').some(t=>small.includes(t.textContent))], [41,false]);
    tap(P,'#usmap path[data-st="PA"]');
    c('Pennsylvania tapped: its union\u2019s conferences, its outline drawn over its neighbours', [rows(P).length,rows(P).includes('Pennsylvania'),/Pennsylvania is served by the Columbia Union/.test(P.q('#clist').textContent),P.q('.um-on').getAttribute('d')===M.s.PA,P.qa('#usmap .sel').map(x=>x.dataset.st)], [8,true,true,true,['PA']]);
    c('its union\u2019s heading wears its colour', P.q('#clist .cgroup .cgd').style.background, 'var(--u-col)');
    tap(P,'.um-small button[data-st="RI"]');
    c('Rhode Island by its button: marked everywhere it stands, Pennsylvania no longer', [[...new Set(P.qa('#usmap .sel').map(x=>x.dataset.st))],P.qa('#usmap .sel').length,rows(P).includes('Southern New England')], [['RI'],3,true]);
    const ev=new P.w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}); P.q('#usmap path[data-st="TX"]').dispatchEvent(ev);
    c('Texas by the Enter key', [rows(P).includes('Texas'),ev.defaultPrevented], [true,true]);
  });
  await T.sec(async()=>{
    console.log('\n-- the other territories --');
    c('Canada, Bermuda, Guam & Micronesia', P.qa('.um-more button').map(b=>b.textContent.trim()), ['Canada','Bermuda','Guam & Micronesia']);
    tap(P,'[data-um="can"]');
    c('Canada: its seven conferences', [rows(P).length,rows(P).includes('Ontario'),P.q('#clist .note').textContent], [7,true,'Canada: choose your conference.']);
    tap(P,'[data-um="bm"]'); c('Bermuda: its own conference only', rows(P), ['Bermuda']);
    tap(P,'[data-um="gmm"]');
    c('Guam & Micronesia: a mission, by its own name', [P.q('#clist .crow').firstChild.textContent,P.qa('#usmap .sel').length,P.q('.um-on').getAttribute('d')], ['Guam-Micronesia Mission',1,'']);
    P.q('#clist .crow').click();
    c('its name is not said again as its union', [!!P.q('#clist .crow small'),P.q('#chosen .cu')&&P.q('#chosen .cu').textContent], [false,'']);
    c('and chosen so', P.q('#chosen b').textContent, 'Guam-Micronesia Mission');
    tap(P,'[data-um="bm"]'); P.q('#clist .crow').click();
    c('Bermuda keeps its union', [P.q('#chosen b').textContent,P.q('#chosen .cu').textContent], ['Bermuda Conference','Atlantic Union']);
    c('where the outlines come from, said once at the foot', [P.qa('.um-src').length,P.q('.um-src').textContent.replace(/\u00a0/g,' ')], [1,'Map outlines: U.S. Census Bureau · Statistics Canada · © OpenStreetMap contributors']);
    c('no page errors', P.errs, []);
    const S=await open({reg:false,lang:'es'});
    c('in Spanish', [S.qa('.um-more button').map(b=>b.textContent.trim()),S.q('#usmap svg').getAttribute('aria-label')], [['Canadá','Bermudas','Guam y Micronesia'],'Mapa de los Estados Unidos']);
    tap(S,'[data-um="can"]'); c('Canada, en español', S.q('#clist .note').textContent, 'Canadá: elija su asociación.');
  });
  T.done();
})();
