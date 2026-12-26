import {join} from './arms-mesh.js'
import {wechselMarken} from './arms-zeit.js'

const ramp=(t,a,b)=>{
 const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
const puls=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))

// Der Handballen bleibt auf seinem Anker. Erst auf dem freien Weg
// strecken sich die Finger. Bei jedem Griff schliesst der kleine zuletzt.
function greifen(h,offen,druck,daumen){
 for(let i=0;i<h.glieder.length;i++){
  const {mitte,ende}=h.glieder[i]
  const los=ramp(offen,0,1-i*.065)
  mitte.rotation.y=-(.72+i*.061)*los
  mitte.rotation.z=(i-1)*.108*los
  ende.rotation.y=-.94*los
 }
 h.druck.rotation.y=-.85*offen+.38*druck
 h.daumen.rotation.y=.66*offen-.29*daumen
 h.thumb.rotation.z-=.32*offen
 h.thumb.rotation.x+=.12*daumen
}

export function handarbeit(a,v,main,off,freieHand){
 const {reload:r,rp:p,pruefen,age,view}=v
 const griff=r&&!r.fromCase?puls(p,0,.079,.91,1):0
 const druck=a.trigger?puls(age,0,.013,.036,.104):0
 const hebel=r?puls(p,.025,.095,.2,.294):0
 greifen(main,0,druck,Math.max(hebel,pruefen*.58,v.schalten||0))
 main.druck.rotation.y-=.83*griff
 if(!freieHand)return
 let los=pruefen*.34,press=0
 if(r&&!r.fromCase){
  const m=wechselMarken(a.id)
  if(a.id==='ksg'){
   const hub=a.neu.hub
   los=Math.max(puls(v.elapsed,0,.17,.24,.353),puls(p,.723,.81,.889,.992))
   if(!hub.erste)los=Math.max(los,puls(hub.u,0,.155,.24,.34))
   press=puls(hub.u,.41,.84,.93,1)
  }else if(a.mag){
   const raus=m.out,ein=m.lock
   los=Math.max(puls(p,0,.057,.087,.176),puls(p,ein+.021,ein+.094,ein+.149,.99))
   if(a.id!=='pkm')los=Math.max(los,puls(p,raus-.012,raus+.047,raus+.068,raus+.128))
   press=puls(p,ein-.11,ein-.016,ein+.007,ein+.085)
  }else los=Math.max(puls(p,.012,.064,.092,.19),puls(p,.784,.867,.909,1))
 }
 if(view.strike)los=0
 greifen(off,los,v.druck||0,Math.max(press,v.druck||0))
}

const ende=new globalThis.THREE.Vector3()
export function aermel(h,ellenbogen,handgelenk){
 const {stoff,bund}=h.sleeve
 // Die Stoffbahn endet innerhalb der festen Manschette, unabhängig
 // von der Armlänge. Der Bund sitzt auf dem bewegten Handgelenk.
 ende.subVectors(ellenbogen,handgelenk)
 const abstand=ende.length()
 ende.multiplyScalar(Math.min(.42,35/Math.max(.01,abstand))).add(handgelenk)
 join(stoff,ellenbogen,ende)
 bund.quaternion.copy(stoff.quaternion)
 bund.position.copy(handgelenk)
}
