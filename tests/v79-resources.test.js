// v10.79.0 · Community resources found inside Terrain: each card opened asks resources.mjs for its kind of place round the church, the places
// closest first, then the card's note and its directories; the web search link is gone (the list is the search); each list prints as a call
// sheet. The pastor (7 Dec 2026): "it should not send me to a search page. it should just show me the information immediately like places I can
// go … they should come whatever is the closest to that church"; "wherever it says search homeless services Montgomery County … when you click
// it it just populates within the app"; "the ability to print … a really nice PDF … so they can just read it out of a paper and then make the
// calls themselves". The places below are MADE UP. Written failing-first on v10.78.0.
const {sleep,checker,page:page0,ready,survey,REG}=require('./v45-helpers.js');
/* a registered device: the token goes with each search (made up; the server is stood in) */
const TOK='r1.AbCdEfGhIjKl.mz1abc.'+'A'.repeat(32);
const page=o=>page0({...o,store:{'terrain-reg':{...REG,tok:TOK},...((o&&o.store)||{})}});
const T=checker(), c=T.c;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const PL=[{name:'Near Pantry',addr:'11 Sample St, Warminster, PA 18974',phone:'(215) 555-0111',web:'https://sample.example/11',maps:'https://maps.google.com/?cid=11',lat:40.2,lon:-75.1,mi:0.3,hours:[]},
  {name:'Middle Food Bank',addr:'16 Sample St, Warminster, PA 18974',phone:'',web:'',maps:'https://maps.google.com/?cid=16',lat:40.23,lon:-75.09,mi:2.1,hours:[]},
  {name:'Far Pantry',addr:'',phone:'(215) 555-0110',web:'https://sample.example/10',maps:'',lat:40.29,lon:-75.1,mi:6.2,hours:[]}];
/* resources.mjs stood in: GET says whether Google is set up; POST answers find, or a code */
const stub=(P,o)=>P.E(`window.__res=[]; window.__resO=${JSON.stringify(o)}; const f0=fetch; fetch=async(u,init)=>{ u=String(u);
  if(/functions\\/resources/.test(u)){ const b=init&&init.body?JSON.parse(init.body):null; window.__res.push({u,b,h:init&&init.headers||{}});
    const O=window.__resO; if(!b) return {ok:true,status:200,json:async()=>({ok:true,fn:'resources-1.0',google:O.google})};
    if(O.code) return {ok:false,status:O.code==='cap'?429:502,json:async()=>({ok:false,code:O.code})};
    return {ok:true,status:200,json:async()=>({ok:true,cat:b.cat,list:O.list,at:Date.now(),kept:false})}; }
  return f0(u,init); };`);
const card=(P,id)=>P.q(`#helpslot details[data-res="${id}"]`);
const open=async(P,id)=>{ const d=card(P,id); d.open=true; d.dispatchEvent(new P.w.Event('toggle')); await sleep(60); };

(async()=>{ await T.sec(async()=>{
  console.log('\n-- without Google set up on the server: the cards as before --');
  const A=page({}); await ready(A); stub(A,{google:false,list:PL}); survey(A); await sleep(200);
  A.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:-75.0996,y:40.2048}}); drawHelp();`); await sleep(80);
  c('asked once whether the search is set up; it is not: the counts and the web search link stay', [A.J('window.__res').filter(r=>!r.b).length,txt(card(A,'food').querySelector('.sgn')),card(A,'food').querySelectorAll('.ext a').length>=3,[...card(A,'housing').querySelectorAll('.ext a')].some(a=>/^Search:/.test(txt(a)))],
    [1,'3 links + map',true,true]);
  c('…and the line above the cards still names OpenStreetMap', /OpenStreetMap/.test(A.txt('#help-lead')), true);
  await open(A,'food');
  c('…opening a card asks for nothing more', A.J('window.__res').filter(r=>r.b).length, 0);
  c('no page errors (off)', A.errs, []);

  console.log('\n-- with Google: the places inside the card, closest first --');
  const P=page({}); await ready(P); stub(P,{google:true,list:PL}); survey(P); await sleep(200);
  P.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:-75.0996,y:40.2048}}); drawHelp();`); await sleep(120);
  c('the cards say "Places nearby"; the web search links are gone (the list is the search)', [txt(card(P,'food').querySelector('.sgn')),[...P.qa('#helpslot .ext a')].some(a=>/^(Search|Buscar)\b/.test(txt(a)))], ['Places nearby',false]);
  c('the line above the cards says where the places come from now (Google Maps, closest first, a call sheet), never OpenStreetMap', [/from Google Maps/.test(P.txt('#help-lead')),/call sheet/.test(P.txt('#help-lead')),/OpenStreetMap/.test(P.txt('#help-lead'))], [true,true,false]);
  c('nothing asked for until a card is opened', P.J('window.__res').filter(r=>r.b).length, 0);
  await open(P,'food');
  const q=P.J('window.__res').find(r=>r.b);
  c('opening Food asks for food near the church, with the registration', [q.b.op,q.b.cat,q.b.near,q.b.lang,q.h['x-terrain-reg']===TOK], ['find','food',{lat:40.2048,lon:-75.0996},'en',true]);
  const F=card(P,'food');
  c('…still open after the list arrives (the cards drawn again)', F.open, true);
  c('the list first: "Nearby, closest first", each place numbered with its distance', [txt(F.querySelector('.res-h')),[...F.querySelectorAll('.res-row')].map(r=>[txt(r.querySelector('.res-n')),txt(r.querySelector('.res-t b')),txt(r.querySelector('.res-mi'))])],
    ['Nearby, closest first',[['1','Near Pantry','0.3 mi'],['2','Middle Food Bank','2.1 mi'],['3','Far Pantry','6.2 mi']]]);
  const r0=F.querySelector('.res-row');
  c('…its address, a phone to call, its website and its map (each opening apart)', [txt(r0.querySelector('.res-a')),r0.querySelector('a[href^="tel:"]').getAttribute('href'),[...r0.querySelectorAll('.res-acts a[target="_blank"]')].map(a=>txt(a))],
    ['11 Sample St, Warminster, PA 18974','tel:2155550111',['Website','Map']]);
  c('a place with no phone shows none; one with no address none', [!!F.querySelectorAll('.res-row')[1].querySelector('a[href^="tel:"]'),!!F.querySelectorAll('.res-row')[2].querySelector('.res-a')], [false,false]);
  const order=[...F.querySelector('.sgbody').children].map(e=>e.className.split(' ')[0]);
  const H=card(P,'housing'), hOrder=[...H.querySelector('.sgbody').children].map(e=>e.className.split(' ')[0]);
  c('the list first, then "More places to look" and the directories (a card with a note: the note between them)', [order[0],order.indexOf('res-more')<order.indexOf('ext'),F.querySelectorAll('.ext a').length>=2,
    hOrder.indexOf('strat')>-1?hOrder.indexOf('res-h')<hOrder.indexOf('strat')&&hOrder.indexOf('strat')<hOrder.indexOf('res-more'):true], ['res-h',true,true,true]);
  c('"Print a call sheet (PDF)", and the word that hours and numbers change', [txt(F.querySelector('[data-res-pdf]')),/call before you go/.test(txt(F.querySelector('.res-foot')))], ['Print a call sheet (PDF)',true]);
  c('the count says how many', txt(F.querySelector('.sgn')), '3 places nearby');
  F.open=false; F.dispatchEvent(new P.w.Event('toggle')); await sleep(20); await open(P,'food');
  c('closing and opening again asks nothing more (the list is kept for the session)', P.J('window.__res').filter(r=>r.b).length, 1);
  await open(P,'ministers');
  c('Ministerial councils asks for its own: the ministeriums and associations near the church', P.J('window.__res').filter(r=>r.b).map(r=>r.b.cat), ['food','ministers']);

  console.log('\n-- the call sheet --');
  const {jsPDF}=require('jspdf');
  P.w.__J=jsPDF;
  const out=P.E(`(()=>{ const doc=resPdfDoc(window.__J,'food',${JSON.stringify(PL)},{lang:'en',title:'Food pantries & banks near Bucks County SDA',date:'December 7, 2026'}); return {pages:doc.getNumberOfPages(),raw:doc.output()}; })()`);
  const raw=out.raw;
  c('one page for three places: the title, each place, its phone large, boxes to tick, a line for who you spoke with, "call before you go"', [out.pages,/Food pantries & banks near Bucks County SDA/.test(raw),/\(Near Pantry\)/.test(raw),raw.includes('(\\(215\\) 555-0111)'),/\(Called\)/.test(raw)&&/\(Message\)/.test(raw)&&/\(Visit\)/.test(raw),/Spoke with · notes|Spoke with \\267 notes/.test(raw),/call before you go/.test(raw)],
    [1,true,true,true,true,true,true]);
  c('a place with no phone says so on the sheet, and to try its website', /No phone listed: try the website/.test(raw), true);
  const many=Array.from({length:15},(_,i)=>({...PL[0],name:'Pantry '+(i+1),mi:i/2}));
  c('fifteen places: two pages or three at most', P.E(`resPdfDoc(window.__J,'food',${JSON.stringify(many)},{lang:'en',title:'T',date:'D'}).getNumberOfPages()`)<=3, true);
  c('the file is named for the card', P.J(`resPdfName('food')`), 'Food-pantries-and-banks-call-sheet.pdf');
  c('no page errors (on)', P.errs, []);

  console.log('\n-- when the search cannot answer --');
  const E=page({}); await ready(E); stub(E,{google:true,code:'google'}); survey(E); await sleep(200);
  E.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:-75.0996,y:40.2048}}); drawHelp();`); await sleep(120); await open(E,'housing');
  c('not found just now: says so, with Try again; the directories still there', [/could not be found just now/.test(txt(card(E,'housing'))),!!card(E,'housing').querySelector('[data-res-retry]'),card(E,'housing').querySelectorAll('.ext a').length>=2], [true,true,true]);
  E.E(`window.__resO={google:true,list:${JSON.stringify(PL)}}`); card(E,'housing').querySelector('[data-res-retry]').click(); await sleep(80);
  c('…Try again asks again, and the list comes', card(E,'housing').querySelectorAll('.res-row').length, 3);
  E.E(`window.__resO={google:true,code:'cap'}`); await open(E,'seniors');
  c('past the month: "resting until next month", the directories still work', /resting until next month/.test(txt(card(E,'seniors'))), true);
  E.E(`window.__resO={google:true,list:[]}`); await open(E,'youth');
  c('none found: says so, and points to the directories below', /Nothing of this kind found within 15 miles/.test(txt(card(E,'youth'))), true);
  c('no page errors (failures)', E.errs, []);

  console.log('\n-- Spanish --');
  const S=page({lang:'es'}); await ready(S); stub(S,{google:true,list:PL}); survey(S); await sleep(200);
  S.E(`DATA.geo=Object.assign({},DATA.geo,{coords:{x:-75.0996,y:40.2048}}); drawHelp();`); await sleep(120); await open(S,'food');
  const SF=card(S,'food');
  c('in Spanish: the heading, the buttons, the line under the list; the search asked in Spanish', [txt(SF.querySelector('.res-h')),txt(SF.querySelector('[data-res-pdf]')),txt(SF.querySelector('.res-more')),S.J('window.__res').find(r=>r.b).b.lang],
    ['Cerca, primero lo más cercano','Imprimir una hoja de llamadas (PDF)','Más lugares donde buscar','es']);
  c('…and the line above the cards in Spanish', /de Google Maps/.test(S.txt('#help-lead')), true);
  c('no page errors (es)', S.errs, []);
}); T.done(); })();
