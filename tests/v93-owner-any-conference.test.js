// v10.93.0 · The builder opens any conference. The pastor (19 Dec 2026): "I should be able to go to any conference and open it, but it's asking me to
// register before I go to every conference since I'm the builder … shouldn't I have a master code that allows me to unlock everything". His own
// passphrase is that code: on a device it has unlocked, a tap opens a conference with no form. Everyone else registers as before. Written failing
// first on v10.92.1. Every name, church, token and code here is MADE UP; nothing reaches the internet.
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const CODE='sample-owner-passphrase';
const fp=v=>{ let h=5381; for(const ch of v) h=((h<<5)+h+ch.charCodeAt(0))|0; return (h>>>0).toString(36); };
const REGT={id:'SampleSample',name:'Sam Sample',email:'sam@example.org',church:'Sampleton SDA Church',role:'pastor',conf:'Pennsylvania',union:'Columbia Union',news:false,ts:1,synced:true,tok:'r1.SampleSample.1.'+'s'.repeat(32)};
const unlocked=(kind,reg)=>({'terrain-reg':reg||REGT,'terrain-ai-pass':CODE,'terrain-ai-kind':{k:kind,f:fp(CODE),at:Date.now()}});
const reg=P=>P.J(`JSON.parse(localStorage.getItem('terrain-reg')||'null')`);
const geo=f=>({tract:{NAME:'Census Tract 1',STATE:f,COUNTY:'001',TRACT:'000100'},county:{NAME:'Some County',STATE:f,COUNTY:'001'},cousub:null,place:null,matched:'1 Main St'});
async function open(store,o){ const P=page({...(o||{}),needs:'file',store}); await ready(P);
  P.sent=[]; const f=P.w.fetch; P.w.fetch=async(u,i)=>{ u=String(u); if(/functions\/(register|calendar)/.test(u)){ P.sent.push({u,body:i&&i.body?JSON.parse(i.body):null}); return {ok:true,status:200,json:async()=>({ok:true,tok:REGT.tok,at:5})}; } return f(u,i); };
  P.E('showHub(); showWho()'); return P; }
const change=async P=>{ P.q('#regchange').click(); await until(()=>!P.q('#gate').hidden); };
const row=(P,k)=>P.qa('#clist .crow').find(b=>b.dataset.c===k);
const inside=P=>[P.q('#gate').hidden,P.q('#hub').hidden,P.E('gated()')];
(async()=>{
  await T.sec(async()=>{ console.log('\nHis own device: Change, a conference, in');
    const P=await open(unlocked('pass'));
    c('the device is his', P.E('aiOwner()'), true);
    c('Change says what it does', P.q('#regchange').title, 'Open any conference');
    await change(P);
    c('the first page says so', [P.txt('#gate h2'),P.txt('#gsub')], ['Open any conference','Tap a state, then a conference. It opens at once, with nothing to fill in.']);
    c('…nothing on it about registering or signing in', [P.q('#gsignin').hidden,P.q('#ghelp').hidden,P.q('#gintro').hidden], [true,true,true]);
    c('…his registration is still there', reg(P).email, 'sam@example.org');
    c('…the one open now is marked', P.qa('#clist .crow[aria-current="true"]').map(b=>b.dataset.c), ['Pennsylvania']);
    c('…every conference is on it', P.qa('#clist .crow').length, P.J('UNIONS.reduce((n,u)=>n+u.confs.length,0)'));
    row(P,'Central California').click();
    c('a tap opens it: no form', [...inside(P),!!P.q('#regform')], [true,false,false,false]);
    c('the conference is the one he tapped', [P.E('myConf()'),reg(P).union], ['Central California','Pacific Union']);
    c('his name, email, church and token are as they were', ['name','email','church','role','tok'].map(k=>reg(P)[k]), ['name','email','church','role','tok'].map(k=>REGT[k]));
    c('nothing is sent: no second registration', P.sent, []);
    c('the header names it', /Central California/.test(P.txt('#whoami')), true);
    c('the main menu says where he is, with the way back', [P.q('#hubvisit').hidden,P.txt('#hubvisit span'),P.txt('#hubback')], [false,'You’re looking at the Central California Conference','Back to Pennsylvania']);
    await change(P); row(P,'Texas').click();
    c('a second conference, the same way', [P.E('myConf()'),P.txt('#hubback'),P.sent.length], ['Texas','Back to Pennsylvania',0]);
    P.q('#hubback').click();
    c('back home', [P.E('myConf()'),reg(P).union,reg(P).home,P.q('#hubvisit').hidden], ['Pennsylvania','Columbia Union',undefined,true]);
    await change(P); P.q('#gownback').click();
    c('Change by mistake: back without choosing', [...inside(P),P.E('myConf()'),P.txt('#whoami .whoname')], [true,false,false,'Pennsylvania','Sam Sample']);
    c('no page errors', P.errs, []); });
  await T.sec(async()=>{ console.log('\nEvery conference, one after another');
    const P=await open(unlocked('pass')); const all=P.J('UNIONS.flatMap(u=>u.confs)'), bad=[];
    for(const k of all){ P.E('ownOpen()'); row(P,k).click(); if(P.E('myConf()')!==k||P.E('gated()')||P.q('#regform')) bad.push(k); }
    c(`all ${all.length} open with a tap`, [all.length>50,bad], [true,[]]);
    c('nothing was sent', P.sent, []); });
  await T.sec(async()=>{ console.log('\nA church anywhere, and his own church when he is back');
    const P=await open(unlocked('pass')); P.E(`window.__acs=0; fetchACS=async()=>{ window.__acs++; throw new Error('stop here'); }; fetchOrigins=async()=>null;`);
    P.E(`openTool('survey')`); await P.w.eval(`run(()=>Promise.resolve(${JSON.stringify(geo('06'))}))`);
    c('a California church from Pennsylvania: the Census is asked, no refusal', [P.E('window.__acs')>0,/outside the/.test(P.txt('#status'))], [true,false]);
    const was=P.E('uStore().active'); P.E('ownOpen()'); row(P,'Texas').click();
    P.E(`(()=>{ const s=uStore(); s.churches.zz={...JSON.parse(JSON.stringify(uChurch())),id:'zz',name:'Samplefield SDA Church',address:'1 Sample St, Austin, TX'}; s.active='zz'; uPersist(); })()`);
    P.E('showHub()'); P.q('#hubback').click();
    c('home again, his own church is the open one', P.E('uStore().active'), was);
    c('…and the one he mapped there is still among his churches', P.E('!!uStore().churches.zz'), true);
    c('no page errors', P.errs, []); });
  await T.sec(async()=>{ console.log('\nEveryone else, as before');
    for(const [who,store] of [['a pastor with no code',{'terrain-reg':REGT}],['a tester',unlocked('guest')]]){
      const P=await open(store); c(who+': Change is for the name or the conference', P.q('#regchange').title, 'Change your name or conference');
      await change(P); c('…the first page asks to register', [P.txt('#gate h2'),P.q('#gown')?P.q('#gown').hidden:true,P.q('#gsignin').hidden,reg(P)], ['Find your conference',true,false,null]);
      row(P,'Central California').click(); c('…a conference asks for the form', [!!P.q('#regform'),P.E('gated()')], [true,true]);
      c('…no word that he is visiting', P.q('#hubvisit')?P.q('#hubvisit').hidden:true, true); }
    const Q=await open({'terrain-reg':REGT}); Q.E(`window.__acs=0; fetchACS=async()=>{ window.__acs++; throw new Error('stop here'); }; fetchOrigins=async()=>null; openTool('survey')`);
    await Q.w.eval(`run(()=>Promise.resolve(${JSON.stringify(geo('06'))}))`);
    c('…and a church outside the conference is still refused', [Q.E('window.__acs'),/outside the Pennsylvania Conference/.test(Q.txt('#status'))], [0,true]);
    const N=page({reg:false,store:{'terrain-ai-pass':CODE,'terrain-ai-kind':{k:'pass',f:fp(CODE),at:Date.now()}}}); await ready(N);
    c('never registered: the code alone is not a registration', N.E('typeof ownCan==="function"?ownCan():false'), false); });
  await T.sec(async()=>{ console.log('\nHis name or email, and what the server is told');
    const P=await open(unlocked('pass')); await change(P); row(P,'Texas').click(); P.sent.length=0;
    await P.w.eval('regPost(regGet())'); c('sent again, his registration carries his own conference', [P.sent[0].body.conf,P.sent[0].body.union], ['Pennsylvania','Columbia Union']);
    await change(P); P.q('#gownme').click(); await until(()=>P.txt('#gate h2')==='Find your conference');
    c('Change my name or email: the form’s page, the words put back', [P.q('#gown').hidden,P.q('#gsignin').hidden,P.q('#ghelp').hidden,P.q('#gintro').hidden,P.qa('.gjoin').some(x=>x.hidden)], [true,false,false,false,false]);
    row(P,'Pennsylvania').click(); c('…the form, filled in with what he had', [P.q('#rname').value,P.q('#remail').value], ['Sam Sample','sam@example.org']);
    c('no page errors', P.errs, []); });
  await T.sec(async()=>{ console.log('\nThe tools read the new conference; a shared calendar waits');
    const P=await open(unlocked('pass')); survey(P); await sleep(60);
    P.E(`CAL.conf={state:'ok',slug:'pennsylvania',name:'Pennsylvania'}; Object.assign(DF,{conf:'Pennsylvania',data:{churches:[]},state:'ready'}); CAL.delay=10;`);
    P.E(`(()=>{ const C=calStore(); C.share={id:'ABCDEFGHJK',key:'k'.repeat(43),at:1,sig:'old',inc:{hs:false,conf:false,nad:false,plan:false,biz:false}}; calStoreSet(C,{quiet:true}); })()`);
    const late=P.J('CAL.conf'); P.E('window.__old=CAL.conf'); P.E('ownOpen()'); row(P,'Texas').click();
    c('the calendar and Digital footprint let the last conference go', [P.J('CAL.conf'),P.E('DF.data'),P.E('DF.conf')], [{state:'',slug:null,name:''},null,'']);
    P.E(`window.__old.state='ok'`); c('…a late answer for the last one never lands on this one', [late.slug,P.E('CAL.conf.state')], ['pennsylvania','']);
    c('his church’s shared calendar is left as it is while he is away', [await P.w.eval('calShareSend(true)'),P.sent.length,/waits while you look at another conference/.test(P.E('CAL.shMsg'))], [false,0,true]);
    P.q('#hubback').click(); await P.w.eval('calShareSend(true)'); c('…and goes out again once he is home', [P.sent.length,P.sent[0].body.op,P.sent[0].body.id], [1,'put','ABCDEFGHJK']);
    c('no page errors', P.errs, []); });
  await T.sec(async()=>{ console.log('\nIn Spanish');
    const P=await open(unlocked('pass'),{lang:'es'}); await change(P);
    c('the first page', [P.txt('#gate h2'),P.txt('#gownback')], ['Abra cualquier asociación','← Volver a Pennsylvania']);
    row(P,'Southern California').click(); c('…and the main menu', [P.txt('#hubvisit span'),P.txt('#hubback')], ['Está viendo: Southern California Conference','Volver a Pennsylvania']); });
  T.done();
})();
