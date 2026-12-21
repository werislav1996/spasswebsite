// Reine Fahr- und Laufkurven. Simulation, Sichtprüfung und Kulisse lesen
// denselben Stand, auch wenn der nächste Bildwechsel erst später kommt.
const clamp=v=>Math.max(0,Math.min(1,v))
const smooth=v=>{const q=clamp(v);return q*q*(3-2*q)}
export const POST_ENDE=11.3
export const postBahnX=s=>-8+63*clamp(((s.postFahrt??0)-2.3)/9)
export const bankTor=(s,i)=>s.bankTore?.[i]??0
export function pendel(s){
 const a=Math.max(0,(s.seilZeit??0)-1.65)
 const v=smooth(a/1.8)*(1-smooth((s.hoist??0)/.24))
 return {dx:1.42*Math.sin(a*1.52)*v,dy:(1.25+1.08*Math.cos(a*1.52))*v}
}
export function kunde(s,i){
 const a=s.toreAb==null?0:Math.max(0,s.t-s.toreAb-i*.19)
 const x=69+i*2.25,z=79.36+Math.sin(i*2.3)*.54
 // Die beiden Letzten kommen aus dem Archiv. Sobald das Tor gesperrt
 // ist, ducken sich die übrigen hinter die Schalter und winken ihnen zu.
 if(i>=2)return {x:x+(i%2?1:-1)*.68*(1-smooth(a/1.3)),z:z+2.4*(1-smooth(a/1.3)),yaw:Math.PI-a*.21*(1-smooth(a/2)),walk:a>0&&a<1.3,hide:a>1.3}
 // Der Nachzügler wartet zunächst am Schalter. Wer die Lichtschranke
 // offen hält, lässt ihn nachkommen. Sonst flieht er ins Nordarchiv.
 const zweite=s.flags.besucherNord?[[47.5,57.8],[49.5,57.8],[49.5,39.9],[44.4,39.9]]:
  [[47.5,57.8],[55.4,57.8],[55.4,80.3],[x,z]]
 const path=i?zweite:[[47.75,58.2],[54.4,58.2],[54.4,79.3],[x,z]]
 let metres=Math.max(0,a-(i?12.8:0))*3.41
 const running=metres>0
 for(let j=1;j<path.length;j++){
  const [X,Z]=path[j-1],dx=path[j][0]-X,dz=path[j][1]-Z,d=Math.hypot(dx,dz)
  if(metres<d)return {x:X+dx*metres/d,z:Z+dz*metres/d,yaw:Math.atan2(dx,dz),walk:running,hide:!running&&a>0}
  metres-=d
 }
 return {x:path.at(-1)[0],z:path.at(-1)[1],yaw:0,walk:false,hide:true}
}
function within(v,max){return Number.isFinite(v)&&v>=0&&v<=max}
export function validierungKulisse(s){
 const valid=(k,max)=>s[k]==null||within(s[k],max)
 if(s.op==='tower')return valid('notlichtAt',s.t)
 if(s.op==='vault')return s.toreAb==null?s.bankTore==null:within(s.toreAb,s.t)&&
  Array.isArray(s.bankTore)&&s.bankTore.length===2&&s.bankTore.every(x=>within(x,1))
 if(s.op==='port')return s.seilZeit==null?s.frachter==null:within(s.seilZeit,s.t+.05)&&within(s.frachter,2.2)
 if(s.op==='tunnel')return valid('postFahrt',Math.min(POST_ENDE,s.t+.05))
 return true
}
