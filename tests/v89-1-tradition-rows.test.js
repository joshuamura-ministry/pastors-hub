// v10.89.1 · Churches nearby: each tradition's name, bar and number in their own places. The pastor's phone (19 Dec 2026, a picture): "NONDENOMINATIONAL"
// ran over its bar and every bar stood above its number. Two other styles with the same names (.tlab, .tbar: the interests sheet's) came in: capitals
// spaced wide, and room under a row of buttons. Seen in Chrome at six sizes with all 21 rows (Terrain-work/v114: rows.mjs); here the rules.
// Written failing-first on v10.89.0. No network, no names of real churches.
const {HTML,sleep,checker,page}=require('./v45-helpers.js');
const T=checker(), c=T.c;
(async()=>{
  await T.sec(async()=>{
    const P=page({reg:false}); for(let i=0;i<200&&!P.w.eval(`typeof doctrineRow==='function'`);i++) await sleep(25);
    const keys=P.J('Object.keys(DOCTRINE)');
    P.w.eval(`(()=>{ const d=document.createElement('div'); d.id='tr'; d.className='trads'; d.innerHTML=doctrineRow(null,2,10,'Seventh-day Adventist','ours')+Object.keys(DOCTRINE).map(k=>doctrineRow(k,1,5)).join('')+doctrineRow(null,3,15,'Denomination not recorded','vague'); document.body.append(d); })()`);
    // the rows' own rule, read as written: it has two classes, so in a browser it wins over the interests sheet's one (jsdom does not weigh them)
    const rule=sel=>{ const i=HTML.indexOf('\n  '+sel+'{'), b=i<0?'':HTML.slice(i,HTML.indexOf('}',i)).replace(/\s+/g,' '); return k=>(b.match(new RegExp('[{;] ?'+k+':([^;]+)'))||[])[1]||null; };
    const lab=rule('.trow .tlab'), bar=rule('.trow .tbar'), cue=rule('.trow .tcue');
    console.log('\n-- the names --');
    c('a row for each tradition, his own church\u2019s and the unrecorded', [P.qa('#tr .trow').length,P.qa('#tr .tlab').length], [keys.length+2,keys.length+2]);
    c('written as they are written, not in capitals', lab('text-transform'), 'none');
    c('and not spaced wide', lab('letter-spacing'), 'normal');
    c('the small line under a name keeps its own look', cue('text-transform'), 'uppercase');
    console.log('\n-- the bars --');
    c('level with their numbers: no room added under them', bar('margin'), '0');
    c('a bar, not a row of buttons', bar('display'), 'block');
    const phone=(HTML.match(/@media\(max-width:640px\)\{\.trow\{([^}]*)\}\s*\.trow \.tnum\{([^}]*)\}\.trow \.tbar\{([^}]*)\}\}/)||[]).slice(1);
    c('on a phone the name has the line with its number, the bar the next', [/grid-template-columns:minmax\(0,1fr\) auto/.test(phone[0]||''),/grid-row:1/.test(phone[1]||''),/grid-column:1\/-1;grid-row:2/.test(phone[2]||'')], [true,true,true]);
    console.log('\n-- the interests sheet keeps its own --');
    P.w.eval(`(()=>{ const d=document.createElement('div'); d.id='is'; d.innerHTML='<div class="tbar"><button class="btn">x</button></div><span class="tlab">Nights attended</span>'; document.body.append(d); })()`);
    c('its small labels in capitals, its buttons in a row with room under', [P.w.getComputedStyle(P.q('#is .tlab')).textTransform,P.w.getComputedStyle(P.q('#is .tbar')).display,P.w.getComputedStyle(P.q('#is .tbar')).marginBottom], ['uppercase','flex','12px']);
    const v=[...HTML.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m=>m.slice(1).find(Boolean));
    c('the six stamps agree', [v.length,new Set(v).size], [6,1]);
    c('no page errors', P.errs, []);
  });
  T.done();
})();
