// v10.97.2 · every Promote piece shows an example. The pastor (21 Dec 2026), of v10.97.1's two sample flyers (whole flyers designed in his
// ChatGPT, the scene on top, the title, the details in boxes): "all of the flyers should have this look on all of them as examples rather
// than the generic one you put". Each of the eight pieces now opens on its example, made for one MADE-UP event (Finding Peace, Sample Valley
// church, a made-up speaker), designed whole in his ChatGPT that day, a real QR code to terrain.church set in where the piece has a code.
// "See your file" shows the drawn preview of his own event. This file was v97-1-promote-samples: its showcase of two flyers at the top of
// The pieces is gone (the Flyer's and the Handbill's examples are those two), so its checks of that box are replaced here. Failing first
// on v10.97.1.
const fs=require('fs'), path=require('path'), os=require('os');
// a folder path, or the name of whoever runs the test (read here, so no one's name is written in this public file)
const ME=(()=>{ try{ return os.userInfo().username; }catch(e){ return ''; } })();
const PRIV=new RegExp('/Users/|/home/'+(ME.length>3?'|'+ME.replace(/[^A-Za-z0-9]/g,''):''),'i');
const {pmPage,openPromote,EV,sleep,ROOT,checker}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const EX={flyer:['promote-kitchen.jpg',1024,1536],handbill:['promote-snow.jpg',1024,1536],poster:['ex-poster.jpg',1024,1583],
  eddm:['ex-eddm.jpg',1400,887],door:['ex-door.webp',604,1700],invite:['ex-invite.jpg',1024,1536],yard:['ex-yard.jpg',1336,993],banner:['ex-banner.jpg',1400,687]};
function jpegSize(b){ for(let i=2;i<b.length-9;){ if(b[i]!==0xFF){ i++; continue; } const k=b[i+1]; if(k>=0xC0&&k<=0xC2) return [b.readUInt16BE(i+7),b.readUInt16BE(i+5)]; i+=2+b.readUInt16BE(i+2); } return null; }
function webpSize(b){ // RIFF....WEBP, then VP8X (canvas size), VP8L or VP8
  if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP') return null;
  const k=b.toString('ascii',12,16);
  if(k==='VP8X') return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
  if(k==='VP8L'){ const v=b.readUInt32LE(21); return [1+(v&0x3FFF),1+((v>>14)&0x3FFF)]; }
  if(k==='VP8 ') return [b.readUInt16LE(26)&0x3FFF,b.readUInt16LE(28)&0x3FFF];
  return null; }

(async()=>{
console.log('\n-- the eight examples are in the site --');
await T.sec(()=>{
  for(const [id,[f,w,h]] of Object.entries(EX)){
    let b=null; try{ b=fs.readFileSync(path.join(ROOT,'samples',f)); }catch(e){ b=null; }
    c(id+': '+f+' is there', !!b, true);
    if(!b) continue;
    const webp=/\.webp$/.test(f);
    c(f+(webp?' is a WebP (the door hanger is cut to its shape: clear round it)':' is a JPEG'), webp?b.toString('ascii',8,12)==='WEBP':(b[0]===0xFF&&b[1]===0xD8), true);
    c(f+' is light enough for a phone (under 500 KB)', b.length<500*1024, true);
    c(f+' is its own size, '+w+' × '+h, webp?webpSize(b):jpegSize(b), [w,h]);
    c(f+' carries no one’s name or folder', PRIV.test(b.toString('latin1')), false);
  }
  const toml=fs.readFileSync(path.join(ROOT,'netlify.toml'),'utf8');
  c('the site’s copy takes samples/', /cp -R samples site\//.test(toml), true);
});

console.log('\n-- each piece opens on its example --');
const P=await pmPage({});
await openPromote(P,{...EV});
const css=()=>[...P.w.document.querySelectorAll('style')].map(x=>x.textContent).join('');
await T.sec(()=>{
  const cards=P.qa('#pmp .pm-pc');
  c('eight pieces, as before', cards.length, 8);
  c('each its own example, in the order of the pieces', cards.map(k=>{ const i=k.querySelector('.pm-pvs .pm-ex img'); return i&&i.getAttribute('src'); }),
    Object.values(EX).map(([f])=>'samples/'+f));
  const imgs=P.qa('#pmp .pm-ex img');
  c('each says what it shows: an example, the made-up event', imgs.length===8&&imgs.every(i=>/^Example /.test(i.alt)&&/made-up event/.test(i.alt)&&i.alt.length>60), true);
  c('each has its size, so nothing jumps as it loads', imgs.map(i=>[+i.getAttribute('width'),+i.getAttribute('height')]), Object.values(EX).map(([,w,h])=>[w,h]));
  c('nothing is fetched until the pieces are in view (lazy)', imgs.every(i=>i.getAttribute('loading')==='lazy'), true);
  c('the example shows, his own preview waits behind it', cards.map(k=>[k.querySelector('.pm-ex').hidden,[...k.querySelectorAll('.pm-pv')].every(v=>v.hidden)]), cards.map(()=>[false,true]));
  c('his own previews are still drawn (one a side)', P.qa('#pmp .pm-pv svg').length, P.J('PM_PIECES.reduce((n,p)=>n+p.sides.length,0)'));
  c('under each: Example · See your file', cards.map(k=>(k.querySelector('.pm-exl')||{}).textContent.replace(/\s+/g,' ').trim()), cards.map(()=>'Example · See your file'));
  c('each example a button that says it opens large', P.qa('#pmp [data-pm-ex]').every(b=>b.tagName==='BUTTON'&&/See this example large/.test(b.getAttribute('aria-label')||'')), true);
  const st=css();
  c('a hidden example or preview takes no room', /\.pm-ex\[hidden\],\.pm-pv\[hidden\]\{display:none!important\}/.test(st), true);
  c('the picture fills its place without stretching', /\.pm-ex img\{[^}]*object-fit:contain/.test(st), true);
  c('printed: his own previews, never the examples', /@media print\{ \.pm-showline,\.pm-ex,\.pm-exl\{display:none!important\} \.pm-pv\[hidden\]\{display:flex!important\} \}/.test(st), true);
});

console.log('\n-- one line says what they are; no showcase box above --');
await T.sec(()=>{
  const line=P.q('#pm-s3 #pm-showline'), look=P.q('#pm-s3 #pm-look');
  c('v10.97.1’s box of two sample flyers is gone (they are the Flyer’s and the Handbill’s examples)', [!!P.q('#pmp .pm-show'),!!P.q('#pmp [data-pm-sample]'),/Sample flyers/.test(P.q('#pmp').textContent)], [false,false,false]);
  c('the line is in step 3, above the look and the pieces', !!(line&&look&&(line.compareDocumentPosition(look)&P.w.Node.DOCUMENT_POSITION_FOLLOWING)), true);
  const t=line?line.textContent:'';
  c('a made-up event, said so', /made-up event/.test(t), true);
  c('how to see his own', /See your file/.test(t)&&/your own event/.test(t), true);
  c('with the picture service: where to get a painted picture of his own', /choose Picture below/.test(t), true);
  c('never promises his event comes out like these', /like these|looks like this/.test(t), false);
  c('never the painter’s name', /\bAI\b|OpenAI|ChatGPT|Claude|Anthropic/.test(t+P.qa('#pmp .pm-ex img').map(i=>i.alt).join(' ')+P.q('#pmp').textContent), false);
});

console.log('\n-- See your file, and back --');
await T.sec(async()=>{
  const card=P.q('#pm-pc-flyer');
  card.querySelector('[data-pm-own]').focus(); card.querySelector('[data-pm-own]').click(); await sleep(20);
  c('his own flyer shows, the example hides', [card.querySelector('.pm-ex').hidden,[...card.querySelectorAll('.pm-pv')].every(v=>!v.hidden)], [true,true]);
  c('the line: Your file · See the example', card.querySelector('.pm-exl').textContent.replace(/\s+/g,' ').trim(), 'Your file · See the example');
  c('the keyboard stays on the link', P.w.document.activeElement===card.querySelector('[data-pm-own]'), true);
  c('the other pieces keep their examples', P.qa('#pmp .pm-pc:not(#pm-pc-flyer) .pm-ex').every(b=>!b.hidden), true);
  const keep=P.q('#pm-pc-poster .pm-ex img');
  const t=P.q('#pmp [name="t"]'); t.value='Finding Peace Together'; t.dispatchEvent(new P.w.Event('input',{bubbles:true})); await sleep(600);
  const card2=P.q('#pm-pc-flyer');
  c('typing keeps his choice', [card2.querySelector('.pm-ex').hidden,[...card2.querySelectorAll('.pm-pv')].every(v=>!v.hidden)], [true,true]);
  c('typing never reloads an example (the same picture stays: no flash)', !!keep&&P.q('#pm-pc-poster .pm-ex img')===keep, true);
  card2.querySelector('[data-pm-own]').click(); await sleep(20);
  c('See the example brings it back', [card2.querySelector('.pm-ex').hidden,[...card2.querySelectorAll('.pm-pv')].every(v=>v.hidden),card2.querySelector('.pm-exl').textContent.replace(/\s+/g,' ').trim()], [false,true,'Example · See your file']);
  t.value=EV.t; t.dispatchEvent(new P.w.Event('input',{bubbles:true})); await sleep(600);
});

console.log('\n-- a tap shows it large; Close and the backdrop close it --');
await T.sec(async()=>{
  P.q('#pm-pc-eddm [data-pm-ex]').click(); await sleep(30);
  const d=P.q('#pm-big');
  c('the large view opens', !!(d&&d.hasAttribute('open')), true);
  c('with the piece tapped', d&&d.querySelector('img').getAttribute('src'), 'samples/ex-eddm.jpg');
  c('and its words', d&&/mail card/.test(d.querySelector('img').alt), true);
  const x=d&&d.querySelector('[data-pm-bigx]');
  c('a Close button', x&&x.textContent.trim(), 'Close');
  x.click(); await sleep(20);
  c('Close closes it', d.hasAttribute('open'), false);
  c('the keyboard goes back to the piece tapped', P.w.document.activeElement===P.q('#pm-pc-eddm [data-pm-ex]'), true);
  P.q('#pm-pc-door [data-pm-ex]').click(); await sleep(30);
  c('another opens', d.querySelector('img').getAttribute('src'), 'samples/ex-door.webp');
  d.dispatchEvent(new P.w.MouseEvent('click',{bubbles:true})); await sleep(20);
  c('a tap outside it closes it', d.hasAttribute('open'), false);
  c('one large view, never two', P.qa('#pm-big').length, 1);
});

console.log('\n-- Make the picture turns its own size to his file --');
await T.sec(async()=>{
  const b=P.q('#pmp [data-pm-paint="flyer"]');
  c('the Picture look offers Make the picture', !!b, true);
  b.click(); await sleep(80);
  c('the flyer card shows his file (the painting comes there)', P.J('pmOwn().flyer'), true);
  await sleep(500);
  const card=P.q('#pm-pc-flyer');
  c('…drawn so', [card.querySelector('.pm-ex').hidden,card.querySelector('.pm-exl').textContent.replace(/\s+/g,' ').trim()], [true,'Your file · See the example']);
  c('the half-sheet pieces keep their examples', [P.q('#pm-pc-handbill .pm-ex').hidden,P.q('#pm-pc-poster .pm-ex').hidden], [false,false]);
});

console.log('\n-- in Spanish --');
await T.sec(async()=>{
  const Q=await pmPage({lang:'es'});
  await openPromote(Q,{...EV});
  const t=Q.q('#pm-s3 #pm-showline').textContent;
  c('the line', /evento inventado/.test(t)&&/Ver su archivo/.test(t)&&/elija Imagen abajo/.test(t), true);
  c('under each piece', Q.qa('#pmp .pm-exl').map(l=>l.textContent.replace(/\s+/g,' ').trim()), Q.qa('#pmp .pm-exl').map(()=>'Ejemplo · Ver su archivo'));
  c('the alt words', Q.qa('#pmp .pm-ex img').every(i=>/de ejemplo/.test(i.alt)&&/evento inventado/.test(i.alt)), true);
  c('the button’s name', Q.qa('#pmp [data-pm-ex]').every(b=>/Ver este ejemplo en grande/.test(b.getAttribute('aria-label')||'')), true);
  Q.q('#pm-pc-invite [data-pm-own]').click(); await sleep(20);
  c('Su archivo · Ver el ejemplo', Q.q('#pm-pc-invite .pm-exl').textContent.replace(/\s+/g,' ').trim(), 'Su archivo · Ver el ejemplo');
  Q.q('#pm-pc-yard [data-pm-ex]').click(); await sleep(30);
  c('Close in Spanish', Q.q('#pm-big [data-pm-bigx]').textContent.trim(), 'Cerrar');
});

console.log('\n-- with the picture service off, the examples still show, with no button promised --');
await T.sec(async()=>{
  const Q=await pmPage({pic:'off'});
  await openPromote(Q,{...EV});
  await sleep(100);
  c('still eight', Q.qa('#pmp .pm-ex img').length, 8);
  const t=Q.q('#pm-s3 #pm-showline').textContent;
  c('no Picture promised', /Picture|Make the picture/.test(t), false);
  c('the line still says what they are', /made-up event/.test(t)&&/See your file/.test(t), true);
});

T.done();
})().catch(e=>{ console.error(e); process.exit(1); });
