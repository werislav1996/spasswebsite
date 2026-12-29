// Die allgemeine Verbandzeit in alten Ständen gilt für den ganzen Körper.
// In neuen Ständen benennt versorgt55 eine abgeschlossene Einzelversorgung.
export function restwunde56(e,t){
 const b=e.blut51
 if(e.verbandAt==null||e.verbandAt!==b?.versorgt55||!b.stellen54)return
 let alt
 for(const q of b.stellen54)if(q.stark&&q.ab<=t&&q.bis>t&&(!alt||q.ab<alt.ab))alt=q
 return alt
}

export function versorgt56(e,h,t){
 if(e.verbandAt==null||e.verbandAt<h.at)return false
 if(!e.verbandZone)return true
 const passt=(zone,teil)=>zone===h.zone&&(!teil||teil===h.detail)
 if(!passt(e.verbandZone,e.verbandTeil)&&
    !e.binden55?.some(q=>q.zeit>=h.at&&passt(q.zone,q.detail)))return false
 // Zwei getrennte Löcher am gleichen Körperteil können nacheinander
 // versorgt werden. Solange die zweite Quelle offen ist, klingt sie nach.
 return e.blut51?.versorgt55!==e.verbandAt||!e.blut51.stellen54?.some(q=>q.bis>t&&q.detail===h.detail&&
  (q.ort===h.zone||q.ort.endsWith(h.zone.at(-1))))
}

function sanft(u){
 if(u<=0)return 0
 if(u>=1)return 1
 return u*u*(3-2*u)
}

// Der erste Reflex bleibt bei ausgleich53. Erst beim erneuten Belasten
// knickt das Knie ein. Eine zweite Rumpfwunde erschwert das Aufrichten.
// Alter, Seite und Schrittphase kommen aus der Simulation, nie vom Renderer.
export function standlast56(e,t){
 const b=e.blut51
 if(!b?.stellen54?.length||b.bis<=t||e.impact?.posture!=='stand'||e.hp<=0||e.ko||e.board||
    e.einsatz||e.burn||e.resigned||e.assisting!=null||e.rescuedBy!=null||e.hilftBrand!=null)return
 let L=0,R=0,rumpf=0,knie=0,nach=0
 for(const q of b.stellen54){
  const dt=t-q.ab
  if(dt<=.18||t>=q.bis)continue
  const grad=sanft((dt-.18)/.31)*sanft((q.bis-t)/.44)*(q.stark?1:.45)
  if(q.ort==='chest'||q.ort==='abdomen'){
   rumpf=Math.max(rumpf,grad)
   continue
  }
  if(!/^(leg|thigh|foot)/.test(q.ort))continue
  const last=grad*(q.detail==='knee'?1:q.detail==='foot'?.62:.81)
  if(q.ort.endsWith('L'))L=Math.max(L,last)
  else R=Math.max(R,last)
  knie=Math.max(knie,last*sanft((1.13-dt)/.56))
  nach=Math.max(nach,last*sanft((dt-.73)/.29)*sanft((1.68-dt)/.6))
 }
 if(!(L||R||rumpf))return
 const tritt=Math.sin(e.phase||0),gang=Math.min(1,(e.walk||0)*.44)
 const hinken=gang*(L*(1-tritt)+R*(1+tritt))*.5
 const stutz=Math.min(1,knie*(.8+.25*rumpf)+nach*(.18*(L+R)+.57*rumpf))
 const neigen=(L-R)*(.033+.068*stutz+.031*hinken)
 return {L,R,neigen,stutz,senken:.138*stutz+.057*hinken,vor:.081*stutz+.05*rumpf}
}

export function umgriff56(e,t){
 if(e.umgriff56==null||e.hit>e.umgriff56||e.burn||e.schreckBis>t||e.resigned||e.disarmed&&!e.impact?.pistol||
    e.versorgungSeit!=null||e.assisting!=null||e.rescuedBy!=null||e.reload>t)return 0
 const dt=t-e.umgriff56
 return sanft(dt/.169)*sanft((.44-dt)/.169)
}
