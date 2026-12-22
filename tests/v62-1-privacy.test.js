// v10.62.1 — the privacy policy. The pastor (8 Oct 2026): "We need the definitely privacy policy. Please write that now." (Meta's App
// Review asks for a public privacy policy address, and paid plans need one.) A page anyone can open without registering
// (terrain.church/privacy → privacy.html), in English and Spanish, linked from the app's footer, the first page and a neighbor's
// connection card, asking no other website, and saying what the code does (each fact below is held to the code it describes).
// The contact, his choice: privacy@terrain.church. Written failing-first on v10.62.0 (v79/logs/ff-v62-1-privacy.log).
const fs=require('fs'), path=require('path');
const {sleep,checker,page,ready}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const ROOT=path.join(__dirname,'..'), F=f=>{ try{ return fs.readFileSync(path.join(ROOT,f),'utf8'); }catch(e){ return ''; } };
const PV=F('privacy.html'), HTML=F('index.html'), TOML=F('netlify.toml');
const text=s=>s.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ');
const art=l=>{ const m=new RegExp(`<article lang="${l}"[^>]*>([\\s\\S]*?)</article>`).exec(PV); return m?m[1]:''; };

(async()=>{ await T.sec(async()=>{
  console.log('\n-- the page --');
  c('privacy.html exists, a page of its own (no registration), its own title', [!!PV,/<title>Privacy Policy · Terrain<\/title>/.test(PV)], [true,true]);
  c('the site\'s build publishes it, and terrain.church/privacy opens it', [/command\s*=\s*"[^"\n]*\bcp privacy\.html[^"\n]*site\//.test(TOML),/\[\[redirects\]\]\s*\n\s*from = "\/privacy"\s*\n\s*to = "\/privacy\.html"\s*\n\s*status = 200/.test(TOML)], [true,true]);
  c('it asks no other website: no outside script, stylesheet, font or picture (its links to the other pages are the site\'s own)', [/<script[^>]+src=/i.test(PV),/<link[^>]+stylesheet/i.test(PV),/@import|url\(\s*['"]?https?:/i.test(PV),/<img/i.test(PV)], [false,false,false,false]);
  c('English and Spanish, each with the same fourteen sections and the short version', [(art('en').match(/<h2 id=/g)||[]).length,(art('es').match(/<h2 id=/g)||[]).length,/class="short"/.test(art('en'))&&/class="short"/.test(art('es'))], [14,14,true]);
  c('Muraworks, a business based in Pennsylvania (never a person)', [/<b>Muraworks<\/b>, a business based in Pennsylvania/.test(PV),/<b>Muraworks<\/b>, una empresa con sede en Pensilvania/.test(PV),/Ryen|Joshua/.test(text(PV))], [true,true,false]);
  c('the contact everywhere is privacy@terrain.church, a mailto link', [(PV.match(/href="mailto:privacy@terrain\.church"/g)||[]).length>=6,(PV.match(/mailto:/g)||[]).length===(PV.match(/mailto:privacy@terrain\.church/g)||[]).length], [true,true]);
  // v10.87.1 (stale, not a regression): Churches nearby may ask Google's places when OpenStreetMap cannot be reached (his "make sure
  // everything's populating", 18 Dec 2026), so the policy's Google row says so and its date moved to 18 December 2026
  // v10.96.0 (stale, not a regression): Churches nearby widens with the reach (the pastor, 20 Dec 2026: "if you click county the Adventist
  // churches in the county it'll all show up on a map"): the policy names the Census's border lookup and its geocoder, dated 20 December 2026
  // v10.99.0 (stale, not a regression): the town calendars and the community page added to the policy, so its date is 21 December 2026
  c('a deletion section anyone can be sent to (#delete, #borrar), and the effective date', [/<h2 id="delete">/.test(PV),/<h2 id="borrar">/.test(PV),/Effective 21 December 2026/.test(PV),/Vigente desde el 21 de diciembre de 2026/.test(PV)], [true,true,true,true]);
  // v10.84.0 (stale, not a regression): the policy says what Promote's pictures send to OpenAI and keep (the pastor, 8 Dec 2026: "I love the
  // button promote I think that's vital important to this app"), so its date moved to 8 December 2026
  // v10.85.0 (stale, not a regression): it also says what the nominating committee's file keeps and who can open it (the pastor, 8 Dec 2026:
  // "it will go into a very organized file for the pastor and administrators to see, mainly the nominating committee"), so its date moved to 8 December 2026
  // v10.79.0 (stale, not a regression): the policy says what finding community resources sends to Google (the pastor, 7 Dec 2026: "it should not send
  // me to a search page … whatever is the closest to that church"), so its date moved to 7 December 2026
  // v10.70.0 (stale, not a regression): the policy says a tester code's maker sees the user's name and church (the pastor, 14 Oct 2026: "yes build
  // those codes"), so its date moved to 14 October 2026
  // v10.69.0 (stale, not a regression): the policy says what the church box sends to Google (the pastor, 11 Oct 2026: "if I say Fairview village seventh day … It actually knows what church I'm talking about"), so its date moved to 11 October 2026
  c('no "AI" or "IA" anywhere a person reads it (his rule)', /\bAI\b|\bIA\b|artificial/.test(text(PV)), false);

  console.log('\n-- what it says is what the code does --');
  const G=F('netlify/functions/gifts.mjs'), CN=F('netlify/functions/connect.mjs'), CNS=F('netlify/functions/connect-sweep.mjs'), GS=F('netlify/functions/gifts-sweep.mjs');
  c('Spiritual Gifts: two years for adults, one year under 18; a link nobody used, 30 days', [/RETENTION\. Adults two years, under-18s one year/.test(G),/const UNUSED_DAYS = 30;/.test(GS),/Two years for adults, one year for those under 18/.test(PV)], [true,true,true]);
  c('connection cards: 30 days after the pastor\'s device collects them; unused cards 30 days; adults only', [/const TAKEN_KEEP_DAYS = 30;/.test(CN),/const UNUSED_DAYS = 30;/.test(CNS),/Only adults may send a card/.test(PV)], [true,true,true]);
  // v10.94.0: a place's history is kept a year, said in the policy and done by the sweep
  c('the writing jobs 7 days, their answers 60, a place\'s history a year', [/const JOB_KEEP_MS = 7 \* 864e5/.test(F('netlify/functions/advise.mjs')),/const JOB_DAYS = 7, COUNTER_DAYS = 2, CACHE_DAYS = 60, HISTORY_DAYS = 365;/.test(F('netlify/functions/needs-sweep.mjs')),/Requests 7 days; answers 60 days; a place’s history one year/.test(PV),/las respuestas 60 días; la historia de un lugar, un año/.test(PV)], [true,true,true,true]);
  c('Digital footprint forgotten 180 days after last opened; payment events 30 days', [/if \(o\.at < day\(180\)\)/.test(F('netlify/functions/digital-sweep.mjs')),/const EVENT_DAYS = 30/.test(F('netlify/functions/account-sweep.mjs')),/opened it for 180 days/.test(PV),/payment events 30 days/.test(PV)], [true,true,true,true]);
  c('the buttons it names are the app\'s own words, in both languages', [/Delete my result/.test(HTML)&&/Delete my result/.test(PV),/Eliminar mi resultado/.test(HTML)&&/Eliminar mi resultado/.test(PV),/Remove what I sent/.test(HTML)&&/Remove what I sent/.test(PV),/Borrar lo que envié/.test(HTML)&&/Borrar lo que envié/.test(PV),/'Clear all','Borrar todo'/.test(HTML),/es:'Cuenten conmigo'/.test(HTML)&&/Cuenten conmigo/.test(PV)], [true,true,true,true,true,true]);
  c('Facebook and Instagram are not read today (Digital footprint shows a link only)', [/Terrain does not read Facebook or Instagram today/.test(PV),/Hoy Terrain no lee Facebook ni Instagram/.test(PV)], [true,true]);

  console.log('\n-- the app links it --');
  const P=page({}); await ready(P); await sleep(50);
  c('the footer: "Privacy", same site', [P.txt('#privlink'),P.q('#privlink').getAttribute('href')], ['Privacy','/privacy']);
  // v10.62.1 (the same release, with the terms): the first page's one line of links, About · Privacy · Terms
  c('the first page: "Privacy" among About · Privacy · Terms, for anyone before registering', [/<a href="\/privacy" id="gatepriv">Privacy<\/a>/.test(HTML),/\['gatepriv','Privacy','Privacidad'\]/.test(HTML)], [true,true]);
  c('a neighbor\'s card: the promise line links the policy in the card\'s language, same site, a new tab', [P.E(`cnPromiseHTML(cnWords({kind:'general',church:'Sampleton SDA',title:{en:'x'}},'es'))`).includes('<a class="cn-plink" href="/privacy?lang=es" target="_blank" rel="noopener">Política de privacidad</a>'),P.E(`cnPromiseHTML(cnWords({kind:'general',church:'Sampleton SDA',title:{en:'x'}},'en'))`).includes('href="/privacy?lang=en"')], [true,true]);
  { const S=page({lang:'es'}); await ready(S); await sleep(50); c('in Spanish the footer says "Privacidad"', S.txt('#privlink'), 'Privacidad'); }
  // v10.62.2: the terms, refunds and about pages went in an update of their own (PR #35 merged with the privacy policy alone): the six agree
  c('the six stamps agree, v10.62.1 or later', (()=>{ const v=[/TERRAIN  (v[\d.]+)/,/data-version="(v[\d.]+)"/,/terrain-version" content="(v[\d.]+)"/,/Terrain (v[\d.]+)<\/title>/,/id="ver">(v[\d.]+)</,/const VERSION = '(v[\d.]+)'/].map(r=>(r.exec(HTML)||[])[1]); return new Set(v).size===1&&/^v10\.(6[2-9]|[7-9]\d)\./.test(v[0]); })(), true);
}); T.done(); })();
