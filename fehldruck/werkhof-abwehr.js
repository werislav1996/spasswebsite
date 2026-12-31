// Im Werkhof bestimmt die Welle die Flugabwehrposten. Die Aufschaltung
// gehört zum Schützen, eine gestartete Rakete dagegen zum angegriffenen Flug.
import {flakTreffer88} from './werkhof-flug88.js'
import {angle,clamp,clear,eyes,face,sound} from './space.js'
import {ausserhalbHof} from './werkhof-plan.js'

const erfassen=3.4,flugzeit=3.1,laden=5.5
const punkt=({x,y,z})=>({x,y,z})
export const schutzStart=()=>({zeit:0,flug:[],vorrat:8,kuehlung:0})
export function hofFlugwarnung(s){
 const a=s.hof?.luft?.flugschutz
 if(!a)return null
 const ziele=[]
 for(const e of s.hof.abwehr??s.enemies)if(e.erfasst&&e.hp>0&&!e.ko&&!e.escaped&&!e.resigned)
  ziele.push({...eyes(e),id:e.id,art:'lock'})
 const lock=ziele.length
 for(const q of a.flug)ziele.push({...punkt(q),id:q.id,art:'rakete'})
 return {lock,anflug:a.flug.length,rest:Math.min(flugzeit,...a.flug.map(q=>q.rest)),
  bereit:a.vorrat>0&&!a.kuehlung,kuehlung:a.kuehlung,vorrat:a.vorrat,ziele}
}
export function flak(s,e,dt,emit){
 const h=s.hof,a=h.luft
 if(!a||a.flug||s.t<(e.laden||0)||e.disarmed||
    (e.impact?.posture??'stand')!=='stand')return false
 if(s.luftraum?!s.luftraum.sichtbar(a.optik,e):ausserhalbHof(e.x,e.z)||!clear(s,eyes(e),a.optik))return false
 if(!e.erfasst){e.erfasst=h.zeit+erfassen;sound(emit,'scopeWarn',e,'rifle')}
 e.walk=0;e.wind=0;e.yaw+=clamp(angle(face(e,a.optik)-e.yaw),-dt*3,dt*3)
 h.meldung='Flugabwehr · '+e.front;h.warnBis=h.zeit+.28
 if(h.zeit+1e-8>=e.erfasst){
  const pos=eyes(e)
  if(a.flugschutz){
   a.flugschutz.flug.push({...pos,id:e.id,rest:flugzeit})
   sound(emit,'raketenstart')
   emit({type:'impact',pos,force:4,mat:'metal',normal:{x:0,y:1,z:0}})
  }else{
   emit({type:'hostile',id:'rocket',pos,end:a.optik,time:s.t})
   stoeren(h,a,emit)
  }
  e.erfasst=0;e.laden=s.t+laden
 }
 return true
}
function stoeren(h,a,emit){
 flakTreffer88(h,a,emit)
 a.stoerung=h.zeit+1.7
 if(h.luft===a){h.meldung='Datenlink gestört';h.stoerung=h.warnBis=a.stoerung}
}
export function schutzSchritt(h,ac,i,dt,emit){
 const a=ac.flugschutz
 a.zeit=h.zeit
 if(a.taeuschung&&a.zeit-a.taeuschung.t>1.23)delete a.taeuschung
 a.kuehlung=Math.max(0,a.kuehlung-dt)
 if(a.kuehlung<1e-8)a.kuehlung=0
 if(h.luft===ac&&!i.inputLocked&&(i.flare||i.grenade)&&a.vorrat&&!a.kuehlung){
  a.vorrat--;a.kuehlung=laden
  a.taeuschung={...ac.optik,t:a.zeit,ab:a.flug.map(punkt)}
  a.flug.length=0
  sound(emit,'flares')
 }
 for(let j=a.flug.length-1;j>=0;j--){
  const q=a.flug[j],u=clamp(dt/q.rest)
  for(const k of ['x','y','z'])q[k]+=(ac.optik[k]-q[k])*u
  if((q.rest-=dt)>1e-8)continue
  a.flug.splice(j,1)
  sound(emit,'flugtreffer')
  stoeren(h,ac,emit)
 }
}
