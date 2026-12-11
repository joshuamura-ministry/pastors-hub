// v10.87.0 · a sample gift wheel on the Spiritual Gifts start page. The pastor (11 Dec 2026): the circular result "is a really cool
// look, and I'd rather have that at the top ... under the Bible verse ... make it kind of large so they can see what the result will
// look like ... just do a demo one and then underneath, get yours". Written failing-first on v10.86.0. A member's link with no server
// (#gifts), English and Spanish; no network.
const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;
const c=(n,g,e=true)=>{const ok=JSON.stringify(g)===JSON.stringify(e);console.log((ok?'  PASS  ':'  FAIL  ')+n);if(!ok){console.log('    got:',JSON.stringify(g).slice(0,400));console.log('    want:',JSON.stringify(e).slice(0,400));fail++;}else pass++;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,ms=6000){ const t=Date.now(); while(Date.now()-t<ms){ try{ if(f()) return true; }catch(e){} await sleep(20); } return false; }

function page(hash,lang){
  const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
  const scrolled=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://terrain.church/'+hash,pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){ w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.Element.prototype.scrollIntoView=function(){ scrolled.push(this.id||this.className); };
      if(lang) w.localStorage.setItem('terrain-lang',lang);
      w.fetch=async()=>{ throw new Error('no network in tests'); }; }});
  return {w:dom.window,errs,scrolled};
}

(async()=>{ try{
  for(const L of ['en','es']){
    const {w,errs,scrolled}=page('#gifts',L);
    const d=w.document;
    await until(()=>d.getElementById('gfstart'));
    const demo=d.getElementById('gfdemo');
    c(`${L}: the start page shows the sample wheel`,!!demo);
    if(!demo) continue;
    const verse=d.querySelector('.gfverse');
    // the wheel sits right under the verse, before "Before you begin"
    c(`${L}: right under the Bible verse`,!!verse&&verse.nextElementSibling===demo);
    const before=d.getElementById('gfbefore');
    c(`${L}: above "Before you begin"`,!!before&&demo.nextElementSibling===before);
    const svg=demo.querySelector('.gfr-wheel svg');
    c(`${L}: the same gift wheel a finished result draws`,!!svg&&svg.querySelectorAll('path.tr').length===21);
    c(`${L}: four bars stand out, the rest are faded`,!!svg&&svg.querySelectorAll('path.br:not(.lo)').length===4&&svg.querySelectorAll('path.br.lo').length===17);
    const txt=demo.textContent.replace(/\s+/g,' ');
    c(`${L}: marked as a sample`,L==='en'?/Sample result/i.test(txt):/Resultado de muestra/i.test(txt));
    c(`${L}: says the result will look like this`,L==='en'?/Your result will look like this/.test(txt):/Su resultado se verá así/.test(txt));
    const b=d.getElementById('gfgetyours');
    c(`${L}: "Get yours now" under the wheel`,!!b&&b.textContent.trim()===(L==='en'?'Get yours now':'Descubra el suyo ahora')&&svg.compareDocumentPosition(b)===w.Node.DOCUMENT_POSITION_FOLLOWING);
    // the four labelled gifts sit near the top and the bottom, so their names never squeeze the ring on a phone:
    // the drawing is taller than it is wide
    const vb=(svg.getAttribute('viewBox')||'').split(/\s+/).map(Number);
    c(`${L}: the ring keeps the width (names above and below it)`,vb.length===4&&vb[3]>=vb[2]&&236/vb[2]>=0.85);
    // labels name real gifts, in the page's language, with their sample scores
    const labels=[...svg.querySelectorAll('text')].map(t=>t.textContent).join(' ');
    c(`${L}: the labels are the sample's gifts`,L==='en'?/Teaching\s*86/.test(labels)&&/Leadership\s*77/.test(labels):/Enseñanza\s*86/.test(labels)&&/Liderazgo\s*77/.test(labels));
    // the button goes to the first step (Before you begin), it does not start the statements without a name
    b.click(); await sleep(30);
    c(`${L}: the button goes down to "Before you begin"`,scrolled.includes('gfbefore'));
    c(`${L}: and the member is still on the start page`,!!d.getElementById('gfstart')&&!!d.getElementById('gfname'));
    c(`${L}: no page errors`,errs.filter(e=>!/no network|Not implemented/.test(e)),[]);
    w.close();
  }
  // the sample is nobody's result: no name on it, and it never reaches the results the page keeps or sends
  {
    const {w}=page('#gifts','en'); const d=w.document;
    await until(()=>d.getElementById('gfdemo'));
    const t=d.getElementById('gfdemo').textContent;
    c('the sample carries no name',!/[A-Z][a-z]+ [A-Z][a-z]+'s/.test(t)&&!/Sam Sample|Lydia/.test(t));
    const saved=Object.keys(w.localStorage).map(k=>w.localStorage.getItem(k)).join(' ');
    c('nothing about the sample is saved',!/GF_DEMO|"teach":86/.test(saved));
    w.close();
  }
}catch(e){ console.log('  FAIL  threw: '+(e&&e.stack||e)); fail++; }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
})();
