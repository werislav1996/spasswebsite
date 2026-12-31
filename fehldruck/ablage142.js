// Der Platzwechsel verschiebt das Original. Keine Kopie aus der Werkstatt,
// keine Munitionsübertragung bei zwei Exemplaren desselben Modells.
import {add,clear,dist,eyes,sound,stand,vec} from './space.js'
import {bodenImGebiet,floorAt} from './layout.js'
import {current,GUNS,pickup,select} from './weapons.js'
import {fitsSlot,targetSlot} from './ausruestung.js'
import {unbewaffnet} from './swiss-auftakt.js'

const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.6})
export const maxAblagen142=256
function blockiert(s){
 const {w,p}=s
 return !p?.hp||!p.ground||p.motion||s.pose||s.held||s.transit||s.papier||s.sw?.seat||s.sw?.griff||
  s.drohne136||s.boden138?.dienst==='hand'||s.monitor138||s.kamera136!=null||s.anflug142?.live||
  s.durchblick142||s.turm142?.fern||s.fahrt138||s.hof?.luft||s.hof?.shop||s.drill||unbewaffnet(s)||
  w.seil136||w.outgoing||w.install||w.switchUnder||w.reload||w.mode||w.contact||w.swing||w.burst||
  w.lauf138||w.stellen138||w.ziehen138||w.ladung138!=null||s.t<w.ready
}
const imEinsatz=g=>g?.abgestellt138||g?.stand142||g?.funk142!=null||g?.id==='tomahawk'&&!g.beil136
export function ablegenFrei142(s){
 const g=current(s.w)
 return !!(s.w.slot>0&&g&&fitsSlot(g.id,s.w.slot)&&!blockiert(s)&&!imEinsatz(g)&&!s.duel)
}
function ort(s){
 const {p}=s,vor=vec(p.yaw),quer=vec(p.yaw+Math.PI/2)
 for(const [d,seite] of [[.99,0],[.64,0],[.92,.47],[.92,-.47],[.36,0]]){
  const q=add(add(p,vor,d),quer,seite)
  const y=floorAt(q.x,q.z,p.y,s)
  if(!bodenImGebiet(s,q.x,q.z,y)||Math.abs(y-p.y)>.32)continue
  q.y=y+.061
  if(!clear(s,eyes(p),q,.025)||!clear(s,{...p,y:p.y+.26},q,.025))continue
  if(s.abgelegt142?.some(r=>dist(q,r)<.34&&Math.abs(r.y-q.y)<.3))continue
  for(const yaw of [-p.yaw,-p.yaw+Math.PI/2]){
   const achse=vec(Math.PI/2-yaw)
   if(![-.42,-.21,0,.21,.42].every(o=>{
    const a=add(q,achse,o)
    return Math.abs(floorAt(a.x,a.z,y,s)-y)<.058&&stand(s,a.x,y,a.z,.124,.17)
   }))continue
   return {...q,yaw}
  }
 }
}
export function ablegen142(s,emit){
 const {w,t}=s,platz=w.slot,gun=current(w)
 if(!ablegenFrei142(s)){
  hinweis(emit,!platz?'Die Seitenwaffe bleibt im Holster':imEinsatz(gun)?'Gerät zuerst einholen':'Ablegen gerade nicht möglich')
  return false
 }
 const q=ort(s)
 if(!q||s.abgelegt142?.length>=maxAblagen142){hinweis(emit,'Zum Ablegen freie Fläche suchen');return false}
 const next=platz===1?2:1
 if(!select(w,w.slots[next]?next:0,t))return false
 if(gun.id==='gatling'){gun.motor=false;gun.spin=0}
 w.slots[platz]=null
 ;(s.abgelegt142??=[]).push({...q,platz,gun})
 sound(emit,'lootGun',q,gun.id)
 hinweis(emit,GUNS[gun.id].name+' abgelegt · F zum Aufnehmen')
 return true
}
export function ablageText142(s,q){
 const w=s.w,platz=targetSlot(w,q.gun.id,w.slots[q.platz]?w.slot:q.platz)
 return GUNS[q.gun.id].name+' · '+q.gun.mag+' + '+q.gun.reserve+(w.slots[platz]?' · Tauschen':' · Aufnehmen')
}
export function nah142(s){
 let best=null,nahe=2.46
 s.abgelegt142?.forEach((q,extra)=>{
  const d=dist(q,s.p)
  if(d>=nahe||Math.abs(s.p.y-q.y)>1.3||!clear(s,eyes(s.p),q,.025)||!clear(s,{...s.p,y:s.p.y+.26},q,.025))return
  nahe=d;best={key:'ablage142',pos:q,text:ablageText142(s,q),extra,count:1,index:1}
 })
 return best
}
export function aufnehmen142(s,index,emit){
 const {w}=s,q=s.abgelegt142?.[index]
 if(!q)return
 if(blockiert(s)){hinweis(emit,'Aufnehmen gerade nicht möglich');return}
 const platz=targetSlot(w,q.gun.id,w.slots[q.platz]?w.slot:q.platz)
 if(platz<0||imEinsatz(w.slots[platz])){hinweis(emit,'Gerät zuerst einholen');return}
 const old=pickup(w,q.gun,s.t,platz,true)
 if(old===q.gun)return
 if(old){
  delete old.altPlatz
  q.gun=old;q.platz=platz||q.platz
 }else{
  s.abgelegt142.splice(index,1)
  if(!s.abgelegt142.length)delete s.abgelegt142
 }
 s.reachAt=s.t
 sound(emit,old?'lootSwap':'lootGun',q,current(w).id)
 hinweis(emit,GUNS[current(w).id].name+' aufgenommen')
}
// Die freie Wahl am Übungsstand holt das tatsächlich abgelegte Exemplar.
// Es darf nie zugleich auf dem Boden und in der Ausgabe liegen.
export function uebungswahl142(s,id){
 const index=s.abgelegt142?.findIndex(q=>q.gun.id===id)??-1
 if(index<0)return pickup(s.w,id,s.t)
 const [q]=s.abgelegt142.splice(index,1)
 if(!s.abgelegt142.length)delete s.abgelegt142
 return pickup(s.w,q.gun,s.t,q.platz,true)
}
export function ablageBild142(s,{put,glows}){
 for(const q of s.abgelegt142||[]){
  if(dist(s.p,q)>6)continue
  const y=q.y+.24+.025*Math.sin(s.t*3)
  put(glows,q.x,y,q.z,.05,.018,.05,0x70ead6)
 }
}
