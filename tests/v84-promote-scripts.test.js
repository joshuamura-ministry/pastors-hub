// v10.84.0 · Promote's words: every script, ready to copy and paste or to say. Written ones carry the link as it is (the website, else
// Google Maps' directions); spoken ones say the website aloud ("sampletonchurch dot org"), else "call" and the phone, and never read out
// an address with slashes. Copy, a teleprompter copy for the spoken ones, every word in one .txt. Warm, US spelling, contractions; never
// "AI"; never "accept", "receive" or "offer" salvation; never a child's name. The pastor (8 Dec 2026): "scripts for everything … Facebook
// scripts to copy and paste … scripts to speak with links". Written failing-first on v10.82.0 (no Promote there). The event is MADE UP.
process.env.TZ='America/New_York';
const {pmPage,openPromote,fill,EV,sleep,until,checker}=require('./promote-helpers.js');
const T=checker(), c=T.c;
const WEB='https://www.sampletonchurch.org/';
// jsdom's Blob has no .text(): read it the page's way
const blobText=(P,b)=>new Promise((res,rej)=>{ const r=new P.w.FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsText(b); });

(async()=>{
const P=await pmPage({});
P.E(`PRM.now='2026-12-08T10:00:00'`);
await openPromote(P,{...EV,web:WEB,'x-child':true,'x-food':true,'x-park':true});
P.E('pmCur().ll=[39.95,-75.17]');
const S=()=>P.J('pmScripts(pmCur(),pmPlan(pmCur())).map(s=>({group:s.group,id:s.id,title:s.title,where:s.where,when:s.when,spoken:!!s.spoken,len:s.len||"",text:pmScriptText(s),tips:s.tips||[]}))');
let A;

console.log('\n-- every script, in its group --');
await T.sec(async()=>{
  A=S();
  c('ten groups', [...new Set(A.map(s=>s.group))], ['Facebook','Instagram','Texts and WhatsApp','Email','Website and Google','From the front','At the door','Phone','Radio','Newspaper and town calendar']);
  c('27 scripts', A.length, 27);
  c('seven to be said aloud', A.filter(s=>s.spoken).map(s=>s.id), ['pulpit','live','door','callinterest','callmissed','radio15','radio30']);
  c('on screen: the groups fold, each with its count', P.qa('#pm-scs details.pm-g').map(d=>d.querySelector('.pm-n').textContent), ['10','2','2','2','2','2','1','2','2','2']);
  c('each script: its title, where it goes, its words, and Copy', [P.qa('#pm-scs .pm-sc').length,P.qa('#pm-scs [data-pm-copy]').length], [27,27]);
  c('the spoken ones have a teleprompter copy; the others do not', P.qa('#pm-scs [data-pm-tp]').map(b=>b.dataset.pmTp), ['pulpit','live','door','callinterest','callmissed','radio15','radio30']);
  c('the dated list’s day beside each script', /^Sat, Jan 23 · after sunset \(about 5:\d\d pm\)$/.test(A.find(s=>s.id==='fbtom').when), true);
  c('the announcement is said on the Sabbaths before', /^Sat, Jan 9$/.test(A.find(s=>s.id==='pulpit').when), true);
});

console.log('\n-- links: written as they are; said aloud as words --');
await T.sec(async()=>{
  const sp=A.filter(s=>s.spoken).map(s=>s.text).join('\n');
  c('nothing said aloud has an address with slashes, “http”, “www” or Terrain’s own', [/https?:|www\.|\/\//i.test(sp),/terrain/i.test(sp),/dot church slash/i.test(sp)], [false,false,false]);
  c('the livestream and the radio say the website aloud', ['live','radio15','radio30'].map(id=>A.find(s=>s.id===id).text.includes('The details are at sampletonchurch dot org.')), [true,true,true]);
  c('the Facebook event and the first post carry the link as it is', ['fbevent','fbfirst'].map(id=>A.find(s=>s.id===id).text.includes('Details: '+WEB)), [true,true]);
  c('the livestream tip: the link in the stream’s description', A.find(s=>s.id==='live').tips, ['Put the link in the stream description: '+WEB]);
  c('no tag on any written link', /utm_|fbclid|[?&#]~/.test(A.map(s=>s.text).join('\n')), false);
  await fill(P,{web:''}); await sleep(200);
  const B=S(), sp2=B.filter(s=>s.spoken).map(s=>s.text).join('\n');
  c('no website: the spoken ones give the phone number', ['live','radio15','radio30'].map(id=>B.find(s=>s.id===id).text.includes('For details, call (215) 555-0142.')), [true,true,true]);
  c('…still nothing with slashes said aloud', /https?:|www\.|\/\//i.test(sp2), false);
  // the destination as people can read it when pasted: spaces as +, commas as they are
  const dir='https://www.google.com/maps/dir/?api=1&destination=Sampleton+Church,+10+Sample+Road,+Sampleton,+PA+18974';
  c('…and the written ones carry the directions', B.find(s=>s.id==='fbevent').text.includes('Directions: '+dir), true);
  c('…the Google listing’s button is “Call now”', /Button: Call now/.test(B.find(s=>s.id==='gbp').text), true);
  await fill(P,{web:WEB}); await sleep(200); A=S();
});

console.log('\n-- the words themselves --');
await T.sec(async()=>{
  const all=A.map(s=>s.title+'\n'+s.where+'\n'+s.text+'\n'+s.tips.join('\n')).join('\n');
  c('never “AI”', /\bAI\b|artificial intelligence/i.test(all), false);
  c('never “accept”, “receive” or “offer” salvation', /\b(accept|receiv|offer)\w*\b[^.]{0,60}\bsalvation\b|\bsalvation\b[^.]{0,40}\b(accept|receiv|offer)/i.test(all), false);
  c('US spelling', all.match(/\b\w*(colour|centre|neighbour|organis|programme|favour|honour|travell|cheque|realis)\w*/gi)||[], []);
  c('warm, with contractions', (all.match(/\w’(s|re|ll|d|ve|t)\b/g)||[]).length>20, true);
  c('childcare said as screened volunteers', ['fbevent','fbreplies','pulpit'].map(id=>/screened volunteers/.test(A.find(s=>s.id===id).text)), [true,true,true]);
  c('never a child’s name asked', /child(ren)?['’]s names?|name of (your|the) child/i.test(all), false);
  c('the speaker named where it helps', /Dr\. Miriam Hale, Christian counselor/.test(A.find(s=>s.id==='fbfirst').text), true);
  c('a hope event carries the 988 line', /988/.test(A.find(s=>s.id==='fbevent').text), true);
  c('door to door: two adults, on the handle, never in the mailbox', A.find(s=>s.id==='door').tips.join(' '), 'Go two adults together. Smile, step back from the door, and keep it short. If no one answers, hang it on the handle. Never put anything in or on a mailbox: that’s against federal law.');
  c('the newspaper notice writes a.m. and p.m. the paper’s way', /6:30 to 8:00 p\.m\./.test(A.find(s=>s.id==='news').text), true);
  c('no unfilled blank but the ones he fills in himself', (all.match(/\[[^\]]+\]/g)||[]).filter(x=>!/^\[(name|your name|your first name|or: asked about Bible studies|Listen first\. Take your time\.)\]$/.test(x)), []);
  c('no “undefined”, “null” or empty sentence', /undefined|null|\s\.\s|,,/.test(all), false);
});

console.log('\n-- Copy, the teleprompter copy, every word in one file --');
await T.sec(async()=>{
  const g=P.q('#pm-scs details[data-pm-g="Facebook"]'); g.open=true;
  const b=P.q('#pm-scs [data-pm-copy="fbevent"]'); b.click(); await sleep(60);
  c('Copy puts the script’s words on the clipboard, as shown', [P.w.__copied.length,P.w.__copied[0]===A.find(s=>s.id==='fbevent').text,b.textContent], [1,true,'Copied']);
  P.q('#pm-scs [data-pm-tp="pulpit"]').click(); await sleep(60);
  const f=P.w.__saved[P.w.__saved.length-1], t=await blobText(P,f.blob);
  c('the teleprompter copy: plain text, the words only', [f.name,f.blob.type,t===A.find(s=>s.id==='pulpit').text.replace(/’/g,"'")+'\n'],
    ['Finding Peace - Sabbath announcement - teleprompter.txt','text/plain;charset=utf-8',true]);
  c('…straight apostrophes, for any prompter', /’/.test(t), false);
  P.q('#pm-scs [data-pm-alltxt]').click(); await sleep(60);
  const all=P.w.__saved[P.w.__saved.length-1], at=await blobText(P,all.blob);
  c('every script in one .txt, by group', [all.name,(at.match(/^(FACEBOOK|INSTAGRAM|TEXTS AND WHATSAPP|EMAIL|WEBSITE AND GOOGLE|FROM THE FRONT|AT THE DOOR|PHONE|RADIO|NEWSPAPER AND TOWN CALENDAR)$/gm)||[]).length],
    ['Finding Peace - every script.txt',10]);
  c('a row of the dated list jumps to its words', !!P.q('#pm-tl a[data-pm-goto="pm-sc-pulpit"]'), true);
});

console.log('\n-- the words follow the form --');
await T.sec(async()=>{
  await fill(P,{'x-child':false,'x-free':false}); await sleep(100);
  const B=S();
  c('no childcare ticked: no childcare said', /childcare/i.test(B.map(s=>s.text).join('\n')), false);
  c('not free: “free” not promised', /\bfree\b(?! parking)/i.test(B.filter(s=>s.id!=='fbreplies').map(s=>s.text).join('\n').replace(/Free parking|Parking is free|free parking/gi,'')), false);
  P.E(`pmCur().kind='meal'`); const M=S();
  c('a meal: “community meal”, and no crisis line', [/community meal/.test(M.find(s=>s.id==='door').text),/988/.test(M.map(s=>s.text).join(''))], [true,false]);
});

c('no page errors', P.errs, []);
T.done();
})();
