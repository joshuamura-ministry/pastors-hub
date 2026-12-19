// v10.88.5 · Compare your churches, with Digital footprint, from end to end. The pastor (18 Dec 2026): "we're gonna go through every single
// one and every single tool in this app and make sure everything is solid". Walked in Chrome with made-up churches, light and dark, computer
// and phone, English and Spanish. Failing-first on v10.88.4: the "Not read" chips and a church already added read under 4.5 to 1; the
// header cut the church's name to "Bucks County SDA C…"; "Load a copy" stood at the left of its button; the report for the communication
// team sat to one side of its box, and its PDF was plain lines without the words to paste. Every person here is made up.
const fs=require('fs'), path=require('path');
const {sleep,until,checker,page,ready,ROOT}=require('./v45-helpers.js');
const {dfFetch62}=require('./v62-digital-helpers.js');
const jspdf=require('jspdf'); jspdf.jsPDF.API.save=function(){ return this; };
const T=checker(), c=T.c;
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const rule=sel=>{ const i=html.indexOf('\n'+sel+'{'); return i<0?'':html.slice(i+1,html.indexOf('}',i)+1); };
const blk=(sel)=>{ const out={}; let i=-1; while((i=html.indexOf(sel,i+1))>=0){ const b=html.slice(i,html.indexOf('}',i)); for(const m of b.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{6})/g)) if(!(m[1] in out)) out[m[1]]=m[2]; } return out; };
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), lum=r=>{ const f=r.map(v=>{ v/=255; return v<=.03928?v/12.92:((v+.055)/1.055)**2.4; }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; };
const ratio=(a,b)=>{ const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }, over=(a,b,k)=>a.map((v,i)=>v*k+b[i]*(1-k));
(async()=>{
 await T.sec(async()=>{
  console.log('\n-- the looks --');
  const light=blk('\n:root{'), dark=blk('\n:root[data-theme="dark"]{');
  const chip=rule('.df-st-none,.df-st-unread,.df-st-na'), ink=(/color:var\((--ink\d)\)/.exec(chip)||[])[1];
  for(const [n,t] of [['light',light],['dark',dark]]) for(const g of ['--bg','--panel']) if(t[g]&&t[ink]&&t['--ink3'])
    c(`"Not read" reads at 4.5 to 1 or better on its chip (${n}, on ${g})`, ratio(hex(t[ink]),over(hex(t['--ink3']),hex(t[g]),.12))>=4.5);
  c('a church already added is not faded: its border and "Added" say it', [/opacity/.test(rule('.chp-have')),/cursor:default/.test(rule('.chp-have'))], [false,true]);
  // v10.88.7 (stale, not a regression): this tool's own rule, by its name; the Church Calendar has one of the same shape before it
  const cap=/:root\[data-theme="dark"\] :is\((#chc[^)]*)\)\{--ink3:(#[0-9A-Fa-f]{6})\}/.exec(html)||[];
  c('the dark screen\'s small words: the tool, its two sheets, the header and the foot', ['#chc','#chp-sheet','#ch-sheet','.whoami','footer'].every(x=>(cap[1]||'').split(',').includes(x)));
  c('…at 4.5 to 1 on the page and on a card', cap[2]?[dark['--bg'],dark['--panel']].filter(Boolean).every(g=>ratio(hex(cap[2]),hex(g))>=4.5):false);
  const chb=html.slice(html.indexOf('.whoami .chbtn{'),html.indexOf('}',html.indexOf('.whoami .chbtn{')));
  c('the header\'s church button holds a name like "Bucks County SDA Church" whole', [+(/max-width:(\d+)px/.exec(chb)||[])[1]>=280,/padding:0 10px/.test(chb)], [true,true]);
  c('"Load a copy" in the middle of its button, as "Save a copy" is', /justify-content:center/.test(rule('.gfcopyl')));
  c('the report in the middle of its box', /margin-inline:auto/.test(rule('.df-doc')));
 });
 for(const lang of ['en','es']) await T.sec(async()=>{
  console.log(`\n-- the report's PDF (${lang}) --`);
  const U=page({lang}); await ready(U); const uc=dfFetch62(U); U.w.jspdf=jspdf; if(lang==='es'&&U.E('LANG')!=='es') U.E(`setLang('es')`);
  U.E(`openTool('churches')`); await until(()=>U.E('!!DF.data')); await sleep(60);
  U.w.__calls=[];
  const r=JSON.parse(U.E(`(()=>{ const J2=window.jspdf.jsPDF, F=DF.data, X=dfContext(F);
    const one=i=>{ const c=F.churches[i], J=dfJudge(c,X,F.read,true,'Sample Pastor'); const d=dfPdfDoc(J2,c,J,'Sample Pastor',F); const raw=d.output();
      return {log:d.__dfLog.join(' | '),pages:d.getNumberOfPages(),raw,words:dfWordsFor(c,J,'Sample Pastor'),name:d.__dfName}; };
    return JSON.stringify(F.churches.map((x,i)=>one(i)).map(o=>({log:o.log,pages:o.pages,band:/0\\.18\\d* 0\\.42\\d* 0\\.11\\d* rg/.test(o.raw),words:o.log.includes(o.words),name:o.name,full:o.raw}))); })()`));
  c('every church has its report', r.length>0&&r.every(x=>/^Digital-footprint-.+\.pdf$/.test(x.name)));
  c('the green band across the top, as the purchase papers have', r.every(x=>x.band));
  c('the words to paste, as on the screen', r.every(x=>x.words));
  c('…under their own heading', r.every(x=>x.log.includes(U.E(`dfT('wordsFor')`))));
  c('each bullet and number hangs beside its words', r.every(x=>/(^| \| )• \S/.test(x.log)&&/(^| \| )1\. \S/.test(x.log)));
  c('a church with a short list is one page; none is more than two', [Math.min(...r.map(x=>x.pages)),r.every(x=>x.pages<=2)], [1,true]);
  c('a page of two says which it is', r.filter(x=>x.pages===2).every(x=>/\(1 \/ 2\)/.test(x.full)&&/\(2 \/ 2\)/.test(x.full)));
  c('who made it, in the page\'s language', r.every(x=>x.full.includes(lang==='es'?'Hecho con Terrain':'Made with Terrain')));
  c('no "AI", nothing undefined', r.some(x=>/\bAI\b|undefined|\[object|NaN/.test(x.log)), false);
  c('no page errors', U.errs, []);
 });
 T.done();
})();
