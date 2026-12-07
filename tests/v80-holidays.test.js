// v10.80.0 · Holidays and seasons: after the needs, a section of its own (#u-seasons): every holiday and season of the year, the next one
// first, each with the day it falls on this year, when to start planning, and five or more ideas in the three lifts, chosen for the
// neighborhood. An idea opens the need's own sheet with the holiday as its need ("For the season: …", "Why now"), its PDF, "Create a
// proposal" and the way back. The pastor (7 Dec 2026): "this doesn't have our needs based on holidays … a list for holidays only …
// Thanksgiving … five options … Christmas … caroling … Halloween … corn roast and … worship service outside … love month … relational
// seminar … Juneteenth … Martin Luther King Jr … every single one of them to have opportunities to do something unique and tailored", then
// "yes. but do it all". Written failing-first on the fit marks' commit (no #u-seasons there). The date is set (HS.now), never today's.
const {jsPDF}=require('jspdf');
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const ISO='(d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"))';
const cards=P=>P.qa('#u-seasons .hs-card').map(x=>x.dataset.hs);

(async()=>{ await T.sec(async()=>{
  console.log('\n-- the free version: not there --');
  const F=page({tier:'free',needs:'file'}); await ready(F); survey(F); await sleep(300);
  c('no Holidays and seasons in the free version', !!F.q('#u-seasons'), false);

  console.log('\n-- the section, after the needs --');
  const P=page({needs:'file'}); await ready(P);
  P.E("HS.now='2026-12-07'");
  survey(P); await sleep(300);
  // v45-needs-data's rule: nothing of the library is fetched until it is wanted. The holidays load when the section comes near the
  // screen (IntersectionObserver); jsdom has none, so the section offers a button, as an old browser would.
  c('nothing fetched for the holidays until they are wanted', P.w.__fetched.filter(u=>/^\/ideas\//.test(u)), []);
  c('…where the browser cannot say the section is near, a button', P.txt('#u-seasons [data-hs-wake]'), 'Show the holidays');
  P.q('#u-seasons [data-hs-wake]').click();
  await until(()=>P.q('#u-seasons .hs-card'),10000);
  c('…a tap loads them', P.w.__fetched.some(u=>u==='/ideas/seasons.json'), true);
  const ids=P.qa('#sections section.blk').map(s=>s.id);
  c('after the needs, before Community resources', [ids.indexOf('u-seasons')===ids.indexOf('u-needs')+1,ids.indexOf('u-seasons')<ids.indexOf('sec-community-resources')], [true,true]);
  c('its label, heading and line', [P.txt('#u-seasons .hs-eyebrow'),P.txt('#hs-h2'),/Every holiday is a door into the neighborhood/.test(P.txt('#u-seasons .hs-lead'))], ['Through the year','Holidays and seasons',true]);
  c('a chip of its own in the section bar', /Holidays/.test(P.txt('#secnav')), true);

  console.log('\n-- the dates, worked out on the device --');
  c('Easter (2026, 2027, 2028)', P.J(`[2026,2027,2028].map(y=>${ISO}(hsEaster(y)))`), ['2026-04-05','2027-03-28','2028-04-16']);
  c('MLK Day, Memorial Day, Labor Day, Thanksgiving 2027', P.J(`[hsNth(2027,1,1,3),hsNth(2027,5,1,-1),hsNth(2027,9,1,1),hsNth(2027,11,4,4)].map(${ISO})`), ['2027-01-18','2027-05-31','2027-09-06','2027-11-25']);
  const sp=(id,y)=>P.J(`(()=>{ const h=HS.data.holidays.find(x=>x.id==='${id}'), s=hsSpan(h.when,${y}); return [${ISO}(s.s),${ISO}(s.e)]; })()`);
  c('Grandparents Day is the Sunday after Labor Day', sp('grandparents-day',2027), ['2027-09-12','2027-09-12']);
  c('Easter weekend: Good Friday to Easter Sunday', sp('easter',2027), ['2027-03-26','2027-03-28']);

  console.log('\n-- the next ones first, with when to plan --');
  const six=cards(P);
  c('six shown, the season we are in first', [six.length,six[0]], [6,'advent-christmas']);
  c('…it says Now; the next ones say when to plan by', [P.txt('[data-hs="advent-christmas"] .hs-st'),P.txt('[data-hs="new-years-eve"] .hs-st'),P.q('[data-hs="new-years-eve"] .hs-st').dataset.st], ['Now','Plan by Dec 10','by']);
  c('each card: its month and day, its dates, how many ideas', [P.txt('[data-hs="new-years-eve"] .hs-cal'),P.txt('[data-hs="new-years-eve"] .hs-when'),P.txt('[data-hs="new-years-eve"] .hs-side small')], ['Dec31','Thursday, December 31','6 ideas']);
  c('"Show all" names how many', P.txt('#u-seasons [data-hs-all]'), 'Show all 25 holidays');
  P.q('#u-seasons [data-hs-all]').click(); await sleep(50);
  const all=cards(P);
  c('all of them, in the order they come', [all.length,P.J(`(()=>{ const l=hsList(); return l.every((o,i)=>!i||l[i-1].sp.s<=o.sp.s); })()`)], [25,true]);
  c('the holidays he named are all here', ['thanksgiving','advent-christmas','harvest-night','love-month','juneteenth','mlk-day'].every(id=>all.includes(id)), true);
  c('Thanksgiving, already past this year, is next year\'s', P.txt('[data-hs="thanksgiving"] .hs-when'), 'Thursday, November 25');
  c('five ideas at least for every holiday shown', P.J(`hsList().every(o=>o.ideas.length>=5)`), true);
  c('every holiday has six ideas or more to choose from', P.J(`HS.data.holidays.length>=25&&HS.data.holidays.every(h=>h.ideas.length>=6)`), true);
  c('his examples: caroling at Christmas, a corn roast with worship outside in the fall, a marriage seminar in the love month', P.J(`['advent-christmas:holidays-carols-by-request','harvest-night:holidays-harvest-corn-roast-outdoor-worship','love-month:holidays-love-at-home-family-seminar'].map(x=>{ const [h,i]=x.split(':'); return HS.data.holidays.find(y=>y.id===h).ideas.some(y=>y.id===i); })`), [true,true,true]);
  c('no idea that only serves our own members', P.J(`hsList().every(o=>o.ideas.every(v=>v.reach!=='in'))`), true);

  console.log('\n-- holidays of one people: only where that people lives --');
  c('Diwali and the parol not here (no India or the Philippines among the places of birth)', [all.includes('diwali'),all.includes('parol')], [false,false]);
  c('the gate itself', P.J(`(()=>{ const h=HS.data.holidays.find(x=>x.id==='diwali'); return [hsGateOk(h,{origins:[{name:'India',n:400}]}),hsGateOk(h,{origins:[{name:'Mexico',n:400}]})]; })()`), [true,false]);
  P.E(`(()=>{ const m=DATA.M[SCOPE]; window.__og=m.origins; m.origins=[{name:'India',n:99999},...(m.origins||[])]; hsDraw(); })()`); await sleep(50);
  c('…with India first among the places of birth, Diwali comes in', cards(P).includes('diwali'), true);
  P.E(`(()=>{ DATA.M[SCOPE].origins=window.__og; hsDraw(); })()`); await sleep(50);

  console.log('\n-- the notes: the moon, the Sabbath --');
  c('a moon holiday says to check the date', /moves with the moon/.test(P.txt('#hs-b-lunar-new-year')), true);
  c('Juneteenth 2027 is a Sabbath: worship and mercy suit the day, sales and games another day', /falls on a Sabbath this year: worship, prayer and mercy suit the day; keep any sales, games or work for another day/.test(P.txt('#hs-b-juneteenth')), true);
  c('…and Thanksgiving (a Thursday) says nothing of it', /Sabbath/.test(P.txt('#hs-b-thanksgiving')), false);

  console.log('\n-- a card opened --');
  c('closed: no ideas drawn', [P.q('#hs-b-thanksgiving').hidden,P.qa('#hs-b-thanksgiving .ns-row').length], [true,0]);
  P.q('[data-hs-head="thanksgiving"]').click(); await sleep(80);
  const rows=P.qa('#hs-b-thanksgiving .ns-row');
  c('opened: why now, the three lifts, its ideas', [P.q('#hs-b-thanksgiving').hidden,P.q('[data-hs-head="thanksgiving"]').getAttribute('aria-expanded'),/no one should eat it alone/.test(P.txt('#hs-b-thanksgiving .hs-why')),P.qa('#hs-b-thanksgiving .ns-lcol').length>=2,rows.length>=5], [false,'true',true,true,true]);
  c('each row carries the holiday as its need', rows.every(r=>r.dataset.need==='hs-thanksgiving'&&r.dataset.find==='hs-thanksgiving'), true);
  c('one card open at a time', P.qa('#u-seasons .hs-card.open').length, 1);

  console.log('\n-- the sheet --');
  const first=rows[0].dataset.idea; rows[0].click(); await until(()=>P.q('#ns-sheet[open]'),4000);
  c('"For the season", "Why now" and the date', [P.txt('#ns-sheet .ns-shneed'),[...P.qa('#ns-sheet h3')].map(h=>h.textContent).includes('Why now'),/When: Thursday, November 25, 2027\./.test(P.txt('#ns-sheet'))], ['For the season: Thanksgiving',true,true]);
  c('its PDF and Create a proposal', [!!P.q('#ns-sheet [data-ns-pdf]'),!!P.q('#ns-sheet [data-ns-propose]')], [true,true]);

  console.log('\n-- the one-page PDF says the season --');
  P.E(`(()=>{ window.__nd=null; window.__pd0=nsPdfDoc; window.__jl0=gfLoadJsPDF; gfLoadJsPDF=()=>Promise.resolve(window.__JSPDF); nsPdfDoc=function(J,v,need){ window.__nd=need; throw Error('stop'); }; })()`);
  P.w.__JSPDF=jsPDF;
  P.E(`nsPdf(${JSON.stringify(first)},'hs-thanksgiving','hs-thanksgiving')`); await until(()=>P.J('window.__nd'),4000);
  c('the PDF is asked with the season\'s label', P.J('[window.__nd.title,window.__nd.forLabel]'), ['Thanksgiving','For the season:']);
  P.E('nsPdfDoc=window.__pd0; gfLoadJsPDF=window.__jl0');
  { const audit=[]; const v=P.J(`nsView(${JSON.stringify(first)})`);
    P.w.nsPdfDoc(jsPDF,v,{id:'hs-thanksgiving',title:'Thanksgiving',evidence:'A day to give thanks.',kind:'hardship',forLabel:'For the season:'},{lang:'en',audit,church:'Sample Church',town:'Warminster',date:'December 2026'});
    c('…and prints it', audit.some(a=>a.t==='For the season: Thanksgiving'), true); }

  console.log('\n-- Create a proposal, and the way back --');
  P.q('#ns-sheet [data-ns-propose]').click();
  await until(()=>P.E('TOOL')==='case'&&P.q('#cs-prop .cs-pneed'),6000);
  c('the Proposal card says the season', P.txt('#cs-prop .cs-pneed'), 'For the season: Thanksgiving');
  const back=P.qa('[data-cs-from]').map(b=>b.textContent.trim());
  c('the way back names the holidays, never "the need"', [back.length>0,back.every(t=>/Back to (Thanksgiving|the holidays)/.test(t)),back.some(t=>/the need/.test(t))], [true,true,false]);
  P.q('[data-cs-from]').click();
  await until(()=>P.E('TOOL')==='survey'&&P.q('#ns-sheet[open]'),6000);
  c('back: the survey, Thanksgiving open, the idea marked and its sheet open again', [P.q('#u-seasons .hs-card[data-hs="thanksgiving"]').classList.contains('open'),!!P.q(`#hs-b-thanksgiving .ns-row.ns-last[data-idea="${first}"]`),P.txt('#ns-sheet .ns-shneed')], [true,true,'For the season: Thanksgiving']);
  P.E('nsSheetClose()'); await sleep(50);

  console.log('\n-- what your church can do --');
  P.E('capFillDemo()'); await sleep(400);
  P.E('hsDraw()'); await sleep(50);
  const fits=P.qa('#hs-b-thanksgiving .ns-row').map(r=>{ const f=r.querySelector('.ns-fit'); return f?f.dataset.fit:''; });
  c('saved "Your church" marks every idea of the open holiday', [fits.length>0,fits.every(k=>['ok','almost','no'].includes(k))], [true,true]);
  c('no page errors', P.errs, []);

  console.log('\n-- Spanish --');
  const S=page({needs:'file',lang:'es'}); await ready(S);
  S.E("HS.now='2026-12-07'");
  survey(S); await sleep(300);
  c('the button in Spanish', S.txt('#u-seasons [data-hs-wake]'), 'Mostrar las fiestas');
  S.q('#u-seasons [data-hs-wake]').click();
  await until(()=>S.q('#u-seasons .hs-card'),10000);
  c('the heading, the status, the dates in Spanish', [S.txt('#hs-h2'),S.txt('[data-hs="advent-christmas"] .hs-st'),S.txt('[data-hs="new-years-eve"] .hs-when'),S.txt('[data-hs="new-years-eve"] .hs-st')], ['Fiestas y temporadas','Ahora','jueves 31 de diciembre','Planee antes del 10 dic']);
  S.q('[data-hs-head="advent-christmas"]').click(); await sleep(80);
  S.q('#hs-b-advent-christmas .ns-row').click(); await until(()=>S.q('#ns-sheet[open]'),4000);
  c('the sheet in Spanish', [/^Para la temporada: /.test(S.txt('#ns-sheet .ns-shneed')),[...S.qa('#ns-sheet h3')].map(h=>h.textContent).includes('Por qué ahora')], [true,true]);
  c('no page errors (es)', S.errs, []);
}); T.done(); })();
