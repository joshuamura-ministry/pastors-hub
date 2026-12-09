// v10.84.0 · Promote's Canva pictures and "Download all": each piece's full-bleed page as a picture for Canva, at up to 300 pixels an
// inch and never more than 16.7 million pixels (a phone's largest canvas); a JPEG for the big pieces, a PNG for the rest; named for the
// event, the piece and its pixels an inch; the ZIP of everything only on a computer. The pastor (8 Dec 2026): "right dimensions for a
// Canva or printing plate". Written failing-first on v10.82.0 (no Promote there). jsdom draws no pictures, so the drawing itself is a
// stand-in that writes down what it was asked (Chrome makes the real ones: v95/shots84); JSZip is a stand-in too. The event is MADE UP.
const {pmPage,openPromote,EV,sleep,until,checker}=require('./promote-helpers.js');
const T=checker(), c=T.c;

(async()=>{
const P=await pmPage({});
await openPromote(P,{...EV,web:'https://www.sampletonchurch.org/'});
P.E(`pmCur().look='night'; pmDrawPieces()`);

console.log('\n-- the plan for each piece --');
let PL;
await T.sec(async()=>{
  PL=P.J('PM_PIECES.map(p=>({id:p.id,big:!!p.big,plan:pmCanvaPlan(p)}))');
  const all=PL.flatMap(p=>p.plan);
  c('never more than 300 pixels an inch', all.every(x=>x.dpi<=300), true);
  c('never more than 16.7 million pixels (a phone’s largest canvas)', all.every(x=>x.pxW*x.pxH<=16.7e6), true);
  c('each side the full-bleed page: trim + 1/8 in a side, at its pixels an inch', P.J('PM_PIECES.every(p=>pmCanvaPlan(p).every(x=>x.pxW===Math.round((p.w+0.25)*x.dpi)&&x.pxH===Math.round((p.h+0.25)*x.dpi)))'), true);
  c('the pieces and their pictures', PL.map(p=>[p.id,p.plan.length,p.plan[0].dpi,p.plan[0].pxW,p.plan[0].pxH,p.plan[0].ext]),
    [['flyer',1,300,2625,3375,'png'],['handbill',1,300,1725,2625,'png'],['poster',1,293,3296,5054,'jpg'],['eddm',2,300,3375,1950,'png'],
     ['door',2,300,1350,3375,'png'],['invite',2,300,1275,1875,'png'],['yard',1,194,4705,3541,'jpg'],['banner',1,79,5708,2864,'jpg']]);
  c('a JPEG for the big ones (poster, yard sign, banner); a PNG for the rest', PL.filter(p=>p.plan[0].type==='image/jpeg').map(p=>p.id), ['poster','yard','banner']);
  c('the names say the event, the piece, the side and the pixels an inch', P.J(`[pmCanvaName(PM_PIECES[0],pmCur(),pmCanvaPlan(PM_PIECES[0])[0],false),
    pmCanvaName(PM_PIECES[4],pmCur(),pmCanvaPlan(PM_PIECES[4])[1],true),pmCanvaName(PM_PIECES[7],pmCur(),pmCanvaPlan(PM_PIECES[7])[0],false)]`),
    ['Finding Peace - Flyer 8.5x11in - 300 dpi.png','Finding Peace - Door hanger 4.25x11in - Back - 300 dpi.png','Finding Peace - Banner 3x6ft - 79 dpi.jpg']);
});

console.log('\n-- the button: each side drawn at its plan, saved by its name --');
await T.sec(async()=>{
  P.E(`window.__ras=[]; pmRaster=async(svg,w,h,type,q)=>{ window.__ras.push({w,h,type,q,len:svg.length,fonts:(pmSvgForImage(svg).match(/@font-face\\{font-family:Pm\\w+;src:url\\(data:font\\/ttf;base64,/g)||[]).length,
    away:/(?:href|src)="https?:/.test(pmSvgForImage(svg))}); return new Blob(['x'],{type}); }`);
  P.q('#pm-pc-door [data-pm-canva="door"]').click(); await until(()=>(P.w.__saved||[]).length===2,5000);
  c('the door hanger: two pictures, front then back', (P.w.__saved||[]).map(f=>f.name),
    ['Finding Peace - Door hanger 4.25x11in - Front - 300 dpi.png','Finding Peace - Door hanger 4.25x11in - Back - 300 dpi.png']);
  c('…each drawn at its plan, as a PNG', P.J('window.__ras.map(r=>[r.w,r.h,r.type])'), [[1350,3375,'image/png'],[1350,3375,'image/png']]);
  c('…with the fonts inside the picture, and nothing it must fetch', P.J('window.__ras.map(r=>[r.fonts>=2,r.away])'), [[true,false],[true,false]]);
  P.q('#pm-pc-yard [data-pm-canva="yard"]').click(); await until(()=>(P.w.__saved||[]).length===3,5000);
  c('the yard sign: one JPEG at 194 pixels an inch', [P.w.__saved[2].name,P.J('window.__ras[2].type'),P.J('window.__ras[2].w*window.__ras[2].h')<=16.7e6],
    ['Finding Peace - Yard sign 24x18in - 194 dpi.jpg','image/jpeg',true]);
  c('…and the card says it was saved', /^Saved: Finding Peace - Yard sign/.test(P.txt('#pmp [data-pm-st="yard"]')), true);
});

console.log('\n-- Download all: on a computer only --');
await T.sec(async()=>{
  P.E('PRM.phone=false; pmDrawPieces()');
  c('a computer: Order guide and Download all', P.qa('#pmp .pm-all button').map(b=>b.textContent).filter(t=>/Order guide|Download all/.test(t)), ['Order guide (PDF)','Download all (ZIP)']);
  P.E('PRM.phone=true; pmDrawPieces()');
  c('a phone: no ZIP of a whole look (too big for a phone), the rest the same', [P.qa('#pmp [data-pm-zip]').length,P.qa('#pmp [data-pm-canva]').length,!!P.q('#pmp [data-pm-gpdf]')], [0,8,true]);
  const n=(P.w.__saved||[]).length;
  P.E(`window.JSZip=class{ constructor(){ this.f=[]; } file(n,b){ this.f.push([n,b.byteLength]); } async generateAsync(){ window.__zip=this.f; return new Blob(['zip']); } }`);
  const b=document_btn(P); b.click(); await sleep(300);   // a ZIP button put back on the phone's page by hand
  c('…and the ZIP is refused on a phone even if asked', [(P.w.__saved||[]).length,P.w.__zip===undefined], [n,true]);
  P.E('PRM.phone=false; pmDrawPieces()'); await sleep(30);
  P.q('#pmp [data-pm-zip]').click(); await until(()=>(P.w.__saved||[]).length===n+1,20000);
  const Z=P.J('window.__zip.map(x=>x[0])');
  c('the ZIP: every piece in every version, the guides, one file', [P.w.__saved[n].name,Z.length], ['Finding Peace - Promote - every piece.zip',21]);
  c('…the crop-mark versions and the door guide in their own folder', Z.filter(x=>x.startsWith('With crop marks/')).length, 9);
  c('…the order guide at the top', Z.includes('Finding Peace - Order guide - how to print each piece.pdf'), true);
  c('…every file a real PDF', P.J('window.__zip.every(x=>x[1]>1000)'), true);
});
function document_btn(P){ const b=P.w.document.createElement('button'); b.setAttribute('data-pm-zip',''); P.q('#pmp .pm-all').appendChild(b); return b; }

c('no page errors', P.errs, []);
T.done();
})();
