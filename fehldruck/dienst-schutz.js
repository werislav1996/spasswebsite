import {clear,clamp,eyes,len,smokeFree} from './space.js'

export const gasRadius=3.15
export const zonenRadius=z=>z.kind==='gas'?gasRadius:z.id==='werfer'?2.15:1.03

// Derselbe Höhenbereich wie bei der Schadensprüfung für stehende Ziele.
// Eine massive Wand trennt einen benutzbaren Platz von der Gefahrenzone.
export function gefahr(s,q){
 return s.fireZones?.some(z=>{
  if(z.until<=s.t)return false
  const p={x:q.x,y:clamp(z.y,q.y+.24,q.y+1.55),z:q.z}
  return len(z,p)<zonenRadius(z)&&clear(s,z,p,.001)
 })
}
export function geschuetzt(s,von,q,rauch=false){
 const p={x:q.x,y:q.y+1.07,z:q.z}
 return !clear(s,von,p,.03,true)||rauch&&!smokeFree(s,von,p)
}
export function gefahrBlick(s,e){
 return e.visible?eyes(s.p):e.goal?eyes(e.goal):null
}
