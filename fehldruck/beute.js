// Die zusätzlichen Fundstücke liegen an tatsächlich begehbaren Arbeitsplätzen.
// Auch bei einem Tausch bleibt das abgelegte Exemplar mit seinem Ladestand erhalten.
import {current,pickup,hauptSpec as weaponSpec,reserveOf,transfer as bergen} from './weapons.js'
import {targetSlot,slotNumber} from './ausruestung.js'
import {editions} from './extras.js'
import {cartAt} from './revier.js'
import {dist,clear,eyes,sound} from './space.js'

// Die Auflageflächen sind die vorhandenen Tische und Frachtkisten.
// Höhen zeigen auf die Oberseite der Einlage, nicht auf den Tischfuss.
export const ausgaben={
 tower:{mp5:[47.45,.91,52.18]},
 depot:{uzi:[10.74,1.018,72.34],gl:[60.84,1.26,80.82],gatling:[47,1.26,59.8]},
 server:{sg550:[10.71,1.26,46.26]},
 vault:{eagle:[38.52,1.018,79.37]},
 port:{sechser:[22.64,1.26,50.78],akm:[24.35,1.018,72.694],m82:[54,6.39,41.72],quad:[47,1.26,62.93]},
 sturm:{rotation:[16.27,1.018,65.23],rocket:[24,1.26,46.32]},
 hotel:{taser:[14.12,.89,7.08]}
}
// Beide Koffer im Kühlring und der Werfer am Kai fahren mit dem Wagen.
// F-Aktion, Weltmodell und Hinweis benutzen dieselbe aktuelle Position.
function auflage(s,x,y,z){
 const b=editions[s.op].cart
 if(Math.abs(x-b.x)<=b.w/2&&Math.abs(z-b.z)<=b.d/2){
  const {dx,dz}=cartAt(s,b)
  x+=dx;z+=dz
 }
 return {x,y,z}
}
export const ausgabeort=(s,id)=>auflage(s,...ausgaben[s.op][id])
export const specials={
 bahnhof:['flare',19,1.018,69.32],hotel:['fern',38,1.018,47.32],server:['flamer',9.29,1.26,46.26],
 zug:['rivet',.88,1.018,154.32],sturm:['shield',15,1.018,65.32],villa:['lever',48,1.018,54.32],
 tower:['compact',9.85,1.018,24.34],depot:['bar',6.14,1.018,72.29],
 port:['lmg',21.1,1.26,50.71],tunnel:['nail',24.49,1.26,64.43],vault:['mp5',41.74,1.018,79.45]
}
export const specialArms=['flare','rivet','shield']
export const additions=['compact','bar','nail','lever','mp5','double','lmg','flamer','fern',...specialArms]
export function displayPoint(s){
 const [,x,y,z]=specials[s.op]
 return auflage(s,x,y,z)
}
export function compatible(w,g){
 if(g.id==='bar')return null
 return w.slots.find(q=>q?.id===(g.id==='dual'?'pistol':g.id))
}
export function rounds(w,g){
 const mine=compatible(w,g)
 return mine?bergen(w,mine,g,true):0
}
export function label(w,g){
 const mine=compatible(w,g),name=g.id==='dual'?'Doppel-Korrex · Loge':weaponSpec(w,g).name
 if(mine){
  const n=rounds(w,g)
  return name+(n?' · +'+n+' übernehmen':g.mag+g.reserve+g.left?' · Reserve voll':' · leer')
 }
 if(g.id==='dual')return 'Loge · Magazin für die Korrex 9'
 const j=targetSlot(w,g.id),old=w.slots[j]
 const zum=' · Platz '+slotNumber(j)
 const patronen=g.id==='bar'?'':' · '+g.mag+(g.akimbo?' | '+g.left:'')+' + '+reserveOf(g,g.selected??'normal')
 return (old?name+' gegen '+weaponSpec(w,old).name+' tauschen':name+' nehmen')+zum+patronen
}
function transfer(s,g,emit,pos){
 const {w}=s,mine=compatible(w,g),n=mine?bergen(w,mine,g):0
 if(!n)return 0
 s.reachAt=s.t
 sound(emit,'lootAmmo',pos,g.id)
 emit({type:'salvage',id:mine.id,amount:n})
 return n
}
// Funde im selben Griff erscheinen als gemeinsame Quittung, getrennt je Waffe.
export function receipt(list,t,id,amount,name){
 const recent=list.filter(q=>t>=q.at&&t-q.at<1.76)
 const row=recent.find(q=>q.id===id)
 if(row){row.amount+=amount;row.at=t}
 else recent.push({id,name,at:t,amount})
 return recent
}
export function take(s,key,index,pos,emit){
 const slot=index<0?'sideDrop':'drop',e=key==='loot'?s.enemies[index<0?-1-index:index]:null
 if(key==='loot'&&!e?.[slot])return
 const g=e?e[slot].gun:s.items[key],w=s.w
 if(g.id==='dual'&&!compatible(w,g)){
  emit({type:'hint',text:'Loge · Dieses Magazin passt nur zur Korrex 9.'})
  return
 }
 if(compatible(w,g)){
  if(!transfer(s,g,emit,pos)){
   sound(emit,'lootFull',pos)
   emit({type:'hint',text:g.mag+g.reserve+g.left?'Reserve voll · Rest bleibt liegen':'Keine Patronen mehr'})
  }
  if(e&&!e[slot].exchanged&&g.id==='pistol'&&!g.mag&&!g.reserve)e[slot]=null
  return
 }
 const old=pickup(w,g,s.t)
 if(old)delete old.altPlatz
 if(!e)s.items[key]=old
 else if(old){e[slot].gun=old;e[slot].exchanged=true}
 else e[slot]=null
 s.reachAt=s.t
 sound(emit,old?'lootSwap':'lootGun',pos,g.id)
 const spec=weaponSpec(w,current(w))
 emit({type:'hint',text:spec.name+' · B  '+spec.hint})
}
// Die leere Waffe bleibt als Gegenstand am Ort. Eigene abgelegte Waffen werden
// nie automatisch geleert. Der kurze Sichtstrahl endet vor dem Gegenstand.
export function gather(s,emit){
 if(s.w.install||s.practice||s.transit||s.pose||s.held||s.mode!=='play')return
 for(const e of s.enemies)for(const slot of ['drop','sideDrop']){
  const q=e[slot]
  if(!q||q.exchanged||s.t-e.disarmedAt<.46||Math.abs(q.y-s.p.y)>1.32||
     dist(s.p,q)>1.48||!rounds(s.w,q.gun))continue
  if(!clear(s,eyes(s.p),q,.065)||q.y-s.p.y<.55&&!clear(s,{...s.p,y:s.p.y+.32},q,.065))continue
  if(transfer(s,q.gun,emit,q)){
   if(q.gun.id==='pistol'&&!q.gun.mag&&!q.gun.reserve)e[slot]=null
   return
  }
 }
}
