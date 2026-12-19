// v10.87.1 · Churches nearby fills in. The pastor (18 Dec 2026): "some of the things are not populating like the church, churches and things
// just make sure everything's populating". That day OpenStreetMap's three query servers were down or slow (one "at capacity", one with a broken
// database, one answering a GET with 504 and a POST in about 10 s), and the page asked them one after another: the section took 45 s, or said it
// did not load. Now every mirror is asked at once by POST and the first clean answer wins; a list found is kept on the device for 30 days; and
// when every mirror fails, Google's places of worship come through Terrain's own server (resources.mjs op 'worship'), said so on the page.
// Community resources' map list asks the same way. The places and names are MADE UP; no network. Written failing-first on v10.87.0.
const {sleep,until,checker,page,ready,survey}=require('./v45-helpers.js');
const T=checker(), c=T.c;
const CH={lat:40.19295,lon:-75.08731};
const GEO={coords:{x:CH.lon,y:CH.lat}};
const B={lat:40.5,lon:-75.5};
const el=(id,at,dLat,dLon,tags)=>({type:'node',id,lat:at.lat+dLat,lon:at.lon+dLon,tags:{amenity:'place_of_worship',...tags}});
// the first has no denomination tag (as many churches in OpenStreetMap): its tradition is read from its name
const ELS=[el(1,CH,0.004,0,{name:'Sampleton Seventh-day Adventist Church',religion:'christian'}),
  el(2,CH,0.01,0.004,{name:'Grace Sample Baptist Church',religion:'christian',denomination:'baptist'}),
  el(3,CH,0.02,0,{name:'Sample Masjid',religion:'muslim'}),
  el(4,CH,0.012,-0.01,{name:'St. James Sample Church',religion:'christian'})];
const ELS_B=[el(9,B,0.003,0,{name:'Hilltop Sample Chapel',religion:'christian'})];
const HOSTS=['overpass-api.de','overpass.kumi.systems','maps.mail.ru'];
const jr=(status,obj)=>({ok:status>=200&&status<300,status,json:async()=>obj,text:async()=>JSON.stringify(obj)});
/* o.mirror(host, query) → 'hang' | a status | 'remark' | {els, ms}; o.google; o.worship: a list | 'fail' */
function net(P,o){
  const w=P.w, orig=w.fetch, calls=[];
  w.fetch=async(u,opt={})=>{ u=String(u);
    if(/interpreter/.test(u)){
      const host=HOSTS.find(h=>u.includes(h))||u;
      const q=decodeURIComponent(opt.body?String(opt.body).replace(/^data=/,''):(u.split('data=')[1]||''));
      const call={host,method:opt.method||'GET',q,t:Date.now(),aborted:false}; calls.push(call);
      if(opt.signal) opt.signal.addEventListener('abort',()=>{ call.aborted=true; });
      const b=o.mirror?o.mirror(host,q):'hang';
      if(b==='hang') return new Promise((res,rej)=>{ if(opt.signal) opt.signal.addEventListener('abort',()=>rej(new Error('aborted'))); });
      if(typeof b==='number') return jr(b,{});
      if(b==='remark') return jr(200,{elements:[],remark:'runtime error: open64: 2 No such file or directory /osm3s_osm_base'});
      if(b.ms) await sleep(b.ms);
      return jr(200,{elements:b.els});
    }
    if(/\/\.netlify\/functions\/resources/.test(u)){
      if((opt.method||'GET')==='GET'){ calls.push({host:'resources',method:'GET'}); return jr(200,{ok:true,fn:'resources-1.1',google:!!o.google}); }
      const b=JSON.parse(opt.body); calls.push({host:'resources',method:'POST',body:b});
      if(b.op==='worship'){ if(o.worship==='fail') return jr(502,{ok:false,code:'google'}); return jr(200,{ok:true,list:o.worship||[],at:Date.now(),kept:false}); }
      return new Promise(()=>{});
    }
    return orig(u,opt);
  };
  // a fresh page's own question to our server (the survey drawn before this stand-in asked it of the helper's, which never answers)
  P.E('RES.probe=null; RES.google=null');
  return calls;
}
async function fresh(o){ const P=page(o||{}); await ready(P); survey(P); await sleep(60); return P; }
const load=(P,g)=>P.E(`loadCongregations(${JSON.stringify(g||GEO)})`);
const st=P=>P.E('CONGS_STATE');
const names=P=>P.J('(CONGS||[]).map(c=>c.name)');
const fams=P=>P.J('Object.fromEntries((CONGS||[]).map(c=>[c.name,c.fam.k]))');
const mirrors=calls=>calls.filter(x=>HOSTS.includes(x.host));
const W=(name,t,dLat,dLon)=>({name,addr:'1 Sample Rd, Warminster, PA 18974',t,lat:CH.lat+dLat,lon:CH.lon+dLon,mi:0});
const GLIST=[W('Grace Sample Baptist Church','church',0.01,0),W('St. James Sample Church','church',0.012,0),W('Sample Masjid','mosque',0.02,0),
  W('Sampleton SDA Church','church',0.004,0),W('Far Sample Chapel','church',0.05,0)];
const noErr=P=>P.errs.filter(e=>!/Not implemented|no network/.test(e));

// v10.91.0 (19 Dec 2026): the section has a real map now, so its count says "4 places of worship", no longer "on the map" (only what he puts on it is there).
(async()=>{
  console.log('\n-- every mirror at once, the first clean answer wins --');
  let kept=null;
  await T.sec(async()=>{
    const P=await fresh();
    const calls=net(P,{mirror:h=>h==='maps.mail.ru'?{els:ELS,ms:30}:h==='overpass.kumi.systems'?'remark':'hang'});
    const t0=Date.now(); load(P);
    c('one server hanging and one broken: the list still comes within seconds', await until(()=>st(P)==='ready',3000), true);
    c('…in well under the old 12-second wait for the first server', Date.now()-t0<3000, true);
    const m=mirrors(calls);
    c('the three mirrors asked, each once, by POST', [m.map(x=>x.host).sort(),m.every(x=>x.method==='POST')], [[...HOSTS].sort(),true]);
    c('…at the same moment, not one after another', Math.max(...m.map(x=>x.t))-Math.min(...m.map(x=>x.t))<60, true);
    c('…one question: places of worship, 2 miles (3,218 m) round the point, a 25-second limit', [new Set(m.map(x=>x.q)).size,/^\[out:json\]\[timeout:25\];nwr\["amenity"="place_of_worship"\]\(around:3218,40\.19295,-75\.08731\);out center tags;$/.test(m[0].q)], [1,true]);
    c('the one still waiting is stopped once an answer is in', m.find(x=>x.host==='overpass-api.de').aborted, true);
    c('nearest first', names(P), ['Sampleton Seventh-day Adventist Church','Grace Sample Baptist Church','St. James Sample Church','Sample Masjid']);
    c('each its tradition from OpenStreetMap, or from its name where OpenStreetMap left it blank ("St. James" stays not recorded)', fams(P), {'Sampleton Seventh-day Adventist Church':'adventist','Grace Sample Baptist Church':'baptist','St. James Sample Church':'christian-other','Sample Masjid':'muslim'});
    const txt=P.txt('#congslot');
    c('the section drawn: 4 places of worship, from OpenStreetMap', [/4 places of worship/.test(txt),/These points come from OpenStreetMap/.test(txt),/Google Maps/.test(txt)], [true,true,false]);
    c('…and the Adventist church counted as Adventist (never "No Adventist congregation is recorded")', /No Adventist congregation is recorded/.test(txt), false);
    const all=P.J(`JSON.parse(localStorage.getItem('terrain-congs-v1')||'{}')`), k=P.E(`congPt(${JSON.stringify(CH)})`);
    c('kept on this device by the point', Object.keys(all), [k]);
    c('…names, traditions and points only (no address, no distance)', [all[k]&&all[k].s,all[k]&&all[k].l.length,all[k]&&Object.keys(all[k].l[0]).sort()], ['osm',4,['a','b','k','n','o']]);
    kept=JSON.stringify(all);
    c('no page errors', noErr(P), []);
    P.w.close();
  });

  console.log('\n-- kept on the device: the next time it shows at once --');
  await T.sec(async()=>{
    const P=await fresh({store:{'terrain-congs-v1':kept}});
    const calls=net(P,{mirror:()=> 'hang'});
    load(P);
    c('ready at once, with every server down', await until(()=>st(P)==='ready',300), true);
    c('…no server asked', mirrors(calls).length, 0);
    c('…the same places, nearest first', names(P), ['Sampleton Seventh-day Adventist Church','Grace Sample Baptist Church','St. James Sample Church','Sample Masjid']);
    c('…each tradition whole again (ours marked)', [P.E('CONGS[0].fam.ours===true'),P.E('CONGS[0].fam.label'),P.E('typeof CONGS[0].dist')], [true,'Seventh-day Adventist','number']);
    c('…drawn', /4 places of worship/.test(P.txt('#congslot')), true);
    // another church's point is not served from this one's list
    load(P,{coords:{x:B.lon,y:B.lat}});
    c('another church: its own list is looked for', [st(P),mirrors(calls).length], ['loading',3]);
    P.w.close();
  });
  await T.sec(async()=>{
    const old=JSON.parse(kept); for(const k of Object.keys(old)) old[k].at=Date.now()-31*864e5;
    const P=await fresh({store:{'terrain-congs-v1':JSON.stringify(old)}});
    const calls=net(P,{mirror:h=>h==='maps.mail.ru'?{els:ELS}:504});
    load(P);
    c('a list older than 30 days is looked for again', await until(()=>st(P)==='ready'&&mirrors(calls).length===3,3000), true);
    P.w.close();
  });

  console.log('\n-- every mirror down: Google\'s places of worship through our own server --');
  await T.sec(async()=>{
    const P=await fresh();
    const calls=net(P,{mirror:()=>504,google:true,worship:GLIST});
    load(P);
    c('the list comes from Google', await until(()=>st(P)==='ready',4000)&&P.E('CONGS_SRC'), 'google');
    c('…after one round of the mirrors (no second round while Google can answer)', mirrors(calls).length, 3);
    const post=calls.filter(x=>x.host==='resources'&&x.method==='POST');
    c('…one request to our server: the point only (never the church, its address or the pastor)', [post.length,post[0]&&Object.keys(post[0].body).sort(),post[0]&&post[0].body.near], [1,['near','op'],{lat:CH.lat,lon:CH.lon}]);
    c('…nearest first, within 2 miles', names(P), ['Sampleton SDA Church','Grace Sample Baptist Church','St. James Sample Church','Sample Masjid']);
    c('…each tradition read from its name and kind ("St. James" is not Methodist)', fams(P), {'Sampleton SDA Church':'adventist','Grace Sample Baptist Church':'baptist','St. James Sample Church':'christian-other','Sample Masjid':'muslim'});
    const txt=P.txt('#congslot');
    c('…said so: Google Maps, OpenStreetMap could not be reached', [/4 places of worship/.test(txt),/These places come from Google Maps \(OpenStreetMap could not be reached just now\)/.test(txt)], [true,true]);
    c('…kept on the device as Google\'s', P.J(`Object.values(JSON.parse(localStorage.getItem('terrain-congs-v1'))).map(e=>e.s)`), ['google']);
    c('no page errors', noErr(P), []);
    P.w.close();
  });
  await T.sec(async()=>{
    const P=await fresh({lang:'es'});
    net(P,{mirror:()=>504,google:true,worship:GLIST});
    load(P);
    await until(()=>st(P)==='ready',4000);
    c('Spanish: said in Spanish', /Estos lugares vienen de Google Maps \(OpenStreetMap no respondió ahora\)/.test(P.txt('#congslot')), true);
    P.w.close();
  });
  await T.sec(async()=>{
    const P=await fresh();
    const calls=net(P,{mirror:()=>504,google:true,worship:[]});
    load(P);
    await until(()=>st(P)==='ready',4000);
    c('Google with none nearby: says Google Maps lists none', /Google Maps lists no places of worship within about two miles/.test(P.txt('#congslot')), true);
    P.w.close();
  });

  console.log('\n-- nothing to fall back on: said plainly, with Try again --');
  await T.sec(async()=>{
    const P=await fresh();
    const calls=net(P,{mirror:()=>504,google:false});
    load(P);
    c('Google not set up: the mirrors asked twice, then "did not load"', await until(()=>st(P)==='failed',8000)&&mirrors(calls).length, 6);
    c('…our server never asked for places', calls.filter(x=>x.host==='resources'&&x.method==='POST').length, 0);
    c('…the words and Try again', [/The map of nearby churches did not load/.test(P.txt('#congslot')),!!P.q('#cong-retry')], [true,true]);
    c('…nothing kept', P.E(`localStorage.getItem('terrain-congs-v1')`), null);
    P.w.close();
  });
  await T.sec(async()=>{
    const P=await fresh();
    const calls=net(P,{mirror:()=>504});
    P.w.fetch=(f=>async(u,opt)=>/functions\/resources/.test(String(u))?new Promise(()=>{}):f(u,opt))(P.w.fetch);
    P.E('RES.probe=null; RES.google=null');
    load(P);
    c('our own server not answering at all: the section still ends ("did not load"), never left loading', await until(()=>st(P)==='failed',12000), true);
    P.w.close();
  });
  await T.sec(async()=>{
    const P=await fresh();
    net(P,{mirror:()=>504,google:true,worship:'fail'});
    load(P);
    c('Google failing too: "did not load"', await until(()=>st(P)==='failed',4000), true);
    P.w.close();
  });

  console.log('\n-- a late answer never overwrites a newer church --');
  await T.sec(async()=>{
    const P=await fresh();
    net(P,{mirror:(h,q)=>h!=='maps.mail.ru'?504:/40\.19295/.test(q)?{els:ELS,ms:300}:{els:ELS_B,ms:10}});
    load(P); await sleep(20); load(P,{coords:{x:B.lon,y:B.lat}});
    await until(()=>st(P)==='ready',2000); await sleep(450);
    c('the church opened last keeps its own list', names(P), ['Hilltop Sample Chapel']);
    P.w.close();
  });

  console.log('\n-- the device keeps 12 churches\' lists at most --');
  await T.sec(async()=>{
    const P=await fresh();
    P.E(`for(let i=0;i<14;i++) congKeep({lat:40+i/100,lon:-75},[{name:'Sample '+i,fam:{k:'unknown',label:'Not recorded'},lat:40+i/100,lon:-75}],'osm')`);
    const all=P.J(`JSON.parse(localStorage.getItem('terrain-congs-v1'))`);
    c('12 kept, the newest among them', [Object.keys(all).length,Object.keys(all).includes(P.E('congPt({lat:40.13,lon:-75})'))], [12,true]);
    P.w.close();
  });

  console.log('\n-- Community resources\' map list asks the same way --');
  await T.sec(async()=>{
    const P=await fresh();
    const FOOD={type:'node',id:7,lat:40.201,lon:-75.1,tags:{amenity:'food_bank',name:'Sample Community Food Bank'}};
    const calls=net(P,{mirror:h=>h==='maps.mail.ru'?{els:[FOOD],ms:20}:'hang'});
    const t0=Date.now();
    const rows=JSON.parse(JSON.stringify(await P.w.eval('fetchHelp({lat:40.2,lon:-75.1},3)')));
    c('one server hanging: the places still come within seconds', [Date.now()-t0<3000,rows.map(r=>r.name)], [true,['Sample Community Food Bank']]);
    const m=mirrors(calls);
    c('…every mirror asked at once by POST, a 25-second limit', [m.length,m.every(x=>x.method==='POST'),/^\[out:json\]\[timeout:25\];\(/.test(m[0].q)], [3,true,true]);
    P.w.close();
  });

  T.done();
})();
