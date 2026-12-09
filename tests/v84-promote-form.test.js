// v10.84.0 · Promote: the tile, the three ways in, the event form, where it is kept, the QR rule, the Spanish screen. The pastor (8 Dec
// 2026), of a Promote button for any event: "I love the button promote I think that's vital important to this app", then "PLEASE start
// building"; and "as simple as possible". Written failing-first on v10.82.0 (no #hubpro there). The church, the event and the phone are
// MADE UP; the picture service is a stand-in (promote-helpers.js), never OpenAI.
const {pmPage,fill,EV,sleep,until,checker,page,ready}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const NOTAGS=u=>!/utm_|fbclid|gclid|[#&?]~|ref=/.test(u);

(async()=>{
let P;
console.log('\n-- the tile: third in the row under the six tools --');
await T.sec(async()=>{
  P=await pmPage({});
  P.E('showHub()'); await sleep(40);
  c('the row holds Church Directory, Church Calendar, then Promote', P.qa('#hubmore.tools2 > .htile').map(e=>e.id), ['hubdir','hubcal','hubpro']);
  const t=P.q('#hubpro');
  c('its own lantern, drawn in its own gradient and glow', [!!t.querySelector('svg linearGradient#ink-promote'),!!t.querySelector('svg filter#glow-promote'),
    /--tc:#E9B15F/i.test(t.getAttribute('style')||'')], [true,true,true]);
  c('its words', [P.txt('#hubpro b'),P.txt('#hubpro .td')], ['Promote','Flyers, cards, signs and scripts for any event.']);
  c('a button, as the tiles are', t.tagName, 'BUTTON');
  c('nothing is asked of the picture service before Promote opens', P.S.gets, 0);
});

console.log('\n-- from the main menu: a new event, filled in from the church --');
await T.sec(async()=>{
  P.E(`(()=>{ const c=uChurch(); c.name='Sampleton Church'; c.address='10 Sample Road, Sampleton, PA 18974'; uPersist(); })()`);
  P.E(`chDirEntry=()=>({phone:'(215) 555-0142 or (215) 555-0199',site:{opens:true,url:'https://www.sampletonchurch.org/'}})`);
  P.q('#hubpro').click(); await until(()=>P.q('#pmp .pm-f'),4000); await sleep(150);
  c('Promote opens on its own panel', [P.q('#pmp').hidden,P.txt('#toolname')], [false,'Promote']);
  c('four framed steps', P.qa('#pmp .pm-step h3').map(h=>h.textContent), ['Your event','Your dated list','The pieces','The words']);
  const v=n=>P.q(`#pmp [name="${n}"]`).value;
  c('the church’s name, address, first phone and website are filled in', [v('t'),v('place'),v('addr'),v('phone'),v('web')],
    ['','Sampleton Church','10 Sample Road, Sampleton, PA 18974','(215) 555-0142','https://www.sampletonchurch.org/']);
  c('“Free” ticked; childcare not', [P.q('#pmp [name="x-free"]').checked,P.q('#pmp [name="x-child"]').checked], [true,false]);
  c('the picture service asked once', P.S.gets, 1);
});

console.log('\n-- what he types is kept with the church, on this device --');
await T.sec(async()=>{
  await fill(P,{t:EV.t,sub:EV.sub,d:EV.d,tm:EV.tm,et:EV.et,spk:EV.spk,spkLine:EV.spkLine,'x-child':true});
  await sleep(400);
  const S=P.J('uChurch().promote');
  c('uChurch().promote = {v:1, events, cur}', [S.v,Array.isArray(S.events),S.events.length,S.cur===S.events[0].id], [1,true,1,true]);
  const e=S.events[0];
  c('the fields saved as typed', [e.t,e.sub,e.d,e.tm,e.et,e.spk,e.x.child], [EV.t,EV.sub,EV.d,EV.tm,EV.et,EV.spk,true]);
  c('saved in the church store, nowhere else', P.J(`Object.keys(localStorage).filter(k=>(localStorage.getItem(k)||'').includes('Finding Peace'))`), ['terrain-churches-v1']);
  c('the event’s chip takes its title', P.txt('#pmp [data-pm-ev][aria-pressed="true"]'), 'Finding Peace');
  c('nothing was sent but the GET', [P.S.posts.length,P.S.gets], [0,1]);
  c('the childcare tick says screened volunteers', P.txt('#pmp .pm-xi:nth-child(3)'), 'Childcare by screened volunteers');
  c('no field asks for a child’s name', P.qa('#pmp .pm-f input, #pmp .pm-f textarea').map(i=>i.name).filter(n=>/kid|child/i.test(n)&&n!=='x-child'), []);
  P.q('#hubpro')&&P.E('showHub()'); await sleep(30); P.q('#hubpro').click(); await sleep(200);
  c('the menu opens the event he was working on, not another blank one', [P.J('pmStore().events.length'),P.q('#pmp [name="t"]').value], [1,'Finding Peace']);
  P.q('#pmp [data-pm-new]').click(); await sleep(150);
  c('+ New event: a blank one, filled in from the church', [P.J('pmStore().events.length'),P.q('#pmp [name="t"]').value,P.q('#pmp [name="place"]').value], [2,'','Sampleton Church']);
  P.q(`#pmp [data-pm-ev="${S.events[0].id}"]`).click(); await sleep(150);
  c('…and back to the first', P.q('#pmp [name="t"]').value, 'Finding Peace');
});

console.log('\n-- the QR code: the website, else directions; never a tag --');
await T.sec(async()=>{
  await until(()=>P.qa('#pmp .pm-pc').length===8,4000); await sleep(300);
  const E=()=>P.J('(({link,label})=>({link,label}))(pmE(pmCur()))');
  c('with a website: the code opens it, “Scan for details”', E(), {link:'https://www.sampletonchurch.org/',label:'SCAN FOR DETAILS'});
  c('the pieces’ codes were made from that address', (P.w.__qr||[]).includes('https://www.sampletonchurch.org/'), true);
  c('the note says so', /QR code opens your website/.test(P.txt('#pm-qrnote')), true);
  await fill(P,{web:''}); await sleep(250);
  // the destination as people can read it when pasted: spaces as +, commas as they are
  const dir='https://www.google.com/maps/dir/?api=1&destination=Sampleton+Church,+10+Sample+Road,+Sampleton,+PA+18974';
  c('no website: Google Maps’ directions to the place and address, “Scan for directions”', E(), {link:dir,label:'SCAN FOR DIRECTIONS'});
  await sleep(300);
  c('…and the codes drawn now encode the directions', [(P.w.__qr||[]).includes(dir),(P.w.__qr||[]).slice(-1)[0]], [true,dir]);
  c('the note says the scripts give the phone number', /No website/.test(P.txt('#pm-qrnote')), true);
  c('no code ever carries a tag', (P.w.__qr||[]).every(NOTAGS), true);
  c('the tag logic is kept, and off', [P.J('PM_TAGS_ON'),P.J(`pmTagLink('https://terrain.church/e/x','fb')`),P.J(`pmTagLink('https://example.org/','fb')`)],
    [false,'https://terrain.church/e/x','https://example.org/']);
  await fill(P,{web:'www.sampletonchurch.org'}); await sleep(150);
  c('a website typed without https:// is read as one', P.J('pmLinkOf(pmCur())'), {url:'https://www.sampletonchurch.org/',kind:'web'});
});

console.log('\n-- “Promote it” on one of his own Calendar events --');
await T.sec(async()=>{
  P.E(`(()=>{ uChurch().calendar={v:1,events:[{id:'cev00001',t:'Sample health talk',d:'2027-02-14',tm:'15:00',et:'16:30',w:'Fellowship hall'}],hide:{}}; uPersist();
    CAL.now='2026-12-08'; HS.now='2026-12-08'; openTool('calendar'); })()`);
  await until(()=>P.E(`calItems('2027-02-14','2027-02-14').some(i=>i.src==='own')`),4000);
  P.E(`calItemOpen(calItems('2027-02-14','2027-02-14').find(i=>i.src==='own'))`);
  await until(()=>P.q('[data-cal-promote]'),3000);
  c('the sheet of his own event has “Promote it”', P.txt('[data-cal-promote]'), 'Promote it');
  P.q('[data-cal-promote]').click(); await until(()=>P.J('PRM.open&&!!pmCur()&&pmCur().key')==='cal:cev00001',4000); await sleep(150);
  c('Promote opens with the event’s title, day, times and place', P.J('(e=>[e.t,e.d,e.tm,e.et,e.place,e.key])(pmCur())'),
    ['Sample health talk','2027-02-14','15:00','16:30','Fellowship hall','cal:cev00001']);
  c('the form shows them', [P.q('#pmp [name="t"]').value,P.q('#pmp [name="d"]').value], ['Sample health talk','2027-02-14']);
  const n=P.J('pmStore().events.length');
  P.E(`openTool('calendar')`); await until(()=>P.E(`calItems('2027-02-14','2027-02-14').some(i=>i.src==='own')`),4000);
  P.E(`calItemOpen(calItems('2027-02-14','2027-02-14').find(i=>i.src==='own'))`);
  await until(()=>P.q('[data-cal-promote]'),3000); P.q('[data-cal-promote]').click(); await sleep(250);
  c('a second time opens the same event, not a copy', [P.J('pmStore().events.length'),P.J('pmCur().key')], [n,'cal:cev00001']);
  // a holiday as the calendar lists it (seasons.json is not served here): an item with no event of his own behind it
  P.E(`openTool('calendar')`); await sleep(80); P.E(`calItemOpen({src:'hs',t:'Christmas',d:'2026-12-25',e:'2026-12-25'})`); await sleep(120);
  c('a holiday is not his event: no “Promote it”', [!!P.q('[data-cal-promote]'),!!P.q('[data-cal-copy]')], [false,true]);
  P.E('calSheetClose()');
});

console.log('\n-- “Promote these meetings” in the Planner --');
await T.sec(async()=>{
  P.E(`openTool('planner')`); await sleep(150); P.q('#pl-demo').click(); await until(()=>P.q('[data-pl-promote]'),4000);
  c('one button at the foot of Getting the word out', [P.qa('[data-pl-promote]').length,!!P.q('#pl-word')], [1,true]);
  P.q('[data-pl-promote]').click(); await until(()=>P.J('PRM.open&&!!pmCur()&&pmCur().key')==='plan',4000); await sleep(150);
  const e=P.J('pmCur()'), pl=P.J('({date:PLAN.date,kind:PLAN.kind,nights:+PLAN.nights})');
  c('Promote opens on the meetings: their opening night and a title', [e.key,e.d===pl.date,!!e.t,['bible','health'].includes(e.kind)], ['plan',true,true,true]);
  c('the line says how many nights', new RegExp('^'+pl.nights+' nights').test(e.what), true);
});

console.log('\n-- the Spanish screen; the pieces and the words stay English, said once --');
await T.sec(async()=>{
  const Q=await pmPage({lang:'es'});
  Q.E('showHub()'); await sleep(40);
  c('the tile in Spanish', [Q.txt('#hubpro b'),Q.txt('#hubpro .td')], ['Promover','Volantes, tarjetas, letreros y guiones para cualquier evento.']);
  Q.q('#hubpro').click(); await until(()=>Q.q('#pmp .pm-f'),4000); await sleep(150);
  c('the tool’s name', Q.txt('#toolname'), 'Promover');
  c('the steps in Spanish', Q.qa('#pmp .pm-step h3').map(h=>h.textContent), ['Su evento','Su lista con fechas','Las piezas','Las palabras']);
  c('one line says the pieces and the words are in English for now', [Q.qa('#pmp .pm-esnote').length,/inglés/.test(Q.txt('#pmp .pm-esnote'))], [1,true]);
  await fill(Q,{t:EV.t,d:EV.d,tm:EV.tm}); await until(()=>Q.qa('#pmp .pm-pc').length===8,4000);
  c('the buttons in Spanish', Q.txt('#pmp [data-pm-pdf="flyer"][data-v="bleed"]'), 'PDF (imprenta)');
  c('a script keeps its English words', /^Event description/.test(Q.txt('#pm-sc-fbevent .pm-sch')), true);
  c('no page errors (Spanish)', Q.errs, []);
});

console.log('\n-- the free version shows the tile as full --');
await T.sec(async()=>{
  const F=page({tier:'free'}); await ready(F); F.E('showHub()'); await sleep(60);
  c('“Full version” on the tile', F.txt('#hubpro .tlock'), 'Full version');
});

c('no page errors', P.errs, []);
T.done();
})();
