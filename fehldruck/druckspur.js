// Der Fussabdruck gehört zum Laufweg. Gespeichert werden nur die letzten
// achtzehn Kontakte, nie Animationsobjekte oder die momentane Bildrate.
import {inkCans} from './layout.js'
export const processColors=[0x029ac4,0xb91b64,0xf1b521]
const cut=x=>Math.max(0,Math.min(1,x))
export function wet(s,b){
 const hit=s.damage?.[b.damageId]
 return hit?cut((s.t-hit.at-.09)/1.17):0
}
export function trackInk(s){
 const p=s.p
 if(!p.ground||p.y>.025)return
 const ink=inkCans.findIndex(b=>{
  const u=wet(s,b)
  return u>0&&((p.x-b.x)/1.12)**2+((p.z-b.z-.81)/.86)**2<u*u
 })
 if(ink>=0)s.sole={ink,steps:8,left:s.sole?.left??false}
 const sole=s.sole
 if(!sole?.steps)return
 const row=s.tracks??=[],left=sole.left=!sole.left,k=left?-.096:.096
 row.push({ink:sole.ink,x:p.x+k*Math.cos(p.yaw),z:p.z+k*Math.sin(p.yaw),y:0,
  yaw:p.yaw,left,at:s.t})
 if(row.length>18)row.shift()
 if(!--sole.steps)delete s.sole
}
