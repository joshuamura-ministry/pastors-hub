// v10.82.0 — Community resources: the two cards of a row are one height. The pastor (7 Dec 2026), with a picture of the cards on his computer:
// "And as you can see, it's not symmetrical the food pantry is smaller because ministerial councils is too long". v10.78.0 had lined the
// cards up at the top (align-items:start) so an open card no longer stretched the one beside it; a name on two lines then made its card
// taller than its neighbour. Now two closed cards in a row stretch to the row's height with each name centred, an open card and the card
// beside it keep their own height, every card's count and arrow sit at its right edge, and the long name is "Ministerial councils".
// The heights themselves were measured in Chrome (Terrain-work/v94/shots82c.mjs: 1366 and 800, English and Spanish, Food pantries open;
// every row level, every name centred, the pill 36 px from every card's edge); jsdom has no layout, so here: the rules and the words.
const {sleep,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const HTML=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');

(async()=>{ await T.sec(async()=>{
  console.log('\n-- the rules: a row of closed cards is one height; an open card never stretches its neighbour --');
  c('the two-column grid stretches its cards to the row (no longer lined up at the top only)',
    /#helpslot\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:10px 14px;align-items:stretch\}/.test(HTML), true);
  c('a closed card\'s heading fills its card, so its name sits in the middle', /#helpslot>\.suggroup:not\(\[open\]\)>summary\{height:100%;box-sizing:border-box\}/.test(HTML), true);
  c('an open card, the card before it and the card after an open first card keep their own height (v10.78.0 kept)',
    /#helpslot>\.suggroup\[open\],#helpslot>\.suggroup:nth-child\(odd\):has\(\+ \.suggroup\[open\]\),#helpslot>\.suggroup\[open\]:nth-child\(odd\)\+\.suggroup\{align-self:start\}/.test(HTML), true);

  const P=page({needs:'file'}); await ready(P); survey(P,{}); await sleep(100);
  P.E(`drawHelp()`); await sleep(30);
  const sums=P.qa('#helpslot details.suggroup>summary');
  console.log('\n-- the cards: the name takes the free width, so the count and arrow sit at the right edge of every card --');
  c('twelve cards, each name in its own .sgt before the count', [sums.length, sums.every(s=>{ const t=s.querySelector('.sgt'), n=s.querySelector('.sgn'); return !!t&&!!n&&!!(t.compareDocumentPosition(n)&4); })], [12,true]);
  c('the second card is "Ministerial councils" (was "Ministerial councils & fellow pastors", which wrapped to two lines on a computer)',
    sums[1].querySelector('.sgt').textContent, 'Ministerial councils');
  c('its note still sends him to the pastors of Churches nearby', /ask the pastor whether there is an association/.test(P.q('#helpslot details[data-res="ministers"] .strat').textContent), true);
  c('its call sheet is named for it', P.E(`resPdfName('ministers')`), 'Ministerial-councils-call-sheet.pdf');
  c('no page errors', P.errs, []);

  const D=page({needs:'file',lang:'es'}); await ready(D); survey(D,{}); await sleep(100);
  D.E(`drawHelp()`); await sleep(30);
  c('in Spanish: "Asociaciones ministeriales"', D.q('#helpslot details[data-res="ministers"] .sgt').textContent, 'Asociaciones ministeriales');
  c('no page errors (Spanish)', D.errs, []);
}); T.done(); })();
