// v10.88.9 · the QR code file comes from Terrain's own site. Until now every code (Promote's flyers, the gifts link, connection cards, the
// live slides) waited on cdnjs; with that site down or blocked no code was drawn. The pastor said yes to keeping the file here (19 Dec 2026).
// The same file, the same integrity value, the same pattern as jsPDF's (v10.88.2). Written failing-first on v10.88.8. No network.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const H = require('./v43-helpers.js');
const { c, page, ready, done, until, FX, SEED, ROOT, html } = H;
const DATA = { ...FX.DATA, geo: { ...FX.DATA.geo, matched: SEED('purchase')['terrain-churches-v1'].churches['sample-sampleton-sda'].address } };
(async () => {
  const lib = path.join(ROOT, 'lib', 'qrcode.min.js'), has = fs.existsSync(lib), src = has ? fs.readFileSync(lib, 'utf8') : '';
  const fresh = async () => { const P = await ready(page('purchase', 'en', { data: DATA })); P.w.eval('window.qrcode=undefined; GF_QR_P=null'); return P; };
  const tags = P => [...P.w.document.querySelectorAll('script[src*="qrcode"]')];
  const ask = P => P.w.eval(`window.__r=null; gfLoadQR().then(Q=>{window.__r='ok '+(typeof Q)},e=>{window.__r='no '+e.message}); 1`);
  const fire = (P, t, n) => t && t.dispatchEvent(new P.w.Event(n));

  console.log('\n-- the file --');
  const P = await fresh(), SRI = P.E('GF_QR_SRI');
  c('lib/ holds the QR file, and it is the one its integrity value names', [has, has && 'sha512-' + crypto.createHash('sha512').update(fs.readFileSync(lib)).digest('base64') === SRI], [true, true]);
  const licence = path.join(ROOT, 'lib', 'LICENSE-qrcode.txt');
  c('its license is beside it, with its maker\'s name', fs.existsSync(licence) && /Kazuhiko Arase/.test(fs.readFileSync(licence, 'utf8')) && /Permission is hereby granted/.test(fs.readFileSync(licence, 'utf8')), true);
  c('the site\'s copy takes lib/', /cp -R lib site\//.test(fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8')), true);

  console.log('\n-- this site first, the other only if it fails --');
  ask(P);
  c('the first ask goes to this site, pinned, and nowhere else', tags(P).map(s => [s.src, s.getAttribute('integrity') === SRI]), [['https://pastorshub.org/lib/qrcode.min.js', true]]);
  ask(P);
  c('asked for twice at once: still one file', tags(P).length, 1);
  if (has) P.w.eval(src);
  fire(P, tags(P)[0], 'load'); await until(() => P.w.__r, 2000);
  c('it loads and the other site is never asked', [P.w.__r, tags(P).some(s => /cdnjs/.test(s.src))], ['ok function', false]);

  console.log('\n-- the real file draws real codes --');
  const rows = t => P.J(`(()=>{ const r=typeof window.qrcode==='function'?gfQRRows(window.qrcode,${JSON.stringify(t)}):null; return r&&[r.length,r.every(x=>/^[01]+$/.test(x)&&x.length===r.length),r[0].slice(0,7),r[6].slice(0,7)]; })()`);
  const short = rows('https://terrain.church/#live=SAMPLEROOM');
  c('a link: a square of 0 and 1 with its corner marks', short && [short[0] >= 25, short[1], short[2], short[3]], [true, true, '1111111', '1111111']);
  const long = rows('https://www.google.com/maps/dir/?api=1&destination=Greater+Sampleton+Spanish+and+English+Seventh-day+Adventist+Church+Fellowship+Hall,+1010+Sample+Mill+Road,+Sampleton,+PA+18974');
  c('long directions: a bigger square, still whole', long && short && [long[0] > short[0], long[1]], [true, true]);

  console.log('\n-- when it fails --');
  const F = await fresh(); ask(F); fire(F, tags(F)[0], 'error'); await until(() => tags(F).some(s => /cdnjs/.test(s.src)), 2000);
  c('the other copy is asked for, pinned the same way, and the failed one is gone', tags(F).map(s => [s.src.split('/')[2], s.getAttribute('integrity') === SRI, s.getAttribute('crossorigin'), s.getAttribute('referrerpolicy')]), [['cdnjs.cloudflare.com', true, 'anonymous', 'no-referrer']]);
  fire(F, tags(F)[0], 'error'); await until(() => F.w.__r, 2000);
  c('both fail: it says so, nothing is left behind, and a later ask tries again', [String(F.w.__r).slice(0, 2), tags(F).length, F.E('GF_QR_P')], ['no', 0, null]);
  ask(F); c('…this site first again', tags(F).map(s => s.src), ['https://pastorshub.org/lib/qrcode.min.js']);

  console.log('\n-- the version --');
  const v = [...html.matchAll(/TERRAIN {2}(v[\d.]+)|data-version="(v[\d.]+)"|name="terrain-version" content="(v[\d.]+)"|<title>[^<]*Terrain (v[\d.]+)<\/title>|id="ver">(v[\d.]+)<|const VERSION = '(v[\d.]+)'/g)].map(m => m.slice(1).find(Boolean));
  c('the six stamps agree', [v.length, new Set(v).size], [6, 1]);
  done();
})();
