import {schaechte85} from './werkhof-trassen85.js'
import {dist,stand,sound} from './space.js'
import {resetTrigger} from './weapons.js'

export function schachtFokus85(s){
 const p=s.p,h=s.hof
 if(!h||!p.ground||s.pose||h.shop||h.mg83||h.ego83||h.fahrt84||Math.min(Math.abs(p.y),Math.abs(p.y+3.2))>.12)return
 const pos=schaechte85.find(q=>dist(q,p)<1.23)
 if(pos)return {key:'schacht85',pos,text:(p.y< -1?'Aufstieg · ':'Versorgungsgang · ')+pos.name,count:1,index:1}
}
export function schacht85(s,i,emit){
 if(!i.use||i.inputLocked||s.w.reload||s.w.install)return false
 const f=schachtFokus85(s)
 if(!f)return false
 const p=s.p,h=s.hof,{x,z}=f.pos,bis=p.y< -1?0:-3.2
 if(!stand(s,x,bis,z)||s.enemies.some(e=>e.hp>0&&dist(e,f.pos)<.78&&Math.abs(e.y-bis)<1.75)){
  h.meldung='Ausstieg blockiert';h.warnBis=h.zeit+2
  return true
 }
 h.fahrt84={art:'leiter',ab:h.zeit,von:p.y,bis,x:p.x,z:p.z,zielX:x,zielZ:z,dauer:1.54}
 p.ground=false;p.speed=p.vy=0
 resetTrigger(s.w)
 sound(emit,'hofSchacht85',p)
 return true
}
