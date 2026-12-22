// v10.98.0 — what the conference's leaders asked for. The pastor showed Terrain to his conference's leaders on 21 Dec 2026, then:
// "when you register and you put in that name when you're searching for a church in the Pennsylvania conference … whatever you put in the
// register … it's gonna show up on the top so it's confusing because it looks like they're searching for the church that you registered in
// … It's just not what you call"; "a conference worker who wants to look at multiple churches … toggle from CHURCH to CHURCH … have a list of
// churches at the top … when they find their church or a church, they click it and it will just have all the information for that specific
// church"; and, of Lillian's testing: "the ability to download the PDFs … wherever is the best place to download for graphs and charts and
// information that that option will always be available".
// Here: (A) the church searched is called by its own name; (B) the conference's list read quietly, a GET only; (C) a row of churches under the
// tool bar; (D) the conference's list opens a church in one tap; (E) Save as PDF on every tool; (F) Conference staff at registration.
// The conference's list is made up (made-up churches at made-up addresses, and his own at its public address). Written failing-first on v10.97.2.
const {ROOT,sleep,until,checker,page,ready}=require('./v45-helpers.js');
const fs=require('fs'), path=require('path');
const T=checker(), c=T.c;
const HTML=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const TOK='r1.'+'A'.repeat(12)+'.abc.'+'B'.repeat(32);
const REG=o=>Object.assign({name:'Joshua Mura',email:'jm@example.org',church:'Bucks County SDA',conf:'Pennsylvania',role:'pastor',tok:TOK},o||{});
const LIST={churches:[
  {org:'A1',name:'Bucks County Seventh-day Adventist Church',address:'10 Greene Rd, Warminster, PA 18974',town:'Warminster',members:120},
  {org:'A2',name:'Sampleton Seventh-day Adventist Church',address:'200 Oak St, Sampleton, PA 19000',town:'Sampleton',members:80},
  {org:'A3',name:'Hillview Seventh-day Adventist Church',address:'5 Hill Rd, Hillview, PA 19100',town:'Hillview',members:40}]};
const mk=(id,o)=>Object.assign({id,name:'',address:'',capacity:{},members:[],linked:[],drafts:[],selected:[],overrides:{},share:{}},o);
const STORE=(list,active)=>({active,churches:Object.fromEntries(list.map(x=>[x.id,x]))});
const BUCKS=mk('c1',{address:'10 GREENE RD, WARMINSTER, PA, 18974'});
const SAMPLE=mk('c2',{address:'200 OAK ST, SAMPLETON, PA, 19000'});
const ELSE=mk('c3',{address:'9 NOWHERE LN, ELSEWHERE, PA, 19999'});
function pg(o){ o=o||{}; return page({lang:o.lang,store:{'terrain-reg':REG(o.reg),'terrain-churches-v1':STORE(o.list||[SAMPLE],o.active||(o.list||[SAMPLE])[0].id)}}); }
const list=P=>P.E(`DF.data=dfTowns(${JSON.stringify(LIST)}); DF.conf='Pennsylvania'; DF.state='ready'; 0`);
/* digital.mjs stood in: every call kept (its method and body); a GET answers the made-up list, or `answer` */
function digital(P,answer){
  P.w.__df=[]; const orig=P.w.fetch;
  P.w.fetch=async(u,o)=>{ u=String(u);
    if(u.startsWith('/.netlify/functions/digital')){ P.w.__df.push({u,m:(o&&o.method)||'GET',b:(o&&o.body)||''});
      const j=answer||{ok:true,supported:true,state:'ready',findings:JSON.parse(JSON.stringify(LIST))}; return {ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(j))}; }
    return orig(u,o); };
  P.E('DF_QUIET.busy=false; DF_QUIET.tried=""; DF.data=null; DF.busy=false; 0');
}
const runStub=P=>P.E('window.__runs=0; run=()=>{ window.__runs++; }; 0');
(async()=>{ await T.sec(async()=>{
  console.log('\n-- (A) the church searched is called by its own name, never the one given at registration --');
  let P=pg({list:[SAMPLE]}); await ready(P); list(P);
  const reg='Bucks County SDA';
  c('another church of the conference, alone on the device: not called by the registered church', P.E('chName(uChurch())')!==reg, true);
  c('…and the survey\'s place line does not borrow it either (homeRegChurch)', P.E('homeRegChurch()'), '');
  c('…nor the calendar (calChurchName)', P.E('calChurchName()')!==reg, true);
  P.E('showWho(); uChrome(); 0');
  c('…it takes the conference\'s own name for it when anything is drawn', [P.E('chName(uChurch())'),P.txt('#chbtn .chb-n')], ['Sampleton Seventh-day Adventist Church','Sampleton Seventh-day Adventist Church']);
  P=pg({list:[BUCKS]}); await ready(P); list(P);
  c('his own church, at its own address: still the name he registered', P.E('chName(uChurch())'), reg);
  c('…and the place line keeps it', P.E('homeRegChurch()'), reg);
  P=pg({list:[ELSE]}); await ready(P); list(P);
  c('a church the list does not know, while the list puts his own elsewhere: its street, not his church', P.E('chName(uChurch())'), '9 NOWHERE LN');
  P=pg({list:[ELSE]}); await ready(P);
  c('the list not read yet: as before (nothing says it is another church)', P.E('chName(uChurch())'), reg);
  P=pg({list:[ELSE],reg:{role:'conference',church:'Sample Conference office'}}); await ready(P);
  c('conference staff: their "church" is an office, never a church\'s name', [P.E('regIsOffice()'),P.E('chName(uChurch())'),P.E('homeRegChurch()')], [true,'9 NOWHERE LN','']);
  P=pg({list:[SAMPLE,ELSE]}); await ready(P); list(P);
  c('two churches: each its own, as before', P.J('chList().map(chName)').includes(reg), false);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  // Found in Chrome (v126/check/probe98.mjs): signing up wrote the name typed into the first, empty church (regNameChurch), so the first
  // address mapped took that name, whatever church it was: the very confusion the pastor saw at the conference's meeting.
  console.log('\n-- (A2) the empty church named at sign-up, mapped to another church first --');
  const EMPTY=mk('c0',{name:'My church'});
  const geo=a=>`DATA={geo:{matched:${JSON.stringify(a)}}}; uEnsureChurch(); 0`;
  let P=pg({list:[EMPTY]}); await ready(P); list(P);
  P.E('regNameChurch("Bucks County SDA","pastor"); 0');
  c('signing up still names the empty church (the name he typed)', P.E('uChurch().name'), 'Bucks County SDA');
  P.E(geo('200 OAK ST, SAMPLETON, PA, 19000'));
  c('…mapped first to another church of the conference: that church\'s own name, never the one typed at sign-up', [P.E('uChurch().name'),P.E('chName(uChurch())')], ['Sampleton Seventh-day Adventist Church','Sampleton Seventh-day Adventist Church']);
  P=pg({list:[mk('c0',{name:'Bucks County SDA'})]}); await ready(P); list(P);
  P.E(geo('10 GREENE RD, WARMINSTER, PA, 18974'));
  c('…mapped to his own church: the name he typed stays', P.E('uChurch().name'), 'Bucks County SDA');
  P=pg({list:[mk('c0',{name:'Bucks County SDA'})]}); await ready(P);
  P.E(geo('200 OAK ST, SAMPLETON, PA, 19000'));
  c('the list not here yet: nothing changes then', P.E('uChurch().name'), 'Bucks County SDA');
  list(P);
  c('…and when it comes (chNameFromList), the church takes its own name', [P.E('chNameFromList()'),P.E('uChurch().name')], [true,'Sampleton Seventh-day Adventist Church']);
  P=pg({list:[mk('c0',{name:'Sampleton Spanish',address:'200 OAK ST, SAMPLETON, PA, 19000'})],reg:{church:'Sampleton Spanish'}}); await ready(P); list(P);
  c('two congregations under one roof (the list knows only the other, and the names share a word): his own name stays', [P.E('chNameFromList()'),P.E('uChurch().name')], [false,'Sampleton Spanish']);
  P=pg({list:[mk('c0',{name:'Warminster Bible Fellowship',address:'200 OAK ST, SAMPLETON, PA, 19000'})],reg:{church:'Warminster Bible Fellowship'}}); await ready(P); list(P);
  c('a name the list does not know at all, at another listed church\'s place, sharing no word: that church\'s name', P.E('chNameFromList()&&uChurch().name'), 'Sampleton Seventh-day Adventist Church');
  P=pg({list:[mk('c0',{name:'Our Own Name',address:'200 OAK ST, SAMPLETON, PA, 19000'})]}); await ready(P); list(P);
  c('a name of his own (not the one typed at sign-up): never touched', [P.E('chNameFromList()'),P.E('uChurch().name')], [false,'Our Own Name']);
  P=pg({list:[EMPTY],reg:{role:'conference',church:'Sample Conference office'}}); await ready(P);
  P.E('regNameChurch("Sample Conference office","conference"); 0');
  c('Conference staff: the office typed at sign-up names no church', P.E('uChurch().name'), 'My church');
  P=pg({list:[mk('c0',{name:'Sample Conference office',address:'9 NOWHERE LN, ELSEWHERE, PA, 19999'}),mk('c5',{name:'Sample Conference office',address:'200 OAK ST, SAMPLETON, PA, 19000'})],reg:{role:'conference',church:'Sample Conference office'}}); await ready(P);
  P.E('chRegUnname(uStore().churches.c0); 0');
  c('…a device that already did: the office name gives way to the street, even before the list', P.E('uStore().churches.c0.name'), '9 NOWHERE LN, ELSEWHERE, PA, 19999');
  list(P); P.E('chNameFromList(); 0');
  c('…and to the list\'s name where the list has the church', P.E('uStore().churches.c5.name'), 'Sampleton Seventh-day Adventist Church');
  P=pg({list:[mk('c0',{name:'Bucks County SDA',address:'200 OAK ST, SAMPLETON, PA, 19000'})]}); await ready(P); digital(P);
  P.E('uChrome(); 0'); await until(()=>P.E('!!DF.data'),3000); await sleep(50);
  c('a church carrying the sign-up name: the list asked for by itself (one GET), and the name put right', [P.J('__df.map(x=>x.m)'),P.E('uChurch().name'),P.txt('#chbtn .chb-n')||P.E('chName(uChurch())')], [['GET'],'Sampleton Seventh-day Adventist Church','Sampleton Seventh-day Adventist Church']);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (B) the conference\'s list, read quietly: a GET, never a reading --');
  let P=pg({list:[SAMPLE]}); await ready(P); digital(P);
  P.E('showWho(); uChrome(); 0');
  await until(()=>P.E('!!DF.data'),3000); await sleep(50);
  c('a church still named by its street: the list is asked for once, by GET, for his conference', P.J('__df.map(x=>[x.m,/[?&]conf=Pennsylvania/.test(x.u)])'), [['GET',true]]);
  c('…and the church takes its name at once', [P.E('chName(uChurch())'),P.txt('#chbtn .chb-n')], ['Sampleton Seventh-day Adventist Church','Sampleton Seventh-day Adventist Church']);
  P.E('uChrome(); dfQuiet(true); uChrome(); 0'); await sleep(80);
  c('…never again on this page (and never a POST: no reading is started, nothing that costs)', P.J('__df.length'), 1);
  P=pg({list:[mk('c4',{name:'Our Own Name',address:'200 OAK ST, SAMPLETON, PA, 19000'})]}); await ready(P); digital(P);
  P.E('uChrome(); 0'); await sleep(80);
  c('every church named: nothing asked by itself', P.J('__df.length'), 0);
  P.E('dfQuiet(true); 0'); await until(()=>P.E('!!DF.data'),3000);
  c('…but an address looked up asks (the survey opens on the church\'s own name): run() asks it first', [P.J('__df.length'),/const quiet=!!\(opt&&opt\.quiet\), seq=\+\+RUN_SEQ;\s*try\{ dfQuiet\(true\); \}catch\(e\)\{\}/.test(HTML)], [1,true]);
  P=pg({list:[SAMPLE],reg:{tok:undefined}}); await ready(P); digital(P);
  P.E('uChrome(); dfQuiet(true); 0'); await sleep(80);
  c('not registered with the server (no token): nothing asked', P.J('__df.length'), 0);
  P=pg({list:[SAMPLE]}); await ready(P); digital(P,{ok:true,supported:true,state:'none',enabled:true,findings:null});
  P.E('dfQuiet(true); 0'); await sleep(120);
  c('a conference not read yet: nothing kept, and no reading started from here', [P.E('DF.data'),P.J('__df.map(x=>x.m)')], [null,['GET']]);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (C) his churches in a row under the tool bar --');
  const two=[mk('c1',{name:'Bucks County SDA',address:BUCKS.address}),mk('c2',{name:'Sampleton SDA',address:SAMPLE.address})];
  let P=pg({list:two,active:'c1'}); await ready(P); runStub(P);
  P.E("openTool('survey'); tbSync(); 0");
  const strip=()=>P.q('#chstrip');
  c('two churches, the Community Survey: the row is there, under the tool bar', [!!strip(),strip()&&strip().hidden,strip()&&strip().previousElementSibling&&strip().previousElementSibling.id], [true,false,'toolbar']);
  c('…one button a church, his order, then + Find a church', [P.qa('#chstrip .chs-c b').map(b=>b.textContent),P.txt('#chstrip .chs-find')], [['Bucks County SDA','Sampleton SDA'],'+ Find a church']);
  c('…the open one marked (aria-current), the row named for the screen reader', [P.qa('#chstrip .chs-c').map(b=>b.getAttribute('aria-current')),strip().getAttribute('aria-label')], [['true',null],'Your churches']);
  P.q('#chstrip [data-chs-go="c2"]').click(); P.E('tbSync(); 0');
  c('a tap opens that church: its survey asked for, the row follows', [P.E('uStore().active'),P.E('TOOL'),P.E('__runs'),P.qa('#chstrip .chs-c').map(b=>b.getAttribute('aria-current'))], ['c2','survey',1,[null,'true']]);
  P.q('#chstrip [data-chs-find]').click();
  c('+ Find a church opens the conference\'s list', [P.q('#chp-sheet')&&P.q('#chp-sheet').hasAttribute('open'),P.txt('#chp-t')], [true,'Find a church in your conference']);
  P.E('chpClose(); 0');
  P.E("openTool('gifts'); GF_VIEW='roster'; tbSync(); 0");
  c('Spiritual Gifts\' main page: there too', strip().hidden, false);
  P.E("GF_VIEW='take'; tbSync(); 0");
  c('…not while someone takes the assessment', strip().hidden, true);
  P.E("openTool('planner'); tbSync(); 0");
  c('the Evangelism Planner: there', strip().hidden, false);
  for(const t of ['calendar','churches','compare','promote','case']){ P.E(`openTool('${t}'); tbSync(); 0`); }
  c('nowhere else (Calendar, Compare your churches, Learn from other conferences, Promote, Proposal: the last one opened)', strip().hidden, true);
  P.E('showHub(); tbSync(); 0');
  c('…nor on the main menu', strip().hidden, true);
  P=pg({list:[BUCKS]}); await ready(P); P.E("openTool('survey'); tbSync(); 0");
  c('one church, a pastor: no row (the header\'s button says it)', P.q('#chstrip').hidden, true);
  P=pg({list:[SAMPLE],reg:{role:'conference',church:'Sample Conference office'}}); await ready(P); P.E("openTool('survey'); tbSync(); 0");
  c('one church, conference staff: the row, with + Find a church', [P.q('#chstrip').hidden,P.qa('#chstrip .chs-c').length,!!P.q('#chstrip [data-chs-find]')], [false,1,true]);
  P=pg({list:two,active:'c1',lang:'es'}); await ready(P); P.E("openTool('survey'); tbSync(); 0");
  c('in Spanish', [P.txt('#chstrip .chs-l'),P.txt('#chstrip .chs-find'),P.q('#chstrip').getAttribute('aria-label')], ['Sus iglesias','+ Buscar una iglesia','Sus iglesias']);
  // on a phone the button is a square "+" (the words hidden there), so its name is said for it
  c('…Find a church keeps its name where only the "+" shows (a phone)', [P.q('#chstrip .chs-find').getAttribute('aria-label'),/\.chs-find\{width:46px[^}]*\} \.chs-ft\{display:none\}/.test(HTML)], ['Buscar una iglesia',true]);
  c('its own sideways scroll (never the page\'s), hidden on paper', [/\.chs-row\{[^}]*overflow-x:auto/.test(HTML),/@media print\{ \.chstrip,\.tb-pdf,\.tb-pdfn\{display:none!important\} \}/.test(HTML)], [true,true]);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (D) the conference\'s list: a church tapped opens --');
  let P=pg({list:[mk('c1',{name:'Bucks County SDA',address:BUCKS.address})],active:'c1'}); await ready(P); list(P); runStub(P);
  P.E("openTool('survey'); chpOpen(); 0");
  c('called Find a church in your conference, with one line', [P.txt('#chp-t'),P.txt('#chp-sheet .chp-lead')], ['Find a church in your conference','Tap a church to open it.']);
  c('his own church is a button that opens it; the others add and open', [P.qa('#chp-sheet [data-chp-go]').map(b=>b.dataset.chpGo),P.qa('#chp-sheet [data-chp-add]').map(b=>b.dataset.chpAdd)], [['A1'],['A3','A2']]);
  P.q('#chp-sheet [data-chp-add="A3"]').click();
  const nw=P.E('uStore().active');
  c('a church tapped: on the device, open, its survey asked for, the list closed', [nw!=='c1',P.E('uChurch().dir&&uChurch().dir.org'),P.E('chName(uChurch())'),P.E('__runs'),P.q('#chp-sheet').hasAttribute('open')], [true,'A3','Hillview Seventh-day Adventist Church',1,false]);
  P.E('chpOpen(); 0');
  c('…next time it is a church of his, a button that opens it', P.qa('#chp-sheet [data-chp-go]').map(b=>b.dataset.chpGo).sort(), ['A1','A3']);
  P.q('#chp-sheet [data-chp-go="A1"]').click();
  c('…his own church tapped: back to it in one tap', [P.E('uStore().active'),P.q('#chp-sheet').hasAttribute('open')], ['c1',false]);
  P.E("chpOpen('cmp'); 0");
  c('from Compare your churches, as before: its own title, a church already compared is not a button', [P.txt('#chp-t')!=='Find a church in your conference',P.qa('#chp-sheet [data-chp-go]').length], [true,0]);
  const before=P.E('uStore().active'); P.q('#chp-sheet [data-chp-add="A2"]').click();
  c('…and a church tapped there joins the comparison without opening', [P.E('uStore().active'),P.J('chCmpList().length')], [before,2]);
  P=pg({list:[BUCKS],lang:'es'}); await ready(P); list(P); P.E('chpOpen(); 0');
  c('in Spanish', [P.txt('#chp-t'),P.txt('#chp-sheet .chp-lead')], ['Buscar una iglesia de su asociación','Toque una iglesia para abrirla.']);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (E) Save as PDF on every tool --');
  let P=pg({list:[mk('c1',{name:'Bucks County SDA',address:BUCKS.address})],active:'c1'}); await ready(P);
  P.E('showHub(); tbSync(); 0');
  c('the main menu: none', P.q('#toolpdf')&&P.q('#toolpdf').hidden, true);
  const on={};
  for(const t of ['survey','gifts','case','planner','compare','churches','calendar','promote']){ P.E(`openTool('${t}'); tbSync(); 0`);
    on[t]=[P.q('#toolpdf').hidden,P.txt('#toolpdf'),P.q('#toolbar').hidden,P.q('#toolbar').classList.contains('tb-empty')]; }
  c('every tool: Save as PDF on the tool bar, the bar shown', Object.values(on).every(v=>JSON.stringify(v)===JSON.stringify([false,'Save as PDF',false,false])), true);
  if(!Object.values(on).every(v=>v[0]===false)) console.log('    ',JSON.stringify(on));
  // found printing each tool in Chrome (v126/check/printprobe.mjs): the Proposal printed the whole Community Survey above itself
  P.E(`openTool('case'); 0`);
  c('the page knows the tool on screen (for print)', P.E('document.documentElement.dataset.tool'), 'case');
  // found printing from the dark screen (v126/check/edgeprobe.mjs): the browser's dark canvas round the white paper
  c('paper is light to its edges, whatever the screen', /@media print\{html,:root,:root\[data-theme="dark"\]\{background:#fff !important;color-scheme:light !important\}\}/.test(HTML), true);
  c('…and only the Community Survey prints its every section', [/@media print\{\.hub,\.toolbar\{display:none\} \.offtab\{display:block !important\}\}/.test(HTML),/@media print\{html\[data-tool\]:not\(\[data-tool="survey"\]\):not\(\[data-tool=""\]\) \.offtab\{display:none !important\}\}/.test(HTML)], [true,true]);
  P.E("openTool('survey'); tbSync(); window.__pt=[]; window.print=()=>{ window.__pt.push(document.title); }; tbPdfIOS=()=>false; 0");
  const t0=P.E('document.title'); P.q('#toolpdf').click();
  c('a tap: the browser\'s own window, the file named for the tool, the church and the day', /^Terrain - Community Survey - Bucks County SDA - \d{4}-\d{2}-\d{2}$/.test(P.J('__pt')[0]||''), true);
  c('…the line under it says what to choose', [P.q('#toolpdfn').hidden,P.txt('#toolpdfn')], [false,'In the window that opens, choose “Save as PDF”. It keeps what is open on the screen.']);
  P.E("window.dispatchEvent(new Event('afterprint')); 0");
  c('…and the page\'s own title comes back after', P.E('document.title'), t0);
  P.E('tbPdfIOS=()=>true; toolPdf(); 0');
  c('an iPhone or iPad: Share, then Save to Files', P.txt('#toolpdfn'), 'In the print window, tap Share, then Save to Files. It keeps what is open on the screen.');
  c('one way, one name: the survey\'s own Print button is gone (Save as PDF does it)', /onclick="window\.print\(\)">Print<\/button>/.test(HTML), false);
  c('not on a member\'s page or behind the first page', /pdfOn=!!TOOL&&!bar\.hidden&&!memberLink\(\)&&!gated\(\)/.test(HTML), true);
  P=pg({list:[BUCKS],lang:'es'}); await ready(P); P.E("openTool('calendar'); tbSync(); window.print=()=>{}; tbPdfIOS=()=>false; 0"); P.q('#toolpdf').click();
  c('in Spanish', [P.txt('#toolpdf'),P.txt('#toolpdfn')], ['Guardar como PDF','En la ventana que se abre, elija «Guardar como PDF». Guarda lo que está abierto en la pantalla.']);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (F) Conference staff at registration --');
  const P=pg({list:[BUCKS]}); await ready(P);
  c('a fourth role', P.J('REG_ROLES'), ['pastor','leader','conference','other']);
  P.E("document.body.insertAdjacentHTML('beforeend','<div id=\"__rf\">'+regFormHTML()+'</div>'); wireReg(); 0");
  const lab=()=>P.txt('label[for="rchurch"]'), ph=()=>P.q('#rchurch').placeholder;
  c('Conference staff among the choices', P.qa('#rrole button').map(b=>b.textContent), ['Pastor','Elder or church leader','Conference staff','Other']);
  P.q('#rrole button[data-r="conference"]').click();
  c('chosen: the church\'s box says "or office"', [lab(),ph(),P.q('#rrole button[data-r="conference"]').getAttribute('aria-checked')], ['Your church or office','The church or office you serve','true']);
  P.q('#rrole button[data-r="pastor"]').click();
  c('…and back for a pastor', [lab(),ph()], ['Your church','The church you serve']);
  c('four across from 820 px: the church and the role each a whole row', /\.regf\.regf-wide\{grid-column:1\/-1\}/.test(HTML)&&P.qa('.regf-wide').length===2, true);
  c('register.mjs takes it (register-1.4)', /const ROLES = new Set\(\['pastor', 'leader', 'conference', 'other'\]\);/.test(fs.readFileSync(path.join(ROOT,'netlify/functions/register.mjs'),'utf8')), true);
  c('no page errors', P.errs, []);
}); T.done(); })();
