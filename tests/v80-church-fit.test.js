// v10.80.0 · What your church can do: every idea under a need checked against "Your church" with the proposal's own check (caseCheckWith:
// volunteers, leaders, hours, skills, languages, a room, a free time; never money): Fits now · One thing short (named) · Not yet (how many).
// Inside each lift the ideas that fit come first. Nothing marked until Your church is saved: a line and a button to it. The pastor
// (7 Dec 2026), asked whether Your church should come before the needs so each idea can say what the church can do: "this is a good way
// yes". Written failing-first on v10.79.0.
const {sleep,until,checker,page,ready,survey,openNeed}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const RANK={ok:0,almost:1,no:2};
const marks=(P,card)=>P.qa(`#ns-i-${card} .ns-lcol`).map(col=>[...col.querySelectorAll('.ns-row')].map(r=>{ const f=r.querySelector('.ns-fit'); return f?f.dataset.fit:''; }));
const sorted=cols=>cols.every(l=>l.every((k,i)=>!i||RANK[l[i-1]]<=RANK[k]));

(async()=>{ await T.sec(async()=>{
  console.log('\n-- Your church not filled in --');
  const P=page({needs:'file'}); await ready(P); survey(P); await sleep(300);
  const card=await openNeed(P,'snap',true); await until(()=>P.q(`#ns-i-${card} .ns-row`),8000);
  c('a line says what filling in Your church brings, with a button to it; no idea marked', [/each idea will say whether your church can take it on now/.test(P.txt(`#ns-i-${card} .ns-fitnudge`)),!!P.q(`#ns-i-${card} [data-ns-fitgo]`),P.qa(`#ns-i-${card} .ns-fit`).length], [true,true,0]);
  P.E('window.__went=0; window.__g0=uChurchGo; uChurchGo=function(){ window.__went++; };'); P.q(`#ns-i-${card} [data-ns-fitgo]`).click();
  c('…the button opens Your church', P.J('window.__went'), 1);
  P.E('uChurchGo=window.__g0');

  console.log('\n-- the demo church: the marks, fitting ideas first --');
  P.E('capFillDemo()'); await sleep(400);
  const m1=marks(P,card), all1=m1.flat();
  c('saving Your church marks the list already open (no reopening): every idea marked, the line now says what the marks mean', [all1.length>0&&all1.every(k=>k in RANK),/Marked from Your church/.test(P.txt(`#ns-i-${card} .ns-fitkey`)),!P.q(`#ns-i-${card} .ns-fitnudge`)], [true,true,true]);
  c('inside each lift: fits now, then one thing short, then not yet', sorted(m1), true);
  c('the demo church fits most of them now', all1.filter(k=>k==='ok').length>all1.length/2, true);

  console.log('\n-- a small church: one thing short, not yet --');
  P.E(`(()=>{ const c=capGet(); c.volunteers=6; c.leaders=1; c.hours=40; capSave(c); })()`); await sleep(300);
  const m2=marks(P,card), all2=m2.flat(), words=P.qa(`#ns-i-${card} .ns-fit`).map(e=>e.textContent);
  c('the marks follow the save; still in order', [all2.includes('ok'),all2.includes('almost'),all2.includes('no'),sorted(m2)], [true,true,true,true]);
  c('"One thing short" names it; "Not yet" counts them', [words.some(t=>/^One thing short: .+$/.test(t)),words.some(t=>/^Not yet: [2-9] things short$/.test(t))], [true,true]);
  const no=P.q(`#ns-i-${card} .ns-fit[data-fit="no"]`);
  c('…and a "Not yet" lists what is short when pointed at', no.title.split(' · ').length>=2, true);
  c('money is never one of them (it is stated on the proposal, v10.49.0)', P.qa(`#ns-i-${card} .ns-fit`).some(e=>/\$/.test(e.textContent+e.title)), false);
  c('a missing room is one thing, not two (no "free time" beside it)', P.qa(`#ns-i-${card} .ns-fit`).some(e=>/ for \d+/.test(e.title+e.textContent)&&/a free time/.test(e.title+e.textContent)), false);
  const rooms=P.qa(`#ns-i-${card} .ns-fit`).map(e=>e.textContent+' | '+e.title).filter(t=>/ for \d+/.test(t));
  c('a missing room names the place (a van or a parking lot is not "a room"): one place by name, several "a place for N" with each named in full', [rooms.length>0,rooms.every(t=>!/a room for/.test(t)),rooms.every(t=>/(the [a-z ]+|a place) for \d+/.test(t)),rooms.every(t=>!/(church van|sound and projection) for/.test(t)),rooms.filter(t=>/a place for \d+/.test(t)).every(t=>/a place for \d+: the /.test(t))], [true,true,true,true,true]);

  console.log('\n-- the idea sheet --');
  const okRow=P.q(`#ns-i-${card} .ns-fit[data-fit="ok"]`).closest('.ns-row'); okRow.click(); await until(()=>P.q('#ns-sheet[open] .ns-fitline'),4000);
  c('a fitting idea\'s sheet says the church has what it needs', [P.q('#ns-sheet .ns-fitline').dataset.fit,P.txt('#ns-sheet .ns-fitline')], ['ok','Your church Has the people, the room and the time for this today.']);
  P.E('nsSheetClose()'); await sleep(50);
  const noRow=P.q(`#ns-i-${card} .ns-fit[data-fit="no"]`).closest('.ns-row'); noRow.click(); await until(()=>P.q('#ns-sheet[open] .ns-fitline[data-fit="no"]'),4000);
  c('a "not yet" idea\'s sheet names everything short', /^Your church Not yet\. Short: .+ · .+\.$/.test(P.txt('#ns-sheet .ns-fitline')), true);
  console.log('\n-- the Proposal card --');
  P.q('#ns-sheet [data-ns-propose]').click();
  await until(()=>P.E('TOOL')==='case'&&P.q('#cs-prop .ns-fitline'),6000);
  c('"Create a proposal" carries the same line onto the Proposal card', [P.q('#cs-prop .ns-fitline').dataset.fit,/^Your church Not yet\. Short: /.test(P.txt('#cs-prop .ns-fitline'))], ['no',true]);
  c('no page errors', P.errs, []);

  console.log('\n-- Spanish --');
  const S=page({needs:'file',lang:'es'}); await ready(S); survey(S); await sleep(300);
  const sc=await openNeed(S,'snap',true); await until(()=>S.q(`#ns-i-${sc} .ns-row`),8000);
  c('the line and its button in Spanish', [/cada idea dirá si su iglesia puede emprenderla ya/.test(S.txt(`#ns-i-${sc} .ns-fitnudge`)),S.txt(`#ns-i-${sc} [data-ns-fitgo]`)], [true,'Llenar Su iglesia']);
  S.E('capFillDemo()'); await sleep(400);
  S.E(`(()=>{ const c=capGet(); c.volunteers=6; c.leaders=1; c.hours=40; capSave(c); })()`); await sleep(300);
  const sw=S.qa(`#ns-i-${sc} .ns-fit`).map(e=>e.textContent);
  c('the marks in Spanish', [sw.includes('Posible ya'),sw.some(t=>/^Falta una cosa: /.test(t)),sw.some(t=>/^Todavía no: faltan \d cosas$/.test(t))], [true,true,true]);
  c('no page errors (es)', S.errs, []);
}); T.done(); })();
