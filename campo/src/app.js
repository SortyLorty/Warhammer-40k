{
const NS='http://www.w3.org/2000/svg', W=60, H=44, SIDES=['a','b'];
/* Colori degli eserciti: ognuno sceglie il suo (toccando il riquadro del punteggio). Viaggiano con l'esercito anche online. */
const DEFCOL={a:'#2f6b3f',b:'#7b3a88'};
const PRESETS=[
 ['Dark Angels','#2f6b3f',/dark angels|angeli oscuri/i],['Ultramarines','#2b4f9e',/ultramarines/i],['Blood Angels','#a3242b',/blood angels|angeli sanguinari/i],
 ['Space Wolves','#6f8aa0',/space wolves|lupi siderali/i],['Black Templars','#2a2a2e',/black templars|templari neri/i],['Salamanders','#2f7d3a',/salamanders|salamandre/i],
 ['Imperial Fists','#d9a92a',/imperial fists|pugni imperiali/i],['Iron Hands','#4a4e55',/iron hands|mani di ferro/i],['White Scars','#d8d3c6',/white scars|cicatrici bianche/i],
 ['Raven Guard','#33343b',/raven guard|guardia del corvo/i],['Deathwatch','#25262b',/deathwatch/i],['Space Marines','#2b4f9e',/space marines?$|adeptus astartes/i],
 ['Grey Knights','#9aa3ad',/grey knights|cavalieri grigi/i],['Adeptus Custodes','#c49a2f',/custodes/i],['Adepta Sororitas','#8e1c1c',/sororitas|sorelle/i],
 ['Death Korps of Krieg','#5e5a4c',/krieg/i],['Astra Militarum','#6b6b3f',/astra militarum|guardia imperiale/i],['Adeptus Mechanicus','#b3332b',/mechanicus/i],
 ['Imperial Knights','#3d5fa8',/imperial knights|cavalieri imperiali/i],['Agenti dell’Imperium','#4d4a5a',/agents|agenti/i],
 ['Chaos Space Marines','#6d1f1f',/chaos space marines|space marine del caos|heretic astartes/i],['World Eaters','#b0262a',/world eaters|mangiatori di mondi/i],
 ['Death Guard','#7c8a3e',/death guard|guardia della morte/i],['Thousand Sons','#2d6fa3',/thousand sons|mille figli/i],['Emperor’s Children','#b0479c',/emperor.s children|figli dell.imperatore/i],
 ['Chaos Daemons','#8b1f3f',/daemons|demoni/i],['Chaos Knights','#3a3236',/chaos knights|cavalieri del caos/i],
 ['Aeldari','#1f6f6a',/aeldari|eldar|craftworld/i],['Drukhari','#24515c',/drukhari/i],['Tyranids','#7b3a88',/tyranids|tiranidi/i],
 ['Genestealer Cults','#5f4a9b',/genestealer|culti/i],['Orks','#4f8a2b',/orks|orki/i],['Necrons','#3f8f6f',/necron/i],
 ["T'au Empire",'#c48a3a',/t.au/i],['Leagues of Votann','#c46a2a',/votann/i]];
const presetFor=fac=>{ for(const [n,c,re] of PRESETS.slice().sort((x,y)=>(y[0]==='Space Marines')-(x[0]==='Space Marines'))) if(re.test(fac||'')) return c; return null; };
const hexRgb=h=>{ const n=parseInt(h.slice(1),16); return [n>>16&255,n>>8&255,n&255]; };
const mix=(h,w,t)=>{ const a=hexRgb(h),b=hexRgb(w); return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
const lum=h=>{ const [r,g,b]=hexRgb(h); return (0.299*r+0.587*g+0.114*b)/255; };
const COL={a:{},b:{}};
function refreshCol(){ SIDES.forEach(sd=>{ const h=(S.armies[sd]&&S.armies[sd].col)||DEFCOL[sd], light=lum(h)>0.6;
  COL[sd]={f:h,s:light?mix(h,'#000000',.55):mix(h,'#ffffff',.75),z:h,t:light?'#15161a':'#ffffff',lab:mix(h,'#ffffff',.7)};
  document.documentElement.style.setProperty('--'+sd,h); document.documentElement.style.setProperty('--'+sd+'t',COL[sd].t); }); }
/* rovine: metà campo, specchiate al centro. x,y,w,h */
const RH=[[6,14,7,5,'tl'],[18,5,5,8,'tr'],[13,26,6,4,'bl'],[24,16,5,5,'br'],[2,31,5,4,'tl']];
const FLIP={tl:'br',br:'tl',tr:'bl',bl:'tr'};
const mirror=list=>list.concat(list.map(([x,y,w,h,o,g])=>[W-x-w,H-y-h,w,h,FLIP[o],g?g.map(v=>1-v):g]));
/* Generatore di mappe: metà rovine casuali, l'altra metà è la stessa ruotata di 180° (campo bilanciato).
   Ogni rovina ha due muri ad L (bloccano la vista) e, sui muri lunghi, una breccia da cui si vede. */
function rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function genMap(seed){ const R=rng(seed);
  for(let tries=0;tries<400;tries++){ const half=[]; const n=5+Math.floor(R()*2);
    for(let k=0;k<n*40&&half.length<n;k++){
      const w=4+Math.round(R()*4), h=3+Math.round(R()*3), x=1+Math.round(R()*(W-w-2)), y=1+Math.round(R()*(H/2+3-h));
      const box=[x,y,w,h], gap=2.5;
      const ok=(b)=>!(box[0]<b[0]+b[2]+gap&&b[0]<box[0]+box[2]+gap&&box[1]<b[1]+b[3]+gap&&b[1]<box[1]+box[3]+gap);
      const mir=[W-x-w,H-y-h,w,h];
      if(!half.every(ok)||!half.map(b=>[W-b[0]-b[2],H-b[1]-b[3],b[2],b[3]]).every(ok)||!ok(mir)) continue;
      half.push([x,y,w,h,R()<.75?faceIn([x,y,w,h]):['tl','tr','bl','br'][Math.floor(R()*4)],[R()*.6+.2,R()*.6+.2]]); }
    if(half.length<n) continue;
    const mid=half.filter(([x,y,w,h])=>y+h>12&&y<H-12).length;            // rovine nella terra di nessuno
    const lanes=[0,1,2].map(i=>half.some(([x,y,w])=>x+w>i*20&&x<(i+1)*20)); // copertura su sinistra, centro, destra
    if(mid>=3&&lanes.every(Boolean)) return mirror(half); }
  return STD; }
/* I muri stanno sui lati rivolti verso il centro del campo (cioè verso il nemico): ci si ripara dietro e si spara oltre. */
const faceIn=([x,y,w,h])=>(y+h/2>H/2?'t':'b')+(x+w/2>W/2?'l':'r');
const STD=mirror(RH.map((r,i)=>{ const c=r.slice(); if(i!==2) c[4]=faceIn(r); return c; })); // standard: tutte verso il centro tranne una coppia
const curRuins=()=>(S.terrain&&S.terrain.ruins)||STD;
function wallsOf([x,y,w,h,o,g]){ const T=[[x,y],[x+w,y]],B=[[x,y+h],[x+w,y+h]],L=[[x,y],[x,y+h]],Rr=[[x+w,y],[x+w,y+h]];
  const sides={tl:[T,L],br:[B,Rr],tr:[T,Rr],bl:[B,L]}[o]||[T,L], out=[];
  sides.forEach(([[a,b],[c,d]],i)=>{ const len=Math.hypot(c-a,d-b);
    if(!g||len<5){ out.push([a,b,c,d]); return; }
    const f=g[i]||.5, gw=1.2/len, f1=Math.max(.1,f-gw/2), f2=Math.min(.9,f+gw/2);
    out.push([a,b,a+(c-a)*f1,b+(d-b)*f1],[a+(c-a)*f2,b+(d-b)*f2,c,d]); });
  return out; }
/* Linea di vista: solo i muri bloccano. Si prendono punti sparsi su tutta la basetta del bersaglio e si guarda quanti
   si vedono da almeno un punto della basetta di chi tira. Meno del 10% visibile = nascosto; dal 10% al 90% = visibile
   con copertura; oltre il 90% = visibile. Un bersaglio dentro una rovina ha comunque copertura. Entro 15" non si è mai nascosti. */
function segX(p,q,r,t){ const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const d1=d(r,t,p),d2=d(r,t,q),d3=d(p,q,r),d4=d(p,q,t); return (d1*d2<0)&&(d3*d4<0); }
const inBox=([px,py],[x,y,w,h])=>px>x&&px<x+w&&py>y&&py<y+h;
function rayClear(p,q,walls){ for(const [a,b,c,d] of walls) if(segX(p,q,[a,b],[c,d])) return false; return true; }
function discPts(c,r,rings){ const pts=[c]; for(let k=1;k<=rings;k++){ const rr=r*k/rings*0.97, n=6*k; for(let j=0;j<n;j++){ const t=2*Math.PI*j/n; pts.push([c[0]+rr*Math.cos(t),c[1]+rr*Math.sin(t)]); } } return pts; }
function los(u,v){ const p=where(u), q=where(v), walls=curRuins().flatMap(wallsOf);
  const from=discPts(p,u.r,2), to=discPts(q,v.r,3);
  // per ogni punto della basetta di chi tira: quanta parte del bersaglio vede. Conta il punto migliore (come un modello che si sporge).
  const per=from.map(f=>to.filter(t=>rayClear(f,t,walls)).length/to.length), pct=Math.max(...per), part=per.filter(x=>x>=0.1).length/per.length;
  const inRuin=curRuins().some(b=>inBox(q,b));
  const dist=Math.max(0,Math.hypot(q[0]-p[0],q[1]-p[1])-u.r-v.r), near=dist<=15&&pct<0.1;   // entro 15" non si è mai nascosti
  return {see:pct>=0.1||near, near, pct, part, full:pct>=0.9, cover:(pct>=0.1||near)&&(pct<0.9||inRuin), inRuin, dist}; }

/* ================= PARSER LISTA APP GW ================= */
const GEAR=/(pistol|fucil|lasgun|laspistol|rifle|carabin|carbine|bolt|bolter|spada|sword|lama|blade|ascia|axe|maglio|hammer|martell|mazza|mace|maul|artigl|claw|pugn|fist|guant|gauntlet|arma|weapon|lancia|lance|cannon|cannone|launcher|lanciagranat|lanciamissil|lanciarazzi|granat|grenade|motosega|chain|fiamm|flamer|melta|plasma|laser|autocannon|mitragliat|stubber|shotgun|fucile|scudo|shield|baionett|bayonet|vox|stendard|standard|banner|vessill|icona|icon|medi|kit|picca|spike|frusta|whip|sciabol|sabre|saber|coltello|knife|daga|dagger|bastone|staff|stave|tenaglia|pincer|mortaio|mortar|obice|howitzer|missil|missile|torpedo|blaster|demolition|demolizion|carica|charge|cingol|track|zoccol|hoof|morso|bite|denti|teeth|armi|ranged|melee|mischia|close combat|combattimento)/i;
const SEC=/^(unit[àa] aggregate|attached units|personaggi|characters|eroi epici|epic heroes?|linea di battaglia|battleline|altre schede tecniche|other datasheets|trasporti appositi|dedicated transports|unit[àa] alleate|allied units|fortificazioni|fortifications)\s*$/i;
const GRP=/^(unit[àa] aggregata|attached unit)\s*\d+\s*$/i;
const UNIT=/^(.+?)\s*\((\d+)\s*(punti|points|pts|pt)\)\s*$/i;
const SIZE=/(strike force|incursion|onslaught|combat patrol|forza d.attacco|incursione|assalto|pattuglia)/i;
function parseList(text){
  const out={name:'',faction:'',units:[]}; let started=false, group=null, cur=null, model=null, topInd=-1;
  const head=[];
  for(const raw of text.replace(/\r/g,'').split('\n')){
    const line=raw.trim(); if(!line) continue;
    if(/^(esportato con|exported with)/i.test(line)) continue;
    if(GRP.test(line)){ started=true; group={members:[]}; out.units.push(group); cur=null; model=null; continue; }
    const ind=(raw.match(/^[\s\u00a0]*/)[0]).replace(/\t/g,'    ').length;
    const glyph=/^[•◦∘○▪▫■□●·\-–—\*>]\s*/.test(line);
    let sub=/^[◦∘○▪▫□]/.test(line), bullet=glyph&&!sub;
    if(cur&&glyph){ if(topInd<0&&bullet) topInd=ind; if(topInd>=0&&ind>topInd){ sub=true; bullet=false; } }
    if(!bullet&&!sub&&(SEC.test(line)||(started&&line===line.toUpperCase()&&/[A-ZÀ-Ý]{4}/.test(line)&&!/\(\d/.test(line)))){ started=true; group=null; cur=null; model=null; continue; }
    if(!started){ head.push(line); continue; }
    if(!bullet&&!sub){
      const m=line.match(UNIT); if(!m||SIZE.test(m[1])) continue;
      cur={name:m[1].trim(),pts:+m[2],groups:[],gear:[],role:'',warlord:false,enh:''}; model=null; topInd=-1;
      if(group) group.members.push(cur); else out.units.push({members:[cur]});
      continue;
    }
    if(!cur) continue;
    const t=line.replace(/^[•◦∘○▪▫■□●·\-–—\*>]\s*/,'');
    if(bullet){
      if(/^(aggregat[ao] come|attached as)\s*:/i.test(t)){ cur.role=t.split(':').slice(1).join(':').trim(); model=null; continue; }
      if(/^(generale|warlord)$/i.test(t)){ cur.warlord=true; model=null; continue; }
      if(/^(potenziament[oi]|enhancements?)\s*:/i.test(t)){ cur.enh=t.split(':').slice(1).join(':').trim(); model=null; continue; }
      const mm=t.match(/^(\d+)\s*[x×]\s*(.+)$/i);
      if(mm){ model={n:+mm[1],name:mm[2].trim(),gear:[]}; cur.groups.push(model); } else { cur.gear.push(t); model=null; }
    } else if(model){ model.gear.push(t); }
  }
  out.name=(head[0]||'').replace(UNIT,'$1').trim();
  out.faction=head.slice(1,3).join(' · ');
  out.units=out.units.filter(g=>g.members&&g.members.length);
  out.units.forEach(g=>g.members.forEach(u=>{
    const mg=u.groups.filter(x=>x.gear.length);
    if(mg.length){ u.models=mg.reduce((a,x)=>a+x.n,0); u.groups.filter(x=>!x.gear.length).forEach(x=>u.gear.push(x.n+'x '+x.name)); }
    else { // elenco piatto (modelli e armi allo stesso livello): riconosco le armi/equipaggiamento dal nome
      const flat=u.groups.slice(); u.groups=[]; let last=null;
      flat.forEach(x=>{ if(GEAR.test(x.name)){ if(last) last.gear.push(x.n+'x '+x.name); else u.gear.push(x.n+'x '+x.name); } else { last={n:x.n,name:x.name,gear:[]}; u.groups.push(last); } });
      const ms=u.groups.reduce((a,x)=>a+x.n,0);
      if(u.groups.length&&ms>1){ u.models=ms; } else { u.models=1; u.groups.forEach(x=>u.gear.push(x.n+'x '+x.name)); u.groups=[]; } }
    u.groups=mg;
  }));
  return out;
}

/* ================= STATO ================= */
const fresh=()=>({armies:{a:{name:'Giocatore 1',units:[]},b:{name:'Giocatore 2',units:[]}},pos:{},alive:{},rings:{},dmg:{},wmax:{},round:0,turn:'a',dice:{n:6,x:3,v:[]},terrain:null,showLos:false,rolls:[]});
let S=fresh(), sel='', measure=false;
function loadInto(d){ if(!d||typeof d!=='object') return; const f=fresh(); S=Object.assign(f,d); S.armies=Object.assign(f.armies,d.armies||{}); S.pos=Object.assign({},d.pos||{}); S.alive=Object.assign({},d.alive||{}); S.rings=Object.assign({},d.rings||{}); S.dmg=Object.assign({},d.dmg||{}); S.wmax=Object.assign({},d.wmax||{}); }
try{ loadInto(JSON.parse(localStorage.getItem('campo40k-generico')||'null')); }catch(_){}
/* Sincronizzazione: ogni parte dello stato (un esercito, una posizione, i modelli vivi di un'unità, round, turno, dadi)
   ha un'ora di modifica in S.meta. Ricevendo dati si UNISCONO: per ogni parte vince la modifica più recente. */
let applying=false, sendT, SNAP={};
function keysOf(st){ const o={}; SIDES.forEach(sd=>o['army:'+sd]=JSON.stringify(st.armies[sd]));
  ['round','turn','dice','terrain','rolls'].forEach(k=>o[k]=JSON.stringify(st[k]));
  for(const t of ['pos','alive','rings','dmg','wmax']) for(const id in (st[t]||{})) o[t+':'+id]=JSON.stringify(st[t][id]);
  return o; }
/* Annulla: per ogni modifica fatta qui si ricorda il valore precedente delle parti cambiate (i dadi no). */
const HIST=[]; let undoing=false;
function stamp(){ const cur=keysOf(S), now=Date.now(); S.meta=S.meta||{}; const prev={};
  const bump=k=>{ S.meta[k]=Math.max(now,(S.meta[k]||0)+1); if(k!=='dice'&&k!=='rolls') prev[k]=SNAP[k]; };
  for(const k in cur) if(cur[k]!==SNAP[k]) bump(k);
  for(const k in SNAP) if(!(k in cur)) bump(k);
  if(!undoing&&Object.keys(prev).length){ HIST.push(prev); if(HIST.length>60) HIST.shift(); }
  SNAP=cur; if(typeof updUndo==='function') updUndo(); }
function setKey(k,js){ const i=k.indexOf(':'), type=i<0?k:k.slice(0,i), id=i<0?'':k.slice(i+1), v=js===undefined?undefined:JSON.parse(js);
  if(type==='army') S.armies[id]=v||{name:id==='a'?'Giocatore 1':'Giocatore 2',units:[]};
  else if(i>=0){ S[type]=S[type]||{}; if(v===undefined) delete S[type][id]; else S[type][id]=v; }
  else S[type]=v===undefined?null:v; }
function undo(){ const prev=HIST.pop(); if(!prev) return; for(const k in prev) setKey(k,prev[k]);
  undoing=true; save(); undoing=false; if(sel&&!byId(sel)) sel=''; render(); renderImport(); updUndo(); }
function updUndo(){ const b=document.getElementById('mUndo'); if(b){ b.disabled=!HIST.length; b.style.opacity=HIST.length?1:.45; } }
function merge(R){ if(!R||!R.meta) return 0; S.meta=S.meta||{}; let n=0;
  for(const k in R.meta){ if((S.meta[k]||0)>=R.meta[k]) continue; S.meta[k]=R.meta[k]; n++;
    const i=k.indexOf(':'), type=i<0?k:k.slice(0,i), id=i<0?'':k.slice(i+1);
    if(type==='army'){ if(R.armies&&R.armies[id]) S.armies[id]=R.armies[id]; }
    else if(['pos','alive','rings','dmg','wmax'].includes(type)){ const src=R[type]||{}; if(src[id]!==undefined) S[type][id]=src[id]; else delete S[type][id]; }
    else S[type]=R[type]; }
  return n; }
const save=()=>{ if(!applying) stamp(); try{ localStorage.setItem('campo40k-generico',JSON.stringify(S)); }catch(_){}
  if(!applying){ clearTimeout(sendT); sendT=setTimeout(netSend,120); } };
SNAP=keysOf(S); if(!S.meta){ S.meta={}; for(const k in SNAP) S.meta[k]=1; }
const allUnits=()=>SIDES.flatMap(s=>S.armies[s].units);
const byId=id=>allUnits().find(u=>u.id===id);

const STOP=/^(di|del|della|dell|dello|degli|delle|da|in|e|la|il|lo|le|the|of|squadra|squad|unit[àa]|armatura|armour|armor)$/i;
function abbr(name){ const w=name.replace(/[’'()]/g,' ').split(/\s+/).filter(x=>x&&!STOP.test(x)); let a=w.map(x=>x[0]).join('').toUpperCase().slice(0,3); if(a.length<2) a=(w[0]||name).slice(0,3).toUpperCase(); return a; }
function radius(u){ const m=u.parts.reduce((a,p)=>a+p.models,0), body=u.parts[u.parts.length-1];
  if(m===1){ const pts=body.pts; return +(Math.max(1.0,Math.min(2.5,0.9+pts/170))).toFixed(1); }
  return +(Math.min(3.4,0.7+0.55*Math.sqrt(m))).toFixed(1); }
function importArmy(side,text,name){
  const L=parseList(text); if(!L.units.length) return 0;
  const other=S.armies[side==='a'?'b':'a'].units.map(u=>u.ab), used=new Set(other);
  S.armies[side].units.forEach(u=>{ for(const t of ['pos','alive','rings','dmg','wmax']) delete S[t][u.id]; });
  const units=L.units.map((g,i)=>{
    const body=g.members[g.members.length-1];
    let ab=abbr(body.name)+(g.members.length>1?'+':''), base=ab, k=2; while(used.has(ab)){ ab=base+k; k++; } used.add(ab);
    const u={id:side+i+'_'+Date.now().toString(36).slice(-4),ab,side,name:g.members.map(m=>m.name).join(' + '),
      parts:g.members.map(m=>({name:m.name,models:m.models,pts:m.pts,role:m.role,warlord:m.warlord,enh:m.enh,gear:m.gear,groups:m.groups.map(x=>({n:x.n,name:x.name,gear:x.gear}))}))};
    u.r=radius(u); return u; });
  const fac=(L.faction.split(' · ').pop()||'').trim();
  const oldCol=S.armies[side].col; S.armies[side]={name:name||fac||L.name||S.armies[side].name,faction:L.faction,units,col:presetFor(L.faction)||oldCol||DEFCOL[side]};
  units.forEach(u=>S.alive[u.id]=u.parts.map(p=>p.models));
  return units.length;
}

/* ================= CAMPO ================= */
const svg=document.getElementById('b');
const el=(t,a,p)=>{ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; };
function stagePos(){ const out={}; let maxY=44;
  SIDES.forEach(side=>{ const x0= side==='b'?-14.3:61.3, colW=13; let cx=x0, cy=0.2, rowH=0;
    S.armies[side].units.forEach(u=>{ const d=u.r*2+0.3; if(cx+d>x0+colW){ cx=x0; cy+=rowH; rowH=0; } out[u.id]=[+(cx+u.r).toFixed(2),+(cy+u.r).toFixed(2)]; cx+=d; rowH=Math.max(rowH,d); maxY=Math.max(maxY,cy+rowH); }); });
  return {pos:out,maxY}; }
let STAGE={pos:{},maxY:44};
const where=u=>S.pos[u.id]||STAGE.pos[u.id]||[0,0];
const onBoard=u=>!!S.pos[u.id];
const aliveCount=u=>(S.alive[u.id]||[]).reduce((a,b)=>a+b,0);
const dmgOf=(u,i)=>((S.dmg[u.id]||[])[i])||0, wOf=(u,i)=>+((S.wmax[u.id]||[])[i])||0;
const dmgTot=u=>u.parts.reduce((a,_,i)=>a+dmgOf(u,i),0);
const gStatic=el('g',{},svg), gOver=el('g',{},svg), gTok=el('g',{},svg), gTop=el('g',{},svg);
function drawStatic(){
  gStatic.innerHTML='';
  const vbH=Math.max(47,STAGE.maxY+2); svg.setAttribute('viewBox',`-15 -1.5 90 ${vbH}`);
  el('rect',{x:-15,y:-1.5,width:90,height:vbH,fill:'#0d0e10'},gStatic);
  el('rect',{x:-14.6,y:-0.3,width:13.8,height:vbH-1.4,rx:.6,fill:COL.b.z+'22',stroke:COL.b.z+'66','stroke-width':.12},gStatic);
  el('rect',{x:60.8,y:-0.3,width:13.8,height:vbH-1.4,rx:.6,fill:COL.a.z+'22',stroke:COL.a.z+'66','stroke-width':.12},gStatic);
  el('rect',{x:0,y:0,width:W,height:H,fill:'#2a2d29'},gStatic);
  el('rect',{x:0,y:0,width:W,height:12,fill:COL.b.z,opacity:.18},gStatic);
  el('rect',{x:0,y:H-12,width:W,height:12,fill:COL.a.z,opacity:.22},gStatic);
  for(let x=3;x<W;x+=3) el('line',{x1:x,y1:0,x2:x,y2:H,stroke:x%6?'#ffffff08':'#ffffff14','stroke-width':x%6?.04:.06},gStatic);
  for(let y=3;y<H;y+=3) el('line',{x1:0,y1:y,x2:W,y2:y,stroke:y%6?'#ffffff08':'#ffffff14','stroke-width':y%6?.04:.06},gStatic);
  el('line',{x1:0,y1:H/2,x2:W,y2:H/2,stroke:'#ffffff30','stroke-width':.08,'stroke-dasharray':'.6 .5'},gStatic);
  curRuins().forEach(b=>{ const [x,y,w,h]=b; el('rect',{x,y,width:w,height:h,fill:'#8b836f2a',stroke:'#c9bd9c','stroke-width':.12,'stroke-dasharray':'.4 .25'},gStatic);
    wallsOf(b).forEach(([a,c,d,e])=>el('line',{x1:a,y1:c,x2:d,y2:e,stroke:'#e2d6b6','stroke-width':.45,'stroke-linecap':'round'},gStatic)); });
  const lab=(x,y,t,c,s,anc)=>{ const e=el('text',{x,y,'text-anchor':anc||'middle','font-size':s||1.1,fill:c,'font-family':'Barlow Condensed','font-weight':700},gStatic); e.textContent=t; };
  lab(30,1.5,'ZONA '+S.armies.b.name.toUpperCase()+' (12")',COL.b.lab); lab(30,H-0.8,'ZONA '+S.armies.a.name.toUpperCase()+' (12")',COL.a.lab);
  for(let x=0;x<=W;x+=6){ lab(x,H+0.85,x+'"','#9a9da8',.75); lab(x,-0.35,x+'"','#9a9da8',.75); }
  for(let y=0;y<=H;y+=6){ lab(-0.25,y+0.25,y+'"','#9a9da8',.75,'end'); lab(W+0.25,y+0.25,y+'"','#9a9da8',.75,'start'); }
}
function drawTokens(){
  gTok.innerHTML=''; gOver.innerHTML='';
  const su=byId(sel);
  if(su&&!onBoard(su)&&S.round>0) drawDS(su,gOver);
  if(su&&onBoard(su)){ const [x,y]=where(su), rg=S.rings[su.id]||{};
    const ring=(rad,col,label,dash,fill)=>{ const rr=su.r+rad; el('circle',{cx:x,cy:y,r:rr,fill:fill||'none',stroke:col,'stroke-width':.13,'stroke-dasharray':dash||'none'},gOver);
      const t=el('text',{x,y:y-rr-0.3,'text-anchor':'middle','font-size':.95,fill:col,'font-family':'Barlow Condensed','font-weight':700,stroke:'#000','stroke-width':.1,'paint-order':'stroke'},gOver); t.textContent=label; };
    const cols=['#f2c94c','#7fd3ff','#ff8f6b','#e0a0ff'];
    String(rg.rg||'').split(/[,; ]+/).map(Number).filter(v=>v>0).sort((a,b)=>b-a).forEach((g,i)=>ring(g,cols[i%4],'gittata '+g+'"',null,i===0?'#f2c94c10':null));
    if(+rg.mv>0) ring(+rg.mv,'#9be59b','movimento '+rg.mv+'"','.5 .35');
    if(S.showLos===true) allUnits().filter(v=>v.side!==su.side&&onBoard(v)&&aliveCount(v)>0).forEach(v=>{ const q=where(v), dd=Math.max(0,dist([x,y],q)-su.r-v.r);
      el('line',{x1:x,y1:y,x2:q[0],y2:q[1],stroke:'#a9acb5','stroke-width':.1,'stroke-dasharray':'.5 .35',opacity:.85},gOver);
      const t=el('text',{x:(x+q[0])/2,y:(y+q[1])/2-.25,'text-anchor':'middle','font-size':.85,fill:'#d6d8de','font-family':'Barlow Condensed','font-weight':700,stroke:'#000','stroke-width':.1,'paint-order':'stroke'},gOver);
      t.textContent=dd.toFixed(1)+'"'; });
  }
  allUnits().forEach(u=>{ const [x,y]=where(u), c=COL[u.side], dead=aliveCount(u)===0;
    const g=el('g',{class:'tok','data-id':u.id,transform:`translate(${x} ${y})`,opacity:dead?.3:1},gTok);
    el('circle',{r:u.r,fill:c.f,stroke:sel===u.id?'#f2c94c':c.s,'stroke-width':sel===u.id?.3:.15},g);
    const t=el('text',{y:u.r>1.3?-0.05:0.35,'text-anchor':'middle','font-size':Math.min(1.15,u.r*.8),fill:c.t},g); t.textContent=u.ab;
    if(u.r>1.3){ const m=el('text',{y:u.r*.55,'text-anchor':'middle','font-size':.75,fill:c.t,opacity:.85},g); m.textContent=aliveCount(u)+' mod.'; }
    const dt=dmgTot(u); if(dt>0&&!dead){ const bx=u.r*.72, by=-u.r*.72; el('circle',{cx:bx,cy:by,r:.62,fill:'#d23b32',stroke:'#fff','stroke-width':.08},g);
      const bt=el('text',{x:bx,y:by+.3,'text-anchor':'middle','font-size':.8,fill:'#fff'},g); bt.textContent='-'+dt; }
  });
}

/* ================= INFO UNITÀ ================= */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function infoHTML(u){
  return `<b>${esc(u.name)}</b> <span class="tm">${aliveCount(u)} modelli · ${u.parts.reduce((a,p)=>a+p.pts,0)} pt</span><div class="info">${u.parts.map((p,i)=>`
    <div style="margin-top:4px"><b style="font-size:14px">${esc(p.name)}</b> <span class="tm">${S.alive[u.id]?S.alive[u.id][i]:p.models}/${p.models} · ${p.pts} pt${p.role?' · '+esc(p.role):''}${p.warlord?' · Generale':''}</span>
    ${p.enh?`<div class="tm">Potenziamento: ${esc(p.enh)}</div>`:''}${dmgOf(u,i)?`<div style="color:#ef7d72;font-weight:600">Modello ferito: −${dmgOf(u,i)}${wOf(u,i)?' (restano '+(wOf(u,i)-dmgOf(u,i))+'/'+wOf(u,i)+')':''}</div>`:''}
    <ul>${p.gear.map(g=>`<li>${esc(g)}</li>`).join('')}${p.groups.map(gr=>`<li>${gr.n}× ${esc(gr.name)}: ${esc(gr.gear.join(', '))}</li>`).join('')}</ul></div>`).join('')}</div>`;
}

/* ================= TRASCINAMENTO E RIGHELLO ================= */
let drag=null, mline=null;
/* Ingresso dalle riserve (Deep Strike): dopo lo schieramento un'unità che entra in campo deve stare ad almeno 8" da ogni nemico. */
const DS=8;
/* Bordo: al massimo il 10% della basetta può uscire dal campo (il centro resta almeno a 0,69 raggi dal bordo).
   Schieramento: l'unità deve stare tutta nella propria zona (12" dal proprio bordo). Lo scout si fa dopo, nel primo turno. */
const EDGE=0.687;
const clampEdge=(u,[x,y])=>{ const m=u.r*EDGE; return [+Math.min(W-m,Math.max(m,x)).toFixed(1),+Math.min(H-m,Math.max(m,y)).toFixed(1)]; };
const inZone=(u,[x,y])=>u.side==='a'?y-u.r>=H-12-0.05:y+u.r<=12+0.05;
function placeCheck(u,c,fromRes){
  /* Se la posizione non è regolare, l'unità va nel punto regolare più vicino a dove l'hai lasciata; se non ce n'è, torna indietro. */
  const m=u.r*EDGE, zone=S.round===0, ds=S.round>0&&fromRes;
  const legal=p=>p[0]>=m-1e-6&&p[0]<=W-m+1e-6&&p[1]>=m-1e-6&&p[1]<=H-m+1e-6&&(!zone||inZone(u,p))&&(!ds||dsOk(u,p));
  let q=clampEdge(u,c);
  if(zone){ const lo=u.side==='a'?H-12+u.r:m, hi=u.side==='a'?H-m:12-u.r; if(lo<=hi) q=[q[0],+Math.min(hi,Math.max(lo,q[1])).toFixed(1)]; }
  if(legal(q)) return {c:q};
  for(let d=0.2;d<=30;d+=0.2){ let best=null;
    const n=Math.max(12,Math.ceil(2*Math.PI*d/0.2));
    for(let j=0;j<n;j++){ const t=2*Math.PI*j/n, p=[+(q[0]+d*Math.cos(t)).toFixed(1),+(q[1]+d*Math.sin(t)).toFixed(1)];
      if(legal(p)){ const dd=dist(p,c); if(!best||dd<best[0]) best=[dd,p]; } }
    if(best) return {c:best[1]}; }
  return {err:zone?'Non c’è posto nella tua zona di schieramento':'Nessuna posizione valida qui vicino (8" dai nemici)'}; }
const enemiesOn=u=>allUnits().filter(v=>v.side!==u.side&&onBoard(v)&&aliveCount(v)>0);
const dsGap=(u,c)=>Math.min(...enemiesOn(u).map(v=>dist(c,where(v))-v.r-u.r),99);
const dsOk=(u,c)=>dsGap(u,c)>=DS;
function drawDS(u,g){ enemiesOn(u).forEach(v=>{ const [x,y]=where(v); el('circle',{cx:x,cy:y,r:v.r+DS+u.r,fill:'#e5534b22',stroke:'#e5534b','stroke-width':.1,'stroke-dasharray':'.4 .3'},g); });
  const t=el('text',{x:W/2,y:H+2.2,'text-anchor':'middle','font-size':1,fill:'#ff8f86','font-family':'Barlow Condensed','font-weight':700},g);
  t.textContent=`Riserve: il centro di ${u.ab} deve restare fuori dalle zone rosse (8" dai nemici)`; }
function pt(e){ const p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const tip=document.getElementById('tip'), wrap=svg.parentElement, cur=document.getElementById('cur');
svg.addEventListener('pointerdown',e=>{ const p=pt(e);
  if(measure){ mline={a:[p.x,p.y],b:[p.x,p.y]}; svg.setPointerCapture(e.pointerId); drawMeasure(); return; }
  const g=e.target.closest('.tok');
  if(!g){ const su=byId(sel); if(su&&!onBoard(su)&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H){ const c=[+p.x.toFixed(1),+p.y.toFixed(1)];
      const r=placeCheck(su,c,true); if(r.err){ flash(c,r.err); return; }
      S.pos[su.id]=r.c; save(); render(); } return; }
  const u=byId(g.dataset.id), [x,y]=where(u);
  drag={u,start:[x,y],off:[p.x-x,p.y-y],moved:false,fromRes:!onBoard(u)}; svg.setPointerCapture(e.pointerId); tip.hidden=true; });
svg.addEventListener('pointermove',e=>{ const p=pt(e);
  cur.textContent=(p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H)?`Cursore: x ${p.x.toFixed(1)} · y ${p.y.toFixed(1)}`:'Cursore: fuori campo';
  if(mline){ mline.b=[p.x,p.y]; drawMeasure(); return; }
  if(drag){ const nx=p.x-drag.off[0], ny=p.y-drag.off[1]; if(!drag.moved&&dist([nx,ny],drag.start)<0.25) return; drag.moved=true; drag.cur=[nx,ny];
    gTok.querySelector(`[data-id="${drag.u.id}"]`).setAttribute('transform',`translate(${nx} ${ny})`);
    gTop.innerHTML=''; if(drag.fromRes&&S.round>0){ drawDS(drag.u,gTop); if(nx>=0&&nx<=W&&ny>=0&&ny<=H){ const ok=dsOk(drag.u,[nx,ny]); const tt=el('text',{x:nx,y:ny+drag.u.r+1.3,'text-anchor':'middle','font-size':1.1,fill:ok?'#5fd38a':'#ff8f86','font-family':'Barlow Condensed','font-weight':700,stroke:'#000','stroke-width':.12,'paint-order':'stroke'},gTop); tt.textContent=ok?'ok':'troppo vicino ('+dsGap(drag.u,[nx,ny]).toFixed(1)+'")'; } }
    el('line',{x1:drag.start[0],y1:drag.start[1],x2:nx,y2:ny,stroke:'#f2c94c','stroke-width':.12,'stroke-dasharray':'.4 .3'},gTop);
    const t=el('text',{x:nx,y:ny-drag.u.r-0.4,'text-anchor':'middle','font-size':1.3,fill:'#f2c94c','font-family':'Barlow Condensed','font-weight':700,stroke:'#000','stroke-width':.12,'paint-order':'stroke'},gTop); t.textContent=dist([nx,ny],drag.start).toFixed(1)+'"'; return; }
  if(e.pointerType==='touch'){ tip.hidden=true; return; }
  const g=e.target.closest&&e.target.closest('.tok'); if(!g){ tip.hidden=true; return; }
  tip.innerHTML=infoHTML(byId(g.dataset.id)); tip.hidden=false;
  const r=wrap.getBoundingClientRect(); let x=e.clientX-r.left+14, y=e.clientY-r.top+14;
  if(x+tip.offsetWidth>r.width) x=e.clientX-r.left-tip.offsetWidth-14; if(y+tip.offsetHeight>r.height) y=Math.max(4,e.clientY-r.top-tip.offsetHeight-14);
  tip.style.left=x+'px'; tip.style.top=y+'px'; });
svg.addEventListener('pointerleave',()=>{ tip.hidden=true; cur.textContent='Cursore: –'; });
function endDrag(){ if(mline){ mline=null; return; } if(!drag) return; const d=drag; drag=null;
  if(d.moved&&d.cur){ const [x,y]=d.cur; const inB=x>-0.5&&x<W+0.5&&y>-0.5&&y<H+0.5;
    if(inB){ const r=placeCheck(d.u,[x,y],d.fromRes); if(r.err){ sel=d.u.id; render(); flash([x,y],r.err); return; } S.pos[d.u.id]=r.c; } else delete S.pos[d.u.id]; sel=d.u.id; setTimeout(()=>{ gTop.innerHTML=''; },1400); save(); }
  else { const same=sel===d.u.id&&popFor===d.u.id; sel=same?'':d.u.id; popFor=same?'':(onBoard(d.u)?d.u.id:''); gTop.innerHTML=''; }
  render(); }
svg.addEventListener('pointerup',endDrag); svg.addEventListener('pointercancel',endDrag);
function flash(c,msg){ gTop.innerHTML=''; el('circle',{cx:c[0],cy:c[1],r:.5,fill:'#e5534b'},gTop);
  const t=el('text',{x:Math.min(W-8,Math.max(8,c[0])),y:c[1]-1,'text-anchor':'middle','font-size':1.2,fill:'#ff8f86','font-family':'Barlow Condensed','font-weight':700,stroke:'#000','stroke-width':.14,'paint-order':'stroke'},gTop); t.textContent=msg;
  setTimeout(()=>{ gTop.innerHTML=''; },2200); }
function drawMeasure(){ gTop.innerHTML=''; if(!mline) return; const {a,b}=mline;
  el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#7fd3ff','stroke-width':.15},gTop); el('circle',{cx:a[0],cy:a[1],r:.25,fill:'#7fd3ff'},gTop);
  const t=el('text',{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2-0.5,'text-anchor':'middle','font-size':1.4,fill:'#7fd3ff','font-family':'Barlow Condensed','font-weight':700,stroke:'#000','stroke-width':.14,'paint-order':'stroke'},gTop); t.textContent=dist(a,b).toFixed(1)+'"'; }

/* ================= PANNELLO ================= */
const $=id=>document.getElementById(id);
function partScore(u){ return u.parts.reduce((a,p,i)=>{ const al=(S.alive[u.id]||[])[i]??p.models, lost=p.models-al; return a+(p.models===1?(lost>=1?p.pts:0):p.pts*lost/p.models); },0); }
function renderImport(){
  SIDES.forEach(side=>{ const A=S.armies[side], n=A.units.length;
    $(side==='a'?'impA':'impB').innerHTML=`<label class="f">${side==='a'?'Giocatore 1 · zona in basso':'Giocatore 2 · zona in alto'}<input type="text" id="nm-${side}" value="${esc(A.name)}" aria-label="Nome esercito"></label>
      ${n?`<p class="note">${n} unità importate${A.faction?' · '+esc(A.faction):''}</p>`:''}
      <textarea id="tx-${side}" placeholder="Incolla qui il testo esportato dall'app…" aria-label="Lista esportata"></textarea>
      <div class="row"><button class="btn p" data-imp="${side}">Importa lista</button>${n?`<button class="btn" data-clr="${side}">Togli esercito</button>`:''}</div><p class="note" id="msg-${side}"></p>`; });
}
function renderUnits(){
  SIDES.forEach(side=>{ const A=S.armies[side];
    $(side==='a'?'uA':'uB').innerHTML=`<h3 style="margin:4px 0;color:${COL[side].f}">${esc(A.name)}</h3>`+(A.units.length?A.units.map(u=>{ const dead=aliveCount(u)===0;
      return `<div class="urow ${sel===u.id?'on':''} ${dead?'dead':''}" data-sel="${u.id}"><span class="ab" style="background:${COL[side].f};color:${COL[side].t}">${esc(u.ab)}</span>
       <div class="parts">${u.parts.map((p,i)=>`<div class="part"><span>${esc(p.name)}</span><span><input type="number" min="0" max="${p.models}" value="${(S.alive[u.id]||[])[i]??p.models}" data-al="${u.id}:${i}" aria-label="${esc(p.name)}: modelli vivi"> / <input type="number" min="1" max="60" value="${p.models}" data-mc="${u.id}:${i}" title="Modelli totali dell’unità" aria-label="${esc(p.name)}: modelli totali"></span></div>`).join('')}</div>
       <span class="pts">${u.parts.reduce((a,p)=>a+p.pts,0)} pt<br>${onBoard(u)?'in campo':'fuori'}${dmgTot(u)?`<br><b style="color:#d23b32">−${dmgTot(u)} ferite</b>`:''}</span></div>`; }).join(''):'<p class="note">Nessuna lista importata.</p>');
  });
  const sA=S.armies.b.units.reduce((a,u)=>a+partScore(u),0), sB=S.armies.a.units.reduce((a,u)=>a+partScore(u),0);
  $('sA').textContent=Math.round(sA); $('sB').textContent=Math.round(sB); $('sAn').textContent=S.armies.a.name; $('sBn').textContent=S.armies.b.name;
  $('rLab').textContent=S.round>0?'Round '+S.round:'Schieramento'; $('tA').textContent='Turno '+S.armies.a.name; $('tB').textContent='Turno '+S.armies.b.name;
  $('tA').setAttribute('aria-pressed',S.turn==='a'); $('tB').setAttribute('aria-pressed',S.turn==='b'); $('mMeasure').setAttribute('aria-pressed',measure); $('mLos').setAttribute('aria-pressed',S.showLos===true);
  const su=byId(sel), rg=su?(S.rings[su.id]||{}):{};
  const box=$('selBox'), wasOpen={}; box.querySelectorAll('details[data-k]').forEach(d=>wasOpen[d.dataset.k]=d.open);
  const op=(k,def)=>(k in wasOpen?wasOpen[k]:def)?'open':'';
  if(!su){ box.innerHTML='<b>Nessuna unità selezionata</b><p class="note">Tocca un segnalino o un’unità nell’elenco: qui segni ferite e perdite, vedi gittate e linee di vista.</p>'; return; }
  const tot=su.parts.reduce((a,p)=>a+p.models,0), al=aliveCount(su), pts=su.parts.reduce((a,p)=>a+p.pts,0);
  const btn='min-width:44px;height:44px;padding:0 10px;font-size:18px';
  box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:17px">${esc(su.parts.map(p=>p.name).join(' + '))}</b><span class="tm">${al}/${tot} mod. · ${pts} pt</span></div>
    <p class="tm" style="margin:2px 0 8px">${esc(S.armies[su.side].name)} · ${onBoard(su)?'in campo ('+where(su).join(', ')+')':'fuori campo'}</p>
    ${unitRows(su)}
    ${!onBoard(su)?`<p class="note" style="color:#f2c94c">${S.round>0?'In riserva: tocca un punto del campo fuori dalle zone rosse (8" da ogni nemico) per farla entrare, oppure trascinala.'+(S.round===1?' Di solito le riserve entrano dal round 2.':''):'Schieramento: tocca un punto nella tua zona (tutta la basetta entro 12" dal tuo bordo) per piazzarla, oppure trascinala.'}</p>`:''}
    <div class="row">${onBoard(su)?'<button class="btn" id="toOut">'+(S.round>0?'In riserva / fuori campo':'Fuori campo')+'</button>':(S.round===0?'<button class="btn" id="toOut">Metti nella mia zona</button>':'')}</div>
    <details data-k="mis" ${op('mis',true)}><summary><b>Movimento e gittate</b></summary>
      <div class="row"><label class="f">Movimento "<input type="number" id="rgMv" min="0" max="30" value="${esc(rg.mv||'')}" style="width:80px"></label><label class="f">Gittate (es. 24, 36)<input type="text" id="rgRg" value="${esc(rg.rg||'')}" style="width:150px"></label></div>
      <p class="note">Anelli misurati dal bordo della basetta.</p></details>
    <details data-k="set" ${op('set',false)}><summary><b>Impostazioni unità</b> <span class="tm">ferite per modello, modelli totali, segnalino</span></summary>
      ${su.parts.map((p,i)=>`<div class="row" style="justify-content:space-between"><span style="font-size:13.5px">${esc(p.name)}</span><span style="display:flex;gap:8px">
        <label class="f" style="font-size:11px">F/modello<input type="number" min="0" max="40" value="${wOf(su,i)||''}" data-w="${su.id}:${i}" style="width:66px"></label>
        <label class="f" style="font-size:11px">Modelli totali<input type="number" min="1" max="60" value="${p.models}" data-mc="${su.id}:${i}" style="width:66px"></label></span></div>`).join('')}
      <div class="row"><button class="btn" id="szM">− segnalino</button><button class="btn" id="szP">+ segnalino</button></div></details>
    <details data-k="sch" ${op('sch',false)}><summary><b>Scheda</b> <span class="tm">armi, ruoli, potenziamenti</span></summary>${infoHTML(su)}</details>`;
}
/* Riquadro sul campo: toccando un'unità compare sotto di lei, con le cose che si usano di più (modelli, ferite). */
let popFor='';
function unitRows(su){ const btn='min-width:44px;height:44px;padding:0 10px;font-size:18px';
  return su.parts.map((p,i)=>{ const w=wOf(su,i), d=dmgOf(su,i), a=(S.alive[su.id]||[])[i]??p.models;
    return `<div style="border-top:1px solid #ffffff14;padding:8px 0">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-size:14px;font-weight:600">${esc(p.name)}</span>
        <span style="display:flex;gap:6px;align-items:center"><button class="btn" data-mdec="${su.id}:${i}" style="${btn}" aria-label="Togli un modello">−</button><b style="min-width:52px;text-align:center;font-size:16px">${a}/${p.models}</b><button class="btn" data-minc="${su.id}:${i}" style="${btn}" aria-label="Rimetti un modello">+</button></span></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px"><span class="tm">${a<=0?'eliminati':w?`modello ferito: ${w-d}/${w} F`:(d?`${d} ferite segnate`:'<label class="f" style="font-size:11px">F per modello<input type="number" min="0" max="40" value="" data-w="'+su.id+':'+i+'" style="width:60px;height:36px"></label>')}</span>
        <span style="display:flex;gap:6px"><button class="btn" data-hit="${su.id}:${i}" style="${btn};background:#d23b32;color:#fff;border-color:#d23b32" aria-label="Segna una ferita">−1 F</button><button class="btn" data-heal="${su.id}:${i}" style="${btn}" aria-label="Togli una ferita">+1 F</button></span></div></div>`; }).join(''); }
function renderPop(){ const pop=$('pop'), su=byId(popFor);
  if(!su||!onBoard(su)||drag){ pop.hidden=true; return; }
  const tot=su.parts.reduce((a,p)=>a+p.models,0);
  pop.innerHTML=`<button class="x" id="popX" aria-label="Chiudi">×</button><b style="font-size:16px;padding-right:36px;display:block">${esc(su.parts.map(p=>p.name).join(' + '))}</b>
    <span class="tm">${aliveCount(su)}/${tot} modelli · ${esc(S.armies[su.side].name)}</span>${unitRows(su)}
    <div class="row" style="margin-top:4px"><button class="btn" id="popMore">Altro (gittate, scheda)</button></div>`;
  pop.hidden=false;
  const [x,y]=where(su), m=svg.getScreenCTM(), wr=wrap.getBoundingClientRect(); if(!m) return;
  const sp=svg.createSVGPoint(); sp.x=x; sp.y=y+su.r; const a=sp.matrixTransform(m); sp.y=y-su.r; const b=sp.matrixTransform(m);
  const pw=pop.offsetWidth, ph=pop.offsetHeight; let left=a.x-wr.left-pw/2, top=a.y-wr.top+8;
  if(top+ph>wr.height) top=Math.max(4,b.y-wr.top-ph-8);
  left=Math.max(4,Math.min(wr.width-pw-4,left)); pop.style.left=left+'px'; pop.style.top=top+'px'; }
function renderDice(){ const d=S.dice||{}, v=d.v||[]; $('dN').value=d.n||6; $('dX').value=d.x||3;
  $('dOut').innerHTML=v.length?`<div class="dres">${v.map(x=>`<span class="d ${x===6?'c':x>=d.x?'ok':'ko'}">${x}</span>`).join('')}</div><div class="dsum">${d.two?'Totale '+v.reduce((a,b)=>a+b,0):v.filter(x=>x>=d.x).length+' successi · '+v.filter(x=>x===6).length+' critici'}</div>${d.by?`<p class="note">Tirati da ${esc(d.by)}</p>`:''}`:'';
  const R=(S.rolls||[]).slice().reverse(), one=r=>`<div class="roll"><span class="tm" style="min-width:92px">${esc(r.t)} · ${r.r?'R'+r.r:'Sch.'}${r.u?' · '+esc(r.u):''}</span><span>${esc(r.k)}${r.two?'':' '+r.n+'D6 a '+r.x+'+'}</span>
    ${r.v.length<=12?r.v.map(x=>`<span class="d ${x===6?'c':(r.two||x>=r.x)?'ok':'ko'}">${x}</span>`).join(''):''}<b>${r.two?'= '+r.v.reduce((a,b)=>a+b,0):r.v.filter(x=>x>=r.x).length+' succ.'}</b>${r.by?`<span class="tm">${esc(r.by)}</span>`:''}</div>`;
  $('dHist').innerHTML=R.length?`<b style="font-size:14px">Ultimi tiri</b>${R.slice(0,3).map(one).join('')}${R.length>3?`<details${dHistOpen?' open':''} id="dHistAll"><summary>Storico completo (${R.length})</summary>${R.slice(3).map(one).join('')}</details>`:''}`:''; }
let dHistOpen=false; document.addEventListener('toggle',e=>{ if(e.target.id==='dHistAll') dHistOpen=e.target.open; },true);
function render(full){ refreshCol(); STAGE=stagePos(); if(full!==false) drawStatic(); drawTokens(); renderUnits(); renderDice(); renderPop(); }

$('dN').innerHTML=Array.from({length:60},(_,i)=>`<option>${i+1}</option>`).join('');
const d6=()=>1+Math.floor(Math.random()*6);
const who=()=>NET.role==='guest'?'ospite':NET.role==='host'?'host':'';
function logRoll(kind){ const d=S.dice, su=byId(sel); S.rolls=(S.rolls||[]).concat([{k:kind,n:d.n,x:d.x,v:d.v.slice(),two:!!d.two,by:d.by||'',r:S.round,u:su?su.ab:'',t:new Date().toTimeString().slice(0,5)}]).slice(-300); }
$('dRoll').onclick=()=>{ S.dice={n:+$('dN').value,x:+$('dX').value,by:who()}; S.dice.v=Array.from({length:S.dice.n},d6); logRoll('tiro'); save(); renderDice(); };
$('dRe').onclick=()=>{ const d=S.dice; if(!d.v||d.two) return; d.v=d.v.map(x=>x>=d.x?x:d6()); logRoll('ritiro'); save(); renderDice(); };
$('d2').onclick=()=>{ S.dice={n:+$('dN').value,x:+$('dX').value,two:true,v:[d6(),d6()],by:who()}; logRoll('2D6'); save(); renderDice(); };
$('rMinus').onclick=()=>{ S.round=Math.max(0,S.round-1); save(); render(false); };
$('rPlus').onclick=()=>{ S.round=Math.min(5,S.round+1); save(); render(false); };
$('tA').onclick=()=>{ S.turn='a'; save(); render(false); };
$('tB').onclick=()=>{ S.turn='b'; save(); render(false); };
$('mUndo').onclick=undo; updUndo();
document.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.target.closest('input,textarea')){ e.preventDefault(); undo(); } });
$('mLos').onclick=()=>{ S.showLos=S.showLos!==true; try{ localStorage.setItem('campo40k-generico',JSON.stringify(S)); }catch(_){} render(false); };
$('mMeasure').onclick=()=>{ measure=!measure; if(!measure) gTop.innerHTML=''; renderUnits(); };

function openArmy(sd){ const A=S.armies[sd], cur=(A.col||DEFCOL[sd]).toLowerCase(); let d=document.getElementById('armyDlg'); if(d) d.remove();
  d=document.createElement('div'); d.id='armyDlg'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Personalizza esercito');
  d.innerHTML=`<div class="in"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font:700 22px 'Barlow Condensed',sans-serif">Personalizza esercito</b><button class="btn" id="adX" aria-label="Chiudi">×</button></div>
    <p class="tm" style="margin:2px 0 10px">${sd==='a'?'Giocatore 1 · zona in basso':'Giocatore 2 · zona in alto'}${A.faction?' · '+esc(A.faction):''}</p>
    <label class="f">Nome<input type="text" id="adName" value="${esc(A.name)}"></label>
    <div style="display:flex;gap:10px;align-items:center;margin-top:12px"><span style="width:56px;height:56px;border-radius:50%;background:${cur};border:3px solid ${COL[sd].s};display:flex;align-items:center;justify-content:center;color:${COL[sd].t};font-weight:700">AB</span>
      <label class="f">Colore personalizzato<input type="color" id="adCol" value="${cur}" style="width:80px;height:44px;padding:2px"></label></div>
    <b style="display:block;margin-top:12px">Colori per fazione</b>
    <div class="sw">${PRESETS.map(([n,c])=>`<button data-col="${c}" aria-pressed="${c.toLowerCase()===cur}"><i style="background:${c}"></i>${esc(n)}</button>`).join('')}</div>
    <p class="note">Il colore e il nome si vedono anche sullo schermo dell’avversario.</p></div>`;
  document.body.appendChild(d); d.dataset.side=sd; }
function setArmy(sd,patch){ Object.assign(S.armies[sd],patch); save(); render(); renderImport(); }
document.addEventListener('click',e=>{
  const sc=e.target.closest('[data-army]'); if(sc){ openArmy(sc.dataset.army); return; }
  const dlg=e.target.closest('#armyDlg');
  if(dlg){ const sd=dlg.dataset.side; if(e.target.id==='adX'||e.target===dlg){ dlg.remove(); return; }
    const b=e.target.closest('[data-col]'); if(b){ setArmy(sd,{col:b.dataset.col}); openArmy(sd); } return; }
  if(e.target.closest('#popX')){ popFor=''; renderPop(); return; }
  if(e.target.closest('#popMore')){ popFor=''; renderPop(); $('selBox').scrollIntoView({behavior:'smooth',block:'start'}); return; }
  const t=e.target.closest('[data-sel],[data-imp],[data-clr],[data-hit],[data-heal],[data-mdec],[data-minc],#szM,#szP,#toOut'); if(!t||e.target.closest('input')) return;
  if(t.dataset.mdec||t.dataset.minc){ const [id,i]=(t.dataset.mdec||t.dataset.minc).split(':'), u=byId(id); if(!u) return;
    S.alive[id]=(S.alive[id]||u.parts.map(p=>p.models)).slice(); S.alive[id][i]=Math.max(0,Math.min(u.parts[i].models,S.alive[id][i]+(t.dataset.mdec?-1:1)));
    if(S.dmg[id]){ S.dmg[id]=S.dmg[id].slice(); S.dmg[id][i]=0; } save(); render(false); return; }
  if(t.dataset.hit||t.dataset.heal){ const [id,i]=(t.dataset.hit||t.dataset.heal).split(':'), u=byId(id); if(!u) return;
    S.dmg[id]=(S.dmg[id]||u.parts.map(()=>0)).slice(); S.alive[id]=(S.alive[id]||u.parts.map(p=>p.models)).slice();
    if(t.dataset.hit){ if(S.alive[id][i]<=0) return; S.dmg[id][i]=(S.dmg[id][i]||0)+1; const w=wOf(u,i); if(w&&S.dmg[id][i]>=w){ S.alive[id][i]--; S.dmg[id][i]=0; } }
    else S.dmg[id][i]=Math.max(0,(S.dmg[id][i]||0)-1);
    save(); render(false); return; }
  if(t.dataset.sel){ sel=sel===t.dataset.sel?'':t.dataset.sel; render(false); return; }
  if(t.dataset.imp){ const s=t.dataset.imp, nm=$('nm-'+s).value.trim(), n=importArmy(s,$('tx-'+s).value,/^Giocatore [12]$/.test(nm)?'':nm); if(!n){ $('msg-'+s).textContent='Non trovo unità: incolla il testo completo esportato dall’app.'; return; } save(); render(); renderImport(); $('msg-'+s).textContent=`${n} unità importate: le trovi nella colonna ${s==='a'?'di destra':'di sinistra'}.`; return; }
  if(t.dataset.clr){ const s=t.dataset.clr; S.armies[s].units.forEach(u=>{ for(const t of ['pos','alive','rings','dmg','wmax']) delete S[t][u.id]; }); S.armies[s].units=[]; sel=''; save(); render(); renderImport(); return; }
  const su=byId(sel); if(!su) return;
  if(t.id==='szM'||t.id==='szP'){ su.r=Math.max(0.6,Math.min(4,+(su.r+(t.id==='szP'?0.2:-0.2)).toFixed(1))); save(); render(); }
  if(t.id==='toOut'){ if(onBoard(su)) delete S.pos[su.id]; else S.pos[su.id]=[30,su.side==='a'?H-6:6]; save(); render(false); }
});
document.addEventListener('change',e=>{ const t=e.target;
  if(t.id==='adCol'||t.id==='adName'){ const sd=document.getElementById('armyDlg').dataset.side; if(t.id==='adCol') setArmy(sd,{col:t.value}); else setArmy(sd,{name:t.value.trim()||S.armies[sd].name}); openArmy(sd); return; }
  if(t.dataset&&t.dataset.al){ const [id,i]=t.dataset.al.split(':'), u=byId(id); if(!u) return; const n=u.parts[i].models; S.alive[id]=S.alive[id]||u.parts.map(p=>p.models); S.alive[id][i]=Math.max(0,Math.min(n,+t.value||0)); save(); render(false); }
  if(t.id==='losT'){ S.showLos=t.checked; try{ localStorage.setItem('campo40k-generico',JSON.stringify(S)); }catch(_){} render(false); return; }
  if(t.dataset&&t.dataset.mc){ const [id,i]=t.dataset.mc.split(':'), u=byId(id); if(!u) return; const old=u.parts[i].models, n=Math.max(1,Math.min(60,+t.value||1));
    u.parts[i].models=n; S.alive[id]=(S.alive[id]||u.parts.map(p=>p.models)).slice(); const al=S.alive[id][i]; S.alive[id][i]=al>=old?n:Math.min(al,n); u.r=radius(u); save(); render(); return; }
  if(t.dataset&&t.dataset.w){ const [id,i]=t.dataset.w.split(':'), u=byId(id); if(!u) return; S.wmax[id]=(S.wmax[id]||u.parts.map(()=>0)).slice(); S.wmax[id][i]=Math.max(0,+t.value||0); save(); render(false); }
  if(t.id&&t.id.startsWith('nm-')){ const s=t.id.slice(3); S.armies[s].name=t.value.trim()||S.armies[s].name; save(); render(); }
  if(t.id==='rgMv'||t.id==='rgRg'){ const su=byId(sel); if(!su) return; S.rings[su.id]=Object.assign({},S.rings[su.id],{mv:$('rgMv').value,rg:$('rgRg').value}); save(); drawTokens(); }
});

/* ================= TESTO POSIZIONI ================= */
function exportText(){
  const L=[`R${S.round} turno ${S.armies[S.turn].name}`];
  allUnits().forEach(u=>L.push(`${u.ab} ${onBoard(u)?S.pos[u.id].join(','):'fuori'} ${(S.alive[u.id]||[]).join('+')}${dmgTot(u)?' f'+u.parts.map((_,i)=>dmgOf(u,i)).join('+'):''}`));
  return L.join('\n'); }
$('copy').onclick=async()=>{ const t=exportText(); $('io').value=t; try{ await navigator.clipboard.writeText(t); $('ioMsg').textContent='Copiato.'; }catch(_){ $('ioMsg').textContent='Copia non riuscita: seleziona il testo e copialo a mano.'; } };
$('clearIo').onclick=()=>{ $('io').value=''; $('ioMsg').textContent=''; $('io').focus(); };
$('allOut').onclick=()=>{ S.pos={}; save(); render(false); $('ioMsg').textContent='Tutte le unità sono fuori campo.'; };
$('apply').onclick=()=>{ let n=0; const bad=[];
  $('io').value.split(/\n/).forEach(line=>{ const s=line.trim(); if(!s) return;
    const r=s.match(/^R(\d)\b/i); if(r){ S.round=+r[1]; if(s.includes(S.armies.b.name)) S.turn='b'; else if(s.includes(S.armies.a.name)) S.turn='a'; return; }
    const m=s.match(/^(\S+)\s+(fuori|(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?))(?:\s+([\d+]+))?/i); const u=m&&allUnits().find(x=>x.ab.toUpperCase()===m[1].toUpperCase());
    if(!u){ bad.push(s); return; }
    if(/^fuori$/i.test(m[2])) delete S.pos[u.id]; else S.pos[u.id]=[Math.max(0,Math.min(W,+m[3])),Math.max(0,Math.min(H,+m[4]))];
    if(m[5]) m[5].split('+').map(Number).forEach((v,i)=>{ if(i<u.parts.length){ S.alive[u.id]=S.alive[u.id]||u.parts.map(p=>p.models); S.alive[u.id][i]=Math.max(0,Math.min(u.parts[i].models,v)); } });
    const fm=s.match(/\sf([\d+]+)\s*$/); if(fm){ S.dmg[u.id]=fm[1].split('+').map(Number).slice(0,u.parts.length); }
    n++; });
  $('ioMsg').textContent=`Aggiornate ${n} unità${bad.length?' · non capite: '+bad.slice(0,3).join(' | '):''}`; save(); render(false); };

/* ================= PARTITA ONLINE (PeerJS) ================= */
/* Partita online: i dispositivi si scambiano i dati tramite un server pubblico di messaggi (MQTT su WebSocket sicuro).
   Funziona anche tra reti diverse (Wi-Fi e dati del telefono), dove il collegamento diretto spesso fallisce. */
const NET={role:'',room:'',client:null,state:'',msg:'',me:Math.random().toString(36).slice(2,10),peers:{},bi:0};
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const topic=()=>'w40k-campo-v1/'+NET.room;
const code=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const shareLink=()=>location.origin+location.pathname+'?stanza='+NET.room;
const pub=o=>{ if(NET.client&&NET.client.connected) try{ NET.client.publish(topic(),JSON.stringify(Object.assign({from:NET.me},o))); }catch(_){} };
function shareable(){ return JSON.parse(JSON.stringify(S)); }
function netSend(){ pub({t:'state',s:shareable()}); }
function peersOn(){ const now=Date.now(); for(const k in NET.peers) if(now-NET.peers[k]>45000) delete NET.peers[k]; return Object.keys(NET.peers).length; }
function remember(){ try{ localStorage.setItem('campo40k-stanza',JSON.stringify(NET.room?{room:NET.room,role:NET.role}:null)); }catch(_){} }
function status(){ if(!NET.client||!NET.client.connected) return; const n=peersOn(); NET.state=n?'on':'wait';
  NET.msg=n?'Collegato: vedete gli stessi dati':'Stanza aperta, in attesa dell’altro giocatore'; renderNet(); }
function connect(room,role){
  if(!window.mqtt){ NET.role=role; NET.room=room; NET.state='err'; NET.msg='Servizio online non raggiungibile: controlla la connessione e ricarica.'; renderNet(); return; }
  leave(true); NET.role=role; NET.room=room; NET.peers={}; NET.state='wait'; NET.msg='Mi collego…'; remember(); renderNet();
  const url=BROKERS[NET.bi%BROKERS.length];
  const cl=NET.client=mqtt.connect(url,{clientId:'w40k_'+NET.me+'_'+Math.random().toString(36).slice(2,6),clean:true,connectTimeout:8000,reconnectPeriod:3000,keepalive:30,
    will:{topic:topic(),payload:JSON.stringify({from:NET.me,t:'bye'}),qos:0,retain:false}});
  let ok=false; const fail=setTimeout(()=>{ if(!ok&&NET.client===cl){ NET.bi++; connect(room,role); } },9000);
  cl.on('connect',()=>{ ok=true; clearTimeout(fail); cl.subscribe(topic(),{qos:0},()=>{ pub({t:'hello'}); netSend(); status(); }); });
  cl.on('message',(tp,buf)=>{ let d; try{ d=JSON.parse(buf.toString()); }catch(_){ return; } if(!d||d.from===NET.me) return;
    if(d.t==='bye'){ delete NET.peers[d.from]; status(); return; }
    const isNew=!NET.peers[d.from]; NET.peers[d.from]=Date.now();
    if(d.t==='hello'||isNew){ pub({t:'here'}); netSend(); }
    if(d.t==='state'){ const n=merge(d.s); if(n){ applying=true; SNAP=keysOf(S); save(); applying=false; render(); renderImport(); } }
    status(); });
  cl.on('offline',()=>{ if(NET.client===cl){ NET.state='err'; NET.msg='Connessione persa, riprovo…'; renderNet(); } });
  cl.on('reconnect',()=>{ if(NET.client===cl){ NET.state='wait'; NET.msg='Mi ricollego…'; renderNet(); } });
  cl.on('error',()=>{});
}
setInterval(()=>{ if(NET.client&&NET.client.connected){ pub({t:'here'}); status(); } },15000);
function host(){ connect(code(),'host'); }
function join(room){ const r=String(room).toUpperCase().replace(/[^A-Z0-9]/g,''); if(r.length<4){ alert('Codice stanza non valido'); return; } connect(r,'guest'); }
function leave(silent){ if(NET.client){ try{ pub({t:'bye'}); NET.client.end(true); }catch(_){} } NET.client=null; NET.peers={};
  if(!silent){ NET.role=''; NET.room=''; NET.state=''; NET.msg=''; remember(); renderNet(); } }
function renderNet(){ const b=$('netBox');
  if(!NET.role){ b.innerHTML=`<p class="note">Gioca con un amico da due dispositivi, anche su reti diverse: crei una stanza, gli mandi il link o il codice, e vedete gli stessi segnalini, dadi e punteggio. Ognuno importa la propria lista nel suo slot.</p>
    <div class="row"><button class="btn p" id="nHost">Crea stanza</button></div>
    <div class="row"><input type="text" id="nCode" placeholder="Codice stanza" maxlength="5" style="width:130px;text-transform:uppercase" aria-label="Codice stanza"><button class="btn" id="nJoin">Entra</button></div>`; }
  else { b.innerHTML=`<div class="status ${NET.state}"><i></i>${esc(NET.msg)}</div>
    <p style="margin:8px 0 4px">Stanza <b style="font:700 22px 'Barlow Condensed',sans-serif;letter-spacing:.08em">${esc(NET.room)}</b> · ${NET.role==='host'?'sei l’host':'sei ospite'}</p>
    ${NET.role==='host'?`<div class="link" id="nLink">${esc(shareLink())}</div><div class="row"><button class="btn p" id="nCopy">Copia link</button><button class="btn" id="nLeave">Chiudi stanza</button></div><p class="note">L’amico può entrare con il link o scrivendo il codice. Se uno dei due ricarica la pagina, rientra nella stessa stanza con lo stesso codice.</p>`
      :`<div class="row">${NET.state==='err'?'<button class="btn p" id="nRetry">Ricollegati</button>':''}<button class="btn" id="nLeave">Esci</button></div>`}
    ${NET.state==='on'?'<div class="row"><button class="btn" id="nSync">Risincronizza</button></div><p class="note">Se non vedi qualcosa dell’altro giocatore, premete entrambi Risincronizza.</p>':''}`; }
}
document.addEventListener('click',async e=>{ const t=e.target.closest('#nHost,#nJoin,#nCopy,#nLeave,#nRetry,#nSync,#newMap,#stdMap'); if(!t) return;
  if(t.id==='newMap'||t.id==='stdMap'){ if(t.id==='newMap'&&Object.keys(S.pos).length&&!confirm('Cambiare mappa? I segnalini restano dove sono.')) return; const sd=Math.floor(Math.random()*1e9); S.terrain=t.id==='newMap'?{seed:sd,ruins:genMap(sd)}:null; save(); render(); return; }
  if(t.id==='nSync'){ netSend(); t.textContent='Inviato ✓'; }
  if(t.id==='nHost') host();
  if(t.id==='nJoin'){ const c=$('nCode').value.trim(); if(c) join(c); }
  if(t.id==='nRetry') join(NET.room);
  if(t.id==='nLeave') leave(false);
  if(t.id==='nCopy'){ try{ await navigator.clipboard.writeText(shareLink()); t.textContent='Copiato ✓'; }catch(_){ t.textContent='Seleziona e copia'; } }
});

refreshCol(); renderImport(); renderNet(); render();
if(allUnits().length) $('impBox').open=false;
/* Aggiornamenti: utile soprattutto se la pagina è aperta come app dalla schermata Home, dove non c'è il tasto Ricarica. */
const MYVER=+((document.querySelector('h1 small')||{}).textContent||'').replace(/\D/g,'')||0;
async function checkVer(){ try{ const r=await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'}); const t=await r.text(); const m=t.match(/versione (\d+)</);
  if(m&&+m[1]>MYVER&&!document.getElementById('upd')){ const b=document.createElement('button'); b.id='upd'; b.className='btn p';
    b.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:50;box-shadow:0 8px 24px #000a;height:52px;font-size:16px';
    b.textContent='Nuova versione '+m[1]+' disponibile · tocca per aggiornare'; b.onclick=()=>location.reload(); document.body.appendChild(b); } }catch(_){} }
setTimeout(checkVer,4000); setInterval(checkVer,90000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) checkVer(); });
const qs=new URLSearchParams(location.search).get('stanza'); let last=null; try{ last=JSON.parse(localStorage.getItem('campo40k-stanza')||'null'); }catch(_){}
if(qs) join(qs); else if(last&&last.room) connect(last.room,last.role);
}
