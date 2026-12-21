// Gemeinsame Geometrie für den Werksschutz, kurze und lange Schussstrahlen,
// Bewegungsprüfung und Darstellung. Keine Abhängigkeit vom Rendergerät.
export const kippt=b=>b.kind==='kipptisch'||b.kind==='kippakte'
export const bedienbar=b=>kippt(b)||b.kind==='fuellung'||b.kind==='loescher'
export const auswurf=b=>['brause','loescher','papierschacht','farbwalze'].includes(b.kind)
export const scharnier=(s,b)=>!!(s.flags?.['quiet_'+b.damageId]||s.flags?.['fast_'+b.damageId])
export function klappZeit(s,b){
 return b.kind==='fuellung'?(s.flags['quiet_'+b.damageId]?.79:.225):b.kind==='kipptisch'?.34:.52
}
export function klappKoerper(s,b,phase){
 const id=b.damageId
 if(phase==null){
  const hit=s.damage?.[id]
  if(!hit)return b
  if(b.kind==='fuellung'&&!scharnier(s,b))return null
  phase=Math.max(0,Math.min(1,(s.t-hit.at)/klappZeit(s,b)))
 }
 const wide=b.w>b.d,fall=b.fall||1,door=b.kind==='fuellung'
 const rest=phase*phase*(3-2*phase),a=(door?rest:phase*phase)*Math.PI*.5
 const c=Math.cos(a),r=Math.sin(a),width=wide?b.w:b.d,depth=wide?b.d:b.w
 const l=door?width*c+depth*r:width,q=depth*c+(door?width:b.h)*r
 const h=door?b.h:b.h*c+depth*r
 const along=door?(c-1)*width*.5:0
 const across=fall*(door?width*r:depth*(1-c)+b.h*r)*.5
 const x=b.x+(wide?along:across),z=b.z+(wide?across:along),low=b.y-b.h*.5
 const w=wide?l:q,d=wide?q:l
 return {...b,x,y:low+h/2,z,w,h,d,high:low+h,low,left:x-w/2,right:x+w/2,back:z-d/2,front:z+d/2,
  angle:door?(wide?-fall:fall)*a:(wide?fall:-fall)*a}
}
