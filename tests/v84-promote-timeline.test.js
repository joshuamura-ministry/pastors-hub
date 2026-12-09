// v10.84.0 · Promote's dated list: counted back from the day, fitted to the time left, and nothing posted, emailed or texted between
// Friday sunset and Saturday sunset (NOAA's sunset, at the church's point); a Sabbath announcement in church is worship, so it stays. Steps
// that no longer fit drop quietly. The pastor (8 Dec 2026): "I love the button promote I think that's vital important to this app".
// Written failing-first on v10.82.0 (no pmPlan there). The date is set (PRM.now), never today's; the church's point is Philadelphia's,
// and the clock is the Eastern time zone's, so the run means the same on any machine.
process.env.TZ='America/New_York';
const {pmPage,fill,EV,sleep,until,checker}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const PHL='[39.95,-75.17]';

(async()=>{
const P=await pmPage({});
const plan=(o,now)=>{ P.E(`PRM.now=${JSON.stringify(now)}`);
  return P.J(`(()=>{ const ev=Object.assign(pmBlank(null),${JSON.stringify(o)},{ll:${PHL}}), G=pmGeo(ev), p=pmPlan(ev);
    return {state:p.state,days:p.days,rows:p.rows.map(r=>({id:r.id,key:r.key,day:r.day,iso:r.t.toISOString(),wd:r.t.getDay(),timed:r.timed,now:r.now,moved:r.moved,fb:!!r.fb,church:!!r.church,
      sab:pmInSab(r.t,G),when:pmRowWhen(r)}))}; })()`); };
const EV1={t:'Finding Peace',d:'2027-01-24',tm:'18:30',et:'20:00'};

console.log('\n-- the sun at the church: NOAA’s equations (Philadelphia, within 3 minutes) --');
await T.sec(async()=>{
  const ss=ymd=>P.J(`pmSunset('${ymd}',{lat:39.95,lon:-75.17}).getTime()`);
  const near=(t,iso)=>Math.abs(t-Date.parse(iso))<=3*60e3;
  c('21 June 2026: about 8:32 pm EDT', near(ss('2026-06-21'),'2026-06-22T00:32:00Z'), true);
  c('5 December 2026: about 4:35 pm EST', near(ss('2026-12-05'),'2026-12-05T21:35:00Z'), true);
  c('22 January 2027: about 5:10 pm EST', near(ss('2027-01-22'),'2027-01-22T22:10:00Z'), true);
  c('Friday evening after sunset is the Sabbath; the afternoon before is not', P.J(`[pmInSab(new Date('2027-01-22T17:30:00'),{lat:39.95,lon:-75.17}),pmInSab(new Date('2027-01-22T16:30:00'),{lat:39.95,lon:-75.17})]`), [true,false]);
  c('Saturday before sunset is; after sunset is not', P.J(`[pmInSab(new Date('2027-01-23T16:00:00'),{lat:39.95,lon:-75.17}),pmInSab(new Date('2027-01-23T18:00:00'),{lat:39.95,lon:-75.17})]`), [true,false]);
});

console.log('\n-- seven weeks out: the whole list, in order, none of it on the Sabbath --');
let R;
await T.sec(async()=>{
  R=plan(EV1,'2026-12-08T10:00:00');
  c('47 days to go', [R.state,R.days], ['on',47]);
  c('every step there is, from the yard signs to “starting now”', [R.rows[0].id,R.rows[R.rows.length-1].id,R.rows.length>=24], ['signs','now',true]);
  c('in date order', R.rows.every((r,i)=>!i||Date.parse(R.rows[i-1].iso)<=Date.parse(r.iso)), true);
  c('no post, email or text between Friday sunset and Saturday sunset', R.rows.filter(r=>r.timed&&r.sab).map(r=>r.id), []);
  c('no day’s work on a Saturday but the Sabbath announcement in church', R.rows.filter(r=>!r.timed&&r.wd===6&&!r.church).map(r=>r.id), []);
  c('the Sabbaths before it: announced in church and on the livestream (three)', R.rows.filter(r=>r.church).map(r=>[r.day,r.wd]), [['2027-01-09',6],['2027-01-16',6],['2027-01-23',6]]);
  const tom=R.rows.find(r=>r.id==='fbtom');
  c('“Facebook: tomorrow” would fall on the Sabbath morning: it goes up after sunset instead', [tom.day,tom.moved,/^Sat, Jan 23 · after sunset \(about 5:\d\d pm\)$/.test(tom.when)], ['2027-01-23','after',true]);
  c('…about half an hour after the sun sets', P.J(`Math.round((Date.parse(${JSON.stringify(tom.iso)})-pmSunset('2027-01-23',{lat:39.95,lon:-75.17}).getTime())/60e3)`)>=30, true);
  const po=R.rows.find(r=>r.id==='eddmpo');
  c('the post office trip is a weekday', [!!po,po&&po.wd>=1&&po.wd<=5], [true,true]);
  const doors=R.rows.filter(r=>r.id==='doors'), ord=R.rows.find(r=>r.id==='doorord');
  c('door to door: the last two Sundays, at least six days after the door hangers are ordered', [doors.map(r=>r.wd),doors.every(r=>r.day>=P.J(`calAdd('${ord.day}',6)`))], [[0,0],true]);
  c('a day’s work is said plainly: six weeks before', (r=>[r.day,r.when,r.timed])(R.rows.find(r=>r.id==='signs')), ['2026-12-13','Sun, Dec 13',false]);
  // seen in Chrome (8 Dec 2026): thirty days before 24 January is Christmas Day, and the list said to order the printing then
  c('the printing would fall on Christmas Day: it is ordered the day before', (r=>[r.day,r.when])(R.rows.find(r=>r.id==='print')), ['2026-12-24','Thu, Dec 24']);
  c('no day’s work on Christmas, New Year’s Day, the Fourth of July or Thanksgiving', R.rows.filter(r=>!r.timed&&P.J(`pmShut('${r.day}')`)).map(r=>r.id), []);
  c('…the four closed days, and the days beside them open', P.J(`['2026-12-25','2027-01-01','2027-07-04','2026-11-26','2027-11-25','2026-12-24','2026-11-19','2027-11-18'].map(pmShut)`), [true,true,true,true,true,false,false,false]);
});

console.log('\n-- ten days out: what no longer fits drops quietly; what is late but still fits says Now --');
await T.sec(async()=>{
  const S=plan(EV1,'2027-01-14T10:00:00'), ids=S.rows.map(r=>r.id);
  c('10 days to go', S.days, 10);
  c('the yard signs, the EDDM cards and their post office trip are gone', ['signs','signsup','eddm','eddmpo'].filter(x=>ids.includes(x)), []);
  c('the printing still fits: it is first, marked Now', [S.rows[0].now,S.rows.filter(r=>r.now).map(r=>r.id).includes('print'),S.rows[0].when], [true,true,'Now']);
  c('still nothing on the Sabbath', S.rows.filter(r=>r.timed&&r.sab).map(r=>r.id), []);
  c('two Sabbaths left to announce it', S.rows.filter(r=>r.church).map(r=>r.day), ['2027-01-16','2027-01-23']);
});

console.log('\n-- an event on the Sabbath itself --');
await T.sec(async()=>{
  const A=plan({t:'Saturday Night Concert',d:'2027-01-23',tm:'19:00',et:'20:30'},'2026-12-08T10:00:00');
  c('a Saturday-night event: “It’s today” goes up after sunset, and “starting now” at 6:55', [A.rows.find(r=>r.id==='today').moved,A.rows.find(r=>r.id==='now').when],
    ['after','Sat, Jan 23 · 6:55 pm']);
  c('…nothing timed inside the Sabbath', A.rows.filter(r=>r.timed&&r.sab).map(r=>r.id), []);
  c('…the calls, a week before, would fall on a Sabbath: they move to the Friday', (r=>[r.day,r.wd])(A.rows.find(r=>r.id==='calls')), ['2027-01-15',5]);
  const B=plan({t:'Sabbath Afternoon Vespers',d:'2027-01-23',tm:'15:00',et:'16:00'},'2026-12-08T10:00:00');
  c('a Sabbath-afternoon event: no “today” and no “starting now” post (they would fall on the Sabbath)', ['today','now'].filter(x=>B.rows.some(r=>r.id===x)), []);
  c('…“tomorrow” goes up on Friday morning, well before sunset', (r=>[r.moved,r.when,r.sab])(B.rows.find(r=>r.id==='fbtom')), ['','Fri, Jan 22 · 9:00 am',false]);
  c('…nothing timed inside the Sabbath', B.rows.filter(r=>r.timed&&r.sab).map(r=>r.id), []);
});

console.log('\n-- no date, a date past --');
await T.sec(async()=>{
  c('no date: no list', plan({t:'X',d:''},'2026-12-08T10:00:00'), {state:'none',days:null,rows:[]});
  c('the event has ended: no list', (r=>[r.state,r.rows.length])(plan(EV1,'2027-01-24T20:30:00')), ['past',0]);
  c('during the event: still on, nothing left to do but nothing broken', plan(EV1,'2027-01-24T19:00:00').state, 'on');
});

console.log('\n-- on the screen --');
await T.sec(async()=>{
  P.E(`PRM.now='2026-12-08T10:00:00'`);
  P.E('showHub()'); await sleep(30); P.q('#hubpro').click(); await until(()=>P.q('#pmp .pm-f'),4000);
  P.E(`pmCur().ll=${PHL}`);
  await fill(P,{t:EV1.t,d:EV1.d,tm:EV1.tm,et:EV1.et});
  await until(()=>P.q('#pm-tl .pm-tl li'),3000);
  c('“47 days to go”', P.txt('#pm-tl .pm-tlead'), '47 days to go. Here’s what still fits, in order.');
  c('one row a step, each with its tick', [P.qa('#pm-tl .pm-tl li').length===R.rows.length,P.qa('#pm-tl .pm-tl li input[data-pm-done]').length===R.rows.length], [true,true]);
  c('a row links to its pieces and words', [!!P.q('#pm-tl a[data-pm-goto="pm-pc-yard"]'),!!P.q('#pm-tl a[data-pm-goto="pm-sc-fbevent"]')], [true,true]);
  c('the Sabbath rows are marked as church', P.qa('#pm-tl li.pm-church').length, 3);
  const box=P.q('#pm-tl input[data-pm-done="signs"]'); box.checked=true; box.dispatchEvent(new P.w.Event('change',{bubbles:true})); await sleep(50);
  c('a ticked step folds into Done, and is kept', [P.txt('#pm-tl .pm-done summary'),!!P.q('#pm-tl .pm-done input[data-pm-done="signs"]'),P.J('uChurch().promote.events[0].done')], ['Done (1)',true,{signs:true}]);
  const back=P.q('#pm-tl .pm-done input[data-pm-done="signs"]'); back.checked=false; back.dispatchEvent(new P.w.Event('change',{bubbles:true})); await sleep(50);
  c('untick it and it comes back', [!!P.q('#pm-tl .pm-done'),P.J('pmCur().done')], [false,{}]);
  P.E(`PRM.now='2027-01-25T10:00:00'; pmDrawTL()`);
  c('past: one line', P.txt('#pm-tl'), 'This event has passed.');
  P.E(`PRM.now='2026-12-08T10:00:00'; pmDrawTL()`);
  P.E(`(()=>{ const ev=pmCur(); ev.d=''; pmDrawTL(); })()`);
  c('no date: it asks for one', P.txt('#pm-tl'), 'Add the date above, and the list fits itself to the time left.');
});

c('no page errors', P.errs, []);
T.done();
})();
