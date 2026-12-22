// v10.81.0 · the Church Calendar. The pastor (7 Dec 2026) approved the plan: its own tool on the main menu in place of "More tools"; it
// fills itself from the holidays and seasons, the conference's year ahead, the Planner's dates, proposals with dates and his own events;
// month and year views; a month and a year PDF; a read-only page for members' phones and a calendar address they add to Google, Apple or
// Outlook (no Google sign-in): "yes", then "do calendar pelase". Written failing-first on v10.80.0 (no #hubcal there). The date is set
// (CAL.now, HS.now), never today's; the conference's files and the calendar server are stand-ins with sample words.
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {jsPDF}=require('jspdf');
const {ROOT,HTML,REG,sleep,until,checker,page,ready}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const rdJ=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
const ID='ABCDEFGHJK', KEY='k'.repeat(43);
/* a registration with a token of the right shape (made up), so a link can be made */
const TOKREG={...REG,tok:'r1.SampleSample.1.'+'s'.repeat(32)};

/* the conference's year ahead: the real index (it names the conferences and their unions), sample items for the rest */
const DETAIL={slug:'pennsylvania',ahead:{through:'2027-10',note:'',undated:[],ly:{},own:[],
  conf:[{t:'Sample youth rally',s:'2026-12-12',e:'2026-12-13',u:'https://example.org/rally',pl:'Sample camp'},
    {t:'Sample month-only training',s:'2026-12-01',p:'m'},
    {t:'Sample tentative retreat',s:'2026-12-18',f:'t'},
    {t:'Sample monthly prayer call',s:'2026-12-03',f:'r'},
    {t:'Sample winter season',s:'2026-12-01',e:'2027-02-28',p:'s'}],
  dl:[{t:'Sample registration deadline',s:'2026-12-15',k:'register'}]}};
const AHEAD={window:{from:'2026-11-01',to:'2027-10-31'},today:'2026-12-01',
  nad:[{t:'Sample NAD day of prayer',s:'2026-12-05'}],world:[{t:'Sample world week of prayer',s:'2026-12-06',e:'2026-12-12'}],
  unions:{'Columbia Union':[{t:'Sample union convocation',s:'2026-12-27'}]}};
/* the calendar server, a stand-in: what was asked of it, and what it answers */
function server(w,o){
  o=o||{}; const S={calls:[],rec:null};
  const base=w.fetch;
  w.fetch=async(u,init)=>{ u=String(u); w.__fetched.push(u.split('?')[0]);
    if(/^\/conferences\/index\.json/.test(u)) return {ok:true,status:200,json:async()=>rdJ('conferences/index.json')};
    if(/^\/conferences\/ahead\.json/.test(u)) return {ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(AHEAD))};
    if(/^\/conferences\/c\/pennsylvania\.json/.test(u)) return {ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(DETAIL))};
    if(u.startsWith('/.netlify/functions/calendar')){
      const b=init&&init.body?JSON.parse(init.body):null; S.calls.push({u,method:(init&&init.method)||'GET',headers:(init&&init.headers)||{},body:b});
      const R=(st,j)=>({ok:st<300,status:st,json:async()=>j});
      if(o.down) return R(503,{ok:false,code:'busy'});
      if(b&&b.op==='put'&&!b.id){ if(o.plan) return R(402,{ok:false,code:'plan'}); S.rec={id:ID,...b.cal}; return R(200,{ok:true,id:ID,key:KEY,at:Date.UTC(2026,11,7,15)}); }
      if(b&&b.op==='put'){ if(o.gone) return R(404,{ok:false,code:'no-cal'}); S.rec={id:ID,...b.cal}; return R(200,{ok:true,id:ID,at:Date.UTC(2026,11,7,16)}); }
      if(b&&b.op==='delete'){ S.rec=null; return R(200,{ok:true}); }
      return R(400,{ok:false,code:'bad'}); }
    return base(u,init); };
  return S;
}
async function opened(o){
  const P=page({...(o||{}),store:{'terrain-reg':TOKREG}}); await ready(P);
  const S=server(P.w,o&&o.srv);
  P.E("CAL.now='2026-12-07'; HS.now='2026-12-07'; CAL.delay=40;");
  return {P,S};
}
const bars=(P,d)=>P.qa(`#calp .cal-d[data-cal-day="${d}"] .cal-b`).map(txt);
const rows=P=>P.qa('#calp .cal-list .cal-row b').map(txt);

(async()=>{ await T.sec(async()=>{
  console.log('\n-- the main menu: the Church Calendar in the place of "More tools" --');
  const {P,S}=await opened(); P.E('showHub()'); await sleep(40);
  const H=P.q('#hubcal');
  // v10.84.0 (stale, not a regression): Promote follows it in the row (the pastor, 8 Dec 2026: "I love the button promote"); see promote-form
  c('a tile beside the directory, a button, "More tools" gone', [P.qa('#hubmore > .htile').map(e=>e.id),H&&H.tagName,!!P.q('#hubsoon')], [['hubdir','hubcal','hubpro'],'BUTTON',false]);
  c('…its picture (its own names), lemon', [!!H.querySelector('svg linearGradient#ink-calendar'),!!H.querySelector('svg filter#glow-calendar'),H.querySelector('svg g').getAttribute('stroke-width'),/--tc:#F2DE6E/.test(H.getAttribute('style'))], [true,true,'4.5',true]);
  c('…its words', [txt(H.querySelector('b')),txt(H.querySelector('.td')),txt(H.querySelector('.tgo'))], ['Church Calendar','Your church’s year in one place: holidays, the conference, your plans.','Open the calendar']);
  c('nothing of the calendar fetched on the main menu', P.w.__fetched.filter(u=>/seasons|conferences|calendar/.test(u)), []);
  c('every picture\'s parts have their own names on the page', (ids=>ids.length===new Set(ids).size)(P.qa('svg [id]').map(e=>e.id)), true);

  console.log('\n-- the month --');
  H.click(); await sleep(60);
  c('the tool opens: its name in the bar, its page shown, the main menu hidden', [P.txt('#toolname'),P.q('#calp').hidden,P.q('#hub').hidden], ['Church Calendar',false,true]);
  c('December 2026, Sunday to Sabbath', [P.txt('#cal-h'),P.qa('#calp .cal-wd').map(txt)], ['December 2026',['Sun','Mon','Tue','Wed','Thu','Fri','Sab']]);
  c('five weeks: 29 November to 2 January', [P.qa('#calp .cal-d').length,P.q('#calp .cal-d').dataset.calDay,P.qa('#calp .cal-d').pop().dataset.calDay], [35,'2026-11-29','2027-01-02']);
  c('the Sabbath column tinted, the other month\'s days dimmed, today ringed', [P.qa('#calp .cal-d.sab').map(e=>e.dataset.calDay).slice(0,2),P.qa('#calp .cal-d.out').length,P.qa('#calp .cal-d.today').map(e=>e.dataset.calDay)], [['2026-12-05','2026-12-12'],4,['2026-12-07']]);
  await until(()=>P.E("CAL.conf.state==='ok'&&!!HS.data"),8000); await sleep(60);
  c('the holidays and the conference load when the tool opens', ['/ideas/seasons.json','/conferences/index.json','/conferences/ahead.json'].map(u=>P.w.__fetched.includes(u)).concat(P.w.__fetched.some(u=>/^\/conferences\/c\/pennsylvania\.json/.test(u))), [true,true,true,true]);
  // v10.99.0 (stale, not a regression): the community calendar ("Both please", 21 Dec 2026); v99-community-calendar reads it
  c('seven sources, each a chip (the seventh the community\'s)', P.qa('#calp .cal-chip').map(txt), ['Our events','Holidays and seasons','Conference and union','NAD and world church','Evangelism Planner','Proposals','Community']);
  // v10.88.7 (stale, not a regression): "· first day" / "· last day" fit a name of one thing or of two, in both languages ("Adviento y Navidad comienza" did not)
  c('a season longer than two weeks on its first and last days only: Advent and Christmas', [bars(P,'2026-12-01').includes('Advent and Christmas · first day'),bars(P,'2026-12-25').includes('Advent and Christmas · last day'),bars(P,'2026-12-10').some(t=>/Advent/.test(t))], [true,true,false]);
  c('New Year’s Eve on the 31st', bars(P,'2026-12-31').some(t=>/New Year/.test(t)), true);
  c('the conference\'s rally on both its days; its deadline; the union\'s convocation', [bars(P,'2026-12-12').includes('Sample youth rally'),bars(P,'2026-12-13').includes('Sample youth rally'),bars(P,'2026-12-15').includes('Sample registration deadline'),bars(P,'2026-12-27').includes('Sample union convocation')], [true,true,true,true]);
  c('the NAD\'s and the world church\'s', [bars(P,'2026-12-05').includes('Sample NAD day of prayer'),bars(P,'2026-12-06').includes('Sample world week of prayer')], [true,true]);
  c('a meeting that comes every month, and a season, on no day', P.qa('#calp .cal-b').map(e=>e.title).filter(t=>/monthly prayer call|winter season/.test(t)), []);
  c('a date known only to the month: under "Sometime this month"', [P.txt('#calp .cal-ld h4'),P.qa('#calp .cal-ld')[0].textContent.includes('Sample month-only training')], ['Sometime this month',true]);
  c('a tentative date says so', P.qa('#calp .cal-row').filter(r=>/tentative retreat/.test(r.textContent)).map(r=>txt(r.querySelector('.cal-tbc'))), ['to be confirmed']);
  c('a holiday of one people only where the survey finds them (no survey: no Parol)', P.qa('#calp .cal-b').some(e=>/Parol/.test(e.title)), false);

  console.log('\n-- the chips hide and show a source, kept for the church --');
  P.q('#calp [data-cal-src="hs"]').click(); await sleep(30);
  c('the holidays hidden', [bars(P,'2026-12-31').some(t=>/New Year/.test(t)),P.q('#calp [data-cal-src="hs"]').classList.contains('off'),P.J('uChurch().calendar.hide')], [false,true,{hs:true}]);
  P.q('#calp [data-cal-src="hs"]').click(); await sleep(30);
  c('…and shown again', [bars(P,'2026-12-31').some(t=>/New Year/.test(t)),P.J('uChurch().calendar.hide')], [true,{}]);

  console.log('\n-- a day opens under the grid --');
  P.q('#calp [data-cal-day="2026-12-12"]').click(); await sleep(30);
  c('its panel: the day, what is on it, "+ Add on this day"', [P.txt('#cal-dayh'),P.qa('#cal-dayp .cal-row b').map(txt).includes('Sample youth rally'),P.txt('#cal-dayp [data-cal-addon]')], ['Sabbath, December 12, 2026',true,'+ Add on this day']);
  c('…what began earlier first (the world week of prayer from the 6th), then the rally', P.qa('#cal-dayp .cal-row b').map(txt), ['Sample world week of prayer','Sample youth rally']);
  P.qa('#cal-dayp .cal-row').find(r=>/youth rally/.test(r.textContent)).click(); await sleep(30);
  c('an item\'s sheet: its source, its days, its place, its page, "Add to our events"', [P.q('#cal-sheet').hasAttribute('open'),P.txt('#cal-st'),P.txt('#cal-sheet .cal-shsrc'),/December 12 – .*December 13, 2026/.test(P.txt('#cal-sheet .cal-shwhen')),P.txt('#cal-sheet .cal-shw'),P.q('#cal-sheet .cal-link').getAttribute('href'),P.txt('#cal-sheet [data-cal-copy]')],
    [true,'Sample youth rally','Conference and union',true,'Sample camp','https://example.org/rally','Add to our events']);
  P.q('#cal-sheet [data-cal-copy]').click(); await sleep(30);
  c('…which opens the form with it filled in', [P.txt('#cal-st'),P.q('#cal-sheet [name="t"]').value,P.q('#cal-sheet [name="d"]').value,P.q('#cal-sheet [name="e"]').value,P.q('#cal-sheet [name="w"]').value], ['Add an event','Sample youth rally','2026-12-12','2026-12-13','Sample camp']);
  P.q('#cal-sheet [data-cal-cancel]').click(); await sleep(20);
  c('Cancel closes it, nothing kept', [P.q('#cal-sheet').hasAttribute('open'),P.J('(uChurch().calendar||{}).events||[]').length], [false,0]);

  console.log('\n-- his own events: add, repeat, edit, delete --');
  P.q('#calp [data-cal-add]').click(); await sleep(30);
  const f=()=>P.q('#cal-sheet form');
  c('the form: the day that is open, all day, the privacy line', [P.q('#cal-sheet [name="d"]').value,P.q('#cal-sheet [name="all"]').checked,P.q('#cal-sheet .cal-times').hidden,P.txt('#cal-sheet .cal-fp')], ['2026-12-12',true,true,'A shared calendar can be seen by anyone with its link: keep members’ names and addresses out of it.']);
  f().dispatchEvent(new P.w.Event('submit',{cancelable:true})); await sleep(20);
  c('no title: it says so', P.txt('#cal-sheet .cal-fst'), 'Give the event a title.');
  const set=(n,v)=>{ const e=P.q(`#cal-sheet [name="${n}"]`); if(e.type==='checkbox') e.checked=v; else e.value=v; e.dispatchEvent(new P.w.Event('change')); };
  set('t','Sample choir practice'); set('d','2026-12-10'); set('all',false); set('tm','18:30'); set('et','18:00');
  c('…the times shown once "All day" is off', P.q('#cal-sheet .cal-times').hidden, false);
  f().dispatchEvent(new P.w.Event('submit',{cancelable:true})); await sleep(20);
  // v10.88.7 (stale, not a regression): the form now says what to do about an evening that runs past midnight
  c('it ends before it starts: it says so', P.txt('#cal-sheet .cal-fst'), 'The end time comes after the start. If it runs past midnight, put the next day as the end date.');
  set('et','20:00'); set('w','Fellowship hall'); set('r','w');
  c('…"Until" shown once it repeats; the month\'s choice names its week', [P.q('#cal-sheet .cal-until').hidden,txt(P.q('#cal-sheet [name="r"] option[value="m"]'))], [false,'Every month on the second Thursday']);
  set('u','2027-01-07');
  f().dispatchEvent(new P.w.Event('submit',{cancelable:true})); await sleep(30);
  const ev=P.J('uChurch().calendar.events');
  c('saved on the device', [ev.length,ev[0].t,ev[0].d,ev[0].tm,ev[0].et,ev[0].w,ev[0].r,ev[0].u,/^[a-z0-9]{8}$/.test(ev[0].id)], [1,'Sample choir practice','2026-12-10','18:30','20:00','Fellowship hall','w','2027-01-07',true]);
  c('the sheet closed, "Saved.", the day open', [P.q('#cal-sheet').hasAttribute('open'),P.txt('#cal-stat'),P.txt('#cal-dayh')], [false,'Saved.','Thursday, December 10, 2026']);
  c('every Thursday through 7 January', ['2026-12-10','2026-12-17','2026-12-24','2026-12-31','2027-01-07','2027-01-14'].map(d=>P.J(`calItems('${d}','${d}').some(i=>i.src==='own')`)), [true,true,true,true,true,false]);
  c('…with its time on the bar', bars(P,'2026-12-17'), ['6:30 pm Sample choir practice']);
  P.qa('#calp .cal-list .cal-row').find(r=>/choir/.test(r.textContent)).click(); await sleep(30);
  // v10.88.7 (stale, not a regression): a repeating event has "Not on this day" beside it, so Delete says it takes every one
  c('its sheet: when, how it repeats, Edit and Delete', [/6:30 pm – 8:00 pm/.test(P.txt('#cal-sheet .cal-shwhen')),/Every week until Thursday, January 7, 2027/.test(P.txt('#cal-sheet .cal-shwhen')),P.txt('#cal-sheet [data-cal-edit]'),P.txt('#cal-sheet [data-cal-del]')], [true,true,'Edit','Delete every one']);
  P.q('#cal-sheet [data-cal-edit]').click(); await sleep(30);
  set('t','Sample choir rehearsal'); f().dispatchEvent(new P.w.Event('submit',{cancelable:true})); await sleep(30);
  c('Edit changes the same event', [P.J('uChurch().calendar.events.length'),P.J('uChurch().calendar.events[0].t')], [1,'Sample choir rehearsal']);
  P.qa('#calp .cal-list .cal-row').find(r=>/choir/.test(r.textContent)).click(); await sleep(30);
  P.q('#cal-sheet [data-cal-del]').click(); await sleep(20);
  c('Delete asks for a second tap', [P.txt('#cal-sheet [data-cal-del]'),P.J('uChurch().calendar.events.length')], ['Tap again to delete',1]);
  P.q('#cal-sheet [data-cal-del]').click(); await sleep(30);
  c('…then it is gone', [P.J('uChurch().calendar.events.length'),P.q('#cal-sheet').hasAttribute('open'),P.txt('#cal-stat')], [0,false,'Deleted.']);

  console.log('\n-- repeats, worked out on the device --');
  const occ=(e,a,b)=>P.J(`calOcc(${JSON.stringify(e)},'${a}','${b}')`);
  c('every month on the second Thursday', occ({id:'aaaaaaaa',t:'x',d:'2026-12-10',r:'m'},'2026-12-01','2027-03-31'), ['2026-12-10','2027-01-14','2027-02-11','2027-03-11']);
  c('a fifth Sabbath repeats as the last one', occ({id:'aaaaaaaa',t:'x',d:'2027-01-30',r:'m'},'2027-01-01','2027-04-30'), ['2027-01-30','2027-02-27','2027-03-27','2027-04-24']);
  c('every year, until a day', occ({id:'aaaaaaaa',t:'x',d:'2026-03-14',r:'y',u:'2028-12-31'},'2026-01-01','2030-12-31'), ['2026-03-14','2027-03-14','2028-03-14']);
  c('a two-day event that began the day before is still on', P.J(`calItems('2026-12-13','2026-12-13').map(i=>i.t)`).includes('Sample youth rally'), true);

  console.log('\n-- the Planner and proposals --');
  P.E(`uChurch().plan={...PLAN_DEMO,church:'Sample church',date:'2027-03-06'}; delete uChurch().plan.demo; uPersist();
    buySave({id:'buy-samp01',cat:'sound',name:{en:'Sample sound system'},dates:{board:'2027-01-05',business:'2027-01-17'}});
    cnStore().cards['sample-idea']={title:{en:'Sample health fair',es:'Feria de salud de muestra'},day:'2027-01-24',kind:'event'}; uPersist();`);
  const it=(a,b)=>P.J(`calItems('${a}','${b}').filter(i=>i.src==='plan'||i.src==='prop').map(i=>[i.d,i.t])`);
  c('opening night and each night after it', it('2027-03-06','2027-03-10'), [['2027-03-06','Opening night: Evangelism meetings'],['2027-03-07','Evangelism meetings: night 2'],['2027-03-08','Evangelism meetings: night 3'],['2027-03-09','Evangelism meetings: night 4'],['2027-03-10','Evangelism meetings: night 5']]);
  c('…and the day each phase begins, before opening night', P.J(`calPlanItems().filter(i=>i.kind==='phase').every(i=>i.d<'2027-03-06')&&calPlanItems().some(i=>i.kind==='phase')`), true);
  c('a purchase\'s board and business meetings; a connection card\'s event', it('2027-01-01','2027-01-31').filter(x=>!/^Begins:/.test(x[1])), [['2027-01-05','Church board: Sample sound system'],['2027-01-17','Business meeting: Sample sound system'],['2027-01-24','Sample health fair']]);
  P.E("uChurch().plan.demo=true; uPersist();");
  c('a demo plan is not his: not on the calendar', P.J(`calPlanItems().length`), 0);
  P.E("delete uChurch().plan.demo; uPersist();");

  console.log('\n-- the year --');
  P.q('#calp [data-cal-view="year"]').click(); await sleep(40);
  c('twelve small months of 2026', [P.txt('#cal-h'),P.qa('#calp .cal-ym').length,txt(P.q('#calp .cal-ym b'))], ['2026',12,'January']);
  c('dots where something is on (a colour for each source)', P.qa('#calp .cal-ym')[11].querySelectorAll('.cal-dots i').length>5, true);
  P.q('#calp [data-cal-step="1"]').click(); await sleep(30);
  c('› goes to 2027', P.txt('#cal-h'), '2027');
  P.qa('#calp .cal-ym')[2].click(); await sleep(30);
  c('a month opens it', [P.txt('#cal-h'),P.q('#calp [data-cal-view="month"]').getAttribute('aria-pressed')], ['March 2027','true']);
  c('…with the meetings in it', bars(P,'2027-03-06'), ['Opening night: Evangelism meetings']);
  P.q('#calp [data-cal-today]').click(); await sleep(30);
  c('Today comes back, with today open', [P.txt('#cal-h'),P.txt('#cal-dayh')], ['December 2026','Monday, December 7, 2026']);

  console.log('\n-- the PDFs --');
  /* jsPDF stood in the way connect-client does: each document's save kept, never written */
  const saved=[];
  P.w.jspdf={jsPDF:function(opt){ const d=new jsPDF(opt); d.save=n=>{ saved.push({n,pages:d.getNumberOfPages(),text:Buffer.from(d.output('arraybuffer')).toString('latin1')}); return d; }; return d; }};
  P.q('#calp [data-cal-pdf]').click(); await until(()=>saved.length,4000);
  const M=saved[0]||{};
  c('the month: Letter landscape, named for the church and the month', [M.n,/\/MediaBox \[0 0 792\.?0* 612\.?0*\]/.test(M.text)], ['Bucks-County-SDA-calendar-2026-12.pdf',true]);
  c('…its words: the month, the church, the Sabbath, an item, the foot', ['December 2026','Bucks County SDA','Sab','Sample youth rally','terrain.church','Page 1'].map(w=>M.text.includes(w)), [true,true,true,true,true,true]);
  c('…"The whole month" after it (a month-only item is there)', [M.pages,M.text.includes('The whole month'),M.text.includes('Sometime this month: Sample month-only training')], [2,true,true]);
  /* v10.81.0, after looking at the PDF as a picture: a title too long for two lines of its cell ends in "...", never cut mid-word as if whole */
  const fit=P.E(`(()=>{ const d=new window.jspdf.jsPDF({unit:'pt',format:'letter'}); d.setFont('helvetica','normal'); d.setFontSize(7);
    const long='Thirteenth Sabbath Offering: Trans-European Division and the Sample words after it', f=calPdfFit(d,long,100);
    return [calPdfFit(d,'Sample food drive',100), f.endsWith('...'), d.getTextWidth(f)<=100, /[:\s]\.\.\.$/.test(f)]; })()`);
  c('…a line that fits is left alone; one that does not ends in "...", inside its width, never after a colon or a space', fit, ['Sample food drive',true,true,false]);
  P.q('#calp [data-cal-view="year"]').click(); await sleep(30);
  P.q('#calp [data-cal-pdf]').click(); await until(()=>saved.length>1,4000);
  const Y=saved[1]||{};
  c('the year: Letter portrait, the twelve months, then the year month by month', [Y.n,/\/MediaBox \[0 0 612\.?0* 792\.?0*\]/.test(Y.text),Y.pages>=2,['January','December','The year, month by month'].every(w=>Y.text.includes(w))], ['Bucks-County-SDA-calendar-2026.pdf',true,true,true]);
  P.q('#calp [data-cal-view="month"]').click(); await sleep(20);

  console.log('\n-- sharing with the church --');
  P.E(`(()=>{ const C=calStore(); C.events=[{id:'smpl0001',t:'Sample prayer meeting',d:'2026-12-09',tm:'19:00',r:'w'},{id:'smpl0002',t:'Sample potluck',d:'2026-12-19',w:'Sample hall'}]; calStoreSet(C); })()`);
  P.q('#calp [data-cal-share]').click(); await sleep(30);
  // v10.99.0 (stale, not a regression): each tick has a pill saying who sees it (read apart), and Community events is new, off at first
  c('the sheet: what it is, what goes in (his events always), "Make the link"', [P.txt('#cal-st'),/A page for your members’ phones/.test(P.txt('#cal-sheet .cal-shb p')),P.qa('#cal-sheet .cal-tick').map(l=>txt(l.querySelector('span'))),P.qa('#cal-sheet [data-cal-inc]').map(e=>e.checked),P.txt('#cal-sheet [data-cal-make]')],
    ['Share with your church',true,['Our events (always)','Holidays and seasons','Conference and union','NAD and world church','The evangelism or revival meetings (only the meetings)','The business meetings (only those)','Community events'],[false,true,false,true,true,false],'Make the link']);
  c('nothing sent before he asks', S.calls.length, 0);
  P.q('#cal-sheet [data-cal-make]').click(); await until(()=>S.calls.length&&P.q('#cal-sheet .cal-cprow'),4000); await sleep(30);
  const mk=S.calls[0]||{}, evs=(mk.body&&mk.body.cal.events)||[];
  c('one create, with this device\'s registration', [S.calls.length,mk.method,mk.body.op,mk.body.id,typeof mk.headers['x-terrain-reg']], [1,'POST','put',undefined,'string']);
  c('…the church\'s name, its language, its time zone', [mk.body.cal.name,mk.body.cal.lang,typeof mk.body.cal.tz], ['Bucks County SDA','en','string']);
  c('…his events with their repeats', evs.filter(e=>e.s==='own'), [{u:'o-smpl0001',t:'Sample prayer meeting',d:'2026-12-09',s:'own',tm:'19:00',r:'w'},{u:'o-smpl0002',t:'Sample potluck',d:'2026-12-19',s:'own',w:'Sample hall'}]);
  c('…the conference\'s, not the holidays\' or the NAD\'s (not ticked)', [evs.some(e=>e.t==='Sample youth rally'&&e.e==='2026-12-13'),evs.some(e=>e.s==='hs'),evs.some(e=>e.s==='nad')], [true,false,false]);
  c('…the meetings\' nights only, the business meeting only', [evs.filter(e=>e.s==='plan').length,evs.filter(e=>e.s==='plan').every(e=>/night|Opening/.test(e.t)),evs.filter(e=>e.s==='prop').map(e=>e.t)], [15,true,['Business meeting: Sample sound system']]);
  c('…a tentative date says so in its notes', evs.find(e=>/tentative retreat/.test(e.t)).n, 'to be confirmed');
  // v10.99.0 (stale, not a regression): v 1 marks what the community page may show (the meetings' nights; his events marked Everyone)
  c('…no member\'s name: the events are only what the calendar holds', evs.every(e=>Object.keys(e).every(k=>['u','t','d','e','tm','et','w','n','r','u2','s','v'].includes(k))), true);
  // v10.99.0 (stale, not a regression): what went in now says whether the community's events go too (off at first)
  c('kept on the device: the link, its key, what went in', P.J('(({id,key,inc})=>({id,key,inc}))(uChurch().calendar.share)'), {id:ID,key:KEY,inc:{hs:false,conf:true,nad:false,plan:true,biz:true,town:false}});
  c('the phone link, and Copy', [P.q('#cal-sheet .cal-cprow input').value,P.txt('#cal-sheet .cal-cprow button')], ['https://terrain.church/#cal='+ID,'Copy']);
  const A=P.qa('#cal-sheet .cal-addcal a');
  c('Google, Apple, Outlook.com, Outlook at work', A.map(a=>[txt(a),a.getAttribute('href')]), [
    ['Google Calendar','https://calendar.google.com/calendar/render?cid='+encodeURIComponent('webcal://terrain.church/.netlify/functions/calendar?id='+ID+'&f=ics')],
    ['Apple Calendar','webcal://terrain.church/.netlify/functions/calendar?id='+ID+'&f=ics'],
    ['Outlook.com','https://outlook.live.com/calendar/0/addfromweb?url='+encodeURIComponent('https://terrain.church/.netlify/functions/calendar?id='+ID+'&f=ics')+'&name=Bucks%20County%20SDA'],
    ['Outlook (work or school)','https://outlook.office.com/calendar/0/addfromweb?url='+encodeURIComponent('https://terrain.church/.netlify/functions/calendar?id='+ID+'&f=ics')+'&name=Bucks%20County%20SDA']]);
  c('…"Copy the calendar address", and how often Google looks', [P.txt('#cal-sheet .cal-addcal [data-cal-cp]'),/Google checks for changes a few times a day/.test(P.txt('#cal-sheet .cal-shb'))], ['Copy the calendar address',true]);
  c('"Updated" and the time', /^Updated /.test(P.txt('#cal-sheet .cal-shst')), true);
  c('a new link is not made again on the next change', S.calls.filter(x=>x.body&&x.body.op==='put'&&!x.body.id).length, 1);
  P.q('#cal-sheet [data-cal-x]').click(); await sleep(20);
  P.E(`(()=>{ const C=calStore(); C.events.push({id:'smpl0003',t:'Sample baptism',d:'2026-12-26'}); calStoreSet(C); })()`);
  await until(()=>S.calls.length>1,3000); await sleep(30);
  const up=S.calls[1]||{body:{}};
  c('a change is sent by itself a moment later: the same calendar, its key, no registration needed', [up.body.op,up.body.id,up.body.key,up.headers['x-terrain-reg'],up.body.cal&&up.body.cal.events.some(e=>e.t==='Sample baptism')], ['put',ID,KEY,undefined,true]);
  await sleep(150);
  c('…and nothing more while nothing changes', S.calls.length, 2);
  P.q('#calp [data-cal-src="nad"]').click(); await sleep(150);
  c('hiding a chip changes only what he sees, not what is shared', S.calls.length, 2);
  P.q('#calp [data-cal-src="nad"]').click(); await sleep(20);
  P.q('#calp [data-cal-share]').click(); await sleep(30);
  P.q('#cal-sheet [data-cal-inc="hs"]').click(); await until(()=>S.calls.length>2,3000); await sleep(30);
  c('ticking the holidays sends them', [S.calls.length,S.calls[2].body.cal.events.some(e=>e.s==='hs'&&/New Year/.test(e.t)),P.J('uChurch().calendar.share.inc.hs')], [3,true,true]);
  P.q('#cal-sheet [data-cal-stop]').click(); await sleep(20);
  c('Stop sharing asks for a second tap', [P.txt('#cal-sheet [data-cal-stop]'),S.calls.length], ['Tap again: the link stops working',3]);
  P.q('#cal-sheet [data-cal-stop]').click(); await until(()=>S.calls.length>3,3000); await sleep(30);
  c('…then the server forgets it and so does the device', [S.calls[3].body,P.J('!!uChurch().calendar.share'),P.txt('#cal-sheet .cal-shst'),!!P.q('#cal-sheet [data-cal-make]')], [{op:'delete',id:ID,key:KEY},false,'Not shared now: the link no longer works.',true]);
  c('no page errors', P.errs, []);

  console.log('\n-- a calendar the server no longer has --');
  const G=await opened({srv:{gone:true}});
  G.P.E(`(()=>{ const C=calStore(); C.events=[{id:'smpl0001',t:'Sample prayer meeting',d:'2026-12-09'}]; C.share={id:'${ID}',key:'${KEY}',at:1,sig:'old',inc:{hs:false,conf:false,nad:false,plan:false,biz:false}}; calStoreSet(C,{quiet:true}); })()`);
  G.P.E("openTool('calendar')"); await until(()=>G.S.calls.length,4000); await sleep(40);
  c('opening the tool sends what changed; the server says it is gone: the device forgets the link', [G.S.calls[0].body.id,G.P.J('!!uChurch().calendar.share')], [ID,false]);
  c('no page errors', G.P.errs, []);

  console.log('\n-- the full version --');
  const F=page({tier:'free'}); await ready(F); F.E('showHub()'); await sleep(30);
  c('the tile says "Full version"', txt(F.q('#hubcal .tlock')), 'Full version');
  F.q('#hubcal').click(); await sleep(40);
  c('…and the tool shows its lock, not the calendar', [F.q('#locked')&&!F.q('#locked').hidden,F.q('#calp').hidden,F.w.__fetched.filter(u=>/seasons|conferences/.test(u)).length], [true,true,0]);
  c('no page errors', F.errs, []);

  console.log('\n-- in Spanish --');
  const E=(await opened({lang:'es'})).P; E.E('showHub()'); await sleep(30);
  c('the tile', [txt(E.q('#hubcal b')),txt(E.q('#hubcal .td')),txt(E.q('#hubcal .tgo'))], ['Calendario de la iglesia','El año de su iglesia en un solo lugar: fiestas, la asociación, sus planes.','Abrir el calendario']);
  E.q('#hubcal').click(); await sleep(60);
  c('the tool: its name, the month, the Sabbath', [E.txt('#toolname'),E.txt('#cal-h'),E.qa('#calp .cal-wd').map(txt).pop(),E.txt('#calp [data-cal-add]'),E.txt('#calp [data-cal-share]')], ['Calendario de la iglesia','diciembre 2026','Sáb','+ Añadir un evento','Compartir con su iglesia']);
  E.q('#calp [data-cal-day="2026-12-12"]').click(); await sleep(20);
  // v10.88.7 (stale, not a regression): a heading starts with a capital
  c('…a day in Spanish', E.txt('#cal-dayh'), 'Sábado 12 de diciembre de 2026');
  c('no page errors', E.errs, []);

  console.log('\n-- the members\' page (#cal=) --');
  const mpage=(hash,o)=>{ o=o||{}; const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
    const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://terrain.church/'+hash,pretendToBeVisual:true,virtualConsole:vc,
      beforeParse(w){ w.scrollTo=()=>{}; w.__fetched=[];
        if(o.lang) w.localStorage.setItem('terrain-lang',o.lang);
        w.fetch=async(u)=>{ u=String(u); w.__fetched.push(u);
          if(u==='/.netlify/functions/calendar?id='+ID){ if(o.gone) return {ok:false,status:404,json:async()=>({ok:false,code:'no-cal'})};
            return {ok:true,status:200,json:async()=>({ok:true,id:ID,name:'Sample Church',lang:o.calLang||'en',tz:'America/New_York',at:Date.UTC(2026,11,7,15),events:[
              {u:'o-a',t:'Sample prayer meeting',d:'2026-11-04',tm:'19:00',r:'w',s:'own'},{u:'o-b',t:'Sample potluck',d:'2026-12-19',w:'Sample hall',s:'own'},
              {u:'hs-old',t:'Sample long ago',d:'2025-01-01',s:'hs'},{u:'cf-x',t:'Sample youth rally',d:'2026-12-12',e:'2026-12-13',s:'conf'},...(o.extra||[])]})}; }
          return new Promise(()=>{}); }; }});
    const w=dom.window; return {w,errs,E:s=>w.eval(s),q:s=>w.document.querySelector(s),qa:s=>[...w.document.querySelectorAll(s)],txt:s=>txt(w.document.querySelector(s))}; };
  const M1=mpage('#cal='+ID); await until(()=>M1.q('#calm .calm-list li'),6000); M1.E("CAL.now='2026-12-07'"); M1.E('calBoot()'); await until(()=>M1.q('#calm .calm-list li'),6000); await sleep(30);
  c('it covers the page: no gate, no main menu, no registration', [M1.q('#calm').hidden,M1.q('#hub').hidden,(M1.q('#gate')||{hidden:true}).hidden,M1.E('memberLink()')], [false,true,true,true]);
  c('the church\'s name, "Church calendar", when it was updated', [M1.txt('#calm h1'),M1.txt('#calm .calm-kick'),M1.txt('#calm .calm-upd')], ['Sample Church','Church calendar','Updated December 7, 2026']);
  c('Add to my calendar: four ways and the address', [M1.qa('#calm .calm-btns a').map(txt),M1.q('#calm .calm-cp input').value], [['Google Calendar','Apple Calendar','Outlook.com','Outlook (work or school)'],'https://terrain.church/.netlify/functions/calendar?id='+ID+'&f=ics']);
  const L1=M1.qa('#calm .calm-list li').map(li=>txt(li.querySelector('b')));
  // v10.88.7 (stale, not a regression): what comes every week is said once, over the months (v88-7-calendar-solid reads it)
  c('what is coming, month by month, repeats unfolded, nothing past', [M1.qa('#calm .calm-list h3').map(txt).slice(0,2),L1.slice(0,6),L1.includes('Sample long ago')], [['December 2026'],['Sample prayer meeting','Sample youth rally','Sample potluck'],false]);
  c('…a place and a time where they have them', [M1.qa('#calm .calm-list li')[0].textContent.includes('7:00 pm'),M1.qa('#calm .calm-list li').find(li=>/potluck/.test(li.textContent)).textContent.includes('Sample hall')], [true,true]);
  c('"Made with Terrain"', M1.txt('#calm .calm-foot'), 'Made with Terrain · terrain.church');
  c('nothing kept on the phone', Object.keys(M1.w.localStorage).filter(k=>!/^terrain-lang$/.test(k)).filter(k=>/cal/i.test(k)), []);
  c('no page errors', M1.errs, []);
  const M2=mpage('#cal='+ID,{gone:true}); await until(()=>/no longer/.test(M2.txt('#calm')||''),6000);
  c('a calendar no longer shared says so', M2.txt('#calm .calm-msg'), 'This calendar is no longer shared.');
  const M3=mpage('#cal=nope'); await until(()=>M3.q('#calm .calm-msg'),6000);
  c('a broken link says so, and asks for nothing', [M3.txt('#calm .calm-msg'),M3.w.__fetched.filter(u=>/calendar/.test(u))], ['This link is not complete. Ask your church for it again.',[]]);
  const M4=mpage('#cal='+ID,{calLang:'es'}); await until(()=>M4.q('#calm .calm-list li'),6000);
  c('in the calendar\'s own language when the phone chose none', [M4.txt('#calm .calm-kick'),M4.txt('#calm .calm-add h2')], ['Calendario de la iglesia','Añadir a mi calendario']);
  const M5=mpage('#cal='+ID+'~en',{calLang:'es'}); await until(()=>M5.q('#calm .calm-list li'),6000);
  c('…the link\'s ~en wins', M5.txt('#calm .calm-kick'), 'Church calendar');
  /* v10.81.0, after the preview: an event under way is listed under this month (not under the month it began), and a web address in the
     notes is a link that opens apart, never markup */
  const M6=mpage('#cal='+ID,{extra:[{u:'cf-w',t:'Sample week of prayer',d:'2026-11-28',e:'2026-12-09',s:'conf'},
    {u:'o-n',t:'Sample concert',d:'2027-01-10',n:'Bring a friend\nhttps://example.org/sample-concert\njavascript:alert(1)\n<b>Sample</b>',s:'own'}]});
  await until(()=>M6.q('#calm .calm-list li'),6000);
  /* v10.86.0: this page read the device's own day, so on 10 Dec 2026 the sample week of prayer (to 9 Dec) had passed: it is told the
     check's day first, as M1 is (a date-dependent check, not a change of rule) */
  M6.E("CAL.now='2026-12-07'"); M6.E('calBoot()'); await until(()=>M6.q('#calm .calm-list li'),6000); await sleep(30);
  const M6h=M6.qa('#calm .calm-list h3').map(txt), M6first=M6.q('#calm .calm-list[aria-labelledby="calm-lh"] ul li');
  // v10.88.7 (stale, not a regression): the list under "Coming up", not the weekly one over it
  c('an event under way sits under this month, first', [M6h[0],M6h.includes('November 2026'),txt(M6first.querySelector('b'))], ['December 2026',false,'Sample week of prayer']);
  const nl=M6.qa('#calm .calm-n a'), nn=M6.q('#calm .calm-n');
  c('a web address in the notes is "Open its page", opened apart; the rest stays words', [nl.length,nl[0]&&txt(nl[0]),nl[0]&&nl[0].getAttribute('href'),nl[0]&&nl[0].getAttribute('rel'),nl[0]&&nl[0].getAttribute('target'),
    nn.textContent.includes('Bring a friend'),nn.textContent.includes('javascript:alert(1)'),nn.querySelector('b')===null,nn.textContent.includes('<b>Sample</b>')],
    [1,'Open its page ↗','https://example.org/sample-concert','noopener noreferrer','_blank',true,true,true,true]);
  c('…and no page errors', M6.errs, []);

  console.log('\n-- privacy --');
  const pv=fs.readFileSync(path.join(ROOT,'privacy.html'),'utf8');
  c('the privacy page names the shared calendar', /shared church calendar/i.test(pv), true);
}); T.done(); })();
