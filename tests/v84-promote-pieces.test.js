// v10.84.0 · Promote's pieces as files: every piece in both drawn looks, as the app makes them (jsPDF and svg2pdf.js, the four fonts
// embedded), in its three versions: full bleed (the page = the trim + 1/8 in each side, with a TrimBox and a BleedBox), copy shop (the
// trim exactly, the art inside a white frame) and crop marks; where the words may go (the door hanger's top 2.5 in, the EDDM card's mail
// panel, the yard sign's stake, the banner's hem); the door hanger's guide and the order guide; the libraries pinned. The pastor (8 Dec
// 2026): "very high-quality stunning flyers … right dimensions for a Canva or printing plate … door hanging flyers … explanation why
// that's the dimension". Written failing-first on v10.82.0 (no Promote, no lib/ there). The event is MADE UP.
const fs=require('fs'), path=require('path'), crypto=require('crypto');
const {pmPage,openPromote,EV,pdfFacts,sleep,until,checker,ROOT}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const FACES=['PmAnton','PmCorm','PmMontEB','PmMontM','PmPlay'];   // PM_FONTS: Anton for the Fresh look's titles
const r2=a=>a.map(x=>Math.round(x*100)/100);

(async()=>{
const P=await pmPage({});
await openPromote(P,{...EV,web:'https://www.sampletonchurch.org/','x-child':true,'x-food':true});
await P.w.eval('pmFontsLoad()');
const PCS=P.J('PM_PIECES.map(p=>({id:p.id,w:p.w,h:p.h,copy:!!p.copy,sides:p.sides.length,shape:p.shape,file:p.file}))');

console.log('\n-- the eight pieces, each at its printer’s size --');
await T.sec(async()=>{
  c('the pieces and their trims (in)', PCS.map(p=>[p.id,p.w,p.h,p.sides]),
    [['flyer',8.5,11,1],['handbill',5.5,8.5,1],['poster',11,17,1],['eddm',11,6.25,2],['door',4.25,11,2],['invite',4,6,2],['yard',24,18,1],['banner',72,36,1]]);
  c('a copy-shop version for the three a copy shop prints', PCS.filter(p=>p.copy).map(p=>p.id), ['flyer','handbill','poster']);
  c('on screen: a card a piece, each with its preview, size and why', [P.qa('#pmp .pm-pc').length,P.qa('#pmp .pm-pc .pm-pv svg').length,P.qa('#pmp .pm-pc .pm-size').length,
    P.qa('#pmp .pm-pc .pm-why').filter(e=>e.textContent.trim().length>20).length], [8,11,8,8]);
  c('each card: PDF (print shop) · Copy shop (where it fits) · Canva picture', P.qa('#pmp .pm-pc').map(a=>[...a.querySelectorAll(':scope > .pm-acts button')].map(b=>b.textContent)),
    PCS.map(p=>p.copy?['PDF (print shop)','Copy shop','Canva picture']:['PDF (print shop)','Canva picture']));
  c('the EDDM card says why its size', /flat/.test(P.txt('#pm-pc-eddm .pm-why')), true);
  c('the door hanger says the top 2.5 in is for the hole', /top 2\.5 in/.test(P.txt('#pm-pc-door .pm-why')), true);
});

for(const look of ['night','fresh']){
  console.log(`\n-- the ${look==='night'?'Night of hope':'Fresh'} look: full bleed, copy shop, crop marks --`);
  P.E(`pmCur().look='${look}'; pmCur().alt='${look}'`);
  for(const p of PCS){
    await T.sec(async()=>{
      const tw=p.w*72, th=p.h*72, n=p.sides;
      const B=pdfFacts((await P.w.eval(`pmPiecePdf(PM_PIECES.find(x=>x.id==='${p.id}'),pmCur(),'bleed')`)).doc);
      const okFonts=B.fonts.length>=2&&B.fonts.every(f=>FACES.includes(f))&&B.files===B.fonts.length;
      c(`${p.id}: full bleed: page = trim + 1/8 in a side, its TrimBox and BleedBox; ${n} page${n>1?'s':''}; every font embedded`,
        [B.pages,B.media.map(r2),B.trim.map(r2),B.bleed.map(r2),okFonts],
        [n,Array(n).fill([0,0,tw+18,th+18]),Array(n).fill([9,9,tw+9,th+9]),Array(n).fill([0,0,tw+18,th+18]),true]);
      const M=pdfFacts((await P.w.eval(`pmPiecePdf(PM_PIECES.find(x=>x.id==='${p.id}'),pmCur(),'marks')`)).doc);
      c(`${p.id}: crop marks: half an inch outside the bleed for the marks`, [M.media.map(r2),M.trim.map(r2),M.bleed.map(r2)],
        [Array(n).fill([0,0,tw+90,th+90]),Array(n).fill([45,45,tw+45,th+45]),Array(n).fill([36,36,tw+54,th+54])]);
      if(p.copy){ const C=pdfFacts((await P.w.eval(`pmPiecePdf(PM_PIECES.find(x=>x.id==='${p.id}'),pmCur(),'copy')`)).doc);
        c(`${p.id}: copy shop: the page is the trim, no bleed`, [C.media.map(r2),C.trim.map(r2),C.bleed.length], [[[0,0,tw,th]],[[0,0,tw,th]],0]); }
      c(`${p.id}: no font but Promote’s own`, /\/BaseFont \/(Helvetica|Times|Courier)/.test(B.s), false);
    });
  }
  /* where the words are: every text box as drawn, relative to the trim's top left (PRM.boxes) */
  const boxes=(id,si)=>P.J(`(()=>{ PRM.boxes=[]; pmPageSVG(PM_PIECES.find(x=>x.id==='${id}'),pmCur(),'bleed',${si}); const b=PRM.boxes; PRM.boxes=null; return b; })()`);
  await T.sec(async()=>{
    for(const p of PCS) for(let si=0;si<p.sides;si++){ const w=p.w*72, h=p.h*72, b=boxes(p.id,si);
      c(`${p.id} side ${si+1}: words inside the trim, at least 1/4 in from every edge`, b.filter(x=>x.x0<17.5||x.y0<17.5||x.x1>w-17.5||x.y1>h-17.5).map(x=>x.text), []); }
    for(const si of [0,1]) c(`door side ${si+1}: no words in the top 2.5 in (the hole)`, boxes('door',si).filter(x=>x.y0<180-0.5).map(x=>x.text), []);
    const E=boxes('eddm',1), w=792, h=450, allowed=['PRSRT STD','ECRWSS','U.S. POSTAGE','PAID','EDDM RETAIL','Local Postal Customer'];
    const inPanel=E.filter(x=>x.x1>w/2+0.5&&x.y0<h/2-0.5).map(x=>x.text);
    c('EDDM mail side: the white panel (top of the right half) holds only the postage box and “Local Postal Customer”', [inPanel.filter(t=>!allowed.includes(t)),allowed.every(t=>inPanel.includes(t))], [[],true]);
    c('EDDM mail side: words 3/8 in from the edges', E.filter(x=>x.x0<27-0.5||x.y0<27-0.5||x.x1>w-27+0.5||x.y1>h-27+0.5).map(x=>x.text), []);
    const Y=boxes('yard',0);
    c('yard sign: words 1 in from the edges, and the bottom 1.5 in clear for the stake', Y.filter(x=>x.x0<71.5||x.y0<71.5||x.x1>24*72-71.5||x.y1>18*72-108+0.5).map(x=>x.text), []);
    c('yard sign: three lines a driver can read, and the code’s line', Y.length>=3, true);
    const N=boxes('banner',0);
    c('banner: every word 2.4 in from the edges, clear of the hem and grommets', N.filter(x=>x.x0<172.3||x.y0<172.3||x.x1>72*72-172.3||x.y1>36*72-172.3).map(x=>x.text), []);
  });
}

console.log('\n-- the picture look: painted where it is painted, drawn everywhere else --');
await T.sec(async()=>{
  P.E(`pmCur().look='pic'; pmCur().alt='night'; pmDrawPieces()`); await sleep(50);
  P.q('#pmp [data-pm-paint="flyer"]').click(); await until(()=>P.E(`pmPaintState(pmCur(),'flyer')==='ok'`),5000);
  P.q('#pm-pc-door [data-pm-paint="door"]').click(); await until(()=>P.E(`pmPaintState(pmCur(),'door')==='ok'`),5000);
  const F=pdfFacts((await P.w.eval(`pmPiecePdf(PM_PIECES[0],pmCur(),'bleed')`)).doc);
  c('the painted flyer: the painting in it, the page and boxes unchanged', [/\/Subtype \/Image/.test(F.s),F.media.map(r2),F.trim.map(r2),F.files===F.fonts.length], [true,[[0,0,630,810]],[[9,9,621,801]],true]);
  const D=P.J(`(()=>{ PRM.boxes=[]; pmPageSVG(PM_PIECES.find(x=>x.id==='door'),pmCur(),'bleed',0); const b=PRM.boxes; PRM.boxes=null; return b; })()`);
  c('the painted door hanger: Terrain’s words still clear of the top 2.5 in', D.filter(x=>x.y0<179.5).map(x=>x.text), []);
  const back=pdfFacts((await P.w.eval(`pmPiecePdf(PM_PIECES.find(x=>x.id==='eddm'),pmCur(),'bleed')`)).doc);
  c('the EDDM card (no painting made): both sides drawn', /\/Subtype \/Image/.test(back.s), false);
  const ban=pdfFacts((await P.w.eval(`pmPiecePdf(PM_PIECES.find(x=>x.id==='banner'),pmCur(),'bleed')`)).doc);
  c('the banner keeps the drawn look, and says why', [/\/Subtype \/Image/.test(ban.s),/banner keeps the drawn look/.test(P.txt('#pm-pc-banner .pm-pnote'))], [false,true]);
  c('the door hanger’s back is always drawn', P.J(`pmPageSVG(PM_PIECES.find(x=>x.id==='door'),pmCur(),'bleed',1).look`), 'night');
  c('the EDDM mail side is always Terrain’s', P.J(`pmPageSVG(PM_PIECES.find(x=>x.id==='eddm'),pmCur(),'bleed',1).look`), 'night');
});

console.log('\n-- the door hanger’s guide and the order guide --');
await T.sec(async()=>{
  const G=await P.w.eval('pmDoorGuide(pmCur())'), g=pdfFacts(G.doc);
  c('the guide: one page, the hanger with room for the notes, no print boxes (it is not for printing)', [g.pages,g.media.map(r2),g.trim.length,g.bleed.length], [1,[[0,0,583.2,874.8]],0,0]);
  c('…named so nobody prints it', G.name, 'Finding Peace - Door hanger 4.25x11in - GUIDE hole and slit - do not print.pdf');
  const O=await P.w.eval('pmGuidePdf(pmCur())'), o=pdfFacts(O.doc);
  c('the order guide: a cover and a page a piece, Letter', [o.pages,o.media.every(m=>m.join()==='0,0,612,792')], [9,true]);
  c('…its fonts embedded', o.fonts.length>=2&&o.fonts.every(f=>FACES.includes(f))&&o.files===o.fonts.length, true);
  c('…named', O.name, 'Finding Peace - Order guide - how to print each piece.pdf');
  P.q('#pmp [data-pm-gpdf]').click(); await until(()=>(P.w.__saved||[]).length,5000);
  c('the Order guide button saves it', (P.w.__saved||[]).map(f=>f.name), ['Finding Peace - Order guide - how to print each piece.pdf']);
  P.q('#pm-pc-flyer [data-pm-pdf="flyer"][data-v="bleed"]').click(); await until(()=>(P.w.__saved||[]).length===2,5000);
  P.q('#pm-pc-flyer [data-pm-pdf="flyer"][data-v="copy"]').click(); await until(()=>(P.w.__saved||[]).length===3,5000);
  P.q('#pm-pc-flyer [data-pm-pdf="flyer"][data-v="marks"]').click(); await until(()=>(P.w.__saved||[]).length===4,5000);
  P.q('#pm-pc-door [data-pm-guide]').click(); await until(()=>(P.w.__saved||[]).length===5,5000);
  c('each button saves its file, named for the event, the piece, its size and its version', (P.w.__saved||[]).slice(1).map(f=>f.name),
    ['Finding Peace - Flyer 8.5x11in - full bleed.pdf','Finding Peace - Flyer 8.5x11in - copy shop.pdf','Finding Peace - Flyer 8.5x11in - crop marks.pdf',
     'Finding Peace - Door hanger 4.25x11in - GUIDE hole and slit - do not print.pdf']);
  c('…and says so', /^Saved: Finding Peace - Door hanger/.test(P.txt('#pmp [data-pm-st="door"]')), true);
  const how=P.q('#pm-pc-eddm .pm-how');
  c('“How to order it” beside each piece: where, what to ask for, what to mind', [P.qa('#pmp .pm-pc .pm-how').length,[...how.querySelectorAll('.pm-hk')].map(e=>e.textContent),/6\.125 in/.test(how.textContent)],
    [8,['Ask for','Mind these'],true]);
});

console.log('\n-- the libraries: loaded only to make a file, each pinned --');
await T.sec(async()=>{
  const lib=fs.readFileSync(path.join(ROOT,'lib','svg2pdf.umd.min.js'));
  c('svg2pdf.js (lib/, this site’s own copy): its hash is the page’s integrity value', 'sha384-'+crypto.createHash('sha384').update(lib).digest('base64'), P.J('PM_SVG2PDF_SRI'));
  c('…its licence beside it', /MIT License/.test(fs.readFileSync(path.join(ROOT,'lib','LICENSE-svg2pdf.txt'),'utf8')), true);
  c('…version 2.9.0', /svg2pdf\.js v?2\.9\.0|"2\.9\.0"|version\s*2\.9\.0/i.test(lib.toString('utf8').slice(0,600)+fs.readFileSync(path.join(ROOT,'lib','LICENSE-svg2pdf.txt'),'utf8')), true);
  c('the site’s copy command takes lib/ with it', /cp -R lib site\//.test(fs.readFileSync(path.join(ROOT,'netlify.toml'),'utf8')), true);
  c('JSZip: an exact version from cdnjs, with its integrity value', [P.J('PM_JSZIP_URL'),/^sha512-[A-Za-z0-9+/]{86}==$/.test(P.J('PM_JSZIP_SRI'))],
    ['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.2/jszip.min.js',true]);
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  c('every script Promote adds carries its integrity value', /s\.setAttribute\('integrity',sri\)/.test(html), true);
  c('jsPDF comes the way the rest of Terrain loads it', /async function pmLibs\(\)\{\n  const J=await gfLoadJsPDF\(\);/.test(html), true);
  c('nothing loaded at the start: no script tag for svg2pdf or JSZip in the page', [/<script[^>]+svg2pdf/.test(html),/<script[^>]+jszip/i.test(html)], [false,false]);
});

c('no page errors', P.errs, []);
T.done();
})();
