// v10.83.0 — "Discounts and free tools", the fifth kind in Learn from other conferences › Resources for your church.
// The pastor (8 Dec 2026) asked whether the church discounts shown at a conference meeting (Goodstack, Zoom, Canva, Google…) were in
// Terrain; they were not. Then: "My understanding is there's more than just good stack and if you could do some research and put those
// links in as well, so people have options." The research checked every program on its own official pages on 8 Dec 2026; the data is
// tools/conferences/src/deals.json → conferences/resources.json's `deals` (resources.mjs packDeals).
// Covered: the data's rules (every link https, no person's name, no standalone "AI" / "IA" and no writing assistant or its maker's name, the
// conference's own email left out), the builder stopping on a bad record, the tab and its count, the order inside it (Get verified once,
// the three groups in the shortlist's order, which portal, may refuse churches, the line to confirm), a chip, the portal table, the
// links, Spanish labels, the five-tab layout (five across; under 720 px three and two, each row filling the width) and words from the
// data staying words. Written failing-first on v10.82.0 (origin/main).
// Before merging (8 Dec 2026), the pastor's rule that pastors never see "OpenAI", "ChatGPT", "Claude" or "AI" anywhere in Terrain: the two
// writing assistants' offers taken out (48 programs → 46, the free tools 30 → 28), their names out of Goodstack's lines, and the build
// refusing OpenAI, ChatGPT, Claude, Anthropic, Gemini and Copilot as whole words (so "Philanthropic" stays).
const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('fs'), path=require('path');
const {pathToFileURL}=require('url');
const ROOT=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
let pass=0,fail=0;
const c=(n,g,e=true)=>{const ok=JSON.stringify(g)===JSON.stringify(e);console.log((ok?'  PASS  ':'  FAIL  ')+n);if(!ok){console.log('    got:',JSON.stringify(g).slice(0,600));console.log('    want:',JSON.stringify(e).slice(0,300));fail++}else pass++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,ms=8000){ const t=Date.now(); while(Date.now()-t<ms){ try{ if(f()) return true; }catch(e){} await sleep(25); } return false; }
const NB=' ';
const TOK='r1.AbCdEfGhIjKl.lx2abc.'+'A'.repeat(32);
const REG=conf=>({name:'Joshua Mura',email:'jm@example.org',church:'Bucks County SDA',conf,role:'pastor',synced:true,tok:TOK});
const served=p=>{ const f=path.join(ROOT,'conferences',p); return fs.existsSync(f)?fs.readFileSync(f,'utf8'):null; };
const resp=(status,body)=>({ok:status>=200&&status<300,status,text:async()=>body,json:async()=>JSON.parse(body)});
/* o.lang; o.tamper(path,json) */
function page(o){
  o=o||{};
  const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(e.message));
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://terrain.church/',pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){ w.scrollTo=()=>{}; w.scrollBy=()=>{}; w.Element.prototype.scrollIntoView=function(){};
      if(o.lang) w.localStorage.setItem('terrain-lang',o.lang);
      w.localStorage.setItem('terrain-reg',JSON.stringify(REG('Pennsylvania')));
      w.fetch=async(u)=>{ u=String(u);
        if(/functions\/census\?check=1/.test(u)) return resp(200,JSON.stringify({required:false,ok:true,register:true,regRequired:true,regOk:true}));
        if(/functions\//.test(u)) return resp(503,'{"ok":false}');
        const m=/^\/conferences\/([a-z/.-]+\.json)(\?v=[0-9a-f]+)?$/.exec(u);
        if(m){ let t=served(m[1]); if(t==null) return resp(404,'{}'); if(o.tamper){ const j=o.tamper(m[1],JSON.parse(t)); if(j) t=JSON.stringify(j); } return resp(200,t); }
        return new Promise(()=>{}); }; }});
  const w=dom.window;
  return {w,errs,E:s=>w.eval(s),q:s=>w.document.querySelector(s),qa:s=>[...w.document.querySelectorAll(s)],
    txt:s=>{ const e=typeof s==='string'?w.document.querySelector(s):s; return e?e.textContent.replace(/\s+/g,' ').trim():null; }};
}
async function openRes(P){ await until(()=>P.E('ACCESS_CHECKED')); await sleep(60); P.E("openTool('compare')");
  await until(()=>P.q('#cmp-resg .cmp-rtab')); await sleep(30); }
async function openDeals(P){ await openRes(P); const b=P.q('[data-cmp-rtab="deals"]'); if(b){ b.click(); await sleep(30); } return !!b; }
// every word a person reads in the deals (links, ids and codes left out: id, group, chip, way through, link kind, dates), with where it is
const CODES=new Set(['u','id','g','el','th','k','ck','checked']);
function words(v,k,out,at){ out=out||[]; at=at||'deals';
  if(typeof v==='string'){ if(!/^https:\/\//.test(v)&&!CODES.has(k)) out.push([at,v]); }
  else if(Array.isArray(v)) v.forEach((x,i)=>words(x,k,out,at+'['+i+']'));
  else if(v&&typeof v==='object') for(const [kk,x] of Object.entries(v)) words(x,kk,out,at+'.'+kk);
  return out; }
const AI=/\bAI\b|\bIA\b|artificial intelligence|inteligencia artificial/i;
const ASSIST=['OpenAI','ChatGPT','Claude','Anthropic','Gemini','Copilot'], ASSIST_RE=new RegExp('\\b(?:'+ASSIST.join('|')+')\\b','i');

(async()=>{ try{
  console.log('\n-- the data: conferences/resources.json carries the deals --');
  const R=JSON.parse(served('resources.json')||'{}'), D=R.deals||null;
  c('resources.json has the deals, checked 8 Dec 2026', D?[typeof D,D.checked]:null, ['object','2026-12-08']);
  const I=D&&Array.isArray(D.items)?D.items:[];
  const G=g=>I.filter(x=>x.g===g);
  c('46 programs: Goodstack, 28 free or discounted tools, 7 church software, 10 from the Adventist church', [I.length,G('get-verified').map(x=>x.id),G('free-tools').length,G('church-software').length,G('adventist').length], [46,['goodstack'],28,7,10]);
  c('each has a name, who runs it, what you get, a chip (yes, partly or unclear: never no) and how you get it', I.length>0&&I.every(x=>x.n&&x.by&&x.w&&['yes','partly','unclear'].includes(x.el)&&typeof x.th==='string'&&x.ck==='2026-12-08'));
  c('…its website first, then How to apply and Who qualifies when the research has them: three links at most', I.length>0&&I.every(x=>Array.isArray(x.l)&&x.l.length>=1&&x.l.length<=3&&x.l[0].k==='site'&&x.l.every(o=>['site','apply','rules'].includes(o.k))));
  const links=D?[...I.flatMap(x=>x.l.map(o=>o.u)),...(D.portals||[]).map(p=>p.u).filter(Boolean),D.candid&&D.candid.u,...(D.refuse||[]).map(r=>r.u).filter(Boolean)]:[];
  c('every link https, no quote or space in it', links.length>60&&links.every(u=>/^https:\/\/[^\s"'<>]+$/.test(u)), true);
  const W=words(D);
  c('no standalone "AI" or "IA" anywhere a person reads', W.length>100?W.filter(([,s])=>AI.test(s)).map(([a])=>a):null, []);
  c('no person\'s name: no email address, no title before a name', W.filter(([,s])=>/[^\s@]+@[a-z0-9-]+\.[a-z]/i.test(s)||/\b(?:Pastor|Elder|Dr|Mr|Mrs|Ms|Rev)\.?\s+[A-Z][a-z]+/.test(s)).map(([a])=>a), []);
  c('the conference is always "your conference" (its treasury), never its email: "conference" only after "your", "asociación" only after "su"',
    W.filter(([,s])=>/(?<!your )\bconference\b/i.test(s)||/(?<!su )\basociación\b/i.test(s)).map(([a,s])=>a+': '+s.slice(0,60)), []);
  c('…and the steps send the pastor to "your conference treasury"', D?/your conference treasury/.test(D.verify.steps[0].en)&&/tesorería de su asociación/.test(D.verify.steps[0].es):false, true);
  const one=id=>I.find(x=>x.id===id)||{};
  // the pastor's rule (before merging): no writing assistant among the programs, and none of their names anywhere a person reads
  c('no writing assistant among the programs (no Claude, no ChatGPT: the pastor\'s rule)', I.filter(x=>ASSIST_RE.test(x.id.replace(/-/g,' '))||ASSIST_RE.test(x.n)||ASSIST_RE.test(x.by)).map(x=>x.id), []);
  c('…none of OpenAI, ChatGPT, Claude, Anthropic, Gemini or Copilot anywhere in the served resources.json (words, names, links)', (()=>{ const t=served('resources.json')||''; return t.length>1000?ASSIST.filter(w=>new RegExp('\\b'+w+'\\b','i').test(t)):null; })(), []);
  c('…and Goodstack\'s lines name the companies that use it without them: "…Atlassian and Docusign" / "…Atlassian y Docusign"',
    D?[/Asana, Atlassian and Docusign all use it;/.test(one('goodstack').w),/Asana, Atlassian and Docusign$/.test(D.portals[0].for.en),/Asana, Atlassian y Docusign$/.test(D.portals[0].for.es)]:null, [true,true,true]);
  c('the shortlist first, in its order (Google for Nonprofits and Workspace 3, Ad Grants 4, Microsoft 5, Adobe Express 6, Canva 7, YouTube 8, Zoom 9, Acrobat 13, the free streaming plans 14), then Asana, the first that churches can get',
    G('free-tools').slice(0,12).map(x=>x.id), ['google-for-nonprofits','google-workspace-nonprofits','google-ad-grants','microsoft-nonprofits','adobe-express-premium','canva-nonprofits','youtube-nonprofit-program','zoom-cares','adobe-acrobat-pro-nonprofit','restream-free','streamyard-free','asana-nonprofits']);
  c('…then churches can get it, partly, ask first', G('free-tools').slice(12).map(x=>x.el).join(',').replace(/(\w+)(,\1)+/g,'$1'), 'yes,partly,unclear');
  c('From the Adventist church: AdventistGiving 1, Frame 2, Thrive 11, the Learning Community 12; Church software: Planning Center 10 first',
    [G('adventist').slice(0,4).map(x=>x.id),G('church-software')[0]&&G('church-software')[0].id], [['adventistgiving','frame-adventist-connect','thrive-adventist-connect','adventist-learning-community'],'planning-center-free']);
  c('a program that leaves churches out is no card (Slack): it is on the "may refuse churches" list, with GitHub, Constant Contact, Canva, Meta and YouTube Giving, and AmazonSmile',
    [I.some(x=>/slack/i.test(x.id)),D?D.refuse.map(r=>r.n):null], [false,['Slack','GitHub','Constant Contact','Canva','Facebook and Instagram fundraisers, YouTube Giving','AmazonSmile']]);
  c('get verified once: the steps, what to have ready and which EIN, in English and Spanish',
    D?[D.verify.steps.length,D.verify.ready.length>=5,[D.verify.lead,...D.verify.steps,...D.verify.ready,D.verify.ein].every(o=>o.en&&o.es&&o.en!==o.es),/TechSoup wants the denomination's EIN\. Goodstack, Google, Candid and Benevity want the church's own EIN/.test(D.verify.ein.en)]:null, [6,true,true,true]);
  c('the portal comparison: Goodstack, TechSoup, Benevity, Direct, each with six rows in English and Spanish; Candid below',
    D?[D.portals.map(p=>p.id),D.portals.every(p=>['what','cost','for','uploads','time','when'].every(r=>p[r]&&p[r].en&&p[r].es)),D.candid.n]:null, [['goodstack','techsoup','benevity','direct'],true,'Candid (GuideStar)']);

  console.log('\n-- the builder stops on a bad record (tools/conferences/resources.mjs packDeals) --');
  const M=await import(pathToFileURL(path.join(ROOT,'tools/conferences/resources.mjs')).href);
  const SRC=fs.existsSync(path.join(ROOT,'tools/conferences/src/deals.json'))?JSON.parse(fs.readFileSync(path.join(ROOT,'tools/conferences/src/deals.json'),'utf8')):null;
  c('packDeals and src/deals.json are there', [typeof M.packDeals,!!SRC], ['function',true]);
  if(typeof M.packDeals==='function'&&SRC){
    c('the source makes exactly the served deals', JSON.stringify(M.packDeals(SRC)), JSON.stringify(D));
    const stops=(why,f)=>{ const x=JSON.parse(JSON.stringify(SRC)); f(x); let e=null; try{ M.packDeals(x); }catch(err){ e=String(err.message||err); } c('it stops on '+why, !!e&&e.length>0, true); };
    stops('a link that is not https', x=>{ x.items[3].links.site='http://www.google.com/nonprofits/'; });
    stops('a portal link that is not https', x=>{ x.portals[1].url='http://www.techsoup.org/'; });
    stops('a missing website', x=>{ delete x.items[5].links.site; });
    stops('a missing "what you get"', x=>{ delete x.items[7].what; });
    stops('a missing Spanish step', x=>{ delete x.verify.steps[2].es; });
    stops('an unknown chip', x=>{ x.items[2].eligible='maybe'; });
    stops('a program that leaves churches out, as a card', x=>{ x.items[2].eligible='no'; });
    stops('a standalone "AI"', x=>{ x.items[10].what='The best AI tool for churches.'; });
    stops('a standalone "IA" in Spanish', x=>{ x.verify.ready[1].es='Una herramienta de IA.'; });
    // the pastor's rule: the writing assistants and their makers, each refused by name (in a card's name, who runs it, a portal's line)
    const stopsN=(why,f)=>{ const x=JSON.parse(JSON.stringify(SRC)); f(x); let e=''; try{ M.packDeals(x); }catch(err){ e=String(err.message||err); } c('it stops on '+why, /writing assistants\x27 names are never shown/.test(e), true); };
    stopsN('"OpenAI" (who runs a card)', x=>{ x.items[10].run_by='OpenAI'; });
    stopsN('"ChatGPT" (a card\'s name)', x=>{ x.items[10].name='ChatGPT Business'; });
    stopsN('"Claude" (a portal\'s line)', x=>{ x.portals[0].for.en=x.portals[0].for.en+', Claude'; });
    stopsN('"Anthropic" (who runs a card)', x=>{ x.items[11].run_by='Anthropic'; });
    stopsN('"Gemini" (what you get)', x=>{ x.items[2].what='Workspace with Gemini included.'; });
    stopsN('"Copilot" in Spanish (a step)', x=>{ x.verify.steps[3].es='Active Copilot después.'; });
    { const x=JSON.parse(JSON.stringify(SRC)); x.items[10].what='A grant from a philanthropic foundation.'; let e=null; try{ M.packDeals(x); }catch(err){ e=String(err.message||err); }
      c('…but "philanthropic" is not refused (a whole word only)', e, null); }
    stops('an email address in the words', x=>{ x.verify.steps[0].en='Write to treasurer@example.org for the letters.'; });
    stops('a person\'s name with a title', x=>{ x.refuse[0].text.en='Elder Johnson says churches cannot apply.'; });
    stops('an unknown way through', x=>{ x.items[4].through='somewhere'; });
    stops('the same program twice', x=>{ x.items.push(JSON.parse(JSON.stringify(x.items[1]))); });
  }

  console.log('\n-- the tab: five kinds, the fifth Discounts and free tools --');
  const P=page(); await openRes(P);
  const tabs=P.qa('[data-cmp-rtab]');
  c('five tabs; the fifth "Discounts and free tools"', tabs.map(b=>b.querySelector('.lb').textContent), ['Money you can ask for','Free materials','Training','What the church is doing now','Discounts and free tools']);
  const dt=P.q('[data-cmp-rtab="deals"]');
  c('…a tab like the others: its own colour (pink), a small line picture (a price tag), its count in a pill: 46',
    dt?[dt.getAttribute('role'),/--k:var\(--m-people\)/.test(dt.getAttribute('style')||''),!!dt.querySelector('.ic svg path'),dt.querySelector('.n').textContent]:null, ['tab',true,true,'46']);
  c('…the row knows it holds five (for the layout)', P.q('.cmp-rtabs')&&P.q('.cmp-rtabs').getAttribute('data-n'), '5');
  c('…Money stays open first', tabs.map(b=>b.getAttribute('aria-selected')), ['true','false','false','false','false']);
  await openDeals(P);
  c('a tap opens it', [P.q('[data-cmp-rtab="deals"]')&&P.q('[data-cmp-rtab="deals"]').getAttribute('aria-selected'),P.q('#cmp-rpanel')&&P.q('#cmp-rpanel').getAttribute('aria-labelledby')], ['true','cmp-rt-deals']);
  c('inside, in order: Get verified once, the three groups, which portal, may refuse churches, then the line to confirm',
    [P.qa('#cmp-rpanel .cmp-dsec').map(s=>s.id),P.qa('#cmp-rpanel > *').slice(-1).map(e=>e.classList.contains('cmp-dfoot'))],
    [['cmp-d-verify','cmp-d-free-tools','cmp-d-church-software','cmp-d-adventist','cmp-d-portals','cmp-d-refuse'],[true]]);
  c('…their headings', P.qa('#cmp-rpanel .cmp-dh').map(h=>h.textContent.replace(/\s*\d+$/,'').trim()), ['Get verified once','Free or discounted tools','Church software','From the Adventist church','Which portal should my church use?','Programs that may refuse churches']);
  console.log('\n-- 1 Get verified once --');
  const V=P.q('#cmp-d-verify');
  c('Goodstack first, the width of the box: its website, how to apply and who qualifies', V?[V.querySelector('.cmp-deal')&&V.querySelector('.cmp-deal .cmp-dn').textContent,V.querySelector('.cmp-deal').classList.contains('cmp-dfeat'),[...V.querySelectorAll('.cmp-deal .cmp-rlinks a')].map(a=>a.textContent.replace(/\s*↗/,'').trim())]:null,
    ['Goodstack',true,['Website','How to apply','Who qualifies']]);
  c('the six steps, the have-ready list, the EIN note', V?[V.querySelectorAll('.cmp-dsteps li').length,V.querySelectorAll('.cmp-dready li').length>=5,P.txt(V.querySelector('.cmp-dein'))]:null,
    [6,true,'Which EIN? TechSoup wants the denomination\'s EIN. Goodstack, Google, Candid and Benevity want the church\'s own EIN.']);
  c('…the first step: your conference treasury', /^Ask your conference treasury/.test(P.txt(V&&V.querySelector('.cmp-dsteps li'))||''));
  console.log('\n-- 2 the groups, as cards --');
  const F=P.q('#cmp-d-free-tools');
  const cardsIn=e=>e?[...e.querySelectorAll('.cmp-deal')]:[];
  c('Free or discounted tools: its count, the first 12, then "Show all 28"', F?[P.txt(F.querySelector('.cmp-dcount')),cardsIn(F).length,P.txt(F.querySelector('[data-cmp-dall]'))]:null, ['28',12,'Show all 28']);
  c('…Google for Nonprofits first, then Workspace and Ad Grants', cardsIn(F).slice(0,3).map(a=>a.querySelector('.cmp-dn').textContent), ['Google for Nonprofits','Google Workspace for Nonprofits','Google Ad Grants']);
  const card=id=>P.q(`.cmp-deal[data-deal="${id}"]`);
  const g4n=card('google-for-nonprofits');
  c('a card: its chip, its name, who runs it, what you get, how you get it, its links and the day it was checked',
    g4n?[P.txt(g4n.querySelector('.cmp-dchip')),P.txt(g4n.querySelector('.cmp-dn')),P.txt(g4n.querySelector('.cmp-dby')),/One free account that opens Google Workspace/.test(P.txt(g4n.querySelector('.cmp-rw'))),P.txt(g4n.querySelector('.cmp-dth')),
      [...g4n.querySelectorAll('.cmp-rlinks a')].map(a=>a.textContent.replace(/\s*↗/,'').trim()),g4n.querySelector('.cmp-dck').textContent]:null,
    ['Churches can get it','Google for Nonprofits','Run by: Google',true,'Through Goodstack',['Website','How to apply','Who qualifies'],'Checked 8'+NB+'Dec'+NB+'2026']);
  c('the chips: Canva "Ask first" (Canva makes its own decision), Microsoft "Churches can get it"', [P.txt(card('canva-nonprofits')&&card('canva-nonprofits').querySelector('.cmp-dchip')),P.txt(card('microsoft-nonprofits')&&card('microsoft-nonprofits').querySelector('.cmp-dchip'))], ['Ask first','Churches can get it']);
  c('…how you get it: Microsoft directly; a free plan on its own website', [P.txt(card('microsoft-nonprofits')&&card('microsoft-nonprofits').querySelector('.cmp-dth')),P.txt(card('streamyard-free')&&card('streamyard-free').querySelector('.cmp-dth'))], ['Through Microsoft directly','Through its own website: sign up free']);
  c('every link opens apart (a new tab, noopener noreferrer) and is https', P.qa('#cmp-rpanel a').length>40&&P.qa('#cmp-rpanel a').every(a=>a.target==='_blank'&&a.rel==='noopener noreferrer'&&/^https:\/\//.test(a.getAttribute('href'))));
  const all=F&&F.querySelector('[data-cmp-dall]'); if(all){ all.click(); await sleep(20); }
  const F2=P.q('#cmp-d-free-tools');
  c('"Show all 28" shows all 28, two across, none alone (28 is even: no card the full width)', [cardsIn(F2).length,cardsIn(F2).filter(a=>a.classList.contains('wide')).length,!!(F2&&F2.querySelector('[data-cmp-dall]'))], [28,0,false]);
  c('…Partly: Constant Contact (it asks for a letter a church under the group exemption does not have)', P.txt(card('constant-contact-nonprofit')&&card('constant-contact-nonprofit').querySelector('.cmp-dchip')), 'Partly');
  const S=P.q('#cmp-d-church-software');
  c('Church software: seven, Planning Center first; the lone last card the full width', [cardsIn(S).length,cardsIn(S)[0]&&cardsIn(S)[0].querySelector('.cmp-dn').textContent,cardsIn(S).map(a=>a.classList.contains('wide')).lastIndexOf(true)], [7,'Planning Center free plans',6]);
  const A=P.q('#cmp-d-adventist');
  c('From the Adventist church: ten, AdventistGiving first, "Through your conference treasury"', [cardsIn(A).length,cardsIn(A)[0]&&cardsIn(A)[0].querySelector('.cmp-dn').textContent,P.txt(card('adventistgiving')&&card('adventistgiving').querySelector('.cmp-dth'))], [10,'AdventistGiving','Through your conference treasury']);
  c('the cards are the existing card\'s (cmp-rcard), in a grid of two (cmp-rgrid) that never leaves one alone (TS_NOLONE)', [P.qa('.cmp-deal').every(a=>a.classList.contains('cmp-rcard')),P.qa('#cmp-rpanel .cmp-dgrid').every(g=>g.classList.contains('cmp-rgrid')),/(^|,)\.cmp-dgrid(,|$)/.test(P.E('TS_NOLONE'))], [true,true,true]);
  console.log('\n-- 3 which portal --');
  const T=P.q('#cmp-d-portals');
  c('a table in its own box (it scrolls there on a phone): a region you can reach with the keyboard', T?[!!T.querySelector('.cmp-dtw > table.cmp-dtab'),T.querySelector('.cmp-dtw').getAttribute('role'),T.querySelector('.cmp-dtw').getAttribute('tabindex')]:null, [true,'region','0']);
  c('…the portals across the top, each a link where it has one', T?[[...T.querySelectorAll('thead th')].map(th=>th.textContent.replace(/\s*↗/,'').trim()),T.querySelectorAll('thead th a').length]:null, [['Goodstack','TechSoup','Benevity','Direct'],3]);
  c('…six rows, each named', T?[...T.querySelectorAll('tbody th[scope="row"]')].map(th=>th.textContent):null, ['What it is','Cost','Needed for','A church under the group exemption uploads','Review time','Use it when']);
  c('…Goodstack: free, first', T?[T.querySelectorAll('tbody tr')[1].querySelectorAll('td')[0].textContent,T.querySelectorAll('tbody tr')[5].querySelectorAll('td')[0].textContent]:null, ['Free','First: most of the list runs through it']);
  c('…Candid below it', /^Candid \(GuideStar\).*Free\. Needed only for YouTube Giving/.test(P.txt(T&&T.querySelector('.cmp-dcand'))||''));
  console.log('\n-- 4 may refuse churches · 5 confirm --');
  const N=P.q('#cmp-d-refuse');
  c('the six, Slack first ("its nonprofit rules name churches")', N?[N.querySelectorAll('li').length,/^Slack: Its nonprofit rules name churches/.test(P.txt(N.querySelector('li')))]:null, [6,true]);
  c('…AmazonSmile ended', /AmazonSmile: Ended in 2023\./.test(P.txt(N)||''));
  c('the last line: offers change, confirm before you apply, and the day it was checked', P.txt('#cmp-rpanel .cmp-dfoot'), 'Offers change: confirm on the linked page before you apply. Checked 8 Dec 2026.');
  c('no page errors', P.errs, []);
  // back to another kind and back again: the kinds still work
  P.q('[data-cmp-rtab="training"]')&&P.q('[data-cmp-rtab="training"]').click(); await sleep(20);
  c('the other kinds still draw their cards', [P.q('[data-cmp-rtab="training"]').getAttribute('aria-selected'),P.qa('#cmp-resg .cmp-rcard').length>0,!!P.q('#cmp-d-verify')], ['true',true,false]);

  console.log('\n-- the five-tab layout: five across on a computer; three and two on a phone, each row filling the width --');
  const CSS=(()=>{ const a=html.indexOf('<style>'), b=html.indexOf('</style>',a); return html.slice(a+7,b).replace(/\/\*[\s\S]*?\*\//g,''); })();
  const RULES=(css=>{ const out=[]; let i=0; const walk=media=>{ while(i<css.length){ const o=css.indexOf('{',i), cl=css.indexOf('}',i);
      if(cl>=0&&(o<0||cl<o)){ i=cl+1; return; } if(o<0){ i=css.length; return; } const sel=css.slice(i,o).trim(); i=o+1;
      if(sel.startsWith('@')){ walk(sel); continue; } const e=css.indexOf('}',i); out.push({media,sel,decl:css.slice(i,e)}); i=e+1; } };
    while(i<css.length) walk(null); return out; })(CSS);
  const has=(media,sel,re)=>RULES.some(r=>(media?r.media&&media.test(r.media):!r.media)&&r.sel.split(',').map(s=>s.trim()).includes(sel)&&re.test(r.decl));
  c('five across on a computer', has(null,'.cmp-rtabs[data-n="5"]',/grid-template-columns\s*:\s*repeat\(5,/), true);
  c('…each tab its picture and count over its words (five are narrower)', has(null,'.cmp-rtabs[data-n="5"] .cmp-rtab',/flex-direction\s*:\s*column/), true);
  const PH=/max-width:\s*720px/;
  c('under 720 px a grid of six: the first three take two each, the last two three each (3 + 2, both rows full)',
    [has(PH,'.cmp-rtabs[data-n="5"]',/grid-template-columns\s*:\s*repeat\(6,/),has(PH,'.cmp-rtabs[data-n="5"] .cmp-rtab',/grid-column\s*:\s*span 2/),has(PH,'.cmp-rtabs[data-n="5"] .cmp-rtab:nth-child(n+4)',/grid-column\s*:\s*span 3/)], [true,true,true]);
  c('…so no row holds one tab alone: 3 × 2 = 6 and 2 × 3 = 6', [3*2,2*3], [6,6]);
  c('four kinds (data without the deals) keep their own layout: four across, two by two', [has(null,'.cmp-rtabs',/repeat\(4,/),has(PH,'.cmp-rtabs',/repeat\(2,/)], [true,true]);

  console.log('\n-- in Spanish: labels in Spanish; each program\'s own words in English, said once --');
  { const S=page({lang:'es'}); await openDeals(S);
    // read without the soft hyphen five tabs give a word of 12 letters ("herra-mientas", "Capaci-tación"), for a phone's narrow tab
    c('the tab', S.txt('[data-cmp-rtab="deals"] .lb').replace(/\u00AD/g,''), 'Descuentos y herramientas gratis');
    c('…a long word may break at a soft hyphen in a narrow tab: Capaci-tación', S.q('[data-cmp-rtab="training"] .lb').textContent, 'Capaci\u00ADtación');
    c('the headings', S.qa('#cmp-rpanel .cmp-dh').map(h=>h.textContent.replace(/\s*\d+$/,'').trim()), ['Verifique su iglesia una sola vez','Herramientas gratis o con descuento','Programas para la iglesia','De la Iglesia Adventista','¿Qué portal debe usar mi iglesia?','Programas que pueden rechazar a las iglesias']);
    c('the steps, the list and the EIN note in Spanish', [/^Pida a la tesorería de su asociación/.test(S.txt(S.q('.cmp-dsteps li'))||''),/^El nombre legal de la iglesia/.test(S.txt(S.q('.cmp-dready li'))||''),/^¿Qué EIN\? TechSoup pide el EIN de la denominación/.test(S.txt('.cmp-dein')||'')], [true,true,true]);
    const sc=S.q('.cmp-deal[data-deal="canva-nonprofits"]');
    c('a card: its chip, who runs it, how and its links in Spanish; what you get in English', sc?[S.txt(sc.querySelector('.cmp-dchip')),S.txt(sc.querySelector('.cmp-dby')),S.txt(sc.querySelector('.cmp-dth')),[...sc.querySelectorAll('.cmp-rlinks a')].map(a=>a.textContent.replace(/\s*↗/,'').trim()),/^Canva Pro free for up to 50 people/.test(S.txt(sc.querySelector('.cmp-rw'))),sc.querySelector('.cmp-dck').textContent]:null,
      ['Pregunte primero','A cargo de: Canva','A través de Goodstack',['Sitio web','Quién califica'],true,'Revisado el 8'+NB+'dic'+NB+'2026']);
    c('…said once, at the top: the programs\' words are in English', [S.qa('#cmp-rpanel > p.note').filter(p=>/en inglés/.test(p.textContent)).length,S.txt('#cmp-rpanel > p.note')], [1,'Los nombres y las descripciones de los programas están en inglés.']);
    c('the table\'s rows in Spanish', S.qa('#cmp-d-portals tbody th').map(th=>th.textContent), ['Qué es','Costo','Se necesita para','Una iglesia bajo la exención grupal sube','Tiempo de revisión','Úselo cuando']);
    c('…its cells too ("Gratis", "Directo")', [S.q('#cmp-d-portals tbody tr:nth-child(2) td').textContent,S.qa('#cmp-d-portals thead th').map(t=>t.textContent.replace(/\s*↗/,'').trim()).pop()], ['Gratis','Directo']);
    c('the last line in Spanish', S.txt('#cmp-rpanel .cmp-dfoot'), 'Las ofertas cambian: confírmelas en la página enlazada antes de solicitar. Revisado el 8 dic 2026.');
    c('no page errors', S.errs, []);
  }

  console.log('\n-- words from the data stay words; data without deals keeps four kinds --');
  { const X=page({tamper:(p,j)=>{ if(p!=='resources.json'||!j.deals) return null;
      const it=j.deals.items.find(x=>x.id==='zoom-cares'); it.n='<img src=x onerror="window.__x=1">Zoom'; it.w='<b onclick="window.__x=1">half</b> off';
      it.l=[{k:'site',u:'https://www.zoom.com/en/zoom-cares/'},{k:'apply',u:'javascript:alert(1)'},{k:'rules',u:'http://plain.example.org/'}];
      j.deals.verify.steps[0]={en:'<script>window.__x=1</script>Ask',es:'x'}; j.deals.refuse[0].u='javascript:1'; j.deals.portals[0].u='http://goodstack.example.org/'; return j; }});
    await openDeals(X);
    const z=X.q('.cmp-deal[data-deal="zoom-cares"]'), rp=X.q('#cmp-rpanel');
    c('nothing made from the data runs or becomes an element', rp?[rp.querySelectorAll('img,script,b[onclick]').length,X.E('window.__x===undefined')]:null, [0,true]);
    c('…the words shown as words', z?[z.querySelector('.cmp-dn').textContent,/<script>window\.__x=1<\/script>Ask/.test(X.txt('.cmp-dsteps li')||'')]:null, ['<img src=x onerror="window.__x=1">Zoom',true]);
    c('a link that is not https is dropped; the https one stays', rp?[[...rp.querySelectorAll('a')].filter(a=>!/^https:\/\//.test(a.getAttribute('href'))).length,z&&z.querySelectorAll('.cmp-rlinks a').length]:null, [0,1]);
    const Y=page({tamper:(p,j)=>{ if(p!=='resources.json') return null; delete j.deals; return j; }}); await openRes(Y);
    c('no deals in the data: the four kinds as before, no fifth tab', [Y.qa('[data-cmp-rtab]').length,Y.q('.cmp-rtabs')&&Y.q('.cmp-rtabs').getAttribute('data-n'),!!Y.q('[data-cmp-rtab="deals"]')], [4,'4',false]);
    c('no page errors', [X.errs,Y.errs], [[],[]]);
  }
}catch(e){ console.log('  FAIL  crashed: '+String(e&&e.stack||e).split('\n').slice(0,3).join(' | ')); fail++; }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0); })();
