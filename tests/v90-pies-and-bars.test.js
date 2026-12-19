// v10.90.0 · The Brief's circles and the report's cards. The pastor (19 Dec 2026), with pictures of both on his phone: "I don't think these two
// sections visually reflect what they are trying to show. Please make them more clearer graphs or pies to describe it better." The ring's empty part
// could hardly be seen and nothing said its notch was the county; three ticks on a line did not say which place was which. A share is a pie now; a
// comparison is a bar for each place, with its name and its figure. Written failing-first on v10.89.1. Made-up figures; no network.
const {HTML,sleep,checker,page}=require('./v45-helpers.js');
const T=checker(), c=T.c;
(async()=>{
  await T.sec(async()=>{
    const P=page({reg:false}); for(let i=0;i<200&&!P.w.eval(`typeof ringsHTML==='function'`);i++) await sleep(25);
    const w=P.w, E=x=>w.eval(x), D=h=>{ const d=w.document.createElement('div'); d.innerHTML=h; return d; };
    const rows=e=>[...e.querySelectorAll('.pbr')].map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent,r.querySelector('.pbb i').style.width,r.classList.contains('me')]);
    // the slice measured from its own path: from the top, clockwise, the angle of its last point
    const slice=s=>{ const p=s.querySelector('path.part'); if(!p) return s.querySelector('circle.part')?100:0; const m=p.getAttribute('d').match(/^M38 38V3A35 35 0 ([01]) 1 ([\d.]+) ([\d.]+)Z$/); if(!m) return 'bad '+p.getAttribute('d');
      let a=Math.atan2(+m[2]-38,38-+m[3]); if(a<0) a+=2*Math.PI; const v=a/(2*Math.PI)*100; return (v>50)===(m[1]==='1')?Math.round(v*10)/10:'wrong way round'; };

    console.log('\n-- the pie --');
    c('the slice is the share, whatever it is', [4,9,25,49.9,50.5,75,96].map(v=>slice(D(E(`sharePie(${v},'x')`)))), [4,9,25,49.9,50.5,75,96]);
    c('none is an empty circle, everyone a full one', [0,100].map(v=>slice(D(E(`sharePie(${v},'x')`)))), [0,100]);
    c('the whole circle is always there', [0,4,100].map(v=>D(E(`sharePie(${v},'x')`)).querySelectorAll('circle.all').length), [1,1,1]);
    c('a screen reader hears its name and figure', D(E(`sharePie(9,'Renters')`)).querySelector('svg').getAttribute('aria-label'), 'Renters: 9%');

    console.log('\n-- the bars --');
    const inc=D(E(`card('Median household income',119000,fmtMoney,{tract:119000,cousub:96000,county:115000},'tract')`));
    c('a bar for each place, its whole name, its figure, measured from zero', rows(inc), [['Neighborhood','$119k','100%',true],['Town','$96k','80.7%',false],['County','$115k','96.6%',false]]);
    c('money is not a share: no pie', inc.querySelectorAll('.pie').length, 0);
    const pov=D(E(`card('Children in poverty',3,fmtPct,{tract:3,cousub:14,county:7},'tract','under 18')`));
    c('a share has its pie beside the number', [pov.querySelector('.n').textContent,slice(pov.querySelector('.pie')),rows(pov).map(r=>r[2])], ['3%',3,['21.4%','100%','50%']]);
    c('the town chosen: the town\u2019s bar is the coloured one', rows(D(E(`card('Renters',31,fmtPct,{tract:9,cousub:31,county:22},'cousub')`))).filter(r=>r[3]).map(r=>r[0]), ['Town']);
    c('one place alone has nothing to compare: no bars', E(`placeBars({county:22},'county')`), '');
    c('a place the Census did not publish is left out', rows(D(E(`card('Renters',9,fmtPct,{tract:9,cousub:null,county:22},'tract')`))).map(r=>r[0]), ['Neighborhood','County']);
    c('zero draws no bar', [...D(E(`placeBars({tract:0,county:5},'tract')`)).querySelectorAll('.pbb i')].map(i=>i.className), ['z','']);
    c('the age and the Gini index keep their own scales', [rows(D(E(`card('Median age',35,x=>x.toFixed(1),{tract:35,county:42},'tract',null,70)`)))[0][2],rows(D(E(`card('Income inequality',.5,x=>x.toFixed(2),{tract:.5,county:.4},'tract','',1)`)))[0][2]], ['50%','50%']);
    c('not published: said so, no pie', [/Not published/.test(E(`card('Renters',null,fmtPct,null,'tract')`)),/class="pie/.test(E(`card('Renters',null,fmtPct,null,'tract')`))], [true,false]);

    console.log('\n-- under half a percent is not nobody --');
    c('"<1%", never "0%" beside a slice and a bar', [.3,0,.5,4].map(v=>E(`fmtShare(${v})`)), ['<1%','0%','1%','4%']);
    c('on the card, the bar and the Brief', [D(E(`card('No health insurance',.3,fmtPct,{tract:.3,county:4},'tract')`)).querySelector('.n').textContent,rows(D(E(`card('No health insurance',.3,fmtPct,{tract:.3,county:4},'tract')`)))[0][1],D(E(`ringsHTML({limEng:.3},{limEng:2},null)`)).querySelector('.statval').textContent], ['<1%','<1%','<1%']);

    console.log('\n-- the Brief --');
    const B=D(E(`ringsHTML({renters:9,kidsShare:16,poverty:4,singleParent:4},{renters:22,kidsShare:19,poverty:6,singleParent:21},{renters:31,kidsShare:16,poverty:7,singleParent:14},'tract')`)), S=[...B.querySelectorAll('.stat')];
    c('each card: the pie, the number, its name, of whom', S.map(s=>[slice(s.querySelector('.pie')),s.querySelector('.statval').textContent,s.querySelector('.statlab').textContent,s.querySelector('.statof').textContent]),
      [[9,'9%','Renters','of households'],[16,'16%','Children','of residents'],[4,'4%','Below poverty','of residents'],[4,'4%','Single-parent families','of families with children']]);
    c('and the neighborhood, the town and the county under it', rows(S[0]), [['Neighborhood','9%','29%',true],['Town','31%','100%',false],['County','22%','71%',false]]);
    c('in words: never points called percent ("\u221213% vs county" was nine beside twenty-two)', [S.map(s=>s.querySelector('.statcmp').textContent),/% vs county/.test(B.innerHTML)], [['Lower than the county','Lower than the county','Lower than the county','Lower than the county'],false]);
    c('the words go by the figures shown: 4% beside 6% is lower, 5% beside 6% about the same', [[4.4,5.9],[4.6,6.4],[0.2,1.9],[19,12]].map(([v,c])=>D(E(`ringsHTML({poverty:${v}},{poverty:${c}},null)`)).querySelector('.statcmp').textContent.split(' \u00b7')[0]), ['Lower than the county','About the same as the county','Lower than the county','Higher than the county']);
    c('renters at 9 beside 22: "far above", not "far from"', [/Nothing here is far above the county\./.test(B.textContent),/far from the county average/.test(B.textContent)], [true,false]);
    const O=D(E(`ringsHTML({poverty:31},{poverty:8},null,'cousub')`));
    c('what stands out still says so; the town read alone beside the county', [O.querySelector('.statcmp').textContent,O.querySelectorAll('.stat.out').length,rows(O).map(r=>[r[0],r[3]])], ['Higher than the county \u00b7 stands out',1,[['Town',true],['County',false]]]);
    c('the county read alone: a pie, no bars, no words about itself', (()=>{ const k=D(E(`ringsHTML({renters:22},null,null,'county')`)); return [k.querySelectorAll('.pie').length,k.querySelectorAll('.pb').length,k.querySelectorAll('.statcmp').length]; })(), [1,0,0]);

    console.log('\n-- how it is drawn --');
    c('the rest of the circle and its edge in the figure\u2019s own colour', /\.pie \.all\{fill:color-mix\(in srgb,var\(--hue\) 20%,var\(--panel\)\);stroke:color-mix/.test(HTML), true);
    c('wide enough: the name, the bar and the figure on one line; narrow: the bar under them', /@container \(min-width:215px\)\{ \.pbr\{grid-template-columns:7em minmax\(0,1fr\) 3\.2em/.test(HTML), true);
    c('printed: the bars keep their ink', /@media print\{\.pie \.part\{fill:#333\}[^\n]*print-color-adjust:exact/.test(HTML), true);
    c('printed from the dark screen: the print colours win over the dark screen\'s own, so the words are black', /@media print\{:root,:root\[data-theme="dark"\]\{--bg:#fff;--panel:#fff;--ink:#111;/.test(HTML), true);
    c('the ring, its notch and the line of ticks are gone', [/statRing/.test(HTML),/<line class="cmpb?"/.test(HTML),/class="tick"/.test(HTML),/'Nbhd'/.test(HTML)], [false,false,false,false]);
  });
  await T.sec(async()=>{
    console.log('\n-- in Spanish --');
    const P=page({reg:false,lang:'es'}); for(let i=0;i<200&&!P.w.eval(`typeof ringsHTML==='function'`);i++) await sleep(25);
    const d=P.w.document.createElement('div'); d.innerHTML=P.w.eval(`LANG==='es'?ringsHTML({renters:9,kidsShare:16},{renters:22,kidsShare:19},{renters:31,kidsShare:16},'tract'):''`);
    c('the places, of whom, and the words', [[...d.querySelectorAll('.stat:first-child .pbr>span:first-child')].map(x=>x.textContent),[...d.querySelectorAll('.statof')].map(x=>x.textContent),d.querySelector('.statcmp')&&d.querySelector('.statcmp').textContent], [['Vecindario','Municipio','Condado'],['de los hogares','de los residentes'],'Más bajo que el condado']);
    c('the key', /El círculo entero es este vecindario; la parte de color es la cifra\. Las barras la comparan con el municipio y el condado\./.test(d.textContent), true);
  });
  T.done();
})();
