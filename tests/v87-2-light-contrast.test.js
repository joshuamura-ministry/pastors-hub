// v10.87.2 · The light screen stands out, and what the tool-by-tool look found. The pastor (18 Dec 2026): "on the light mode meaning the
// white color the icons are a little bit faded into the white and it's not very contrasting … Black is great or dark mode is fine but when
// it's light mode, we have to look at the icons a little bit better and make it contrast better"; "we're gonna go through every single one
// and every single tool in this app and make sure everything is solid". On the light screen each tool's icon and link is a deeper shade of
// its own colour and every text colour reads at 4.5 to 1; the dark screen is untouched. Found on the way: the Evangelism Planner printed
// "[object Object]" for the nearest churches; two charts used two blues for two different things in light; the job bars ran in another order
// than their chart. The places and names are MADE UP; no network. Written failing-first on v10.87.1.
const {HTML,sleep,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const css=HTML.slice(HTML.indexOf('<style>'),HTML.indexOf('</style>',HTML.indexOf('.tsvg'))).replace(/\/\*[\s\S]*?\*\//g,'');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=r=>{ const f=r.map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; };
const ratio=(a,b)=>{ const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
const over=(a,b,k)=>a.map((v,i)=>v*k+b[i]*(1-k));
const block=sel=>{ const i=css.indexOf(sel+'{'); return css.slice(i,css.indexOf('}',i)); };
const tokens=b=>Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(m=>[m[1],m[2].toUpperCase()]));
const light=tokens(block('\n:root')), dark=tokens(block(':root[data-theme="dark"]'));
const L=':root:not([data-theme="dark"]) ';

(async()=>{
  await T.sec(async()=>{
    console.log('\n-- the light screen: every text colour reads on every ground --');
    const grounds=['--bg','--panel','--panel2'].map(k=>hex(light[k]));
    const names=['--ink','--ink2','--ink3','--acc','--acc-soft','--m-housing','--m-children','--m-hardship','--m-language','--m-people','--m-seniors','--m-veterans','--m-work','--m-young','--m-income','--m-divided','--gfv','--line5'];
    c('every name is a colour of the light screen', names.filter(n=>!light[n]), []);
    c('each at 4.5 to 1 or better on the page, a card and a tinted panel', names.map(n=>[n,Math.min(...grounds.map(g=>ratio(hex(light[n]||'#FFFFFF'),g)))]).filter(x=>x[1]<4.5).map(x=>x[0]+' '+x[1].toFixed(2)), []);
    const W=[255,255,255];
    c('each on a pale tint of itself (a chip), too', names.slice(3).map(n=>[n,ratio(hex(light[n]||'#FFFFFF'),over(hex(light[n]||'#FFFFFF'),W,.12))]).filter(x=>x[1]<4.5).map(x=>x[0]+' '+x[1].toFixed(2)), []);
    c('the dark screen is as it was', [dark['--acc'],dark['--ink3'],dark['--m-housing'],dark['--m-hardship'],dark['--m-language'],dark['--line']], ['#5EE9B5','#68737F','#6FB4FF','#FBBF77','#5EE9B5','#1B222C']);
  });
  await T.sec(async()=>{
    console.log('\n-- the main menu: nine icons and links, a deeper shade of their own colour in light --');
    const P=page({}); await ready(P);
    const where={survey:'.tool[data-tool="survey"]',gifts:'.tool[data-tool="gifts"]',case:'.tool[data-tool="case"]',planner:'.tool[data-tool="planner"]',compare:'.tool[data-tool="compare"]',churches:'.tool[data-tool="churches"]',directory:'#hubdir',calendar:'#hubcal',promote:'#hubpro'};
    const bg=hex(light['--bg']), low=[], lowLink=[];
    for(const [n,sel] of Object.entries(where)){
      c(n+': its tile and its ink are on the menu', [!!P.q(sel),P.qa(`[id^="ink-${n}"]`).length>0], [true,true]);
      for(const i of [1,2,3]){ const m=css.match(new RegExp(`:root:not\\(\\[data-theme="dark"\\]\\) \\[id\\^="ink-${n}"\\] stop:nth-child\\(${i}\\)\\{stop-color:(#[0-9A-F]{6})\\}`));
        if(!m||ratio(hex(m[1]),bg)<3) low.push(n+i+' '+(m?ratio(hex(m[1]),bg).toFixed(2):'no light shade')); }
      const t=css.split('\n').find(l=>l.startsWith(L+sel+'{--tc:')), m=t&&t.match(/--tc:(#[0-9A-F]{6})!important/);
      if(!m||ratio(hex(m[1]),bg)<4.5) lowLink.push(n+' '+(m?ratio(hex(m[1]),bg).toFixed(2):'no light link'));
    }
    c('every line of every icon at 3 to 1 or better', low, []);
    c('every link under an icon at 4.5 to 1 or better', lowLink, []);
    c('the marks on the page keep the dark screen\u2019s own pastels', /--tc:#[0-9A-F]{6}/.test(P.q('#hubdir').getAttribute('style')), true);
    c('the lines are crisp in light (no blur)', css.includes(L+'.tsvg g[filter]{filter:none}'), true);
    c('what opacity had faded is full in light', ['.verse .vmark','.rule span','.stattown','.trow .tcue'].every(s=>css.includes(L+s+',')), true);
    c('the state map\u2019s squares are dark enough for their white letters in light, the dark screen\u2019s as before', [css.includes(L+'.usmap,'+L+'.ulegend{--ul:34%}'),HTML.includes("'var(--ul,58%)'")], [true,true]);
  });
  await T.sec(async()=>{
    console.log('\n-- two things, two colours, on the light screen as well --');
    c('"More than most" and "About the same as most" are not both blue', [css.includes(L+'.cmp-rd-typ{fill:var(--ink3)}'),/\.cmp-rk-typ,[^{]*\.cmp-mf-typ\{--k:var\(--ink3\)\}/.test(css)], [true,true]);
    const far=(a,b)=>Math.hypot(...hex(a).map((v,i)=>v-hex(b)[i]));
    c('the ten-year chart\u2019s five lines are five colours in light', (()=>{ const h=['--acc','--m-people','--m-hardship','--m-children','--line5'].map(k=>light[k]||'#1A62D6'); const near=[]; h.forEach((a,i)=>h.slice(i+1).forEach(b=>{ if(far(a,b)<60) near.push(a+' '+b); })); return near; })(), []);
    c('\u2026and as they were in dark', dark['--line5']||null, '#6FB4FF');
  });
  await T.sec(async()=>{
    console.log('\n-- the Evangelism Planner names the churches nearby --');
    const P=page({}); await ready(P); survey(P);
    P.E(`(()=>{ const f=k=>DENOM_FAMILIES.find(x=>x.k===k), mk=(n,fam)=>({name:n,fam,lat:40.2,lon:-75.1,dist:1}); CONGS_STATE='ready';
      CONGS=[mk('A',f('catholic')),mk('B',f('catholic')),mk('C',f('lutheran')),mk('D',f('lutheran')),mk('E',f('lutheran')),mk('F',f('baptist')),
        ...[1,2,3,4].map(i=>mk('G'+i,f('muslim'))),...[1,2,3,4].map(i=>mk('H'+i,f('adventist'))),...[1,2,3,4,5].map(i=>mk('J'+i,{k:'christian-other',label:'Christian, denomination not recorded'}))]; })()`);
    c('the two most common, by name; never his own, another religion, or one nobody recorded', P.J('planPlace().denoms'), ['Lutheran','Catholic']);
    P.E("openTool('planner')"); await sleep(150);
    c('the place card says so', /Among the churches nearby, the most common are Lutheran and Catholic\./.test(P.qa('div,section').map(e=>e.textContent).join(' ')), true);
    c('…and names the place once, not the county three times', P.J('(p=>[p.name,p.town,p.county])(planPlace())').map(x=>(x.match(/Bucks County/g)||[]).length), [0,0,1]);
    P.q('#pl-demo').click(); await sleep(300);
    c('the plan says it as well, and nothing on the page is an object', [/Because many churches nearby are Lutheran and Catholic:/.test(P.txt('#pout')||''),/\[object Object\]/.test(P.qa('.tab,section,main').filter(e=>!e.hidden).map(e=>{ const k=e.cloneNode(true); k.querySelectorAll('script,style').forEach(x=>x.remove()); return k.textContent; }).join(' '))], [true,false]);
    P.E('CONGS=[]'); c('none recorded nearby: it says nothing', P.J('planPlace().denoms'), []);
  });
  await T.sec(async()=>{
    console.log('\n-- the survey, read top to bottom --');
    const P=page({tier:'full'}); await ready(P); survey(P,{mod:`D.M.tract.occ=[['Service jobs',12],['Management & professional',48],['Sales & office',22],['Production & transport',18]]; D.M.county.occ=[['Service jobs',11],['Management & professional',47],['Sales & office',21],['Production & transport',17]];`});
    await sleep(200);
    const rows=P.qa('.card').filter(k=>/What people do for work/.test(k.textContent)).map(k=>[...k.querySelectorAll('.brow')].map(r=>r.textContent.replace(/\s+/g,' ').trim()))[0]||[];
    c('what people do for work: the bars largest first, as the chart above them', rows.map(r=>(r.match(/\d+/)||[])[0]), ['48','22','18','12']);
    c('\u2026each with its own county figure', rows.map(r=>/47/.test(r)||/21/.test(r)||/17/.test(r)||/11/.test(r)), [true,true,true,true]);
    c('the church form has no second box inside its card', [!!P.q('#capslot'),!!P.q('#capslot')&&!!P.q('#capslot').closest('.askpanel')], [true,false]);
    c('"No other Adventist congregation": the pastor\u2019s own church is not denied', [HTML.includes('<b>No other Adventist congregation is recorded within ${radiusMi} miles.</b>'),HTML.includes('<b>No Adventist congregation is recorded within')], [true,false]);
    c('the arrow of a need is drawn in the middle of its circle', /\.ns-chev::before\{content:"";[^}]*rotate\(45deg\)\}/.test(css), true);
    c('"Show all holidays" has its own colour, so a ground and an edge', /\.hs-all\{--k:var\(--m-hardship\)/.test(css), true);
    c('the words sit in the middle of the ten-year pills', /\.shift \.chip\{display:inline-flex;align-items:center/.test(css), true);
    c('Main menu and Top stand in the margin of a wide screen, one over the other', /@media \(min-width:1310px\)\{ \.totop\{min-width:124px[^}]*\} \.tomenu\{right:16px;bottom:70px\} \}/.test(css), true);
    c('every bar starts and ends with the others (one set of columns)', /\.bars>\.brow\{grid-template-columns:subgrid\}/.test(css), true);
  });
  await T.sec(async()=>{
    console.log('\n-- Learn from other conferences: its charts have the light screen\u2019s own colours, and the dark screen\u2019s as before --');
    const P=page({}); await ready(P);
    const at=on=>{ P.E(`document.documentElement.setAttribute('data-theme','${on?'light':'dark'}')`); };
    at(false);
    c('dark: the chart colours, the heat tables and their words as they were', [P.J('CMP_C'),P.J('[0,10,20,35].map(cmpHeatColor)'),P.J('[0,35].map(t=>cmpInkOn(cmpHeatColor(t)))')],
      [{care:'#9C6BF0',out:'#C97C1E',next:'#3B8BEB',other:'#5B6677',youth:'#3B8BEB',clubs:'#D85C93',kids:'#C97C1E',mine:'#5EE9B5',them:'#56616F',ref:'#AEB9C7',grid:'#1E2733',axis:'#7D8A9B',ink:'#E8EEF5',ink2:'#AEB9C7'},
       ['#111821','#2d6557','#429e80','#5ee9b5'],['#F4F7FA','#06080C']]);
    at(true);
    const C=P.J('CMP_C'), W=[255,255,255], r=k=>ratio(hex(C[k].toUpperCase()),W);
    c('light: every name and figure reads at 4.5 to 1 on white', ['ink','ink2','axis','ref','mine'].filter(k=>r(k)<4.5), []);
    c('\u2026white words read on every bar that carries its own figure', ['care','out','next','other','youth','clubs','kids'].filter(k=>r(k)<4.5), []);
    c('\u2026every bar stands out, and the grid stays quiet', [['mine','them'].filter(k=>r(k)<3),r('grid')<1.5], [[],true]);
    const H=Array.from({length:36},(x,i)=>i).map(t=>[P.J(`cmpHeatColor(${t})`),P.J(`cmpInkOn(cmpHeatColor(${t}))`)]);
    c('\u2026the heat tables run from pale to deep, each figure at 4.5 to 1 on its cell', [lum(hex(H[0][0]))>.8,lum(hex(H[35][0]))<.15,H.filter(([b,i])=>ratio(hex(b),hex(i))<4.5)], [true,true,[]]);
    c('the note under their title is true on both screens', [P.J("CMP_UI.n5.en").startsWith('The stronger the color'),P.J("CMP_UI.n5.es").startsWith('Cuanto m\u00E1s intenso el color'),/Brighter = a bigger/.test(HTML)], [true,true,false]);
    c('the year ahead\u2019s five lanes take their colours from the screen', P.J('CMP_LANES.map(l=>l.color)'), ['var(--m-language)','var(--m-housing)','var(--m-children)','var(--m-people)','var(--m-hardship)']);
    c('\u2026the same five as before in dark', ['--m-language','--m-housing','--m-children','--m-people','--m-hardship'].map(k=>dark[k]), ['#5EE9B5','#6FB4FF','#A78BFA','#F09AB8','#FBBF77']);
    c('a chart\u2019s tip is light on the light screen, as its words are dark there', css.includes(L+'.cmp-tip{background:var(--panel)'), true);
  });
  await T.sec(async()=>{
    console.log('\n-- the sun and the moon redraw what is on the screen --');
    const P=page({}); await ready(P);
    P.E(`(()=>{ const box=document.createElement('div'); box.id='cmp-heatg'; document.body.appendChild(box); TOOL='compare'; CMP.idx={}; CMP.st={mine:'x'}; window.__drawn=[]; cmpCards=()=>__drawn.push('cards'); cmpCharts=()=>__drawn.push('charts '+(isLight()?'light':'dark')); })()`);
    P.E('setLight(true)'); P.E('setLight(false)');
    c('the conferences\u2019 charts are drawn again, in the screen\u2019s own colours', P.J('__drawn'), ['cards','charts light','cards','charts dark']);
  });
  await T.sec(async()=>{
    console.log('\n-- the Planner and the proposal in light --');
    const W=[255,255,255], gold=(css.match(/\.mreach \.rfig\.door\{--k:(#[0-9A-F]{6})\}/g)||[]).map(x=>x.match(/#[0-9A-F]{6}/)[0]);
    c('door to door\u2019s gold: the bright one in dark, a deep one that reads in light', [gold[0],gold.length,ratio(hex(gold[gold.length-1]||'#FFFFFF'),W)>=4.5], ['#E8B04B',2,true]);
    c('\u2026and its ring on the map the same', HTML.includes("c:isLight()?'#9A6200':'#E8B04B'"), true);
    c('the words on a filled step, "Start now" and the next button are white in light', ['.cmp-hint.now','.cs-st.done i','.u-next-go'].every(s=>css.includes(L+s)), true);
    c('the map shows no empty grey boxes while its streets load', /img\.tile:not\(\[src\]\)\{visibility:hidden\}/.test(css), true);
    c('no code is printed for an apostrophe ("a children\u2019s or ESL class")', [/\\\\u20[0-9a-f]{2}/i.test(HTML),HTML.includes('VBS and a children\u2019s or ESL class')], [false,true]);
  });
  T.done();
})();
