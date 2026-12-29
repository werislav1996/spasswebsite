import {dist,len,clear,eyes,sound,stand,path} from './space.js'
import {floorAt} from './layout.js'
import {module82,bauPause} from './werkhof-basis82.js'
import {bezirke84} from './werkhof-felder85.js'
import {aktiv85} from './werkhof-posten85.js'
import {ort87} from './werkhof-abwehr87.js'
import {buche} from './werkhof-kasse.js'
import {etagen87,dach87,express87,sani88} from './werkhof-hqbau84.js'
import {randX,randZ} from './werkhof-plan.js'

export const gruppen88=['Alpha','Bravo','Charlie','Delta']
export const rang88=e=>e.abschuss86>=25?3:e.abschuss86>=10?2:e.abschuss86>=3?1:0
export const grade88=['Rekrut','Gefreiter','Korporal','Wachtmeister']
export const garnison88=['infanterie','mg','sanitaet','besatzung','funker','fuehrung']
export function befehle88(h,e,art,id){
 if(art==='etage'){
  const t=etagen87[id]
  if(!t||t.y>dach87(h)||id>4&&h.maxHp<40000||!id&&h.maxHp<4000)return false
  e.stock88=id
 }
 if(art==='eskorte'){
  if(!bezirke84[id]||!(h.reviere84&1<<id)||!(h.versorgung.fest86?.[id]>=5))return false
  e.lkw88=id
 }
 if(art==='besetzen'){
  const liste=h.versorgung.bauten||[]
  const frei=b=>module82[b.art]?.mobil&&aktiv85(h,b)&&!h.soldaten87.some(q=>q!==e&&(q.fahrzeug88===b||q.befehl==='besetzen'&&q.sitz88===b))
  const b=typeof id==='object'&&liste.includes(id)?id:liste.filter(frei).sort((a,b)=>len(e,a)-len(e,b))[0]
  if(!b||!frei(b))return false
  e.sitz88=b
 }
 if(art==='weg'&&!e.route88?.length)return false
 if(art!=='weg')delete e.route88
 if(art!=='besetzen')delete e.sitz88
 if(e.fahrzeug88)e.ausstieg88=true
 delete e.fahrzeug88
 delete e.trage88
 delete e.hilfsziel
 delete e.stand88
 return true
}
// Auf begehbaren Flächen vor Fenstern, auf dem gewählten Geschoss
// oder auf dem Dach halten. Ein Klick auf eine Wand sucht Platz daneben.
export function stellung88(s,p,y,reihe=0){
 for(let i=0;i<100;i++){
  const t=i*2.4+reihe*1.74,d=(reihe?1.35+.55*(reihe%4):0)+i*.048
  const x=p.x+d*Math.cos(t),z=p.z+d*Math.sin(t)
  if(Math.abs(x)>randX||Math.abs(z)>randZ)continue
  const boden=floorAt(x,z,y,s)
  if(Math.abs(boden-y)<.45&&stand(s,x,boden,z))return {x,y:boden,z}
 }
}
export function truppService88(s,emit){
 const h=s.hof,liste=h.soldaten87.filter(e=>e.hp<e.maxHp||e.mag<e.magMax||e.reserve88<4)
 const preis=liste.reduce((n,e)=>n+(e.hp?0:120)+Math.ceil((e.maxHp-e.hp)*.5)+15*(4-e.reserve88)+(e.mag<e.magMax?15:0),0)
 const moeglich=preis>0&&bauPause(s)&&h.geld>=preis
 if(!emit||!moeglich||!buche(h,-preis,'Trupp versorgen','medizin'))return {preis,moeglich}
 for(const e of liste)Object.assign(e,{hp:e.maxHp,dead:-1,mag:e.magMax,reserve88:4,reload:0,schuss:0})
 sound(emit,'hofHilfe87')
 return {preis,ok:true}
}
export function funktion88(s,e,emit){
 const h=s.hof
 if(e.rolle==='versorgung'){
  const q=h.soldaten87.find(q=>q!==e&&q.hp>0&&q.reserve88<2&&len(q,e)<8&&clear(s,eyes(e),eyes(q),.2))
  if(q&&e.reserve88>1&&!(e.nachschub88>s.t)){
   q.reserve88++;e.reserve88--;e.nachschub88=s.t+3;e.signalAt=s.t;sound(emit,'hofLieferung87',q)
  }
 }
 if(e.rolle==='aufklaerer'||e.rolle==='funker'){
  const funk=e.rolle==='funker'
  if(e.scan88>s.t)return
  e.scan88=s.t+2
  for(const q of s.enemies)if(q.hp>0&&!q.escaped&&len(q,e)<(funk?28:80)&&(funk||clear(s,eyes(e),eyes(q),.1,true))){
   q.markiert83=h.zeit+4;q.markiert87=s.t+4
  }
 }
}
export function sonderziel88(s,e,emit){
 const h=s.hof
 if(e.trage88){
  const b=e.trage88
  if(b.hp||!h.soldaten87.includes(b)){delete e.trage88;return}
  Object.assign(b,{x:e.x,y:e.y,z:e.z,yaw:e.yaw,getragen88:s.t+.15})
  const laz=(h.versorgung.bauten||[]).filter(q=>q.art==='lazarett'&&aktiv85(h,q)&&q.rest).sort((a,b)=>len(e,a)-len(e,b))[0]
  const ziel=laz||(h.maxHp>=100000?sani88:{x:0,y:0,z:17})
  if(len(e,ziel)>2.7)return ziel
  b.hp=b.maxHp;b.dead=-1;b.getragen88=0;b.basis={x:b.x,y:b.y,z:b.z};b.weg=[]
  if(laz)laz.rest--
  delete e.trage88;sound(emit,'hofHilfe87',b)
  return e
 }
 if(e.befehl==='weg'){
  const q=e.route88[0]
  if(len(e,q)<1.12){
   e.weg=[];e.route88.shift()
   if(!e.route88.length){e.basis=q;e.befehl='halten';delete e.route88}
   return e
  }
  return q
 }
 if(e.befehl==='etage'){
  const y=etagen87[e.stock88].y
  if(!e.stand88){
   // Eine freie Nische hinter einer geschlossenen Panzertür ist kein
   // Wachplatz. Vom Etagenzugang bis zur letzten erreichbaren Zelle gehen.
   const eingang={...express87,y}
   const ort=stellung88(s,{x:e.id%2?-5.8:5.8,z:2.35+(e.id%5)*2},y)
   const weg=ort&&path(s,eingang,ort,290,.33)
   e.stand88=weg?.findLast(p=>Math.abs(p.y-y)<.2)||stellung88(s,eingang,y,e.id%3)||e.basis
  }
  return e.stand88
 }
 if(e.befehl==='rueckzug'){
  if(len(e,{x:0,y:0,z:17})<5){
   e.befehl='halten';e.basis={x:e.x,y:e.y,z:e.z};e.weg=[];return e
  }
  return {x:0,y:0,z:17}
 }
 if(e.befehl==='eskorte'){
  const w=h.konvoi87.find(w=>w.bezirk===e.lkw88)
  if(!w||w.fertig)return e.basis
  if(!w.hp&&len(e,w)<3){
   if(!(w.hilfe88>=h.zeit-.3))w.beginn88=h.zeit
   w.hilfe88=h.zeit
   if(h.zeit-w.beginn88>=2){w.hp=Math.ceil(w.maxHp/2);w.hilfe88=-1;sound(emit,'hofRettung88',w)}
  }
  return {x:w.x+(e.id%2?1:-1)*Math.cos(w.yaw)*1.6,y:0,z:w.z+(e.id%2?1:-1)*Math.sin(w.yaw)*1.6}
 }
 if(e.befehl==='besetzen'){
  const b=e.sitz88,q=b&&ort87(b)
  if(!b||!h.versorgung.bauten.includes(b)||!aktiv85(h,b)||q.hp===0){
   e.befehl='halten';e.basis={x:e.x,y:e.y,z:e.z};delete e.fahrzeug88;delete e.sitz88
   return e
  }
  if(len(e,q)>2.4&&!e.fahrzeug88)return q
  if(!e.fahrzeug88){e.einstieg88=s.t;e.fahrzeug88=b;sound(emit,'hofBesatzung88',q)}
  return e
 }
}
