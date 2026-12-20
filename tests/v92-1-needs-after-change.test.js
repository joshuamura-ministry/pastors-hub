// v10.92.1 · The needs after the conference is changed. The pastor (19 Dec 2026): "when I clicked California and a church here it didn't give me the
// community needs section and how to meet those needs". The first page (Change) empties the survey, and the needs' one section went with it for good:
// every survey after it, in any state, had no needs until the page was reloaded. Every person and church here is MADE UP; nothing reaches the internet.
const {sleep,until,checker,page,ready,survey,openNeed}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const secs=P=>P.qa('#sections > section').map(s=>s.id||'').filter(x=>/^u-/.test(x));
const cards=P=>P.qa('#u-needs .ns-list > .ns-need').length;
// Change at the top, a state's conference, the form, Register: as he does it
async function change(P,conf,o){
  P.E(`(()=>{ const f=window.fetch; window.fetch=async(u,i)=>/functions\\/register/.test(String(u))?{ok:true,status:200,json:async()=>({ok:true,fn:'register',id:'r1',token:''})}:f(u,i); })()`);
  if(!P.q('#regchange')) P.E('showWho()');   // the header's chip (on the site the server's answer draws it)
  P.q('#regchange').click();
  await until(()=>P.q('#gate')&&!P.q('#gate').hidden);
  if(o&&o.seen) o.seen();
  P.qa('#clist .crow').find(b=>b.dataset.c===conf).click();
  await until(()=>P.q('#regform'));
  const put=(id,v)=>{ const e=P.q(id); e.value=v; e.dispatchEvent(new P.w.Event('input',{bubbles:true})); };
  put('#rname','Sam Sample'); put('#remail','sam@example.org'); put('#rchurch','Sampleton SDA Church');
  P.q('#rrole button[data-r="pastor"]').click(); P.q('#rbtn').click();
  return until(()=>P.q('#gate').hidden&&P.E('myConf()')===conf);
}
(async()=>{
  await T.sec(async()=>{ console.log('\nChange to a California conference, then a church');
    const P=page({needs:'file'}); await ready(P); survey(P); await sleep(60);
    const before=cards(P), order=secs(P); c('a Pennsylvania church has its needs', before>0&&order.includes('u-needs'));
    let left=null;
    c('Change, Central California, Register', await change(P,'Central California',{seen:()=>{ left=[P.q('#sections').innerHTML,P.txt('#u-needs')||'',P.E('NSM')]; }}));
    c('while the first page asks, nothing of the last church is left on it', left, ['','',null]);
    survey(P,{church:'Sampleton SDA Church'}); await sleep(60);
    c('the California church has the needs section', !!P.q('#sections #u-needs'));
    c('…with its needs', cards(P), before);
    c('…once, not twice', P.qa('[id="u-needs"]').length, 1);
    c('…in its place: Your church, the needs, Holidays and seasons', secs(P), order);
    c('…its heading read out as its name', P.q('#u-needs').getAttribute('aria-labelledby')==='ns-h2'&&/Neighborhood needs/.test(P.txt('#ns-h2')||P.txt('#u-needs h2')));
    c('…seen, not hidden', P.q('#u-needs').style.display!=='none'&&!P.q('#u-needs').hidden);
    c('the bar across the top lists it', P.qa('#secnav button, #secnav a').some(b=>b.textContent.trim()==='Needs'));
    const id=P.q('#u-needs .ns-need').dataset.need, k=await openNeed(P,id,true);
    c('a need opens', P.q(`#u-needs [data-need="${k}"] .ns-head`).getAttribute('aria-expanded'), 'true');
    c('…and shows how to meet it: ideas in the three lifts', P.qa(`#ns-i-${k} .ns-lcol`).length===3&&P.qa(`#ns-i-${k} .ns-row`).length>=9);
    c('a second change, and it is there again', [await change(P,'Southern California'),(survey(P),await sleep(60),cards(P))], [true,before]);
    c('no page errors', P.errs, []); });
  await T.sec(async()=>{ console.log('\nThe other ways the survey is emptied, and drawn again');
    const P=page({needs:'file'}); await ready(P); survey(P); await sleep(60); const n=cards(P);
    P.E(`openGate('code')`); P.E(`hideGate()`); survey(P); await sleep(60);
    c('the code page shown, then a church', cards(P), n);
    P.E(`document.getElementById('sections').innerHTML=''`); P.E(`render()`); await sleep(40);
    c('the page emptied by anything else', cards(P), n);
    const id=P.q('#u-needs .ns-need').dataset.need; const k=await openNeed(P,id); P.E('render()'); await sleep(40);
    c('an open need stays open when the survey is only drawn again', P.q(`#u-needs [data-need="${k}"] .ns-head`).getAttribute('aria-expanded'), 'true');
    c('no page errors', P.errs, []); });
  await T.sec(async()=>{ console.log('\nIn Spanish, and in the free version');
    const S=page({lang:'es',needs:'file'}); await ready(S); survey(S); await sleep(60); const n=cards(S);
    c('Spanish: the change', await change(S,'Southeastern California')); survey(S); await sleep(60);
    c('…the needs, in Spanish', cards(S)===n&&/Necesidades del vecindario/.test(S.txt('#u-needs')));
    const F=page({tier:'free',needs:'file'}); await ready(F); survey(F); await sleep(60); const m=cards(F);
    c('free: the change', await change(F,'Northern California')); survey(F); await sleep(60);
    c('…the needs before what is beyond the survey', m>0&&cards(F)===m&&!!(F.q('#u-needs').compareDocumentPosition(F.qa('#sections h2').find(h=>h.textContent==='Beyond the survey'))&4)); });
  T.done();
})();
