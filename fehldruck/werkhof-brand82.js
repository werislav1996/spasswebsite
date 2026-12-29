import {lage88} from './werkhof-ereignisse88.js'
// Das brennende Fahrzeug wird abgeräumt. Bis zu sechs flache, übersteigbare
// Motorblöcke bleiben in der Fahrspur als Deckung gegen tiefe Treffer.
import {clear,len,eyes,sound,wall} from './space.js'
import {hurt,active,injure} from './combat.js'
import {blastDamage,impact} from './environment.js'
import {ausserhalbHof,werkhof} from './werkhof-plan.js'

const trafos=werkhof.bruch.filter(b=>b.hofBruch&&b.art==='trafo')
const lager=werkhof.bruch.filter(b=>b.art==='kiste'||b.leitung84)
const daecher88=new Map(werkhof.bruch.filter(b=>b.typ88==='dach').map(b=>[b.ort88,b]))
const erfasst=new WeakSet()
export function blechNeu(h){
 const reste=h.schrott83??[]
 if(!Array.isArray(reste)||reste.length>6||reste.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p.z)||
   ausserhalbHof(p.x,p.z)||p.ab!=null&&(!Number.isFinite(p.ab)||p.ab>h.zeit)))return false
 h.blech83=reste.map(({x,z,ab})=>({ab,kind:'hof',mat:'metal',x,y:.43,z,w:2.12,d:2.78,h:.86,
  left:x-1.06,right:x+1.06,back:z-1.39,front:z+1.39,low:0,high:.86}))
 return true
}
function bergen(h,b){
 if(b.wasser||b.y>.1||['trafo','lager'].includes(b.art)||ausserhalbHof(b.x,b.z))return
 const reste=(h.schrott83||[]).filter(q=>Math.hypot(q.x-b.x,q.z-b.z)>3.1)
 h.schrott83=[...reste.slice(-5),{x:b.x,z:b.z,ab:b.ab}]
 blechNeu(h)
}
function rauch(s,b){
 if(s.clouds.length>=8)s.clouds.shift()
 s.clouds.push({x:b.x,y:b.y+.62,z:b.z,rauch:true,until:s.t+6})
}
const unten={x:0,y:-1,z:0}
export const wrackLimit=10
function brand(h,v,y,art,wasser=false){
 const w=h.wracks??=[]
 if(w.length>=wrackLimit)w.shift()
 w.push({x:v.x,z:v.z,y,art,wasser,yaw:v.yaw||0,ab:h.zeit,bis:h.zeit+(wasser?6:32),
  impuls:h.zeit+1.8,naechster:h.zeit+.3,quelle:v.hofWaffe||'sonstige'})
}
function hitze(s,b,knall,emit){
 const src={x:b.x,y:b.y+1,z:b.z},r=knall?5.25:2.75
 if(knall){
  sound(emit,'explode',src,{klasse:2})
  emit({type:'boom',pos:src,klasse:2,id:'nachbrand',ball:2.2,mat:'metal'})
  blastDamage(s,src,emit,r,2)
 }
 if(s.hof.phase!=='welle')return
 for(const e of [s.p,...s.enemies]){
  if(e!==s.p&&(!active(s,e)||e.friendly||e.protected||e.civilian||e.abgerechnet))continue
  const p=eyes(e),d=len(p,src)
  if(d>=r||!clear(s,src,p))continue
  const wert=Math.ceil((knall?64:10)*(1-d/r))
  if(e===s.p)hurt(s,wert,src,emit)
  else injure(s,e,wert,p,knall?'grenade':'flamer',emit,{owner:'player',hofWaffe:b.quelle,
   source:src,environment:true,explosive:knall,druck:wert})
 }
}
// Pro Brand genau eine Ausbreitungsprobe. Das Folgefeuer darf
// nicht erneut überspringen. Massive Wände blockieren die Strahlung.
function ausbreiten(s,b,emit){
 b.geprueft84=true
 const a={x:b.x,y:b.y+1.21,z:b.z}
 let ziel,abstand=b.ort88?8.2:5.8
 for(const q of lager){
  if(s.damage[q.damageId]?.level||b.ort88&&q.ort88!==b.ort88)continue
  const d=len(a,q)
  if(d>=abstand)continue
  // Bei der breiten Fassade liegt die nächstgelegene sichtbare Kante
  // deutlich vor der Mitte. Massive Zwischenwände halten das Feuer auf.
  const kante=q.typ88==='feld'?{...q,x:q.x+Math.sign(a.x-q.x)*(q.w/2-.04)}:q
  if(clear(s,a,kante,q.leitung84?.21:1.26)){ziel=q;abstand=d}
 }
 if(!ziel)return
 const {x,y,z,damageId}=ziel
 impact(s,{body:ziel,at:{x,y,z}},{id:'flamer',damage:ziel.feste},emit)
 if(s.damage[damageId]?.brand83)s.damage[damageId].folge84=true
}
function lagerbrand(s,b,folge){
 brand(s.hof,b,0,'lager')
 Object.assign(s.hof.wracks.at(-1),{impuls:null,geprueft84:folge,ort88:b.ort88})
 rauch(s,b)
}
// Welle 28 entzündet intakte Kisten und Leitungen. Falls nach 27 Wellen
// weniger als vier vorhanden sind, können auch ältere Trümmer aufflammen.
// Die Bauteile bleiben dabei zerstört, auch nach einem geladenen Spielstand.
export function grossbrand85(s,emit){
 const h=s.hof
 if(h.welle!==28||h.brand85)return
 h.brand85=true
 const alt=[]
 let n=0
 for(const body of lager){
  const {x,y,z,damageId}=body
  if(Math.hypot(x-s.p.x,z-s.p.z)<9)continue
  if(s.damage[damageId]?.level){alt.push(body);continue}
  impact(s,{body,at:{x,y,z}},{id:'flamer',damage:body.feste},emit)
  if(++n===4)return
 }
 for(const b of alt){
  if(!h.wracks?.some(q=>q.x===b.x&&q.z===b.z))lagerbrand(s,b,true)
  if(++n===4)return
 }
}
export function nachbrand(s,emit){
 lage88(s)
 const h=s.hof
 for(const v of h.wagen)if(!v.hp&&v.hofWaffe&&!erfasst.has(v)){
  erfasst.add(v)
  const y=v.y>2?wall(s,v,unten,v.y+1).at.y:v.y
  brand(h,v,Math.max(0,y),v.kind,v.front==='Kanal')
 }
 for(const b of trafos){
  const q=s.damage[b.damageId]
  if(q?.level&&!erfasst.has(q)){
   erfasst.add(q)
   if(!q.geborgen)brand(h,b,0,'trafo')
  }
 }
 // Durch Explosiv- oder Brandtreffer zerstörte Lagerkisten brennen.
 for(const b of lager){
  const zustand=s.damage[b.damageId]
  if(!zustand?.brand83||zustand.geborgen||erfasst.has(zustand))continue
  erfasst.add(zustand)
  lagerbrand(s,b,!!zustand.folge84)
 }
 const w=h.wracks
 if(!w)return
 for(let i=w.length-1;i>=0;i--){
  const b=w[i]
  if(!b.geborgen&&h.zeit>=b.ab+9){bergen(h,b);b.geborgen=true}
  if(h.zeit>=b.bis){w.splice(i,1);continue}
  if(b.wasser||h.zeit-b.ab>=9)continue
  if(!b.geprueft84&&h.zeit>=b.ab+2.65)ausbreiten(s,b,emit)
  // Zwei gleichzeitig brennende Leitungsfelder schwächen den Träger.
  // Bis zum Einsturz kann die Löschanlage beide Feuer unterbrechen.
  if(b.ort88&&h.zeit-b.ab>=6.4&&!b.geprueft88){
   b.geprueft88=true
   const dach=daecher88.get(b.ort88)
   if(dach&&!s.damage[dach.damageId]?.level&&w.some(q=>q!==b&&q.ort88===b.ort88&&h.zeit-q.ab<9)){
    const {x,y,z}=dach
    impact(s,{body:dach,at:{x,y,z}},{id:'flamer',damage:dach.feste},emit)
   }
  }
  const knall=b.impuls!=null&&h.zeit>=b.impuls
  if(!knall&&h.zeit<b.naechster)continue
  if(knall){b.impuls=null;rauch(s,b)}
  b.naechster=h.zeit+.55
  hitze(s,b,knall,emit)
 }
}
