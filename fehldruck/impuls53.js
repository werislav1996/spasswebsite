// Der magnetische Modus hat eine eigene Reichweite und verschiesst keine
// zweite Kugel. Gegner brauchen eine freie Verbindung zur Einschlagstelle.
import {add,eyes,vec,clear,len} from './space.js'
import {aktiv} from './schwer.js'

export const impulsReichweite53=u=>8+21*u
export function impuls53(s,a,emit,aimHit,entwaffne){
 const u=a.energie138,v=vec(a.yaw,a.pitch),auge=eyes(s.p)
 const treffer=aimHit(s,auge,v,impulsReichweite53(u))
 const ziel=treffer.at,mitte=add(ziel,v,-Math.min(treffer.d,.09))
 const r=1.18+2.31*u
 s.lichtbogen142={von:{...a.origin},nach:{...ziel},bis:s.t+.25}
 s.puls53={...mitte,ab:s.t,r}
 emit({type:'trace',id:a.id,hand:a.hand,start:a.origin,end:ziel,load:'tracer'})
 let n=0
 for(const e of s.enemies){
  if(!aktiv(s,e)||e.ko||e.resigned)continue
  const p=eyes(e)
  if(e!==treffer.victim&&(len(p,mitte)>r||!clear(s,mitte,p,.025)))continue
  const stark=u>=.72&&e===treffer.victim
  if(stark&&!e.shield&&!e.disarmed)entwaffne(s,e,emit)
  e.stun=Math.max(e.stun||0,s.t+(.25+u*1.45)*(e.shield||e.kind==='boss'?.35:1))
  e.wind=0;e.burstLeft=0;e.aim=null
  emit({type:'trace',id:a.id,hand:a.hand,start:mitte,end:p,load:'tracer'})
  n++
 }
 if(n){s.hit=s.t;emit({type:'signalHit',id:a.id})}
 emit({type:'hint',text:'Magnetimpuls · '+n+' erfasst',duration:.87})
}
export function welle53(s,{line,glows,put}){
 const p=s.puls53
 if(!p)return
 const u=(s.t-p.ab)/.32
 if(u<0||u>=1)return
 const r=p.r*(1-(1-u)**2),breite=.012+.034*(1-u)
 for(let k=0;k<2;k++){
  let alt
  for(let j=0;j<=26;j++){
   const a=j*Math.PI/13,z=r*Math.sin(a)
   const q={x:p.x+Math.cos(a)*r,y:p.y+(k?z:z*.16),z:p.z+(k?z*.16:z)}
   if(alt)line(alt,q,breite,k?0x44eefe:0x75aaff)
   if(!(j%3))put(glows,q.x,q.y,q.z,breite*5,breite*4,breite*4,0xa9f9ff)
   alt=q
  }
 }
}
