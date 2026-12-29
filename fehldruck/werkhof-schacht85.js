import {stadtFokus88,stadtBenutzen88} from './werkhof-ereignisse88.js'
import {schacht88,leitern88} from './werkhof-stadt88.js'
import {schaechte87,aufzug87,leitern87} from './werkhof-stadt87.js'
import {leitern86,bahnhof86} from './werkhof-stadt86.js'
import {schaechte85} from './werkhof-trassen85.js'
import {dist,stand,sound} from './space.js'
import {resetTrigger} from './weapons.js'

const schaechte=[...schaechte85,bahnhof86,...schaechte87,schacht88]
const aufstiege=[...leitern86,...aufzug87,...leitern87,...leitern88]
export function schachtFokus85(s){
 const p=s.p,h=s.hof
 if(!h||!p.ground||s.pose||h.shop||h.mg83||h.ego83||h.fahrt84)return
 for(const q of aufstiege){
  const oben=Math.abs(p.y-q.y)<.12
  if(!oben&&Math.abs(p.y-q.unten)>.12)continue
  const pos={x:oben?q.oben:q.x,y:p.y,z:q.z}
  if(dist(p,pos)<1.14)return {key:'schacht85',pos,
   lift:q.lift,text:(q.lift?(oben?'Aufzug EG · ':'Aufzug Dach · '):oben?'Abseilen · ':'Dachleiter · ')+q.name,count:1,index:1,
   mitte:q.x,ziel:{x:oben?q.x:q.oben,y:oben?q.unten:q.y,z:q.z}}
 }
 const stadt=stadtFokus88(s)
 if(stadt)return stadt
 if(Math.min(Math.abs(p.y),Math.abs(p.y+3.2))>.12)return
 const pos=schaechte.find(q=>dist(q,p)<1.23)
 if(pos)return {key:'schacht85',pos,text:(p.y< -1?'Aufstieg · ':'Versorgungsgang · ')+pos.name,count:1,index:1}
}
export function schacht85(s,i,emit){
 if(!i.use||i.inputLocked||s.w.reload||s.w.install)return false
 const f=schachtFokus85(s)
 if(!f)return false
 if(f.key!=='schacht85')return stadtBenutzen88(s,f,emit)
 const p=s.p,h=s.hof,{x,z}=f.ziel||f.pos,bis=f.ziel?.y??(p.y< -1?0:-3.2)
 if(!stand(s,x,bis,z)||s.enemies.some(e=>e.hp>0&&dist(e,{x,z})<.78&&Math.abs(e.y-bis)<1.75)){
  h.meldung='Ausstieg blockiert';h.warnBis=h.zeit+2
  return true
 }
 h.fahrt84={art:f.lift?'lift':'leiter',ab:h.zeit,von:p.y,bis,x:p.x,z:p.z,zielX:x,zielZ:z,mitte:f.mitte,
  dauer:f.lift ? .65+Math.abs(bis-p.y)/4.85:f.ziel ? .76+Math.abs(bis-p.y)*(bis>p.y?.29:.12) : 1.54}
 p.ground=false;p.speed=p.vy=0
 resetTrigger(s.w)
 sound(emit,f.lift?'hofLift84':f.ziel?'hofStiege86':'hofSchacht85',p)
 return true
}
