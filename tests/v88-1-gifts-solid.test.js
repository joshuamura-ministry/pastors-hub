// v10.88.1 · Spiritual Gifts from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every single tool in
// this app and make sure everything is solid". What the walk-through found, written failing-first on v10.88.0: every result made after
// 7 in the evening carried tomorrow's date; the Spanish share page named a button that is gone; pastors were shown a setup file's name;
// one leading gift was called "gifts ... all"; scores off the card's edge; the page's name beside its column. Made-up names, no network.
process.env.TZ='America/New_York';   // before any Date is made
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;
const c=(n,g,e=true)=>{const ok=JSON.stringify(g)===JSON.stringify(e);console.log((ok?'  PASS  ':'  FAIL  ')+n);if(!ok){console.log('    got:',JSON.stringify(g).slice(0,300));console.log('    want:',JSON.stringify(e).slice(0,300));fail++;}else pass++;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,ms=6000){ const t=Date.now(); while(Date.now()-t<ms){ try{ if(f()) return true; }catch(e){} await sleep(20); } return false; }
const EVENING=Date.parse('2026-12-19T00:30:00Z');   // 7:30 in the evening of 18 December in Pennsylvania
function page(lang){
  const vc=new VirtualConsole(); vc.on('jsdomError',()=>{});
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://terrain.church/',pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){ const D=w.Date, t0=D.now();
      w.Date=class extends D{ constructor(...a){ if(a.length) super(...a); else super(EVENING+(D.now()-t0)); } static now(){ return EVENING+(D.now()-t0); } };
      w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.Element.prototype.scrollIntoView=()=>{};
      w.localStorage.setItem('terrain-reg',JSON.stringify({v:1,first:'Sam',last:'Sample',email:'sam@example.org',church:'Sampleton SDA Church',role:'pastor',conf:'Pennsylvania',union:'Columbia Union',synced:true,token:'r1.x.1.y'}));
      if(lang) w.localStorage.setItem('terrain-lang',lang);
      w.fetch=async()=>{ throw new Error('no network in tests'); }; }});
  const w=dom.window; return {w,d:w.document,E:s=>w.eval(s)};
}
(async()=>{ try{
  // ---- today is the day where he is
  {
    const {w,d,E}=page('en'); await until(()=>E('typeof openTool')==='function');
    c('the day in the evening is still today',E(`typeof dayISO==='function'?dayISO():''`),'2026-12-18');
    c('and a moment given is its own day',E(`typeof dayISO==='function'?dayISO(Date.parse('2026-03-01T04:59:00Z')):''`),'2026-02-28');
    c('no date in the app is London\u2019s any more',[(html.match(/new Date\(\)\.toISOString\(\)\.slice\(0, ?10\)/g)||[]).length,(html.match(/new Date\(c\.closed\)\.toISOString/g)||[]).length],[0,0]);
    c('a backup is named for today',E('repStamp()'),'2026-12-18');
    E(`openTool('gifts')`); await until(()=>d.querySelector('[data-gf-demo]'));
    const b=d.querySelector('[data-gf-demo]'); if(b) b.click(); await until(()=>d.querySelector('.gfrow2'));
    const row=(d.querySelector('.gfrow2')||{textContent:''}).textContent;
    c('results made tonight say 18 December',[/18 Dec 2026/.test(row),/19 Dec/.test(d.getElementById('giftbody').textContent)],[true,false]);
    const open=d.querySelector('[data-gf-open]'); if(open) open.click(); await until(()=>d.querySelector('.gfrep'));
    c('so does the report',/18 Dec 2026/.test((d.querySelector('.gfrep')||{textContent:''}).textContent));
    c('and the name of its PDF',/2026-12-18\.pdf$/.test(E('gfPdfName(GF_REPORT_MODEL)')));
    w.close();
  }
  // ---- words on the page
  c('no button that is gone is named',/Buscar resultados nuevos/.test(html),false);
  c('no setup file is named on the page',/PRODUCT-SETUP/.test(html.replace(/\/\*[\s\S]*?\*\//g,'')),false);
  for(const L of ['en','es']){
    const {w,E}=page(L); await until(()=>E('typeof gfcShareHTML')==='function');
    const t=E(`GFC.fn=false; gfcShareHTML()`);
    c(`${L}: until sign-in is on, the file card says what to do today`,L==='en'?/download the PDF or the spreadsheet above/.test(t):/descargue arriba el PDF o la hoja de cálculo/.test(t));
    c(`${L}: in plain words`,/Firebase|\.md/.test(t),false);
    w.close();
  }
  c('American spelling',(html.match(/baptised|would recognise|nobody recognises|the recognised /g)||[]),[]);
  // ---- one leading gift
  {
    const {w,E}=page('en'); await until(()=>E('typeof gfReportModel')==='function');
    const fam=E(`(()=>{const out={}; for(const [k,tops] of [['one',['shep']],['two',['shep','mercy']]]){ const a={}; GIFTS.forEach(g=>{ for(let i=0;i<5;i++) a[g.id+'.'+i]=tops.includes(g.id)?4:(i%2); }); const S=gfScores(a,null), P=gfProfile(S); const M=gfReportModel(S,P,{name:'Dana Sample'}); out[k]=[P.core.length,M.familyText]; } return out; })()`);
    c('one leading gift is spoken of as one',[fam.one[0],/^Your leading gift belongs to one family/.test(fam.one[1])],[1,true]);
    c('two keep the words they had',[fam.two[0],/^Your leading gifts all sit in one family/.test(fam.two[1])],[2,true]);
    w.close();
  }
  // ---- the page's looks (measured in a browser; here the rules that make them)
  c('the two doors\u2019 second line is readable on the dark screen',/\n\.gfbigb span\{[^}]*color:var\(--ink2\)\}/.test(html));
  c('so are the three steps\u2019 lines and Ellen White\u2019s reference',[/\n\.gfflow-s small\{[^}]*color:var\(--ink2\)/.test(html)||/\.gfflow-s small\{[^}]*color:var\(--ink2\)/.test(html),/\.gfword-egw span\{[^}]*color:var\(--ink2\)\}/.test(html)],[true,true]);
  c('a lone way back keeps its own width',/\.gftabs>\.gfbackr:only-child\{flex:0 0 auto;justify-self:start\}/.test(html));
  c('a card without a rank keeps its score at the right edge',/\.gfr-ch:has\(>span:first-child:empty\)\{grid-template-columns:minmax\(0,1fr\) auto\}/.test(html));
  c('the page\u2019s name stands over its column',/body:has\(#gifts:not\(\[hidden\]\)\) \.toolbar\{max-width:760px;/.test(html));
  c('beside Done the phone\u2019s buttons keep the right edge',/nav\.tools\[hidden\]\+#gfdoor\{margin-left:auto\}/.test(html));
  }catch(e){ console.log('  FAIL  crashed: '+(e&&e.stack||e)); fail++; }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
})();
