// v10.88.6 · the Church Directory checked from end to end. The pastor (18 Dec 2026): "we're gonna go through every single one and every
// single tool in this app and make sure everything is solid". Each fault below was seen on v10.88.5 first (a church of 21 made-up families,
// computer and phone, English and Spanish, the printed book as pictures). Every name here is MADE UP. Written failing-first on v10.88.5.
const fs=require('fs'), path=require('path');
const {sleep,checker,page,ready,survey}=require('./v45-helpers.js');
const {jsPDF}=require('jspdf');
const T=checker(), c=T.c;
const SRC=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const JPG='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/2Q==';
const LIST='Family\tAdults\tChildren\tPhone\tEmail\tAddress\nSample-Díaz\tYésica y Óscar\tSofi\t555-0101\tdiaz@example.org\t1 Elm St\nSample-Lee\tJohn\t\t555-0102\t\t\nSample-Lee\tDavid and Grace\t\t555-0103\t\t\nSample-Okafor\tEmeka\t\t\t\t';
/* the words of a PDF, each line with its page, size, place and width */
function lines(doc){
  const out=[]; let pg=0;
  doc.internal.pages.forEach((ops,i)=>{ if(!i||!ops) return; pg=i; let size=0, col='';
    ops.join('\n').split('\n').forEach(l=>{ let m=/\/F(\d+) ([\d.]+) Tf/.exec(l); if(m) size=+m[2]; m=/^([\d.]+) ([\d.]+) Td/.exec(l.trim()); if(m) col=[+m[1],792-+m[2]]; m=/\((.*)\) Tj/.exec(l); if(m) out.push({pg,size,x:col[0],y:col[1],t:m[1].replace(/\\([()\\])/g,'$1')}); }); });
  return out;
}
(async()=>{ const P=page({}); await ready(P); survey(P); await sleep(200);
  P.E('showHub()'); await sleep(40); P.q('#hubdir').click(); await sleep(60);
  const tap=async a=>{ P.q(`#dir-sheet [data-dir="${a}"]`).click(); await sleep(40); };
  const paste=async t=>{ if(!P.q('#dir-sheet [data-dir="import"]')) await tap('back'); await tap('import'); P.q('#dir-paste').value=t; await tap('dopaste'); };
  const fams=()=>P.J('uChurch().directory.families');

  await T.sec(async()=>{ console.log('\n-- the photos\' store: one opening for everyone who asks --');
  c('asked twice at once, the same opening answers both', await P.w.eval(`(async()=>{ const I=window.indexedDB; let n=0; const db={transaction:()=>{ throw new Error('x'); }};
    Object.defineProperty(window,'indexedDB',{configurable:true,value:{open:()=>{ n++; const r={}; setTimeout(()=>{ r.result=db; r.onsuccess(); },20); return r; }}});
    if('open' in DIR_DB) DIR_DB.open=null; if('tried' in DIR_DB) DIR_DB.tried=false; DIR_DB.db=null;
    const a=await Promise.all([dirDb(),dirDb(),dirDb()]); const out=JSON.stringify([a.map(x=>x===db),n]);
    Object.defineProperty(window,'indexedDB',{configurable:true,value:I}); DIR_DB.db=null; if('open' in DIR_DB) DIR_DB.open=null; if('tried' in DIR_DB) DIR_DB.tried=false; return out; })()`), '[[true,true,true],1]');
  });

  await T.sec(async()=>{ console.log('\n-- the same list twice --');
  await paste(LIST);
  c('four families, two of one surname kept apart', [fams().length,P.txt('#dir-imsg')], [4,'Added 4 families. Now the photos, if you have them.']);
  c('the answer stands under the list, not at the foot of the page', !!(P.q('#dir-imsg').compareDocumentPosition(P.q('#dir-photos'))&4), true);
  await paste(LIST);
  c('the same list again: nothing new, and it says so', [fams().length,P.txt('#dir-imsg')], [4,'Nothing new: all 4 families were already here.']);
  await paste('Family\tAdults\tPhone\tEmail\nSAMPLE-DIAZ\tYesica and Oscar\t(555) 0101\t\nSample-Okafor\tEmeka\t555-0104\tokafor@example.org\nSample-Lee\tJohn\t555-0199\t\nSample-Park\tMina\t\t');
  const f2=fams();
  c('accents and capitals aside, a family known; its blanks filled; what differs kept and named; one new', [f2.length,f2.find(x=>x.family==='Sample-Okafor').email,f2.filter(x=>x.family==='Sample-Lee').map(x=>x.phone),P.txt('#dir-imsg')],
    [5,'okafor@example.org',['555-0102','555-0103'],'Added 1 family. 3 were already here. Blanks filled in: 1. Different in the list, kept as you have them: Sample-Lee (Edit changes one). Now the photos, if you have them.']);
  await paste('Smith\tJohn\nLee\tAna');
  c('a list with no Family column: said, and what was pasted stays in the box', [/^No families found/.test(P.txt('#dir-imsg')),/Smith/.test(P.q('#dir-paste').value)], [true,true]);
  c('a clerk\'s own columns: Last name, First name, Home phone, City, State, Zip', P.J(`dirFromRows(dirParse('Last name,First name,Home phone,Cell phone,E-mail,Street,City,State,Zip\\nSample-Poe,Ann,,555-0150,poe@example.org,9 Oak St,Sampleton,PA,19000')).map(f=>[f.family,f.people,f.phone,f.email,f.address])`),
    [['Sample-Poe','Ann','555-0150','poe@example.org','9 Oak St, Sampleton, PA 19000']]);
  });

  await T.sec(async()=>{ console.log('\n-- a photo goes to its own family --');
  c('"Sample-Leeson.jpg" is not Sample-Lee\'s; two families of one name need a first name; "John Sample-Lee.jpg" has it', P.J(`['Sample-Leeson.jpg','Sample-Lee.jpg','Sample-Lee David.jpg','John Sample-Lee.jpg','sample diaz.jpg'].map(n=>{ const r=dirPhotoFor(n,uChurch().directory.families); return r.fam?r.fam.people:null; })`),
    [null,null,'David and Grace','John','Yésica y Óscar']);
  });

  await T.sec(async()=>{ console.log('\n-- finding, editing, removing --');
  P.E("for(let i=0;i<6;i++) dirGet().families.push({id:'x'+i,family:'Sample-Extra'+i,people:'Pat',kids:'',phone:'',email:'',address:'',photo:false}); DIR_ST.view='list'; dirDraw();"); await sleep(30);
  const find=async v=>{ const q=P.q('#dir-q'); q.value=v; q.dispatchEvent(new P.w.Event('input',{bubbles:true})); await sleep(30); return [P.qa('#dir-sheet .dir-fam').length,q===P.q('#dir-q')]; };
  c('"diaz" finds Díaz, and the box he types in stays itself', await find('diaz'), [1,true]);
  c('a phone by its digits', (await find('5550103'))[0], 1);
  await find('zzz');
  c('nothing found: it says so', P.txt('#dir-sheet .dir-empty'), 'No family matches “zzz”.');
  await find('');
  const row=P.qa('#dir-sheet .dir-fam').find(x=>/Díaz/.test(x.textContent));
  c('phone and email on their own lines', [...row.querySelectorAll('small')].map(txt), ['555-0101','diaz@example.org']);
  row.querySelector('[data-dir="edit"]').click(); await sleep(30);
  c('the form: Children and Address the whole width, nothing alone beside a gap', ['dir-kids','dir-address','dir-people','dir-phone'].map(id=>P.q('#'+id).closest('.dir-f').classList.contains('dir-wide')), [true,true,false,false]);
  await tap('rmfam'); await tap('rmfam');
  c('removed, and it says whom', [P.txt('#dir-sheet .dir-msg'),fams().some(f=>f.family==='Sample-Díaz')], ['Removed: Sample-Díaz.',false]);
  });

  await T.sec(async()=>{ console.log('\n-- a copy loaded where it was saved --');
  const before=fams().length;
  const copy=o=>JSON.stringify({kind:'terrain-directory',v:1,directory:{families:o}});
  c('the same families: none added twice', [await P.w.eval('dirLoadCopy')(copy(fams())),fams().length,/were already here/.test(P.J('DIR_ST.msg'))], [0,before,true]);
  const lee=fams().find(f=>f.people==='John');
  await P.w.eval('dirLoadCopy')(copy([{...lee,phone:'555-0777',at:Date.now()+5000}]));
  c('changed on the other computer since: its newer words', [fams().find(f=>f.id===lee.id).phone,fams().length], ['555-0777',before]);
  });

  await T.sec(async()=>{ console.log('\n-- two copies of a church combined --');
  const cmb=await P.w.eval(`(async()=>{ const s=uStore(), K=uChurch(), D={id:'copy1',name:'Copy',address:'',directory:{v:1,title:'',year:'',note:'',officers:[],families:[
      {id:'c1',family:'Sample-Lee',people:'John',phone:'555-0777',photo:true},{id:'c2',family:'Sample-Ito',people:'Ken',photo:true},{id:'c3',family:'Sample-Ode',people:'Ada',photo:true}]}};
    s.churches.copy1=D; for(const i of ['c1','c2','c3']) await dirPhotoPut('dir/copy1/'+i,'data:image/jpeg;base64,'+i);
    const n=K.directory.families.length; chCombine(K.id,'copy1'); await new Promise(r=>setTimeout(r,120));
    const f=K.directory.families, g=k=>f.find(x=>x.family===k&&(k!=='Sample-Lee'||x.people==='John'));
    const ph=await Promise.all(['Sample-Lee','Sample-Ito','Sample-Ode'].map(k=>dirPhotoGet('dir/'+K.id+'/'+g(k).id)));
    return JSON.stringify([f.length-n,ph.map(u=>String(u||'').slice(-2)),await dirPhotoGet('dir/copy1/c2')]); })()`);
  c('the family in both is one; every photo comes over, and none is left behind', cmb, '[2,["c1","c2","c3"],null]');
  });

  await T.sec(async()=>{ console.log('\n-- the printed book --');
  P.E(`(()=>{ const D=dirGet(); D.title='The Sampleton and Upper Example Township Seventh-day Adventist Church of Made-up County'; D.year='2027'; D.note='Dear family,\\n\\nŁucja sends her love.'; D.officers=[{role:'Superintendent of the Sabbath School',name:'Ana Sample',phone:'555-0100'}];
    D.families=[{id:'p1',family:'Sample-Alvarez-Montgomery',people:'María Fernanda and Yésica',kids:'',phone:'(555) 010-0001 ext. 12',email:'margaret.sample-anderson@sampleton.example.org',address:'12345 North Sample Mill Road, Apartment 12B, Upper Example Township, PA 19000'},
      {id:'p2',family:'Sample Van der Westhuizen-Papas',people:'Alexandria',kids:'',phone:'',email:'',address:''}]; })()`);
  P.w.__JS=jsPDF;
  const doc=await P.w.eval('dirPdfDoc({jsPDF:window.__JS})'), L=lines(doc), all=L.map(l=>l.t);
  const book=L.filter(l=>l.pg===3&&l.y>50&&l.y<760), joined=book.map(l=>l.t).join('|');
  c('a family name breaks after a hyphen, never inside a word', [/\|?Sample-Alvarez-\|Montgomery/.test(joined),/Montgomer\|/.test(joined)], [true,false]);
  c('the whole email, phone and address are printed', [joined.replace(/\|/g,'').includes('margaret.sample-anderson@sampleton.example.org'),joined.replace(/\|/g,' ').includes('(555) 010-0001 ext. 12'),/PA 19000/.test(joined)], [true,true,true]);
  c('…and no line runs past its column', book.filter(l=>{ doc.setFont('helvetica','bold'); doc.setFontSize(l.size); return l.x>170&&l.x<200&&doc.getTextWidth(l.t)>136; }).length, 0);
  const who=L.filter(l=>l.pg===doc.getNumberOfPages()).map(l=>l.t);
  c('who\'s who: whole names, "Yésica" in one piece, the three columns even', [who.filter(t=>/Sample/.test(t)),new Set(L.filter(l=>l.pg===doc.getNumberOfPages()&&/Sample/.test(l.t)).map(l=>l.x)).size],
    [['Alexandria Sample Van der Westhuizen-Papas','María Fernanda Sample-Alvarez-Montgomery','Yésica Sample-Alvarez-Montgomery'],3]);
  const cov=L.filter(l=>l.pg===1), title=cov.filter(l=>l.size===30), under=cov.find(l=>/^Church directory/.test(l.t));
  c('the cover: a title of several lines stands clear of the line under it', [title.length>1,under.y-Math.max(...title.map(l=>l.y))>40], [true,true]);
  c('letters the fonts lack keep their base letter', all.some(t=>/Lucja sends her love/.test(t)), true);
  P.E("dirGet().families.length=1"); const one=await P.w.eval('dirPdfDoc({jsPDF:window.__JS})');
  c('one family is "1 family"', lines(one).some(l=>l.t==='1 family'), true);
  c('a name with no letters to print it is told, never a blank', P.J("[dirLost({family:'김',people:'민수'}),dirLost({family:'Díaz',people:'Łucja'})]"), [true,false]);
  });

  await T.sec(async()=>{ console.log('\n-- how it looks --');
  c('the dark screen\'s small words at 4.5 to 1', /:root\[data-theme="dark"\] :is\([^)]*#dir-sheet[^)]*\)\{--ink3:#8A95A3\}/.test(SRC), true);
  c('names, phones and emails wrap, never cut', /\.dir-fi (b|span)[^}]*ellipsis/.test(SRC), false);
  c('on a phone the Find box is the whole width', /@media \(max-width:520px\)\{ \.dir-count input\{margin-left:0;flex:1 1 100%;max-width:none\} \}/.test(SRC), true);
  c('…and the photo\'s two buttons stand beside it', /@media \(max-width:520px\)\{ \.dir-phw\{display:grid;/.test(SRC), true);
  c('the six stamps agree', new Set([...SRC.matchAll(/data-version="(v[\d.]+)"|terrain-version" content="(v[\d.]+)"|const VERSION = '(v[\d.]+)'/g)].map(m=>m[1]||m[2]||m[3])).size, 1);
  });
  T.done(); })();
