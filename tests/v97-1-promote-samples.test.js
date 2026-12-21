// v10.97.1 · Promote shows its best flyers. The pastor (21 Dec 2026), practising for the conference call: "where it said the promote I like
// it, but you don't have the good pictures when I show it to them. I want them to see the best flyers the look of the flyers not the
// generic ones … the ones that you created before they look so nice so if you could have those up, that would be great."
// Two sample flyers for a MADE-UP event ("Finding Peace", Sample Valley church, a made-up speaker) stand at the top of The pieces, a tap
// to see each one full size. Failing first on v10.97.0. Then (21 Dec 2026) he found words laid over a picture "very very cheap": the
// samples are now whole flyers designed in his ChatGPT, the scene whole on top, the title, the details in boxes, a real QR code.
const fs=require('fs'), path=require('path');
const {pmPage,openPromote,EV,sleep,ROOT,checker}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const SAMPLES=['promote-kitchen.jpg','promote-snow.jpg'];

(async()=>{
console.log('\n-- the two pictures are in the site --');
await T.sec(()=>{
  for(const f of SAMPLES){
    let b=null; try{ b=fs.readFileSync(path.join(ROOT,'samples',f)); }catch(e){ b=null; }
    c(f+' is there', !!b, true);
    if(!b) continue;
    c(f+' is a JPEG', b[0]===0xFF&&b[1]===0xD8, true);
    c(f+' is light enough for a phone (under 500 KB)', b.length<500*1024, true);
    let wh=null; for(let i=2;i<b.length-9;){ if(b[i]!==0xFF){ i++; continue; } const k=b[i+1]; if(k>=0xC0&&k<=0xC2){ wh=[b.readUInt16BE(i+7),b.readUInt16BE(i+5)]; break; } i+=2+b.readUInt16BE(i+2); }
    c(f+' is a flyer’s shape, 1024 × 1536', wh, [1024,1536]);
    c(f+' carries no one’s name or folder', /Users\/|righteous|videovision/i.test(b.toString('latin1')), false);
  }
  const toml=fs.readFileSync(path.join(ROOT,'netlify.toml'),'utf8');
  c('the site’s copy takes samples/', /cp -R samples site\//.test(toml), true);
});

console.log('\n-- at the top of The pieces, large --');
const P=await pmPage({});
await openPromote(P,{...EV});
await T.sec(()=>{
  const s3=P.q('#pm-s3'), show=P.q('#pm-s3 .pm-show'), look=P.q('#pm-s3 #pm-look');
  c('the samples are in step 3', !!show, true);
  c('above the look and the pieces', !!(show&&look&&(show.compareDocumentPosition(look)&P.w.Node.DOCUMENT_POSITION_FOLLOWING)), true);
  const imgs=show?[...show.querySelectorAll('img')]:[];
  c('two flyers', imgs.map(i=>i.getAttribute('src')), SAMPLES.map(f=>'samples/'+f));
  c('each says what it shows', imgs.length===2&&imgs.every(i=>/Finding Peace/.test(i.alt)&&i.alt.length>40), true);
  c('each has its size, so nothing jumps as it loads', imgs.length===2&&imgs.every(i=>i.getAttribute('width')==='1024'&&i.getAttribute('height')==='1536'), true);
  c('nothing is fetched until Promote opens (lazy)', imgs.length===2&&imgs.every(i=>i.getAttribute('loading')==='lazy'), true);
  c('two side by side, never one alone', /\.pm-showg\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test([...P.w.document.querySelectorAll('style')].map(x=>x.textContent).join('')), true);
  const t=show?show.textContent:'';
  c('named as samples', /Sample flyers/.test(t), true);
  c('it says how to get one like them', /Make the picture/.test(t)&&/about a minute/.test(t), true);
  // 21 Dec 2026: the samples are whole flyers designed by the painter (picture, title, boxes); Make the picture paints only the picture,
  // so the line must never promise his event comes out "like these".
  c('never promises his event comes out like these', /like these/.test(t), false);
  c('never the painter’s name', /\bAI\b|OpenAI|ChatGPT|Claude|Anthropic/.test(t+imgs.map(i=>i.alt).join(' ')), false);
  c('a made-up event, said so', /made-up event/.test(t), true);
  c('the samples are not printed with the page', /@media print\{[^}]*\.pm-show\{display:none!important\}/.test([...P.w.document.querySelectorAll('style')].map(x=>x.textContent).join('')), true);
});

console.log('\n-- a tap shows it large; Close and the backdrop close it --');
await T.sec(async()=>{
  const btn=P.qa('#pm-s3 .pm-show [data-pm-sample]');
  c('each picture is a button', btn.length, 2);
  c('its name says it opens large', btn.length===2&&btn.every(b=>/See this sample flyer large/.test(b.getAttribute('aria-label')||'')), true);
  btn[1].click(); await sleep(30);
  const d=P.q('#pm-big');
  c('the large view opens', !!(d&&d.hasAttribute('open')), true);
  c('with the flyer tapped', d&&d.querySelector('img').getAttribute('src'), 'samples/promote-snow.jpg');
  c('and its words', d&&/couple/.test(d.querySelector('img').alt), true);
  const x=d&&d.querySelector('[data-pm-bigx]');
  c('a Close button', x&&x.textContent.trim(), 'Close');
  x.click(); await sleep(20);
  c('Close closes it', d.hasAttribute('open'), false);
  btn[0].click(); await sleep(30);
  c('the other one opens', d.querySelector('img').getAttribute('src'), 'samples/promote-kitchen.jpg');
  d.dispatchEvent(new P.w.MouseEvent('click',{bubbles:true})); await sleep(20);
  c('a tap outside the flyer closes it', d.hasAttribute('open'), false);
  c('one large view, never two', P.qa('#pm-big').length, 1);
});

console.log('\n-- typing does not reload the pictures --');
await T.sec(async()=>{
  const before=P.q('#pm-s3 .pm-show img');
  const t=P.q('#pmp [name="t"]'); t.value='Finding Peace Together'; t.dispatchEvent(new P.w.Event('input',{bubbles:true})); await sleep(600);
  c('the same picture stays (no flash)', !!before&&P.q('#pm-s3 .pm-show img')===before, true);
});

console.log('\n-- with the picture service off, the samples still show, with no button promised --');
await T.sec(async()=>{
  const Q=await pmPage({pic:'off'});
  await openPromote(Q,{...EV});
  await sleep(100);
  const show=Q.q('#pm-s3 .pm-show');
  c('still there', !!show&&show.querySelectorAll('img').length===2, true);
  c('no Make the picture promised', !!show&&/Make the picture/.test(show.textContent), false);
});

console.log('\n-- in Spanish --');
await T.sec(async()=>{
  const Q=await pmPage({lang:'es'});
  await openPromote(Q,{...EV});
  const show=Q.q('#pm-s3 .pm-show');
  const t=show?show.textContent:'';
  c('the heading', /Volantes de muestra/.test(t), true);
  c('how to get one', /Hacer la imagen/.test(t), true);
  c('the alt words', show&&[...show.querySelectorAll('img')].every(i=>/Finding Peace/.test(i.alt)&&/volante de muestra/i.test(i.alt)), true);
  c('the button’s name', show&&[...show.querySelectorAll('[data-pm-sample]')].every(b=>/Ver este volante de muestra en grande/.test(b.getAttribute('aria-label')||'')), true);
  show.querySelector('[data-pm-sample]').click(); await sleep(30);
  c('Close in Spanish', Q.q('#pm-big [data-pm-bigx]').textContent.trim(), 'Cerrar');
});

T.done();
})().catch(e=>{ console.error(e); process.exit(1); });
