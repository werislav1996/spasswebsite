// Die zusätzlichen Fundstücke liegen an tatsächlich begehbaren Arbeitsplätzen.
// Auch bei einem Tausch bleibt das abgelegte Exemplar mit seinem Ladestand erhalten.
import {maxReserve,current,pickup,weaponSpec} from './weapons.js'
import {targetSlot,slotNumber} from './ausruestung.js'
import {editions} from './extras.js'
import {cartAt} from './revier.js'
import {dist,clear,eyes,sound} from './space.js'

// Die Auflageflächen sind die vorhandenen Tische und Frachtkisten.
// Höhen zeigen auf die Oberseite der Einlage, nicht auf den Tischfuss.
export const ausgaben={
 tower:{mp5:[47.45,.91,52.18]},
 depot:{uzi:[10.74,1.018,72.34],gl:[60.84,1.26,80.82]},
 server:{sg550:[10.71,1.26,46.26]},
 port:{akm:[24.35,1.018,72.694],m82:[54,6.39,41.72]},
 sturm:{rocket:[24,1.26,46.32]},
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
 bahnhof:['flare',19,1.018,69.32],hotel:['baton',38,1.018,47.32],server:['air',9.29,1.26,46.26],
 zug:['rivet',.88,1.018,154.32],sturm:['shield',15,1.018,65.32],villa:['lever',48,1.018,54.32],
 tower:['compact',9.85,1.018,24.34],depot:['bar',6.14,1.018,72.29],
 port:['lmg',21.1,1.26,50.71],tunnel:['nail',24.49,1.26,64.43],vault:['paint',41.74,1.018,79.45]
}
export const specialArms=['flare','rivet','shield','air','baton']
export const additions=['compact','bar','nail','lever','paint','double','lmg',...specialArms]
export function displayPoint(s){
 const [,x,y,z]=specials[s.op]
 return auflage(s,x,y,z)
}
export function compatible(w,g){
 if(g.id==='bar')return null
 return w.slots.find(q=>q?.id===(g.id==='dual'?'pistol':g.id))
}
function space(g){
 const max=maxReserve(g.id)
 return Math.max(0,max-g.reserve)
}
export function rounds(w,g){
 const mine=compatible(w,g)
 return mine?Math.min(space(mine),g.mag+g.reserve+g.left):0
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
 const patronen=g.id==='bar'?'':' · '+g.mag+(g.akimbo?' | '+g.left:'')+' + '+g.reserve
 return (old?name+' gegen '+weaponSpec(w,old).name+' tauschen':name+' nehmen')+zum+patronen
}
function transfer(s,g,emit,pos){
 const {w}=s,mine=compatible(w,g),n=rounds(w,g)
 if(!n)return 0
 const fromReserve=Math.min(n,g.reserve)
 const fromRight=Math.min(n-fromReserve,g.mag)
 mine.reserve+=n;g.reserve-=fromReserve;g.mag-=fromRight;g.left-=n-fromReserve-fromRight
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
 const e=key==='loot'?s.enemies[index]:null
 const g=e?e.drop.gun:s.items[key],w=s.w
 if(g.id==='dual'&&!compatible(w,g)){
  emit({type:'hint',text:'Loge · Dieses Magazin passt nur zur Korrex 9.'})
  return
 }
 if(compatible(w,g)){
  if(!transfer(s,g,emit,pos)){
   sound(emit,'lootFull',pos)
   emit({type:'hint',text:g.mag+g.reserve+g.left?'Reserve voll · Rest bleibt liegen':'Keine Patronen mehr'})
  }
  if(e&&!e.drop.exchanged&&g.id==='pistol'&&!g.mag&&!g.reserve)e.drop=null
  return
 }
 const old=pickup(w,g,s.t)
 if(old)delete old.altPlatz
 if(!e)s.items[key]=old
 else if(old){e.drop.gun=old;e.drop.exchanged=true}
 else e.drop=null
 s.reachAt=s.t
 sound(emit,old?'lootSwap':'lootGun',pos,g.id)
 const spec=weaponSpec(w,current(w))
 emit({type:'hint',text:spec.name+' · B  '+spec.hint})
}
// Die leere Waffe bleibt als Gegenstand am Ort. Eigene abgelegte Waffen werden
// nie automatisch geleert. Der kurze Sichtstrahl endet vor dem Gegenstand.
export function gather(s,emit){
 if(s.w.install||s.practice||s.transit||s.pose||s.held||s.mode!=='play')return
 for(const e of s.enemies){
  const q=e.drop
  if(!q||q.exchanged||s.t-e.disarmedAt<.46||Math.abs(q.y-s.p.y)>1.32||
     dist(s.p,q)>1.48||!rounds(s.w,q.gun))continue
  if(!clear(s,eyes(s.p),q,.065)||q.y-s.p.y<.55&&!clear(s,{...s.p,y:s.p.y+.32},q,.065))continue
  if(transfer(s,q.gun,emit,q)){
   if(q.gun.id==='pistol'&&!q.gun.mag&&!q.gun.reserve)e.drop=null
   return
  }
 }
}
