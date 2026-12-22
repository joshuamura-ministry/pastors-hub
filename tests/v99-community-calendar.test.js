// v10.99.0 · the community calendar (the page). The conference's leaders (21 Dec 2026): "Add community calendar. Calendar in township. Members
// only view." Asked which he meant (the township's events inside the Church Calendar, or each church event marked Everyone or Members only with a
// public community page), the pastor: "Both please". Written failing-first on v10.98.0 (no 'town' source, no Town calendars, no #events= there).
// The date is set (CAL.now), never today's; the calendar server is a stand-in with sample words, and it never reads a real calendar.
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {ROOT,HTML,REG,sleep,until,checker,page,ready}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const ID='ABCDEFGHJK', KEY='k'.repeat(43), PUB='MNPQRSTUVW';
const TOKREG={...REG,tok:'r1.SampleSample.1.'+'s'.repeat(32)};
const AT=Date.UTC(2026,11,7,15);

/* the town calendars the stand-in knows (made-up places; .example.org) */
const TWP='https://sample-township.example.org/calendar.ics';
const PAGE='https://sample-schools.example.org/calendar';
const SCH='https://sample-schools.example.org/district.ics';
const FEEDS={
  [TWP]:{ok:true,url:TWP,name:'Sample Township',at:AT,events:[
    {u:'f1',t:'Sample township meeting',d:'2026-12-10',tm:'19:00',et:'20:30',w:'Sample municipal building'},
    {u:'f2',t:'Sample tree lighting',d:'2026-12-12',n:'Bring a friend\nhttps://example.org/sample-tree'},
    {u:'f3',t:'Sample library closed',d:'2026-12-24',e:'2026-12-25'},
    {u:'bad id!',t:'Sample dropped (its id)',d:'2026-12-11'},
    {u:'f5',t:'Sample dropped (its date)',d:'2026-13-40'}]},
  [SCH]:{ok:true,url:SCH,name:'Sample School District',at:AT,events:[{u:'s1',t:'Sample winter concert',d:'2026-12-16',tm:'18:30'},{u:'s2',t:'Sample winter break',d:'2026-12-23',e:'2027-01-01'}]}
};
function server(w,o){
  o=o||{}; const S={calls:[],feedCalls:[],rec:null,failFeed:false};
  const base=w.fetch;
  w.fetch=async(u,init)=>{ u=String(u); w.__fetched.push(u.split('?')[0]);
    if(/^\/conferences\//.test(u)) return {ok:false,status:404,json:async()=>null};
    if(u.startsWith('/.netlify/functions/calendar')){
      const b=init&&init.body?JSON.parse(init.body):null, R=(st,j)=>({ok:st<300,status:st,json:async()=>j});
      if(b&&b.op==='feed'){ S.feedCalls.push({body:b,headers:(init&&init.headers)||{}});
        if(o.plan) return R(402,{ok:false,code:'plan'});
        if(S.failFeed) return R(502,{ok:false,code:'feed-fail'});
        if(b.url===PAGE) return R(422,{ok:false,code:'not-ics',links:[{url:SCH,label:'District calendar'},{url:'javascript:alert(1)',label:'Not a link'}]});
        if(/blocked/.test(b.url)) return R(400,{ok:false,code:'blocked'});
        if(/busy/.test(b.url)) return R(429,{ok:false,code:'busy'});
        if(/nolinks/.test(b.url)) return R(422,{ok:false,code:'not-ics',links:[]});
        if(/^https:\/\/sample-extra-\d\.example\.org/.test(b.url)) return R(200,{ok:true,url:b.url,name:'Sample extra',at:AT,events:[]});
        const f=FEEDS[b.url]; return f?R(200,JSON.parse(JSON.stringify(f))):R(502,{ok:false,code:'feed-fail'}); }
      S.calls.push({u,method:(init&&init.method)||'GET',body:b});
      if(b&&b.op==='put'&&!b.id){ S.rec={id:ID,...b.cal}; return R(200,{ok:true,id:ID,key:KEY,at:AT,pub:PUB}); }
      if(b&&b.op==='put'){ S.rec={id:ID,...b.cal}; return R(200,{ok:true,id:ID,at:AT+1000,pub:PUB}); }
      if(b&&b.op==='delete'){ S.rec=null; return R(200,{ok:true}); }
      return R(400,{ok:false,code:'bad'}); }
    return base(u,init); };
  return S;
}
async function opened(o){
  o=o||{}; const P=page({lang:o.lang,store:{'terrain-reg':o.noTok?REG:TOKREG}}); await ready(P);
  const S=server(P.w,o.srv);
  P.E("CAL.now='2026-12-07'; HS.now='2026-12-07'; CAL.delay=40;");
  P.E("(()=>{ const C=calStore(); C.hide={hs:true,conf:true,nad:true,plan:true,prop:true}; calStoreSet(C,{quiet:true}); })()");
  return {P,S};
}
const rowsOf=(P,d)=>P.qa(`#calp .cal-d[data-cal-day="${d}"] .cal-b`).map(txt);
const fdMsg=P=>P.txt('#cal-sheet .cal-shst');

(async()=>{ await T.sec(async()=>{
  console.log('\n-- a seventh source: the community, in its own colour --');
  const {P,S}=await opened(); P.E("openTool('calendar')"); await sleep(60);
  c('seven chips, the last "Community"', [P.qa('#calp .cal-chip').length,txt(P.qa('#calp .cal-chip').pop())], [7,'Community']);
  c('…brick red, its own colour', [P.J('CAL_COL.town'),P.q('#calp [data-cal-src="town"]').getAttribute('style')], ['#C0392B','--cs:#C0392B']);
  c('…it hides like the others', (()=>{ P.q('#calp [data-cal-src="town"]').click(); const h=P.J('calStore().hide.town'); P.q('#calp [data-cal-src="town"]').click(); return [h,P.J('!!calStore().hide.town')]; })(), [true,false]);

  console.log('\n-- one event: whose it is, and who can see it --');
  c('kept: k "town" and v 1; anything else left out', [P.J("calEvClean({id:'aaaa0001',t:'x',d:'2026-12-10',k:'town'}).k"),P.J("calEvClean({id:'aaaa0001',t:'x',d:'2026-12-10',v:1}).v"),
    P.J("calEvClean({id:'aaaa0001',t:'x',d:'2026-12-10',v:'yes',k:'other'})"),P.J("calEvClean({id:'aaaa0001',t:'x',d:'2026-12-10',k:'town',v:1})")],
    ['town',1,{id:'aaaa0001',t:'x',d:'2026-12-10'},{id:'aaaa0001',t:'x',d:'2026-12-10',k:'town'}]);
  P.q('#calp [data-cal-add]').click(); await sleep(30);
  const F=()=>P.q('#cal-sheet form');
  c('the form asks "Whose event is it?": Our church (chosen) or The community', [txt(F().querySelector('.cal-fk legend')),[...F().querySelectorAll('.cal-fk label')].map(txt),F().elements.k.value], ['Whose event is it?',['Our church','The community'],'']);
  c('…and "Who can see it": Members only (chosen) or Everyone, with what Everyone means', [txt(F().querySelector('.cal-fv legend')),[...F().querySelectorAll('.cal-fv label')].map(txt),F().elements.v.value,txt(F().querySelector('.cal-fv .note'))],
    ['Who can see it',['Members only','Everyone'],'','Everyone: it also shows on your community page, for anyone to see.']);
  F().querySelector('input[name="k"][value="town"]').click(); F().querySelector('input[name="k"][value="town"]').dispatchEvent(new P.w.Event('change',{bubbles:true}));
  c('the community chosen: no "Who can see it", a line about sharing instead', [F().querySelector('.cal-fv').hidden,F().querySelector('.cal-ftown').hidden,/Community is ticked/.test(txt(F().querySelector('.cal-ftown')))], [true,false,true]);
  F().elements.t.value='Sample town parade'; F().elements.d.value='2026-12-19';
  F().querySelector('[type="submit"],[data-cal-save]').click(); await sleep(40);
  c('saved as the community\'s', P.J("calStore().events.map(e=>({t:e.t,k:e.k||'',v:e.v||0}))"), [{t:'Sample town parade',k:'town',v:0}]);
  c('…in the community\'s colour on its day', [rowsOf(P,'2026-12-19'),P.q('#calp .cal-d[data-cal-day="2026-12-19"] .cal-b').getAttribute('style')], [['Sample town parade'],'--cs:#C0392B']);
  P.q('#calp [data-cal-add]').click(); await sleep(30);
  F().elements.t.value='Sample Christmas concert'; F().elements.d.value='2026-12-20';
  F().querySelector('input[name="v"][value="1"]').click();
  F().querySelector('[type="submit"],[data-cal-save]').click(); await sleep(40);
  P.q('#calp [data-cal-add]').click(); await sleep(30);
  F().elements.t.value='Sample board meeting'; F().elements.d.value='2026-12-21';
  F().querySelector('[type="submit"],[data-cal-save]').click(); await sleep(40);
  c('a church event for Everyone keeps v 1; one for members has none', P.J("calStore().events.filter(e=>!e.k).map(e=>[e.t,e.v||0])"), [['Sample Christmas concert',1],['Sample board meeting',0]]);
  P.q('#calp [data-cal-view="list"]')&&P.q('#calp [data-cal-view="list"]').click(); await sleep(20);
  P.q('#calp .cal-d[data-cal-day="2026-12-20"]').click(); await sleep(30);
  const r20=P.qa('#calp .cal-row').find(r=>/Christmas concert/.test(r.textContent));
  c('its row says "Everyone"', [!!r20,r20&&txt(r20.querySelector('.cal-pe'))], [true,'Everyone']);
  r20.click(); await sleep(30);
  c('…its sheet: "Everyone · on your community page too", Promote it', [P.txt('#cal-sheet .cal-shvis'),!!P.q('#cal-sheet [data-cal-promote]')], ['Everyone · on your community page too',true]);
  P.q('#cal-sheet [data-cal-edit]').click(); await sleep(30);
  c('…Edit opens on Everyone', F().elements.v.value, '1');
  P.E("calSheetClose&&calSheetClose()"); P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20);
  P.q('#calp .cal-d[data-cal-day="2026-12-21"]').click(); await sleep(30);
  P.qa('#calp .cal-row').find(r=>/board meeting/.test(r.textContent)).click(); await sleep(30);
  c('a members-only event says so', P.txt('#cal-sheet .cal-shvis'), 'Members only');
  P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20);
  P.q('#calp .cal-d[data-cal-day="2026-12-19"]').click(); await sleep(30);
  P.qa('#calp .cal-row').find(r=>/town parade/.test(r.textContent)).click(); await sleep(30);
  c('a community event: "Community", no "who can see it", no Promote', [/Community/.test(P.txt('#cal-sheet .cal-shsrc')),!!P.q('#cal-sheet .cal-shvis'),!!P.q('#cal-sheet [data-cal-promote]')], [true,false,false]);
  P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20);

  console.log('\n-- Town calendars: paste a link, its events in the community\'s colour --');
  const fb=P.q('#calp [data-cal-feeds]');
  c('a "Town calendars" button beside the Community chip, the last of the row', [!!fb,txt(fb),fb.previousElementSibling&&fb.previousElementSibling.dataset.calSrc,fb.parentNode.className,!fb.nextElementSibling,!P.q('#calp .cal-bar [data-cal-feeds]')], [true,'Town calendars','town','cal-chips',true,true]);
  fb.click(); await sleep(30);
  c('its sheet: what to paste, the box, Add, none yet', [P.txt('#cal-st'),/iCal, \.ics or Subscribe/.test(P.txt('#cal-sheet .cal-shb p')),!!P.q('#cal-sheet .cal-fdf input[name="url"]'),txt(P.q('#cal-sheet .cal-fdf [type="submit"]')),/No town calendars yet/.test(P.txt('#cal-sheet'))],
    ['Town calendars',true,true,'Add',true]);
  const add=async u=>{ const f=P.q('#cal-sheet .cal-fdf'); f.elements.url.value=u; f.elements.url.dispatchEvent(new P.w.Event('input')); f.dispatchEvent(new P.w.Event('submit',{cancelable:true})); await until(()=>!P.J('!!CAL.feedAdding'),3000); await sleep(20); };
  await add('not a link');
  c('a link that is not one is said, nothing asked', [fdMsg(P),S.feedCalls.length], ['That is not a link Terrain can read. It begins with https:// or webcal://.',0]);
  await add(TWP);
  const fc=S.feedCalls[S.feedCalls.length-1];
  c('one ask of our server: op feed, the link, the time zone, this device\'s registration', [fc.body.op,fc.body.url,typeof fc.body.tz,typeof fc.headers['x-terrain-reg']], ['feed',TWP,'string','string']);
  c('"Added: Sample Township (3 events)."; its row: name, count, when read', [fdMsg(P),P.qa('#cal-sheet .cal-fd b').map(txt),/3 events · read Dec 7/.test(P.txt('#cal-sheet .cal-fd'))], ['Added: Sample Township (3 events).',['Sample Township'],true]);
  const feeds=P.J('calStore().feeds');
  c('kept with the church: its id, link, name, when (no events in the church\'s own store)', [feeds.length,/^[a-z0-9]{8}$/.test(feeds[0].id),feeds[0].url,feeds[0].name,typeof feeds[0].at,JSON.stringify(P.J('uChurch().calendar')).includes('township meeting')], [1,true,TWP,'Sample Township','number',false]);
  const cache=JSON.parse(P.w.localStorage.getItem('terrain-calfeed-v1')||'{}')[feeds[0].id]||{};
  c('…its events kept on the device, the bad ones left out', [(cache.events||[]).map(e=>e.u),cache.name], [['f1','f2','f3'],'Sample Township']);
  P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20); P.E('calRedraw()'); await sleep(20);
  c('on the calendar, in the community\'s colour', [rowsOf(P,'2026-12-10'),rowsOf(P,'2026-12-12'),P.q('#calp .cal-d[data-cal-day="2026-12-10"] .cal-b').getAttribute('style')], [['7:00 pm Sample township meeting'],['Sample tree lighting'],'--cs:#C0392B']);
  P.q('#calp [data-cal-src="town"]').click(); await sleep(20);
  c('…hidden with the Community chip', rowsOf(P,'2026-12-10'), []);
  P.q('#calp [data-cal-src="town"]').click(); await sleep(20);
  P.q('#calp .cal-d[data-cal-day="2026-12-10"]').click(); await sleep(30);
  P.qa('#calp .cal-row').find(r=>/township meeting/.test(r.textContent)).click(); await sleep(30);
  c('a town event\'s sheet: Community · its calendar\'s name; Add to our events, no Edit', [P.txt('#cal-sheet .cal-shsrc'),!!P.q('#cal-sheet [data-cal-copy]'),!!P.q('#cal-sheet [data-cal-edit]')], ['Community · Sample Township',true,false]);
  P.q('#cal-sheet [data-cal-copy]').click(); await sleep(30);
  c('…copied, it is a community event of his', [F()&&F().elements.t.value,F()&&F().elements.k.value,F()&&F().querySelector('.cal-fv').hidden], ['Sample township meeting','town',true]);
  P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20);

  P.q('#calp [data-cal-feeds]').click(); await sleep(30);
  await add(TWP);
  c('the same calendar twice: said, not added', [fdMsg(P),P.J('calStore().feeds.length')], ['That calendar is already here.',1]);
  await add(PAGE);
  const found=P.qa('#cal-sheet [data-cal-fdpick]');
  c('a web page, not a calendar: the calendars found on it, as buttons (https only)', [fdMsg(P),found.map(txt),found.map(b=>b.dataset.calFdpick)],
    ['That is a web page, not a calendar. Calendars found on it: tap one to add it.',['District calendar'],[SCH]]);
  found[0].click(); await until(()=>!P.J('!!CAL.feedAdding')&&P.J('calStore().feeds.length')===2,3000); await sleep(20);
  c('…one tapped is added', [P.J('calStore().feeds.map(f=>f.name)'),fdMsg(P),!!P.q('#cal-sheet [data-cal-fdpick]')], [['Sample Township','Sample School District'],'Added: Sample School District (2 events).',false]);
  await add('https://nolinks.example.org/');
  c('a page with no calendar link on it says where to look', fdMsg(P), 'That is a web page, not a calendar, and no calendar link was found on it. Look for iCal, .ics or Subscribe on their calendar page.');
  await add('https://blocked.example.org/x.ics');
  c('an address our server will not read', fdMsg(P), 'That address cannot be read.');
  await add('https://busy.example.org/x.ics');
  c('too many this hour', fdMsg(P), 'Too many calendars read this hour. Try again later.');
  await add('https://gone.example.org/x.ics');
  c('a calendar that could not be read', [fdMsg(P),P.J('calStore().feeds.length')], ['The calendar could not be read just now. Try again in a moment.',2]);
  for(let i=1;i<=3;i++) await add(`https://sample-extra-${i}.example.org/c.ics`);
  c('five at most: the box gives way to a line', [P.J('calStore().feeds.length'),!!P.q('#cal-sheet .cal-fdf'),/Five calendars at most/.test(P.txt('#cal-sheet'))], [5,false,true]);
  const rm=()=>P.qa('#cal-sheet [data-cal-fdrm]').pop();
  rm().click(); await sleep(20);
  c('Remove asks for a second tap', [txt(rm()),P.J('calStore().feeds.length')], ['Tap again to remove',5]);
  rm().click(); await sleep(20);
  c('…then it is gone, and its events with it', [P.J('calStore().feeds.length'),Object.keys(JSON.parse(P.w.localStorage.getItem('terrain-calfeed-v1')||'{}')).length<=4,!!P.q('#cal-sheet .cal-fdf')], [4,true,true]);
  for(let i=0;i<2;i++){ rm().click(); await sleep(10); rm().click(); await sleep(10); }
  c('…two more removed', P.J('calStore().feeds.map(f=>f.name)'), ['Sample Township','Sample School District']);
  P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20);

  console.log('\n-- read again after six hours; a failure keeps what was read --');
  const n0=S.feedCalls.length;
  P.E('calLoad()'); await sleep(60);
  c('read less than six hours ago: not asked again', S.feedCalls.length, n0);
  P.E(`(()=>{ const k=JSON.parse(localStorage.getItem('terrain-calfeed-v1')); Object.values(k).forEach(v=>v.at=Date.now()-7*36e5); localStorage.setItem('terrain-calfeed-v1',JSON.stringify(k)); })()`);
  S.failFeed=true; P.E('calLoad()'); await until(()=>S.feedCalls.length>=n0+2&&!P.J('!!CAL.feedBusy'),3000); await sleep(40);
  c('older than six hours: both asked again', S.feedCalls.length-n0, 2);
  c('…a failure keeps the last events and says so, with Try again', [rowsOf(P,'2026-12-10'),/A town calendar could not be read just now/.test(P.txt('#cal-stat')),!!P.q('#cal-stat [data-cal-retry="feed"]')], [['7:00 pm Sample township meeting'],true,true]);
  S.failFeed=false; P.q('#cal-stat [data-cal-retry="feed"]').click(); await until(()=>S.feedCalls.length>=n0+4&&!P.J('!!CAL.feedBusy'),3000); await sleep(40);
  c('…Try again reads them, the line goes', [/could not be read/.test(P.txt('#cal-stat')||''),rowsOf(P,'2026-12-16')], [false,['6:30 pm Sample winter concert']]);

  console.log('\n-- what each page carries: Everyone (v 1) on the community page --');
  P.E("calPlanItems=()=>[{k:'p-n1',src:'plan',kind:'night',t:'Sample opening night',d:'2026-12-27'}]; calConfItems=()=>[{k:'cf-1',src:'conf',t:'Sample conference retreat',d:'2026-12-28'}];");
  const pay=inc=>P.J(`calPayload(${JSON.stringify(inc)}).events.map(e=>[e.t,e.s,e.v||0])`);
  const I0={hs:false,conf:true,nad:false,plan:true,biz:false,town:false};
  const p0=pay(I0);
  c('his church events: Everyone v 1, members-only none', [p0.find(e=>/Christmas concert/.test(e[0])),p0.find(e=>/board meeting/.test(e[0]))], [['Sample Christmas concert','own',1],['Sample board meeting','own',0]]);
  c('…the meetings\' nights for Everyone, the conference\'s for members', [p0.find(e=>/opening night/.test(e[0])),p0.find(e=>/conference retreat/.test(e[0]))], [['Sample opening night','plan',1],['Sample conference retreat','conf',0]]);
  c('…no community event until Community is ticked', p0.filter(e=>e[1]==='town'), []);
  const p1=pay({...I0,town:true});
  c('ticked: his community events and the town calendars\', all for Everyone', [p1.filter(e=>e[1]==='town').map(e=>e[0]).sort().slice(0,4),p1.filter(e=>e[1]==='town').every(e=>e[2]===1)],
    [['Sample library closed','Sample town parade','Sample township meeting','Sample tree lighting'],true]);
  const tm=P.J(`calPayload(${JSON.stringify({...I0,town:true})}).events.find(e=>/township meeting/.test(e.t))`);
  c('…a town event keeps its time and place', [tm.tm,tm.et,tm.w], ['19:00','20:30','Sample municipal building']);

  console.log('\n-- sharing: the members\' page and the community page --');
  P.q('#calp [data-cal-share]').click(); await sleep(30);
  const tick=k=>P.q(`#cal-sheet [data-cal-inc="${k}"]`);
  const tickLab=lab=>P.qa('#cal-sheet .cal-tick').map(l=>[txt(l.querySelector('span')),txt(l.querySelector('.cal-pill'))]);
  c('each tick says who sees it; Community events is new, off at first', [tickLab(),!!tick('town'),tick('town').checked],
    [[['Our events (always)','As you mark each'],['Holidays and seasons','Members'],['Conference and union','Members'],['NAD and world church','Members'],['The evangelism or revival meetings (only the meetings)','Everyone'],['The business meetings (only those)','Members'],['Community events','Everyone']],true,false]);
  tick('town').click(); tick('town').dispatchEvent(new P.w.Event('change')); await sleep(10);
  P.q('#cal-sheet [data-cal-make]').click(); await until(()=>S.calls.length&&P.q('#cal-sheet .cal-shpub'),4000); await sleep(30);
  c('made: the community page\'s id kept beside the link, Community ticked', [P.J('calStore().share.pub'),P.J('calStore().share.inc.town')], [PUB,true]);
  const cards=P.qa('#cal-sheet .cal-shcard');
  c('two pages: Members\' page (everything ticked), Community page (only Everyone)', [cards.map(s=>txt(s.querySelector('h3'))),txt(cards[1].querySelector('.note'))],
    [['Members’ page','Community page'],'Only what is marked Everyone: for your website, a flyer or the town.']);
  c('…the members\' link as before, the community link its own', [cards[0].querySelector('.cal-cprow input').value,cards[1].querySelector('.cal-cprow input').value], ['https://terrain.church/#cal='+ID,'https://terrain.church/#events='+PUB]);
  c('…its calendar address, and how many are on it', [cards[1].querySelector('[data-cal-cp]:not(.cal-cprow [data-cal-cp])').dataset.calCp,/events on it now\./.test(txt(cards[1].querySelector('.cal-pubn')))],
    ['https://terrain.church/.netlify/functions/calendar?p='+PUB+'&f=ics',true]);
  const sent=(S.rec&&S.rec.events)||[];
  c('the server got Everyone marked: v only 1, only on what is for everyone', [sent.filter(e=>e.v===1).map(e=>e.s).filter((s,i,a)=>a.indexOf(s)===i).sort(),sent.filter(e=>e.v!==undefined&&e.v!==1).length,sent.some(e=>/board meeting/.test(e.t)&&e.v)],
    [['own','plan','town'],0,false]);
  c('…no member\'s name: only what the calendar holds', sent.every(e=>Object.keys(e).every(k=>['u','t','d','e','tm','et','w','n','r','u2','s','v'].includes(k))), true);
  P.E("(()=>{ const d=document.getElementById('cal-sheet'); if(d&&d.hasAttribute('open')) d.close(); })()"); await sleep(20);
  c('the links: the community page and its address', [P.J(`calLinks('${PUB}',true).phone`),P.J(`calLinks('${PUB}',true).feed`),P.J(`calLinks('${ID}').feed`)],
    ['https://terrain.church/#events='+PUB,'https://terrain.church/.netlify/functions/calendar?p='+PUB+'&f=ics','https://terrain.church/.netlify/functions/calendar?id='+ID+'&f=ics']);
  c('no page errors', P.errs, []);

  console.log('\n-- a link made before: its community page comes with the next send --');
  const G=await opened(); G.P.E("openTool('calendar')"); await sleep(40);
  G.P.E(`(()=>{ const C=calStore(); C.events=[{id:'smpl0001',t:'Sample picnic',d:'2026-12-13',v:1}]; C.share={id:'${ID}',key:'${KEY}',at:1,sig:'old',inc:{hs:false,conf:false,nad:false,plan:false,biz:false,town:false}}; calStoreSet(C,{quiet:true}); })()`);
  G.P.q('#calp [data-cal-share]').click(); await until(()=>G.S.calls.length&&G.P.J('!!calStore().share.pub'),3000); await sleep(40);
  c('opening Share sends once; the answer\'s community id is kept and shown', [G.S.calls.length>=1,G.P.J('calStore().share.pub'),(G.P.q('#cal-sheet .cal-shpub .cal-cprow input')||{}).value], [true,PUB,'https://terrain.church/#events='+PUB]);
  const n1=G.S.calls.length; G.P.E('calShareSend(false)'); await sleep(60);
  c('…then nothing changed sends nothing', G.S.calls.length, n1);

  console.log('\n-- no registration: a town calendar is not asked for --');
  const N=await opened({noTok:true}); N.P.E("openTool('calendar')"); await sleep(40);
  N.P.q('#calp [data-cal-feeds]').click(); await sleep(20);
  { const f=N.P.q('#cal-sheet .cal-fdf'); f.elements.url.value=TWP; f.dispatchEvent(new N.P.w.Event('submit',{cancelable:true})); await sleep(40); }
  c('it says to register first; nothing sent', [N.P.txt('#cal-sheet .cal-shst'),N.S.feedCalls.length], ['Register on this device first (the first page), then add a calendar.',0]);

  console.log('\n-- in Spanish --');
  const E=await opened({lang:'es'}); E.P.E("openTool('calendar')"); await sleep(40);
  c('the chip and the button', [txt(E.P.qa('#calp .cal-chip').pop()),txt(E.P.q('#calp [data-cal-feeds]'))], ['Comunidad','Calendarios locales']);
  E.P.q('#calp [data-cal-add]').click(); await sleep(30);
  c('the form\'s two questions', [txt(E.P.q('#cal-sheet .cal-fk legend')),[...E.P.qa('#cal-sheet .cal-fv label')].map(txt)], ['¿De quién es el evento?',['Solo miembros','Todos']]);
  c('no page errors', E.P.errs, []);

  console.log('\n-- the community page (#events=) --');
  c('#events= is read as the community page', [P.J("calParse('#events="+PUB+"')"),P.J("calParse('#events="+PUB.toLowerCase()+"~es')"),P.J("calParse('#cal="+ID+"')"),P.J("calParse('#events=nope')")],
    [{on:true,id:PUB,lang:null,pub:true},{on:true,id:PUB,lang:'es',pub:true},{on:true,id:ID,lang:null},{on:true,id:null,lang:null,pub:true}]);
  const mpage=(hash,o)=>{ o=o||{}; const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
    const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://terrain.church/'+hash,pretendToBeVisual:true,virtualConsole:vc,
      beforeParse(w){ w.scrollTo=()=>{}; w.__fetched=[];
        w.fetch=async(u)=>{ u=String(u); w.__fetched.push(u);
          if(u==='/.netlify/functions/calendar?p='+PUB){ if(o.gone) return {ok:false,status:404,json:async()=>({ok:false,code:'no-cal'})};
            return {ok:true,status:200,json:async()=>({ok:true,pub:true,name:'Sample Church',lang:'en',tz:'America/New_York',at:AT,events:[
              {u:'o-c',t:'Sample Christmas concert',d:'2026-12-20',tm:'18:00',s:'own',v:1},{u:'o-t',t:'Sample town parade',d:'2026-12-19',s:'town',v:1}]})}; }
          return new Promise(()=>{}); }; }});
    const w=dom.window; return {w,errs,E:s=>w.eval(s),q:s=>w.document.querySelector(s),qa:s=>[...w.document.querySelectorAll(s)],txt:s=>txt(w.document.querySelector(s))}; };
  const M=mpage('#events='+PUB); await until(()=>M.q('#calm .calm-list li'),6000); M.E("CAL.now='2026-12-07'"); M.E('calBoot()'); await until(()=>M.q('#calm .calm-list li'),6000); await sleep(30);
  c('it asks for the community page (?p=), never the members\' (?id=)', [M.w.__fetched.filter(u=>/calendar/.test(u)).every(u=>u==='/.netlify/functions/calendar?p='+PUB),M.w.__fetched.some(u=>/calendar\?id=/.test(u))], [true,false]);
  c('it covers the page like the members\' page: no gate, no main menu', [M.q('#calm').hidden,M.q('#hub').hidden,M.E('memberLink()')], [false,true,true]);
  c('"Everyone is welcome", the church\'s name', [M.txt('#calm .calm-kick'),M.txt('#calm h1')], ['Everyone is welcome','Sample Church']);
  c('…its calendar address is the community one', M.q('#calm .calm-cp input').value, 'https://terrain.church/.netlify/functions/calendar?p='+PUB+'&f=ics');
  const li=M.qa('#calm .calm-list li');
  c('…the events, a community one in its own colour', [li.map(l=>txt(l.querySelector('b'))),li.find(l=>/parade/.test(l.textContent)).getAttribute('style')], [['Sample town parade','Sample Christmas concert'],'--cs:#C0392B']);
  c('…nothing kept on the phone; no page errors', [Object.keys(M.w.localStorage).filter(k=>/cal/i.test(k)),M.errs], [[],[]]);
  const M2=mpage('#events='+PUB,{gone:true}); await until(()=>/no longer/.test(M2.txt('#calm')||''),6000);
  c('a community page no longer shared says so', M2.txt('#calm .calm-msg'), 'This calendar is no longer shared.');

  console.log('\n-- privacy --');
  const pv=fs.readFileSync(path.join(ROOT,'privacy.html'),'utf8');
  c('the privacy page tells of the town calendars and the community page, in both languages', [/Town calendars and the community page/.test(pv),/never an address inside a private network/.test(pv),/Calendarios locales y la página comunitaria/.test(pv),/Effective 21 December 2026/.test(pv)], [true,true,true,true]);
}); T.done(); })();
