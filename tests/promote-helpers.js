// v10.84.0 — shared by the promote suites (not a suite itself): a page on index.html in jsdom (v45-helpers) with Promote's libraries
// there as the site would load them (jsPDF from node_modules, svg2pdf.js from lib/, the fonts from fonts/), a QR code that writes down
// what it was asked to encode, and the picture service a stand-in (never OpenAI). Nothing leaves the test.
const fs=require('fs'), path=require('path');
const JSPDF=require('jspdf');
const H=require('./v45-helpers.js');
const {ROOT,page,ready,sleep,until}=H;
// (on a tree without Promote, the library and the function are missing: the suites then fail on what they check, not on a missing file)
const SVG2PDF=(()=>{ try{ return fs.readFileSync(path.join(ROOT,'lib','svg2pdf.umd.min.js'),'utf8'); }catch(e){ return ''; } })();
/* a real JPEG (16 × 20, the sample painting made small), for the stand-in's paintings */
const JPEG='/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAAFAAAAAD/wAARCAAUABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwAJCQkJCQkQCQkQFhAQEBYeFhYWFh4mHh4eHh4mLiYmJiYmJi4uLi4uLi4uNzc3Nzc3QEBAQEBISEhISEhISEhI/9sAQwELDAwSERIfEREfSzMqM0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tL/90ABAAB/9oADAMBAAIRAxEAPwDymLAIiK8s2B/9er728iRA7cAnGe3FZQkKShxzt55rUa6kNqtqXZkRtyntz1qLtMdk0f/Q8hiJIzWnEx2AVlw/dFacX3RWfU06H//Z';
function jpegSize(url){
  const m=/^data:image\/jpeg;base64,(.+)$/.exec(String(url||'')); if(!m) return null; const b=Buffer.from(m[1],'base64');
  for(let i=2;i<b.length-9;){ if(b[i]!==0xFF){ i++; continue; } const k=b[i+1]; if(k>=0xC0&&k<=0xC2) return [b.readUInt16BE(i+7),b.readUInt16BE(i+5)]; i+=2+b.readUInt16BE(i+2); }
  return null;
}
/* the picture service's GET, as picture.mjs answers it (the scenes and shapes from the function itself) */
let PIC=null;
async function picInfo(){ if(!PIC){ try{ PIC=await import(path.join(ROOT,'netlify','functions','picture.mjs')); }catch(e){ PIC={SHAPES:{},SCENES:[],KINDS:[]}; } } return PIC; }
function getAnswer(on){
  return {ok:true,fn:'picture-1.0',picture:!!on,titleCheck:!!on,
    shapes:Object.fromEntries(Object.entries(PIC.SHAPES).map(([k,v])=>[k,{w:v.w,h:v.h}])),kinds:PIC.KINDS,scenes:PIC.SCENES.map(({id,kind,en,es})=>({id,kind,en,es}))};
}
/* o: v45's page options, and pic: 'on' (default) | 'off' | 'fail' | 'limit' | 'refused' | 'never' (the GET never answers);
   words: whether a painting comes back with its words painted (default: when words were sent) */
async function pmPage(o){
  o=o||{}; await picInfo();
  const P=page(o), w=P.w; await ready(P);
  // jsdom draws nothing: svg2pdf.js asks a canvas for text widths and an element for its box (neither is used for Promote's own text)
  w.HTMLCanvasElement.prototype.getContext=function(){ const g={font:'10px sans-serif',measureText(t){ const m=/(\d+(?:\.\d+)?)px/.exec(this.font); return {width:String(t).length*(m?+m[1]:10)*0.55}; }};
    return new Proxy(g,{get:(x,k)=>k in x?x[k]:()=>{},set:(x,k,v)=>{ x[k]=v; return true; }}); };
  w.SVGElement.prototype.getBBox=function(){ return {x:0,y:0,width:0,height:0}; };
  // svg2pdf.js asks an Image for a picture's size; jsdom never loads one, so this one reads a JPEG's own size from its data
  w.Image=class{ set src(v){ this._s=v; setTimeout(()=>{ const d=jpegSize(v); if(d){ this.width=d[0]; this.height=d[1]; if(this.onload) this.onload(); } else if(this.onerror) this.onerror(new Error('image')); },0); }
    get src(){ return this._s; } decode(){ return Promise.reject(new Error('jsdom draws no pictures')); } };
  w.jspdf=JSPDF; if(SVG2PDF) w.eval(SVG2PDF);   // the whole module, as cdnjs's build sets window.jspdf (svg2pdf.js uses its GState, ShadingPattern…)
  w.qrcode=(t,ec)=>{ let data=''; return {addData(s){ data=s; (w.__qr=w.__qr||[]).push(s); },make(){},getModuleCount:()=>25,isDark:(r,c2)=>((r*7+c2*3+data.length)%5)<2}; };
  w.__copied=[]; try{ Object.defineProperty(w.navigator,'clipboard',{configurable:true,value:{writeText:async s=>{ w.__copied.push(String(s)); }}}); }catch(e){}
  const S={gets:0,posts:[],saved:[]}; P.S=S;
  const base=w.fetch, pic=o.pic||'on';
  w.fetch=async(u,init)=>{ u=String(u);
    if(u==='/.netlify/functions/picture'){
      const json=(st,j)=>({ok:st>=200&&st<300,status:st,json:async()=>JSON.parse(JSON.stringify(j))});
      if(!init||!init.method||init.method==='GET'){ S.gets++; if(pic==='never') return new Promise(()=>{}); return json(200,getAnswer(pic!=='off')); }
      const b=JSON.parse(init.body), h=init.headers||{}; S.posts.push({b,h,raw:init.body});
      if(b.op==='make'){ if(pic==='fail') return json(502,{ok:false,code:'unavailable'}); if(pic==='limit') return json(429,{ok:false,code:'limit-dev'});
        return json(202,{ok:true,fn:'picture-1.0',job:'J'+String(S.posts.length).padStart(21,'0'),key:'k'.repeat(43),poll:2000}); }
      const mk=S.posts.filter(p=>p.b.op==='make').pop();
      if(b.op==='status') return json(200,pic==='refused'?{ok:true,status:'failed',code:'refused'}:{ok:true,status:'done',shape:mk.b.shape,words:!mk.b.bare,checked:!mk.b.bare});
      if(b.op==='get'){ const sh=PIC.SHAPES[mk.b.shape]; return json(200,{ok:true,mime:'image/jpeg',b64:JPEG,w:sh.w,h:sh.h,shape:mk.b.shape,words:o.words===false?false:!mk.b.bare,checked:!mk.b.bare}); }
      return json(400,{ok:false,code:'bad'});
    }
    return base(u,init); };
  try{ w.eval('PRM.fast=true'); }catch(e){}
  // a file the app saves: its name and its bytes, never written to disk
  w.eval(`pmSave=function(blob,name){ (window.__saved=window.__saved||[]).push({blob,name}); }`);
  return P;
}
const fire=(P,el,type)=>el.dispatchEvent(new P.w.Event(type,{bubbles:true}));
/* type the event into the form, as he would */
async function fill(P,f){
  for(const [n,v] of Object.entries(f)){
    const el=P.q(`#pmp [name="${n}"]`); if(!el) throw new Error('no field '+n);
    if(el.type==='checkbox'){ el.checked=!!v; fire(P,el,'change'); } else { el.value=v; fire(P,el,'input'); }
  }
  await sleep(450);
}
const EV={t:'Finding Peace',sub:'An Evening of Hope for Anxious Times',d:'2027-01-24',tm:'18:30',et:'20:00',place:'Sampleton Church',
  addr:'10 Sample Road, Sampleton, PA 18974',phone:'(215) 555-0142',spk:'Dr. Miriam Hale',spkLine:'Christian counselor',verse:'Peace I leave with you',vref:'John 14:27'};
async function openPromote(P,f){
  P.E('showHub()'); await sleep(30); P.q('#hubpro').click(); await sleep(120);
  if(f) await fill(P,f);
  await until(()=>P.qa('#pmp .pm-pc').length>0,4000);
}
/* the text a PDF shows, its pages' boxes and its fonts (jsPDF writes plain operators; compress off when the doc is made here) */
function pdfFacts(doc){
  const s=Buffer.from(doc.output('arraybuffer')).toString('latin1');
  const box=k=>[...s.matchAll(new RegExp('/'+k+' \\[([^\\]]+)\\]','g'))].map(m=>m[1].trim().split(/\s+/).map(Number));
  return {s,pages:doc.getNumberOfPages(),media:box('MediaBox'),trim:box('TrimBox'),bleed:box('BleedBox'),
    fonts:[...new Set([...s.matchAll(/\/BaseFont \/([A-Za-z0-9+_-]+)/g)].map(m=>m[1].replace(/^[A-Z]{6}\+/,'')))].sort(),files:(s.match(/\/FontFile2 \d+ 0 R/g)||[]).length};
}
module.exports={...H,pmPage,fill,fire,EV,openPromote,pdfFacts,JPEG,picInfo};
