// v10.85.0 · no Spiritual Gifts result is lost. The pastor (8 Dec 2026): "I want to check and see, to make sure, if a church fills in all the
// Spiritual Gifts, that they will actually be saved correctly and people won't be lost anywhere". The check (v97/GIFTS-SAVE-CHECK.md) found
// a refused result was never sent again by itself while the page stayed open (rank 3), the pastor's device was the only copy and nothing let
// him keep another (rank 1), his device kept at most 1,000 results and dropped the rest without a word (rank 5), and a save that failed on his
// device was never shown (rank 6). Written failing-first on v10.82.1. Runs the real gifts.mjs, made to refuse on cue; made-up members only.
const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;
const c=(n,g,e=true)=>{const ok=JSON.stringify(g)===JSON.stringify(e);console.log((ok?'  PASS  ':'  FAIL  ')+n);if(!ok){console.log('    got:',JSON.stringify(g).slice(0,500));console.log('    want:',JSON.stringify(e).slice(0,300));fail++}else pass++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,ms=6000){ const t=Date.now(); while(Date.now()-t<ms){ try{ if(f()) return true; }catch(e){} await sleep(20); } return false; }
function makeStore(){
  const m=new Map();
  return { m, async get(k){ const v=m.get(k); return v===undefined?null:JSON.parse(v); },
    async getWithMetadata(k){ const v=m.get(k); return v===undefined?null:{data:JSON.parse(v),etag:'e'+v.length+':'+v.slice(0,40)}; },
    async setJSON(k,val,o={}){ if(o.onlyIfNew&&m.has(k)) return {modified:false};
      if(o.onlyIfMatch){ const v=m.get(k); if(v===undefined||('e'+v.length+':'+v.slice(0,40))!==o.onlyIfMatch) return {modified:false}; }
      m.set(k,JSON.stringify(val)); return {modified:true}; },
    async delete(k){ m.delete(k); }, async list({prefix=''}={}){ return {blobs:[...m.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}; } };
}
/* a made-up pastor: never the real one's name or address */
const SAM={name:'Sam Sample',email:'sam@example.org',church:'Sampleton SDA',conf:'Pennsylvania',role:'pastor'};

(async()=>{ try{
  delete process.env.TERRAIN_CODES; delete process.env.TERRAIN_REQUIRE_CODE; delete process.env.RESEND_API_KEY; delete process.env.GIFTS_FROM; delete process.env.TERRAIN_REG_SECRET;
  globalThis.__terrainGiftsStore=makeStore();
  globalThis.fetch=async()=>{ throw new Error('no network in tests'); };
  const handler=(await import(path.resolve(__dirname,'..','netlify','functions','gifts.mjs')+'?v85keep')).default;
  const calls=[], allErrs=[];
  /* MODE: 'ok' the real server · 'slow' 429 slow-down {retry} · 'busy' 503 busy · 'offline' no connection · 'closed' the link closed */
  const S={mode:'ok',retry:2};
  function page(url,{lang,store}={}){
    const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message)); allErrs.push(errs);
    const dom=new JSDOM(html,{runScripts:'dangerously',url,pretendToBeVisual:true,virtualConsole:vc,
      beforeParse(w){ w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.Element.prototype.scrollIntoView=function(){};
        if(w.HTMLDialogElement){ w.HTMLDialogElement.prototype.showModal=function(){ this.setAttribute('open',''); };
          w.HTMLDialogElement.prototype.close=function(){ this.removeAttribute('open'); this.dispatchEvent(new w.Event('close')); }; }
        if(lang) w.localStorage.setItem('terrain-lang',lang);
        for(const [k,v] of Object.entries(store||{})) w.localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
        w.__persist=0; try{ Object.defineProperty(w.navigator,'storage',{configurable:true,value:{persist:async()=>{ w.__persist++; return true; },persisted:async()=>false,estimate:async()=>({usage:0,quota:1e9})}}); }catch(e){}
        w.fetch=async(u,o={})=>{ u=String(u);
          if(/advise/.test(u)) return {ok:true,json:async()=>({enabled:false})};
          if(/functions\/gifts/.test(u)){
            const body=o.body?JSON.parse(o.body):{}; calls.push(body);
            if(body.op==='submit'||body.op==='update'){
              if(S.mode==='offline') throw new TypeError('Failed to fetch');
              if(S.mode==='slow') return {ok:false,status:429,json:async()=>({retry:S.retry,ok:false,error:'slow-down'})};
              if(S.mode==='busy') return {ok:false,status:503,json:async()=>({retry:S.retry,ok:false,error:'busy'})};
              if(S.mode==='closed') return {ok:false,status:410,json:async()=>({ok:false,error:'closed'})};
            }
            const res=await handler(new Request('https://terrain.church'+u,{method:o.method||'GET',headers:o.headers,body:o.body}),{});
            const t=await res.text(); return {ok:res.ok,status:res.status,json:async()=>JSON.parse(t)};
          }
          return new Promise(()=>{});
        }; }});
    return {w:dom.window,D:dom.window.document,E:s=>dom.window.eval(s),txt:s=>{ const e=dom.window.document.querySelector(s); return e?e.textContent.replace(/\s+/g,' ').trim():''; }};
  }
  const finish=(M,o={})=>M.E(`GFS.name=${JSON.stringify(o.name||'Ana Sample')}; GFS.minor=false; GIFTS.forEach(g=>{for(let k=0;k<5;k++) GFS.a[g.id+'.'+k]=g.id==='teach'?4:${o.v||2};}); GF_HEART.forEach(q=>GFS.h[q.k]=1); GFS.i=GF_TOTAL; GFS.done=true; gfSave(); gfRender();`);
  const sends=()=>calls.filter(x=>x.op==='submit'||x.op==='update').length;
  const stored=()=>[...globalThis.__terrainGiftsStore.m.keys()].filter(k=>/^r\//.test(k)).length;

  // the pastor's link (the same way v54-2 makes it)
  const P=page('https://terrain.church/',{store:{'terrain-reg':SAM}});
  await until(()=>P.E('typeof gfMemberLink==="function"'));
  P.E(`(()=>{ const ch=uChurch(); ch.name='Sampleton SDA'; ch.share={church:'Sampleton SDA',min:{'Children\\'s Sabbath School':'r'}}; uPersist(); openTool('gifts'); GF_VIEW='setup'; gfRender(); })()`);
  P.D.getElementById('gflink2').click();
  await until(()=>P.D.getElementById('gflinkbox2').value);
  const link=P.D.getElementById('gflinkbox2').value;
  const base=stored();

  console.log('-- a refusal (429 slow-down): the result waits on the phone and goes by itself --');
  S.mode='slow'; S.retry=2;
  const M=page(link);
  await until(()=>M.D.getElementById('gfstart')&&M.E('GF_SERVER&&GF_SERVER.ok'));
  c('the resend can be sped up for a test (GF_PEND.scale)', M.E('typeof GF_PEND==="object"&&typeof GF_PEND.scale==="number"'), true);
  M.E('GF_PEND.scale=0.004');
  finish(M);
  await until(()=>/Waiting to send/.test(M.txt('#gfsendbox')));
  c('"Waiting to send", never "Something went wrong"', [M.txt('#gfsendbox h3'),/went wrong|Too many results/.test(M.txt('#gfsendbox'))], ['Waiting to send',false]);
  c('"Your result is safe on this phone. It will go to your pastor by itself, as soon as it can."', /Your result is safe on this phone\. It will go to your pastor by itself, as soon as it can\. You can leave this page open, or come back to your church’s link later\./.test(M.txt('#gfsendbox')), true);
  c('…when it will try next, and a "Send now" button', [/^Next try: in (less than a minute|about (a|an|\d+) (minutes?|hours?))$/.test(M.txt('#gfpendnext')),!!M.D.getElementById('gfsendnow')], [true,true]);
  c('the result kept as waiting on the phone (GFS.pend, with its answers\' fingerprint)', M.E('!!GFS.pend&&GFS.pend.sig===gfSig()&&JSON.parse(localStorage.getItem(uGiftSessionKey())||"{}").pend!=null'), true);
  const n1=sends();
  S.mode='ok';
  await until(()=>M.E('GFS.sent===true'),8000);
  c('sent by itself on the timer, with no tap', [M.E('GFS.sent'),sends()>n1,stored()-base], [true,true,1]);
  c('…"Sent to your pastor"; the waiting cleared', [/Sent to your pastor/.test(M.txt('#gfsendbox')),M.E('GFS.pend==null')], [true,true]);

  console.log('\n-- busy (503): the same --');
  S.mode='busy'; S.retry=1;
  const B=page(link);
  await until(()=>B.D.getElementById('gfstart')&&B.E('GF_SERVER&&GF_SERVER.ok'));
  B.E('GF_PEND.scale=0.004'); finish(B,{name:'Ben Sample',v:3});
  await until(()=>/Waiting to send/.test(B.txt('#gfsendbox')));
  c('waiting, not an error', [B.txt('#gfsendbox h3'),/went wrong/.test(B.txt('#gfsendbox'))], ['Waiting to send',false]);
  S.mode='ok'; await until(()=>B.E('GFS.sent===true'),8000);
  c('…then sent by itself', [B.E('GFS.sent'),stored()-base], [true,2]);

  console.log('\n-- no connection: sent when the phone is back online --');
  S.mode='offline';
  const O=page(link);
  await until(()=>O.D.getElementById('gfstart')&&O.E('GF_SERVER&&GF_SERVER.ok'));
  O.E('GF_PEND.scale=1000');   // the timer far off: only "online" can send it
  finish(O,{name:'Cara Sample',v:1});
  await until(()=>/Waiting to send/.test(O.txt('#gfsendbox')));
  c('offline: waiting, safe on this phone', [O.txt('#gfsendbox h3'),/safe on this phone/.test(O.txt('#gfsendbox'))], ['Waiting to send',true]);
  S.mode='ok'; await sleep(150);
  c('…nothing sent before the phone says it is online (the timer is far off)', O.E('GFS.sent'), false);
  O.w.dispatchEvent(new O.w.Event('online'));
  await until(()=>O.E('GFS.sent===true'),6000);
  c('…"online": sent at once', [O.E('GFS.sent'),stored()-base], [true,3]);

  console.log('\n-- the "thank you" page while it waits --');
  S.mode='slow'; S.retry=3600;
  const T=page(link);
  await until(()=>T.D.getElementById('gfstart')&&T.E('GF_SERVER&&GF_SERVER.ok'));
  finish(T,{name:'Dana Sample',v:4});
  await until(()=>/Waiting to send/.test(T.txt('#gfsendbox')));
  T.E('GF_DONE_VIEW=true; gfRender()');
  c('"Your result is safe on this phone and will go to your pastor by itself"', [/Your result is safe on this phone and will go to your pastor by itself, as soon as it can\./.test(T.txt('#giftbody')),/has gone to your pastor/.test(T.txt('#giftbody'))], [true,false]);
  c('a server\'s hour (retry 3600) waits about an hour, never sooner', T.E('GFS.pend.next-Date.now()>3590000&&GFS.pend.next-Date.now()<3600000+61000'), true);
  c('"Send now" tries at once', (T.E('GF_DONE_VIEW=false; gfRender()'),!!T.D.getElementById('gfsendnow')), true);
  S.mode='ok'; T.D.getElementById('gfsendnow').click();
  await until(()=>T.E('GFS.sent===true'),6000);
  c('…sent', [T.E('GFS.sent'),stored()-base], [true,4]);

  console.log('\n-- the next visit sends a waiting result at once --');
  S.mode='slow'; S.retry=3600;
  const V=page(link);
  await until(()=>V.D.getElementById('gfstart')&&V.E('GF_SERVER&&GF_SERVER.ok'));
  finish(V,{name:'Eli Sample',v:2});
  await until(()=>V.E('!!GFS.pend'));
  const kk=V.E('uGiftSessionKey()'), kept=V.w.localStorage.getItem(kk);
  S.mode='ok';
  const V2=page(link,{store:{[kk]:kept}});
  await until(()=>V2.E('GFS&&GFS.sent===true'),8000);
  c('opened again: sent by itself, the waiting cleared', [V2.E('GFS.sent'),V2.E('GFS.pend==null'),stored()-base], [true,true,5]);

  console.log('\n-- a link the church closed is said as before (waiting would never end) --');
  S.mode='closed';
  const X=page(link);
  await until(()=>X.D.getElementById('gfstart')&&X.E('GF_SERVER&&GF_SERVER.ok'));
  finish(X,{name:'Fay Sample',v:3});
  await until(()=>/closed this link/.test(X.txt('#gfsendnote')));
  c('"The church has closed this link…", with the button, nothing waiting', [!!X.D.getElementById('gfsend'),X.E('GFS.pend==null'),/Waiting to send/.test(X.txt('#gfsendbox'))], [true,true,false]);
  S.mode='ok';

  console.log('\n-- Spanish --');
  S.mode='slow'; S.retry=3600;
  const E=page(link,{lang:'es'});
  await until(()=>E.D.getElementById('gfstart')&&E.E('GF_SERVER&&GF_SERVER.ok'));
  finish(E,{name:'Gil Sample'});
  await until(()=>/Esperando para enviar/.test(E.txt('#gfsendbox')));
  c('"Esperando para enviar" and its words', [E.txt('#gfsendbox h3'),/Su resultado está a salvo en este teléfono\. Se enviará a su pastor por sí solo en cuanto se pueda\./.test(E.txt('#gfsendbox')),/^Próximo intento: en (menos de un minuto|un minuto|unos \d+ minutos|una hora|unas \d+ horas)$/.test(E.txt('#gfpendnext')),E.txt('#gfsendnow')], ['Esperando para enviar',true,true,'Enviar ahora']);
  S.mode='ok';

  console.log('\n-- the pastor: every result kept on his device (no cut at 1,000) --');
  const Q=page('https://terrain.church/',{store:{'terrain-reg':SAM}});
  await until(()=>Q.E('typeof gfRosterAdd==="function"'));
  const kept1500=Q.E(`(()=>{ const ch=uChurch(); ch.name='Sampleton SDA'; uPersist();
    const mk=i=>'TG1-'+btoa(unescape(encodeURIComponent(JSON.stringify({v:4,date:'2026-12-08',chars:GIFTS.map(()=>'22222').join(''),heart:'',minor:false,church:'Sampleton SDA',churchId:ch.id,name:'Member '+i,memberId:'m-'+i,resources:{}})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
    for(let i=0;i<1500;i++) gfRosterAdd(mk(i),{pub:'PUBSAMPLE1',rid:'r'+i,ts:i});
    return uRead(GF_ROSTER,[]).length; })()`);
  c('1,500 results on one device: all 1,500 kept (it cut at 1,000)', kept1500, 1500);
  c('room for two full links (GF_ROSTER_MAX 6,000)', Q.E('GF_ROSTER_MAX'), 6000);

  console.log('\n-- a save that fails on his device is said, on Spiritual Gifts\' page --');
  Q.E(`openTool('gifts'); GF_VIEW='roster'; gfRender();`);
  await until(()=>Q.D.getElementById('gf-results'));
  Q.E(`(()=>{ const real=Storage.prototype.setItem; window.__realSet=real; Storage.prototype.setItem=function(k,v){ if(k==='terrain-gifts-roster'){ const e=new Error('quota'); e.name='QuotaExceededError'; throw e; } return real.call(this,k,v); }; })()`);
  const added=Q.E(`gfRosterAdd('TG1-'+btoa(unescape(encodeURIComponent(JSON.stringify({v:4,date:'2026-12-08',chars:GIFTS.map(()=>'33333').join(''),heart:'',minor:false,church:'Sampleton SDA',churchId:uChurch().id,name:'One More',memberId:'m-x',resources:{}})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''),{pub:'PUBSAMPLE1',rid:'rx',ts:9})`);
  c('the roster write refused (storage full): no crash, nothing claimed', added===null||added===false, true);
  c('…said on the page: the device is full, the results are still on the server, save a copy', /storage is full/i.test(Q.txt('#gflinknote'))&&/still safe on the server/.test(Q.txt('#gflinknote')), true);
  Q.E('Storage.prototype.setItem=window.__realSet');
  Q.E(`(()=>{ Storage.prototype.setItem=function(k,v){ if(k==='terrain-churches-v1'){ const e=new Error('quota'); e.name='QuotaExceededError'; throw e; } return window.__realSet.call(this,k,v); }; uPersist(); Storage.prototype.setItem=window.__realSet; })()`);
  c('a church store that could not be saved is said there too (it wrote into a box that is gone)', /could not be saved on this device/i.test(Q.txt('#gflinknote')), true);

  console.log('\n-- Save a copy and Load a copy --');
  const Z=page('https://terrain.church/',{store:{'terrain-reg':SAM}});
  await until(()=>Z.E('typeof gfRosterAdd==="function"'));
  Z.E(`(()=>{ const ch=uChurch(); ch.name='Sampleton SDA'; ch.address='1 Sample Road, Sampleton, PA'; ch.share={pub:'PUBSAMPLE1',key:'k'.repeat(43),old:[{pub:'PUBOLD0001',key:'o'.repeat(43),closed:1}]}; uPersist();
    window.__mk=(n,id)=>'TG1-'+btoa(unescape(encodeURIComponent(JSON.stringify({v:4,date:'2026-12-08',chars:GIFTS.map(()=>'22222').join(''),heart:'',minor:false,church:'Sampleton SDA',churchId:ch.id,name:n,memberId:id,resources:{}})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
    gfRosterAdd(__mk('Ana Sample','m1'),{pub:'PUBSAMPLE1',rid:'r1',ts:1}); gfRosterAdd(__mk('Ben Sample','m2'),{pub:'PUBSAMPLE1',rid:'r2',ts:2});
    window.__dl=[]; download=(n,t,m)=>__dl.push({n,t,m}); openTool('gifts'); GF_VIEW='roster'; gfRender(); })()`);
  await until(()=>Z.D.getElementById('gf-results'));
  c('on Spiritual Gifts\' main page: Save a copy and Load a copy', [!!Z.D.querySelector('#gf-results [data-gf-copysave]'),!!Z.D.querySelector('#gf-results input[type=file][data-gf-copyload]')], [true,true]);
  c('told once, gently: results are in and no copy was ever saved', [!!Z.D.querySelector('#gf-results .gfcopynote'),/kept on this device only/.test(Z.txt('#gf-results .gfcopynote'))], [true,true]);
  Z.D.querySelector('#gf-results [data-gf-copysave]').click(); await sleep(60);
  const dl=Z.E('JSON.stringify(__dl)'); const D0=JSON.parse(dl);
  c('Save a copy: one file, the churches and every result', [D0.length,/^terrain-copy-\d{4}-\d{2}-\d{2}\.json$/.test(D0[0].n),D0[0].m], [1,true,'application/json']);
  const pack=JSON.parse(D0[0].t);
  c('…the church\'s link keys inside (current and closed) and both results', [pack.type,pack.store.churches[pack.store.active].share.key.length,pack.store.churches[pack.store.active].share.old.length,pack.roster.length], ['terrain-churches',43,1,2]);
  c('…the note goes once a copy is saved', [!!Z.D.querySelector('#gf-results .gfcopynote'),Z.E('typeof uStore().copyAt==="number"')], [false,true]);
  c('storage kept for good is asked for (navigator.storage.persist), once', Z.w.__persist, 1);

  // a new phone, nothing on it: the copy loaded brings the church, its keys and its results back
  const N=page('https://terrain.church/',{store:{'terrain-reg':SAM}});
  await until(()=>N.E('typeof gfRosterAdd==="function"'));
  N.E(`openTool('gifts'); GF_VIEW='roster'; gfRender();`);
  await until(()=>N.D.getElementById('gf-results'));
  const said=await N.E(`gfCopyLoadText(${JSON.stringify(D0[0].t)})`);
  N.E('gfRender()'); await sleep(40);
  c('Load a copy on an empty device: the church, its link keys and both results back', [N.E('uChurch().name'),N.E('(uChurch().share||{}).key&&uChurch().share.key.length'),N.E('gfRoster().length')], ['Sampleton SDA',43,2]);
  c('…said plainly', /^Loaded: 1 church, 2 results\.$/.test(said), true);
  // a device that already has its own: the copy adds, never takes away
  Z.E(`gfRosterAdd(__mk('Cara Sample','m3'),{pub:'PUBSAMPLE1',rid:'r3',ts:3});`);
  const said2=await Z.E(`gfCopyLoadText(${JSON.stringify(JSON.stringify({...pack,roster:pack.roster.slice(0,1)}))})`);
  c('Load a copy where results are already in: nothing lost, nothing doubled', [Z.E('gfRoster().length'),said2], [3,'Loaded: 1 church, 0 new results.']);
  c('a file that is not a copy is refused in words', await Z.E(`gfCopyLoadText('{"hello":1}')`), 'That file is not a Terrain copy.');

  console.log('\n-- in the church switcher too --');
  Z.E('chSheetOpen()'); await sleep(40);
  c('the church sheet: Save a copy and Load a copy', [!!Z.D.querySelector('#ch-sheet [data-ch-copysave]'),!!Z.D.querySelector('#ch-sheet input[type=file][data-ch-copyload]')], [true,true]);
  Z.D.querySelector('#ch-sheet [data-ch-copysave]').click(); await sleep(40);
  c('…it saves the same file', [Z.E('__dl.length'),JSON.parse(Z.E('__dl[1].t')).roster.length], [2,3]);

  console.log('\n-- Spanish --');
  const ZE=page('https://terrain.church/',{lang:'es',store:{'terrain-reg':SAM,'terrain-churches-v1':JSON.stringify(pack.store),'terrain-gifts-roster':JSON.stringify(pack.roster)}});
  await until(()=>ZE.E('typeof gfRosterAdd==="function"'));
  ZE.E(`uStore().copyAt=undefined; delete uStore().copyAt; openTool('gifts'); GF_VIEW='roster'; gfRender();`);
  await until(()=>ZE.D.getElementById('gf-results'));
  c('"Guardar una copia", "Cargar una copia", the note in Spanish', [ZE.txt('#gf-results [data-gf-copysave]'),/Cargar una copia/.test(ZE.txt('#gf-results')),/se guardan solo en este dispositivo/.test(ZE.txt('#gf-results .gfcopynote'))], ['Guardar una copia',true,true]);
  ZE.D.querySelector('#gf-results [data-gf-copynot]').click(); await sleep(30);
  c('"Ahora no": the note does not come back', [!!ZE.D.querySelector('#gf-results .gfcopynote'),(ZE.E('gfRender()'),!!ZE.D.querySelector('#gf-results .gfcopynote'))], [false,false]);

  c('no page errors', allErrs.flat(), []);
  }catch(e){ console.log('  FAIL  crashed: '+String(e&&e.stack||e).split('\n').slice(0,3).join(' | ')); fail++; }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
})();
