// Die Simulation behält Ursprung, Flugzeit und Treffer. Nur im ersten
// Flugstück wird die Differenz zwischen Hand- und Weltkamera ausgeblendet.
// Spitze und Schweif werden separat abgetastet, nie hinter der Mündung.
export function flugbild(q,kopf,mund,origin=q.origin){
 const strecke=origin?Math.hypot(kopf.x-origin.x,kopf.y-origin.y,kopf.z-origin.z):Infinity
 const v=q.flight===2?kopf.direction:{x:q.vx,y:q.vy,z:q.vz}
 const norm=Math.hypot(v.x,v.y,v.z)||1
 function punkt(zurueck=0){
  const rest=strecke-zurueck
  if(rest<=0)return mund||origin
  const k=zurueck/norm
  const u=Math.min(1,rest/2.4)
  const f=mund?(1-u)**2*(1+2*u):0
  if(!k&&!f)return kopf
  return {x:kopf.x-v.x*k+(f?(mund.x-origin.x)*f:0),
          y:kopf.y-v.y*k+(f?(mund.y-origin.y)*f:0),
          z:kopf.z-v.z*k+(f?(mund.z-origin.z)*f:0)}
 }
 return punkt
}

// Der gemeinsame Anker enthält die Zugaben von Lauf und Aufsatz bereits.
export function laufspitze(a,lauf){
 // Rohr und Düse können sich unabhängig vom Blitz bewegen. Den Ursprung
 // des jeweiligen Bauteils inklusive seiner übergeordneten Laufgruppe lesen.
 const anker=a.id==='metalstorm'?a.neu.lauefe[lauf]?.p:a.neu?.mund142
 if(anker)return a.body.worldToLocal(anker.getWorldPosition(a.flash.position.clone()))
 const p=a.flash.position.clone()
 p.z+=4
 if(a.id==='corner')return a.body.worldToLocal(a.flash.parent.localToWorld(p))
 if(a.id==='nail')p.z+=a.nose.position.z
 return p
}
