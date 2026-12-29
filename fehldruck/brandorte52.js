// Die Karten enthalten bereits entzündliche Ballen, Tanks, Brausen und
// Pulverlöscher. Ihre tatsächlichen Volumen und Fristen gelten auch hier.
import {breakables} from './layout.js'
import {spielorte} from './extras.js'
import {impact} from './environment.js'
import {brandpunkt} from './brandstellen.js'
import {koerper} from './impact-pose.js'
import {ruhePose} from './impact-gelenke.js'
import {clear,clamp,dist,len,sound,wall} from './space.js'

const karte=new WeakMap()
const leer={ziele:[],quellen:[]}
function orte(s){
 if(s.hof||s.sw)return leer
 const liste=s.op?spielorte[s.op]?.breakables:breakables
 if(!liste)return leer
 if(!karte.has(liste)){
  const ziele=liste.filter(b=>b.brand)
  const quellen=liste.filter(b=>b.kind==='brause'||b.kind==='loescher').map(b=>{
   const wasser=b.kind==='brause'
   // Das Stockwerk folgt der Montagehöhe. Die Wolke existiert genau
   // bis zum Ablauf des in environment.js gestarteten Auswurfs.
   return {id:b.damageId,x:b.x,y:5*Math.round((b.y-(wasser?4:1))/5),z:b.z,
    wolke:b.y+(wasser?-2.1:.45),r:wasser?2.24:1.69}
  })
  karte.set(liste,{ziele,quellen})
 }
 return karte.get(liste)
}
const leitungen=[
 {id:'wasserWest',x:1.94,y:0,z:59.66,r:1.32},
 {id:'wasserFalz',x:56.1,y:0,z:33.68,r:1.32}
]
const ruecklauf={x:51.6,y:0,z:35,r:2}
const kuehlung={x:31,y:0,z:55,r:2.23,wolke:1.18}
function frei(s,p,q){
 return clear(s,{x:p.x,y:p.y+.55,z:p.z},{x:q.x,y:q.wolke??q.y+.55,z:q.z},.02)
}
export function loeschquelle52(s,p,weg=0){
 if(s.hof||s.sw)return
 let abstand=weg,quelle
 function pruefen(q){
  if(Math.abs(p.y-q.y)>.46||q.id&&!s.damage?.[q.id]?.level)return
  const d=dist(p,q)-q.r
  if(d>abstand)return
  if(q.wolke!=null&&!s.clouds?.some(c=>c.until>s.t&&c.steam&&Math.abs(c.x-q.x)<.01&&
     Math.abs(c.y-q.wolke)<.01&&Math.abs(c.z-q.z)<.01&&(q!==kuehlung||c.kuehlmittel)))return
  if(!frei(s,p,q))return
  abstand=d;quelle=q
 }
 if(!s.op)for(const q of leitungen)pruefen(q)
 if(s.op==='server'){
  if(s.flags.rueckleitung)pruefen(ruecklauf)
  if(s.flags.notnetz)pruefen(kuehlung)
 }
 for(const q of orte(s).quellen)pruefen(q)
 return quelle
}

function uebertragen(s,e,p,r,ziele,emit){
 for(const b of ziele){
  if(s.damage[b.damageId]||Math.abs(p.x-b.x)>b.w*.5+r||Math.abs(p.z-b.z)>b.d*.5+r)continue
  // Der Tank hat eine einzige Öffnung auf der Fahrzeugseite. Für Papier
  // entscheidet die nächstgelegene Oberfläche statt des Mittelpunkts.
  const tank=b.brand==='tank'
  if(tank&&p.x<b.x+b.w*.5-.02)continue
  const q=tank?brandpunkt(b):{
   x:clamp(p.x,b.x-b.w*.5,b.x+b.w*.5),y:clamp(p.y,b.y-b.h*.5,b.y+b.h*.5),
   z:clamp(p.z,b.z-b.d*.5,b.z+b.d*.5)}
  const d=len(p,q)
  if(d>r)continue
  const hit=d<.0001?{body:b,at:q}:wall(s,p,{x:(q.x-p.x)/d,y:(q.y-p.y)/d,z:(q.z-p.z)/d},d+.03)
  if(hit.body?.damageId!==b.damageId)continue
  // Dieselbe Warnzeit, Geräuschmeldung und einmalige Folgewirkung wie
  // bei einem direkten Flammenkontakt. Kein zweiter Explosionspfad.
  impact(s,hit,{id:'flamer'},emit,false)
  if(s.damage[b.damageId])sound(emit,'hilfe51',hit.at,{action:'spread',target:e.id})
 }
}

export function brandkontakt52(s,e,emit){
 const {ziele}=orte(s)
 if(e.zeug51)for(const q of e.zeug51){
  if(!(q.glutBis52>s.t))continue
  if(loeschquelle52(s,q)){
   q.rauchBis53=s.t+.53;delete q.glutBis52
   sound(emit,'hilfe51',{x:q.x,y:q.y,z:q.z},{action:'doused',target:e.id})
  }else if(ziele.length)uebertragen(s,e,q,.52,ziele,emit)
 }
 const tot=e.hp<=0,b=tot?e.glow:e.burn
 if(!b?.stark||!(tot?b.bisFlamme>s.t:s.t-b.since>=.23))return
 if(loeschquelle52(s,e)){
  if(tot){
   e.glow={anchor:b.anchor,until:s.t+.39}
   sound(emit,'hilfe51',{x:e.x,y:e.y,z:e.z},{action:'doused',target:e.id})
  }
  return
 }
 if(!ziele.length)return
 const pose=tot?ruhePose(e):koerper(e,s.t)
 if(pose)uebertragen(s,e,pose[b.anchor]||pose.chest,.72,ziele,emit)
}

// Anhaltender Bodenkontakt kann eine Papierkante oder Tanköffnung
// erreichen, selbst wenn der ursprüngliche Strahl davor endete.
export function brandfeld53(s,z,emit){
 if(s.practice)return
 const {ziele}=orte(s)
 if(ziele.length)uebertragen(s,{id:-1},{x:z.x,y:z.y+.06,z:z.z},.68,ziele,emit)
}
