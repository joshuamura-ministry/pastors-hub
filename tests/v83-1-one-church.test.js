// v10.83.1 — one church per place; Compare your churches starts with your church; every conference's church list; December's calendars.
// The pastor (8 Dec 2026), of Compare your churches with five columns, "Bucks Country SDA Church" twice, "Fairview Village SDA Church" beside
// "1010 KRIEBEL MILL RD" (its own street address), four of them showing the demo church's numbers: "this is weird because it has two of my
// same churches there." / "This page should have only one church, the church that you fill, and then you can add any church you want to." /
// "I do like the option to add your other churches though, that's pretty cool, so if you have four or three churches, you can add all of
// them and it'll give you information on all." / "I hope that we are updating the database for every conference in the United States of
// America, right?" / of Digital footprint: "after you see your own churches' digital footprint, after the side-by-side of your churches, it
// should then give the report for your communication team right after that, for your own personal churches, and how to fix it and the
// personal report, and then it should have all the other churches afterwards and who needs help most" ("How to fix it" before the report).
// Here: (A) the same place is the same church (chPlace, chSamePlace; uEnsureChurch and chAddDir find it, whatever words wrote its address);
// (B) copies already on a device: a Combine line in the switcher, chCombine keeps the church with more filled in and loses nothing (ch.was,
// share.old, uBelongs); (C) the comparison's own list (uStore().compare), "+ Add a church to compare" (his other churches, Add all your
// churches, the conference's list), Take out; (D) "Sample numbers"; (E) digital.mjs reads every conference by default; (F) a "·" in a
// published title glued to the word after it; (G) Digital footprint's new order. Church names and addresses are public churches' or made
// up; every person is made up (the repository is public). Written failing-first on v10.82.1 (as v82-2-one-church; restamped v10.83.1
// when v10.83.0 went live first, and failing on v10.83.0 too).
const {sleep,until,checker,page,ready,survey,FX,ROOT}=require('./v45-helpers.js');
const {FIND62,dfFetch62,ch62}=require('./v62-digital-helpers.js');
const path=require('path'), {pathToFileURL}=require('url');
const T=checker(), c=T.c;
const BAD=/\bAI\b|\bIA\b/;
const NB=' ';
/* the conference list: the made-up churches of the v62 helpers, and three public churches as the official directory writes them */
const FIND=()=>{ const F=FIND62();
  F.churches.push(ch62({org:'ANBICG',name:'Bucks County SDA Church',town:'Warminster',address:'10 Greene Rd Warminster PA 18974-4422',members:240,pastor:'Pat Sample'}),
    ch62({org:'ANBIF6',name:'Fairview Village SDA Church',town:'Eagleville',address:'1010 Kriebel Mill Rd Eagleville PA 19403-1047',members:172,pastor:'Pat Sample'}),
    ch62({org:'ANBIB6',name:'Allentown SDA Church',town:'Allentown',address:'2140 W Tilghman St Allentown PA 18104-4348',members:236,pastor:'Lee Example'}));
  const addr={ANBZ01:'10 Main St Sampleton PA 19000',ANBZ02:'22 Brook Rd Brookfield PA 19001',ANBZ03:'3 Fall Ave Allfail PA 19002',ANBZ04:'4 Old Ln Olden PA 19003',ANBZ05:'5 Nowhere St Nosite PA 19004'};
  F.churches.forEach(x=>{ if(addr[x.org]) x.address=addr[x.org]; x.aka=null; });
  return F; };
const mk=(id,o)=>Object.assign({id,name:'',address:'',capacity:{},members:[],linked:[],drafts:[],selected:[],overrides:{},share:{}},o);
const REAL={confirmed:true,membership:150,members:110,adults:90,volunteers:30,leaders:8,hours:200,slots:['Tue evening']};
const store=(churches,active,extra)=>({'terrain-churches-v1':Object.assign({active,churches:Object.fromEntries(churches.map(x=>[x.id,x]))},extra||{})});
const heads=P=>P.qa('#chc section[aria-labelledby="chc-church"] thead th b').map(b=>b.textContent);
const so=P=>P.qa('#chc .chc-so li').map(l=>l.textContent);

(async()=>{ await T.sec(async()=>{
  console.log('\n-- (A) one place, however its address is written --');
  const P=page(); await ready(P);
  const G={num:'10',street:'greene',zip:'18974'};
  c('chPlace: the Census\'s words ("10 GREENE RD, WARMINSTER, PA, 18974")', P.J(`chPlace('10 GREENE RD, WARMINSTER, PA, 18974')`), G);
  c('…the conference list\'s (no commas, ZIP+4)', P.J(`chPlace('10 Greene Rd Warminster PA 18974-4422')`), G);
  c('…Google\'s (", USA")', P.J(`chPlace('10 Greene Rd, Warminster, PA 18974, USA')`), G);
  c('a leading direction is skipped ("2140 W TILGHMAN ST")', P.J(`chPlace('2140 W TILGHMAN ST, ALLENTOWN, PA, 18104')`), {num:'2140',street:'tilghman',zip:'18104'});
  c('…but a street named for one keeps it ("100 North St")', P.J(`chPlace('100 North St, Sampleton, PA 19000').street`), 'north');
  c('saint, mount, fort: st, mt, ft', P.J(`[chPlace('5 Saint Marys Rd').street,chPlace('5 Mount Pleasant Ave').street,chPlace('5 Fort Washington Ave').street,chPlace('5 St Marys Rd').street]`), ['st','mt','ft','st']);
  c('accents and capitals folded', P.J(`chPlace('12 ÁVILA ST, Sampleton, PA 19000').street`), 'avila');
  c('no house number: no place ("Use my location", nothing, a street alone)', P.J(`[chPlace('Coordinates -75.12345,40.12345'),chPlace(''),chPlace('Main St, Sampleton')]`), [null,null,null]);
  c('no ZIP: an empty ZIP; a five-digit house number is not the ZIP', P.J(`[chPlace('10 Greene Rd').zip,chPlace('12345 Main St, Sampleton, PA').zip]`), ['','']);
  c('chSamePlace: the Census and the conference list', P.E(`chSamePlace('10 GREENE RD, WARMINSTER, PA, 18974','10 Greene Rd Warminster PA 18974-4422')`), true);
  c('…Fairview: the Census says Norristown, the list Eagleville, the ZIP agrees', P.E(`chSamePlace('1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403','1010 Kriebel Mill Rd Eagleville PA 19403-1047')`), true);
  c('…another ZIP, another number: another place; one ZIP missing: the same', P.J(`[chSamePlace('10 Greene Rd, Warminster, PA 18974','10 Greene Rd, Ivyland, PA 18975'),chSamePlace('10 Greene Rd, Warminster, PA 18974','12 Greene Rd, Warminster, PA 18974'),chSamePlace('10 Greene Rd','10 Greene Road Warminster PA 18974')]`), [false,false,true]);
  c('…an address that does not read: the map points, within 150 m (85 m yes, 255 m no, none: no)', P.J(`[chSamePlace({address:'Coordinates -75.1,40.2',pt:{x:-75.1,y:40.2}},{address:'Sampleton',pt:{x:-75.101,y:40.2}}),
    chSamePlace({address:'Coordinates -75.1,40.2',pt:{x:-75.1,y:40.2}},{address:'Sampleton',pt:{x:-75.103,y:40.2}}),chSamePlace({address:'Coordinates -75.1,40.2'},{address:'Sampleton'})]`), [true,false,false]);

  console.log('\n-- (A) mapping a church already here: the same church, never a copy --');
  P.E(`(()=>{ U_STORE=null; localStorage.setItem('terrain-churches-v1',JSON.stringify(${JSON.stringify(store([mk('b-dir',{name:'Bucks County SDA Church',address:'10 Greene Rd Warminster PA 18974-4422',dir:{org:'ANBICG',conf:'Pennsylvania'}})],'b-dir')['terrain-churches-v1'])})); })()`);
  const map=(geo)=>P.J(`(()=>{ DATA={geo:${JSON.stringify(geo)}}; uEnsureChurch(); const s=uStore(); return {n:Object.keys(s.churches).length,active:s.active,address:uChurch().address,pt:uChurch().pt||null,dir:uChurch().dir||null}; })()`);
  c('the Census\'s address of a church added from the list: that church, its new words, its map point (5 decimals)', map({matched:'10 GREENE RD, WARMINSTER, PA, 18974',coords:{x:-75.0721234,y:40.1934567}}),
    {n:1,active:'b-dir',address:'10 GREENE RD, WARMINSTER, PA, 18974',pt:{x:-75.07212,y:40.19346},dir:{org:'ANBICG',conf:'Pennsylvania'}});
  c('…Google\'s words for it: the same church', map({matched:'10 Greene Rd, Warminster, PA 18974, USA',coords:{x:-75.0721,y:40.1934}}).n, 1);
  c('…"Use my location" a few metres away: the same church, by the map points', map({coords:{x:-75.07215,y:40.19345},label:'Warminster'}).n, 1);
  c('…another place: a church of its own, opened', map({matched:'887 TROXEL RD, LANSDALE, PA, 19446',coords:{x:-75.3,y:40.24}}).n, 2);
  c('…the open church is preferred when two would match', P.E(`(()=>{ const s=uStore(); s.churches['b-two']={...JSON.parse(JSON.stringify(s.churches['b-dir'])),id:'b-two'}; s.active='b-two'; DATA={geo:{matched:'10 GREENE RD, WARMINSTER, PA, 18974',coords:{x:-75.0721,y:40.1934}}}; uEnsureChurch(); const a=uStore().active; delete s.churches['b-two']; s.active='b-dir'; uPersist(); return a; })()`), 'b-two');

  console.log('\n-- (A) a church from the conference list that is already here --');
  P.E(`(()=>{ U_STORE=null; localStorage.setItem('terrain-churches-v1',JSON.stringify(${JSON.stringify(store([mk('home',{name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',capacity:REAL}),mk('fv-map',{name:'1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403',address:'1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403',pt:{x:-75.4,y:40.15}})],'home')['terrain-churches-v1'])})); })()`);
  const got=P.J(`(()=>{ const ch=chAddDir({org:'ANBIF6',name:'Fairview Village SDA Church',address:'1010 Kriebel Mill Rd Eagleville PA 19403-1047'}); const s=uStore(); return {n:Object.keys(s.churches).length,id:ch&&ch.id,org:ch&&ch.dir&&ch.dir.org,mine:!!(ch&&ch.dir&&ch.dir.mine),name:chName(ch),said:CH_ST.said}; })()`);
  c('Fairview mapped by its address, then picked from the list: no copy; it takes the listing (his church still) and the list\'s name; said', got,
    {n:2,id:'fv-map',org:'ANBIF6',mine:true,name:'Fairview Village SDA Church',said:'Fairview Village SDA Church is already on this device.'});
  c('…still his (v10.72.1\'s rule: mapped by its address)', P.J(`[chOwn(uStore().churches['fv-map']),chOwn({id:'x',dir:{org:'Z'},capacity:{}}),chOwn({id:'x',dir:{org:'Z'},capacity:{confirmed:true}})]`), [true,false,true]);
  c('…tapped again: the same church, no copy', P.J(`(()=>{ const ch=chAddDir({org:'ANBIF6',name:'Fairview Village SDA Church',address:'1010 Kriebel Mill Rd Eagleville PA 19403-1047'}); return [ch&&ch.id,Object.keys(uStore().churches).length]; })()`), ['fv-map',2]);
  c('in Spanish', P.E(`LANG='es'; const t=chT('here',{name:'Fairview'}); LANG='en'; t`), 'Fairview ya está en este dispositivo.');
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (B) copies already on the device: the switcher says so; Combine, two taps --');
  const A=mk('bk-census',{name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',pt:{x:-75.0721,y:40.1934},capacity:REAL,selected:['food-pantry'],overrides:{a:{x:1}},
    share:{pub:'PUBAAAAAAAAA',key:'KEYA',church:'Bucks County SDA'},memberReviews:{m1:{note:'kept'}},members:[{id:'p1',name:'Pat Sample'}],
    connect:{cards:{idea1:{id:'cA',key:'kA',v:1}},past:[],people:{cA:[{id:'r1'}]},gone:{}},calendar:{v:1,events:[{id:'e1',t:'Board'}]},caseDecisions:{x:{when:'2026-11-01'}}});
  const B=mk('bk-dir',{name:'Bucks County SDA Church',address:'10 Greene Rd Warminster PA 18974-4422',dir:{org:'ANBICG',conf:'Pennsylvania'},capacity:{confirmed:true,demo:true,members:55},
    selected:['soup-kitchen'],overrides:{a:{x:2},b:{y:1}},share:{pub:'PUBBBBBBBBBB',key:'KEYB',old:[{pub:'PUBCCCCCCCCC',key:'KEYC',closed:1}]},memberReviews:{m1:{note:'other'},m2:{note:'b'}},
    members:[{id:'p1',name:'Pat Sample'},{id:'p2',name:'Lee Sample'}],linked:['legacy:x'],
    connect:{cards:{idea1:{id:'cB',key:'kB',v:1,format:'card'},idea2:{id:'cB2',key:'kB2',v:1}},past:[{ideaId:'idea0',id:'cOld',key:'kOld'}],people:{cB:[{id:'r2'}]},gone:{}},
    calendar:{v:1,events:[{id:'e2',t:'Picnic'}],share:{id:'calS'}},snap:{v:1,at:'2026-12-01',tract:'1001',town:'Warminster',county:'Bucks',figs:{},needs:[],lang:'en'},plan:{night:'2027-03-06'},
    caseDecisions:{y:{when:'2026-11-02'}}});
  const F1=mk('fv-dir',{name:'Fairview Village SDA Church',address:'1010 Kriebel Mill Rd Eagleville PA 19403-1047',dir:{org:'ANBIF6',conf:'Pennsylvania'}});
  const F2=mk('fv-map',{name:'1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403',address:'1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403',pt:{x:-75.4,y:40.15}});
  const AL=mk('al-map',{name:'2140 W TILGHMAN ST, ALLENTOWN, PA, 18104',address:'2140 W TILGHMAN ST, ALLENTOWN, PA, 18104',pt:{x:-75.5,y:40.6}});
  const P=page({store:store([A,B,F1,F2,AL],'bk-dir',{compare:['bk-dir','fv-map','al-map']})}); await ready(P); dfFetch62(P,{findings:FIND()});
  // a member's result sent through the copy's link (its churchId), and the demo results of the copy
  P.E(`(()=>{ const raw=JSON.stringify({v:4,date:'2026-12-01',chars:GIFTS.map(()=>'33333').join(''),heart:GF_HEART.map(()=>'1').join(''),minor:false,church:'Bucks County SDA Church',churchId:'bk-dir',name:'Kim Example',memberId:'mem-kim',resources:{}});
    gfRosterAdd('TG1-'+btoa(unescape(encodeURIComponent(raw))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''),{pub:'PUBBBBBBBBBB',rid:'rid1'});
    gfDemoSet(uStore().churches['bk-dir']).forEach(code=>gfRosterAdd(code,{})); })()`);
  c('before: the copy\'s results are the copy\'s alone', P.J(`[chWith('bk-dir',()=>gfRoster().length),chWith('bk-census',()=>gfRoster().length)]`), [25,0]);
  c('the copies found: Bucks by its place, Fairview by its place (and its listing)', P.J(`chDupPairs().map(p=>p.map(x=>x.id))`), [['bk-census','bk-dir'],['fv-dir','fv-map']]);
  c('the church kept has more filled in: a real "Your church" over the demo; a tie: the open church, then the first in the store', P.J(`[chKeepOrder('bk-dir','bk-census')[0].id,chKeepOrder('fv-map','fv-dir')[0].id,(()=>{ const s=uStore(), w=s.active; s.active='fv-map'; const k=chKeepOrder('fv-dir','fv-map')[0].id; s.active=w; return k; })()]`), ['bk-census','fv-dir','fv-map']);
  c('…the demo alone still counts over nothing filled in', P.J(`(()=>{ const f=uStore().churches['fv-map'], was=f.capacity; f.capacity={confirmed:true,demo:true,members:55}; const k=chKeepOrder('fv-dir','fv-map')[0].id; f.capacity=was; return k; })()`), 'fv-map');
  P.E('showWho()'); await sleep(20); P.q('#chbtn').click(); await sleep(30);
  c('the switcher opens with one line a pair, each with Combine', [P.qa('#ch-sheet .ch-dup span').map(s=>s.textContent),P.qa('#ch-sheet [data-ch-cmb]').map(b=>b.textContent)],
    [['Bucks County SDA is on this device twice.','Fairview Village SDA Church is on this device twice.'],['Combine','Combine']]);
  c('…at the top of the sheet, before the churches', !!P.q('#ch-sheet .ch-dups + p.note, #ch-sheet .ch-dups ~ .ch-list'), true);
  // found in Chrome: when the copy written as its street address is the one kept (the demo over nothing), the line still names Fairview
  c('…the line says the name the church will keep, never its street address', P.J(`(()=>{ const f=uStore().churches['fv-map'], was=f.capacity; f.capacity={confirmed:true,demo:true,members:55};
    const t=[...new DOMParser().parseFromString(chDupsHTML(),'text/html').querySelectorAll('.ch-dup span')].map(x=>x.textContent); f.capacity=was; return t; })()`),
    ['Bucks County SDA is on this device twice.','Fairview Village SDA Church is on this device twice.']);
  P.q('#ch-sheet [data-ch-cmb]').click(); await sleep(20);
  c('first tap: "Combine? Tap again", nothing combined', [P.q('#ch-sheet [data-ch-cmb]').textContent,P.E(`Object.keys(uStore().churches).length`)], ['Combine? Tap again',5]);
  await sleep(5150);
  c('…it disarms itself after 5 s', P.q('#ch-sheet [data-ch-cmb]').textContent, 'Combine');
  P.q('#ch-sheet [data-ch-cmb]').click(); await sleep(20); P.q('#ch-sheet [data-ch-cmb]').click(); await sleep(60);
  const K=P.J(`uStore().churches['bk-census']||null`);
  c('second tap: one Bucks; the copy gone; the kept church is open (the copy was)', [P.E(`Object.keys(uStore().churches).length`),!!P.J(`uStore().churches['bk-dir']||null`),P.E('uStore().active')], [4,false,'bk-census']);
  c('…its name and address its own; "Your church" whole, the real one (never the demo\'s numbers mixed in)', [K.name,K.address,K.capacity], ['Bucks County SDA','10 GREENE RD, WARMINSTER, PA, 18974',REAL]);
  c('…the plan whole: the copy\'s (the kept church had none)', K.plan, {night:'2027-03-06'});
  c('…lists united (a member once, by id): chosen ministries, members, linked', [K.selected,K.members.map(m=>m.id),K.linked], [['food-pantry','soup-kitchen'],['p1','p2'],['legacy:x']]);
  c('…objects merged key by key, the kept church winning where both have one', [K.overrides,K.memberReviews,Object.keys(K.caseDecisions)], [{a:{x:1},b:{y:1}},{m1:{note:'kept'},m2:{note:'b'}},['x','y']]);
  c('…connection cards: both kept; the copy\'s card for the same idea kept in past, so its answers are still pulled', [Object.keys(K.connect.cards),K.connect.cards.idea1.id,K.connect.past.map(p=>[p.ideaId,p.id,p.key]),Object.keys(K.connect.people)],
    [['idea1','idea2'],'cA',[['idea0','cOld','kOld'],['idea1','cB','kB']],['cA','cB']]);
  c('…the calendar\'s events united; its share the copy\'s (the kept church had none)', [K.calendar.events.map(e=>e.id),K.calendar.share], [['e1','e2'],{id:'calS'}]);
  c('…snap and the listing from the copy, the map point its own; the listing marked his (he mapped it)', [!!K.snap,K.dir,K.pt], [true,{org:'ANBICG',conf:'Pennsylvania',mine:true},{x:-75.0721,y:40.1934}]);
  c('…the gifts link its own; the copy\'s link and its closed one in share.old (their results still pulled)', [K.share.pub,K.share.key,(K.share.old||[]).map(o=>[o.pub,o.key]).sort()], ['PUBAAAAAAAAA','KEYA',[['PUBBBBBBBBBB','KEYB'],['PUBCCCCCCCCC','KEYC']]]);
  c('…gfCampaigns lists all three', P.J(`gfCampaigns().map(c=>c.pub).sort()`), ['PUBAAAAAAAAA','PUBBBBBBBBBB','PUBCCCCCCCCC']);
  c('…the copy remembered (ch.was)', K.was, ['bk-dir']);
  c('uBelongs through was: the result sent with the copy\'s churchId is the kept church\'s; the demo too', P.J(`[gfRoster().length,uPeople().filter(p=>p.source==='survey').length,gfRoster().some(r=>gfDecode(r.code).memberId==='mem-kim'),gfDemoOn()]`), [25,25,true,true]);
  c('…uBelongs reads it', P.J(`[uBelongs({churchId:'bk-dir'},uStore().churches['bk-census']),uBelongs({churchId:'bk-dir'},uStore().churches['fv-dir']),uBelongs({churchId:'bk-census'},uStore().churches['bk-census'])]`), [true,false,true]);
  c('the comparison\'s list follows: the copy\'s place taken by the kept church', P.J('chCmpIds()'), ['bk-census','fv-map','al-map']);
  c('the switcher: one line left (Fairview)', P.qa('#ch-sheet .ch-dup span').map(s=>s.textContent), ['Fairview Village SDA Church is on this device twice.']);
  P.q('#ch-sheet [data-ch-cmb]').click(); await sleep(20); P.q('#ch-sheet [data-ch-cmb]').click(); await sleep(60);
  const FV=P.J(`uStore().churches['fv-dir']||null`);
  c('Fairview combined: the first in the store kept (a tie); the copy\'s map point; the listing his (the copy was mapped by its address)', [P.E(`Object.keys(uStore().churches).length`),!!P.J(`uStore().churches['fv-map']||null`),FV.name,FV.pt,FV.dir.mine,FV.was],
    [3,false,'Fairview Village SDA Church',{x:-75.4,y:40.15},true,['fv-map']]);
  c('…said, and no Combine line left', [P.txt('#ch-sheet .ch-said'),P.qa('#ch-sheet .ch-dup').length], ['Fairview Village SDA Church is one church now.',0]);
  c('…the comparison: Bucks, Fairview, Allentown', P.J('chCmpIds()'), ['bk-census','fv-dir','al-map']);
  c('a combine of the same church, or of a church not here: nothing', P.J(`[chCombine('bk-census','bk-census'),chCombine('bk-census','nope'),Object.keys(uStore().churches).length]`), [null,null,3]);
  c('Spanish words', P.E(`LANG='es'; const t=[chT('twice',{name:'Bucks'}),chT('combine'),chT('combineQ'),chT('combined',{name:'Bucks'})].join(' | '); LANG='en'; t`),
    'Bucks está dos veces en este dispositivo. | Unir | ¿Unir? Toque otra vez | Bucks ahora es una sola iglesia.');
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (C) Compare your churches starts with the open church; he adds the rest --');
  const BK=mk('bk',{name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',capacity:REAL});
  const FV=mk('fv',{name:'Fairview Village SDA',address:'1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403',capacity:{confirmed:true,members:40,volunteers:6}});
  const SM=mk('sm',{name:'Sampleton SDA',address:'10 MAIN ST, SAMPLETON, PA, 19000'});
  const HL=mk('hl',{name:'Hilltop SDA',address:'7 HILL RD, HILLTOP, PA, 19005'});
  const OL=mk('ol',{name:'Olden SDA Church',address:'4 Old Ln Olden PA 19003',dir:{org:'ANBZ04',conf:'Pennsylvania'}});
  const P=page({store:store([BK,FV,SM,HL,OL],'bk')}); await ready(P); dfFetch62(P,{findings:FIND()});
  P.E(`openTool('churches')`); await sleep(80);
  c('never set: the open church alone', [P.J('chCmpIds()'),P.E('uStore().compare===undefined')], [['bk'],true]);
  c('the page: the one-church card, "+ Add a church to compare"', [P.txt('#chc .chc-one > p'),P.txt('#chc .chc-one [data-chp-open]'),heads(P).length], ['Add a church to compare.','+ Add a church to compare',0]);
  P.q('#chc [data-chp-open]').click(); await sleep(30); await until(()=>P.q('#chp-list .ch-go'));
  c('the picker: "Add a church to compare"; his other churches on this device first, then the conference\'s list', [P.txt('#chp-t'),P.qa('#chp-sheet .chp-h').map(h=>h.textContent)], ['Add a church to compare',['Your other churches on this device','Add a church from your conference']]);
  c('…his three (store order), never Olden (added from the list to compare, not his)', P.qa('#chp-sheet [data-chp-dev] b').map(b=>b.textContent), ['Fairview Village SDA','Sampleton SDA','Hilltop SDA']);
  c('…"Add all your churches" (two or more of his not compared)', P.txt('#chp-sheet [data-chp-all]'), 'Add all your churches');
  P.q('#chp-sheet [data-chp-dev="fv"]').click(); await sleep(60);
  c('Fairview tapped: two columns, the open church first; the picker closed; said', [heads(P),!!P.q('#chp-sheet[open]'),P.J('uStore().compare'),P.txt('#chc .ch-said')], [['Bucks County SDA','Fairview Village SDA'],false,['bk','fv'],'Fairview Village SDA added.']);
  c('…the button under the title', P.txt('#chc .chc-top [data-chp-open]'), '+ Add a church to compare');
  P.q('#chc .chc-top [data-chp-open]').click(); await sleep(30); await until(()=>P.q('#chp-list .ch-go'));
  c('…two of his left: both listed, Add all still offered', [P.qa('#chp-sheet [data-chp-dev] b').map(b=>b.textContent),!!P.q('#chp-sheet [data-chp-all]')], [['Sampleton SDA','Hilltop SDA'],true]);
  c('…the conference\'s list marks only the churches compared as Added (Olden is on the device, not compared: it can be tapped)', [P.qa('#chp-list li.on b').map(b=>b.textContent),!!P.q('#chp-list [data-chp-add="ANBZ04"]')], [['Bucks County SDA Church','Fairview Village SDA Church'],true]);
  P.q('#chp-list [data-chp-add="ANBZ04"]').click(); await sleep(60);
  c('Olden from the list: no copy (it was on the device), compared', [P.E('Object.keys(uStore().churches).length'),heads(P)], [5,['Bucks County SDA','Fairview Village SDA','Olden SDA Church']]);
  P.q('#chc .chc-top [data-chp-open]').click(); await sleep(30); await until(()=>P.q('#chp-list .ch-go'));
  P.q('#chp-list [data-chp-add="ANBZ03"]').click(); await sleep(60);
  c('Allfail from the list: a church of its own, compared', [P.E('Object.keys(uStore().churches).length'),heads(P)], [6,['Bucks County SDA','Fairview Village SDA','Olden SDA Church','Allfail SDA Church']]);
  c('…a church to compare, not his (Digital footprint\'s rule)', P.J(`(()=>{ const b=Object.values(uStore().churches).find(x=>x.dir&&x.dir.org==='ANBZ03'); return [chOwn(b),chMine(b)]; })()`), [false,false]);
  const outs=P.qa('#chc section[aria-labelledby="chc-church"] thead [data-chc-out]');
  c('Take out on every column after the first, with its name for a screen reader', outs.map(b=>[b.textContent,b.getAttribute('aria-label')]),
    [['×','Take Fairview Village SDA out of the comparison'],['×','Take Olden SDA Church out of the comparison'],['×','Take Allfail SDA Church out of the comparison']]);
  P.q('#chc [data-chc-out="ol"]').click(); await sleep(60);
  c('Olden taken out: out of the comparison only, never off the device', [heads(P),!!P.J(`uStore().churches.ol||null`),P.J('uStore().compare').includes('ol')], [['Bucks County SDA','Fairview Village SDA','Allfail SDA Church'],true,false]);
  c('the open church cannot be taken out', P.E(`chCmpOut('bk')`), false);
  P.E(`(()=>{ const s=uStore(); s.compare=['gone','fv','bk','fv']; uPersist(); })()`);
  c('stale and doubled ids dropped; the open church first', P.J('chCmpIds()'), ['bk','fv']);
  P.E(`uStore().active='fv'; uPersist();`);
  c('another church open: it comes first', P.J('chCmpIds()'), ['fv','bk']);
  P.E(`uStore().active='bk'; uPersist(); uStore().compare=['bk']; uPersist(); chcRender();`); await sleep(20);
  P.q('#chc [data-chp-open]').click(); await sleep(30);
  P.q('#chp-sheet [data-chp-all]').click(); await sleep(60);
  c('"Add all your churches": every one of his not yet compared, in the store\'s order; never Olden or Allfail', [heads(P),P.txt('#chc .ch-said')], [['Bucks County SDA','Fairview Village SDA','Sampleton SDA','Hilltop SDA'],'3 churches added.']);
  P.q('#chc .chc-top [data-chp-open]').click(); await sleep(30); await until(()=>P.q('#chp-list .ch-go'));
  c('…then the picker\'s first part is gone (none of his left), the list stays', [P.qa('#chp-sheet .chp-h').map(h=>h.textContent),!!P.q('#chp-sheet [data-chp-all]')], [['Add a church from your conference'],false]);
  P.q('#chp-sheet [data-chp-x]').click(); await sleep(20);
  c('What stands out reads only the churches compared (Allfail is on the device, not compared)', so(P).some(t=>/Allfail/.test(t)), false);
  c('…the switcher still lists every church on the device', (()=>{ P.E('showWho()'); P.q('#chbtn').click(); return P.qa('#ch-sheet .ch-go b').length; })(), 6);
  P.q('#ch-sheet [data-ch-x]').click(); await sleep(10);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (C) a copy not yet combined counts once; his churches by the listing too --');
  const BK=mk('bk',{name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',capacity:REAL});
  const FV=mk('fv',{name:'Fairview Village SDA',address:'1010 KRIEBEL MILL RD, NORRISTOWN, PA, 19403'});
  const FV2=mk('fv2',{name:'Fairview Village SDA Church',address:'1010 Kriebel Mill Rd Eagleville PA 19403-1047'});
  const BR=mk('br',{name:'Brookfield SDA Church',address:'22 Brook Rd Brookfield PA 19001',dir:{org:'ANBZ02',conf:'Pennsylvania'}});
  const P=page({store:store([BK,FV,FV2,BR],'bk')}); await ready(P); dfFetch62(P,{findings:FIND()});
  P.E(`openTool('churches')`); await sleep(40); await until(()=>P.E('!!(DF.data&&DF.data.churches)'));
  P.q('#chc [data-chp-open]').click(); await sleep(30);
  c('Fairview twice on the device: listed once; Brookfield (from the list, its listing names him): his', P.qa('#chp-sheet [data-chp-dev] b').map(b=>b.textContent), ['Fairview Village SDA','Brookfield SDA Church']);
  P.q('#chp-sheet [data-chp-all]').click(); await sleep(60);
  c('…Add all: Fairview once, then Brookfield', heads(P), ['Bucks County SDA','Fairview Village SDA','Brookfield SDA Church']);
  c('Digital footprint\'s "To compare" reads the comparison\'s list: none of these is a church to compare (Brookfield is his)', P.qa('#chc-df .df-cmp').length, 0);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  // found in Chrome: the pastor's Allentown was "2140 W TILGHMAN ST" on every screen ("Allentown as 2140 W TILGHMAN ST")
  console.log('\n-- (A) a church named only by its street address takes its listing\'s name when the list arrives --');
  const BK=mk('bk',{name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',capacity:REAL});
  const AL=mk('al',{name:'2140 W TILGHMAN ST, ALLENTOWN, PA, 18104',address:'2140 W TILGHMAN ST, ALLENTOWN, PA, 18104'});
  const NO=mk('no',{name:'99 NOWHERE LN, SAMPLETON, PA, 19000',address:'99 NOWHERE LN, SAMPLETON, PA, 19000'});
  const LB=mk('lb',{name:'Sampleton',label:'Sampleton',address:'Coordinates -75.1,40.2'});
  const P=page({store:store([BK,AL,NO,LB],'bk')}); await ready(P);
  c('before the list: the switcher says its street', P.E(`chName(uStore().churches.al)`), '2140 W TILGHMAN ST');
  dfFetch62(P,{findings:FIND()});
  P.E(`openTool('churches')`); await sleep(40); await until(()=>P.E('!!(DF.data&&DF.data.churches)')); await sleep(40);
  const S=P.J('uStore().churches');
  c('Allentown: the listing\'s name, kept on the device; its address and its own church unchanged (no listing taken: still his)', [S.al.name,S.al.address,S.al.dir||null,P.E(`chOwn(uStore().churches.al)`)],
    ['Allentown SDA Church','2140 W TILGHMAN ST, ALLENTOWN, PA, 18104',null,true]);
  c('…a name of his own, a church no listing has, a place mapped by its point: untouched', [S.bk.name,S.no.name,S.lb.name], ['Bucks County SDA','99 NOWHERE LN, SAMPLETON, PA, 19000','Sampleton']);
  c('…the picker\'s "Your other churches" says it', (()=>{ P.q('#chc [data-chp-open]').click(); return P.qa('#chp-sheet [data-chp-dev] b').map(b=>b.textContent); })(), ['Allentown SDA Church','99 NOWHERE LN','Sampleton']);
  c('…once: the list read again changes nothing', P.E('chNameFromList()'), false);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  // the known limit (two congregations under one roof are one place) kept narrow: two listings are always two churches
  console.log('\n-- (A) two congregations under one roof: a company meeting in the church\'s building --');
  const F2=()=>{ const F=FIND(); F.churches.push(ch62({org:'ANBZ09',name:'Bucks County Spanish Company',town:'Warminster',address:'10 Greene Rd Warminster PA 18974-4422',members:30,pastor:'Lee Example'})); return F; };
  const BK=mk('bk',{name:'Bucks County SDA',address:'10 GREENE RD, WARMINSTER, PA, 18974',capacity:REAL});
  const BX=mk('bx',{name:'10 GREENE RD, WARMINSTER, PA, 18974',address:'10 GREENE RD, WARMINSTER, PA, 18974'});
  const P=page({store:store([BK,BX],'bk')}); await ready(P); dfFetch62(P,{findings:F2()});
  P.E(`openTool('churches')`); await sleep(40); await until(()=>P.E('!!(DF.data&&DF.data.churches)')); await sleep(40);
  c('the list has two congregations at 10 Greene Rd', P.J(`chDirAt('10 GREENE RD, WARMINSTER, PA, 18974').map(x=>x.org)`), ['ANBICG','ANBZ09']);
  c('…so a church named by that address keeps its name (which one is it?)', P.J('uStore().churches.bx.name'), '10 GREENE RD, WARMINSTER, PA, 18974');
  P.q('#chc [data-chp-open]').click(); await sleep(30); await until(()=>P.q('#chp-list .ch-go'));
  P.q('#chp-list [data-chp-add="ANBZ09"]').click(); await sleep(60);
  c('the company from the list: a church of its own (never his Bucks, though they share the address), compared', [P.E('Object.keys(uStore().churches).length'),heads(P),P.J('uStore().churches.bk.dir||null')],
    [3,['Bucks County SDA','Bucks County Spanish Company'],null]);
  const cmp=P.J(`(()=>{ const s=uStore().churches, co=Object.values(s).find(x=>x.dir&&x.dir.org==='ANBZ09'); return [chSameChurch(s.bk,co),chSameChurch(s.bk,s.bx),chSameChurch(co,{id:'y',address:'10 Greene Rd',dir:{org:'ANBZ09'}})]; })()`);
  c('one church? Bucks and the company: no (two names at a shared place); Bucks and the address copy: no (its name says nothing); the same listing: yes', cmp, [false,false,true]);
  c('…two listings are never one church, whatever the place', P.J(`chSameChurch({id:'a',address:'1 Main St',dir:{org:'A'}},{id:'b',address:'1 Main St',dir:{org:'B'}})`), false);
  c('…so the switcher offers no Combine here', P.J('chDupPairs().length'), 0);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (C) Digital footprint\'s churches to compare are the comparison\'s --');
  const P=page(); await ready(P); dfFetch62(P,{findings:FIND()});
  survey(P); await sleep(60); P.E(`capSave(${JSON.stringify(FX.MEDIUM)})`);
  P.E(`openTool('churches')`); await until(()=>P.q('#chc-df .df-own')); await sleep(40);
  P.E(`chAddDir({org:'ANBZ04',name:'Olden SDA Church',address:'4 Old Ln Olden PA 19003'})`); await sleep(60);
  c('a church added to the device from the switcher, not compared: not "To compare"', [P.q('#df-row-ANBZ04 .df-you')?P.txt('#df-row-ANBZ04 .df-you'):'',heads(P).length], ['',0]);
  P.E(`(()=>{ const o=Object.values(uStore().churches).find(x=>x.dir&&x.dir.org==='ANBZ04'); chCmpAdd(o.id); chRedraw(); })()`); await sleep(60); await until(()=>P.q('#chc-df .df-own'));
  c('…compared: "To compare", and a column in Side by side', [P.txt('#df-row-ANBZ04 .df-you'),P.qa('#chc-df .df-side thead th').slice(1).map(th=>th.textContent.replace(/\s+/g,' ').trim()).pop()], ['To compare','Olden To compare']);
  c('no page errors', P.errs, []);
}); await T.sec(async()=>{
  console.log('\n-- (D) sample numbers are said, and never stand out --');
  const DM=mk('dm',{name:'Demo Hill SDA',address:'1 DEMO RD, SAMPLETON, PA, 19000'});
  const RL=mk('rl',{name:'Real Brook SDA',address:'2 REAL RD, BROOKFIELD, PA, 19001',capacity:{confirmed:true,membership:12,members:10,adults:8,volunteers:2,leaders:1,hours:20}});
  const P=page({store:store([DM,RL],'dm',{compare:['dm','rl']})}); await ready(P); dfFetch62(P,{findings:FIND()});
  P.E(`capFillDemo()`); await sleep(40);
  P.E(`openTool('churches')`); await sleep(80);
  c('the demo church: "Your church" and Spiritual Gifts are the demo', P.J(`[chFacts(uStore().churches.dm).demo,chFacts(uStore().churches.dm).gDemo,chFacts(uStore().churches.rl).demo,chFacts(uStore().churches.rl).gDemo]`), [true,true,false,false]);
  const tags=P.qa('#chc section[aria-labelledby="chc-church"] thead th').slice(1).map(th=>th.querySelector('.chc-sample')?th.querySelector('.chc-sample').textContent:'');
  c('a small tag under its name: "Sample numbers"; none for the real church', tags, ['Sample numbers','']);
  const res=P.qa('#chc section[aria-labelledby="chc-gifts"] tbody tr').find(r=>r.querySelector('th').textContent==='Results in');
  c('…its "Results in" cell tagged too', res?[...res.querySelectorAll('td')].map(td=>td.querySelector('.chc-sample')?td.querySelector('.chc-sample').textContent:''):null, ['Sample numbers','']);
  c('…its counts never in What stands out (55 against 10 would be said for a real church), nor its sample results', [so(P).some(t=>/Demo Hill/.test(t)),so(P)], [false,['No church has Spiritual Gifts results yet.']]);
  c('…the same counts from a real church are said', P.J(`chStandOut([{...chFacts(uStore().churches.dm),demo:false,gDemo:false},chFacts(uStore().churches.rl)])`).some(t=>/Demo Hill SDA 55/.test(t)), true);
  const S=page({lang:'es',store:store([DM,RL],'dm',{compare:['dm','rl']})}); await ready(S); dfFetch62(S,{findings:FIND()});
  S.E(`capFillDemo()`); await sleep(40); S.E(`openTool('churches')`); await sleep(80);
  c('in Spanish: "Números de muestra"', S.txt('#chc section[aria-labelledby="chc-church"] thead .chc-sample'), 'Números de muestra');
  c('no page errors', [P.errs,S.errs], [[],[]]);
}); await T.sec(async()=>{
  console.log('\n-- (E) every US conference\'s church list --');
  const was=process.env.DIGITAL_CONFS; delete process.env.DIGITAL_CONFS;
  const D=await import(pathToFileURL(path.join(ROOT,'netlify/functions/digital.mjs')).href);
  const R=await import(pathToFileURL(path.join(ROOT,'netlify/functions/digital-read.mjs')).href);
  // v10.96.0: digital-1.5 (op points, the conference's churches on the map for Churches nearby; the pastor, 20 Dec 2026: "it should also show you know all the Adventist churches first")
  c('digital-1.5', D.FN, 'digital-1.5');
  c('DIGITAL_CONFS unset: every conference Terrain registers may be read (Pennsylvania, Ohio, Texico, Guam-Micronesia)', ['Pennsylvania','Ohio','Texico','Guam-Micronesia Mission'].map(D.allowed), [true,true,true,true]);
  c('…all 51 of CONF_ORG', [Object.keys(R.CONF_ORG).length,Object.keys(R.CONF_ORG).every(D.allowed)], [51,true]);
  process.env.DIGITAL_CONFS='Pennsylvania';
  c('an explicit DIGITAL_CONFS still decides ("Pennsylvania": Ohio not)', [D.allowed('Pennsylvania'),D.allowed('Ohio')], [true,false]);
  process.env.DIGITAL_CONFS='*';
  c('…"*" every one', D.allowed('Ohio'), true);
  if(was===undefined) delete process.env.DIGITAL_CONFS; else process.env.DIGITAL_CONFS=was;
  const P=page(); await ready(P);
  c('the page no longer says Digital footprint reads Pennsylvania first', /Pennsylvania|Pensilvania/.test(JSON.stringify(P.J('DF_T.notYet'))), false);
}); await T.sec(async()=>{
  console.log('\n-- (F) a "·" inside a published title stays with the words after it --');
  const P=page(); await ready(P);
  c('cmpShortT: "Certificación DIME 2027 · Liderazgo Cristiano"', P.E(`cmpShortT('Certificación DIME 2027 · Liderazgo Cristiano')`), 'Certificación DIME 2027 ·'+NB+'Liderazgo Cristiano');
  c('…a dot already held to the word before it is let go; one at the start or end left alone', P.J(`[cmpShortT('A${NB}· B'),cmpShortT('· A'),cmpShortT('A ·')]`), ['A ·'+NB+'B','· A','A ·']);
  c('the examples\' titles and the published names (cmpExLine, cmpKeepDates) too', [/·[ \t]/.test(P.E(`cmpExLine({title:'Camp · Week one',start:'2026-07-01'})`).replace(/<[^>]+>/g,'')),P.E(`cmpKeepDates('Camp · Week one')`)], [false,'Camp ·'+NB+'Week one']);
}); await T.sec(async()=>{
  console.log('\n-- (G) Digital footprint: your churches, side by side, how to fix it, the report, then the other churches --');
  const P=page(); await ready(P); dfFetch62(P,{findings:FIND62()});
  survey(P); await sleep(60); P.E(`openTool('churches')`); await until(()=>P.q('#chc-df .df-own')); await sleep(40);
  const H=Q=>Q.qa('#chc-df .df-h').map(h=>h.textContent);
  c('his two churches: the six parts in his order, numbered 1–6, then what it cannot see', H(P),
    ['1Your churches','2Side by side','3How to fix it','4The report for your communication team','5Who needs help most','6Every church in the Pennsylvania Conference','What this can and cannot see']);
  c('the lead line says so', P.txt('#chc-df .df-lead'), 'What a visitor finds of each church online: the website, the pastor’s name, Google and Maps, Facebook and Instagram, YouTube and the live stream, and a way in for a neighbor. Your churches first, with a report for your communication team; then every church in the conference.');
  const a=P.q('#chc-df [data-df-torep]'); a.click(); await sleep(30);
  c('a card\'s Report link still goes to the report', P.w.__scrolled.some(x=>x.id==='df-report'), true);
  const o=P.q('#chc-df .df-needs [data-df-open]'); P.w.CSS=P.w.CSS||{escape:x=>String(x).replace(/[^\w-]/g,ch=>'\\'+ch)}; o.click(); await sleep(30);
  c('a Who-needs-help link still opens its row in Every church, just below', P.q('#df-row-'+o.dataset.dfOpen).getAttribute('aria-expanded'), 'true');
  const F1=FIND62(); F1.churches.find(x=>x.org==='ANBZ02').pastor='Ann Lee';
  const Q=page(); await ready(Q); dfFetch62(Q,{findings:F1}); survey(Q); await sleep(60); Q.E(`openTool('churches')`); await until(()=>Q.q('#chc-df .df-own')); await sleep(40);
  c('one church of his: no Side by side, the numbers still run 1–5', H(Q), ['1Your churches','2How to fix it','3The report for your communication team','4Who needs help most','5Every church in the Pennsylvania Conference','What this can and cannot see']);
  const F0=FIND62(); F0.churches.forEach(x=>{ x.pastor='Ann Lee'; });
  const R=page(); await ready(R); dfFetch62(R,{findings:F0}); survey(R); await sleep(60); R.E(`openTool('churches')`); await until(()=>R.q('#chc-df .df-needs')); await sleep(40);
  c('none of his on the list: no report, the numbers still run 1–4', H(R), ['1Your churches','2How to fix it','3Who needs help most','4Every church in the Pennsylvania Conference','What this can and cannot see']);
  const S=page({lang:'es'}); await ready(S); dfFetch62(S,{findings:FIND62()}); survey(S); await sleep(60); S.E(`openTool('churches')`); await until(()=>S.q('#chc-df .df-own')); await sleep(40);
  c('in Spanish', [H(S).slice(0,4),S.E('DF_T.lead.es').split('. ').pop()], [['1Sus iglesias','2Lado a lado','3Cómo arreglarlo','4El informe para su equipo de comunicación'],'Primero sus iglesias, con un informe para su equipo de comunicación; luego cada iglesia de la asociación.']);
  c('no "AI" in Compare your churches', [P.txt('#chc'),S.txt('#chc')].some(t=>BAD.test(t||'')), false);
  c('no page errors', [P.errs,Q.errs,R.errs,S.errs], [[],[],[],[]]);
}); T.done(); })();
