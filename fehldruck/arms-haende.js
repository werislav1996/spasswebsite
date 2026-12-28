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
 const druckpunkt=v.handdruck||0
 const hebel=r?puls(p,.025,.095,.2,.294):0
 greifen(main,0,druck,Math.max(hebel,pruefen*.58,v.schalten||0))
 main.druck.rotation.y-=.83*griff
 // Die Kuppen schliessen sich beim Einrasten. Das Handgelenk bleibt
 // auf dem Beschlag und der Zeigefinger ausserhalb des Bügels.
 main.daumen.rotation.x=-.21*druckpunkt
 main.glieder[2].ende.rotation.y+=.13*druckpunkt
 if(!freieHand)return
 let los=Math.max(pruefen*.34,(v.umgriff||0)*.71),press=0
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
   const rest=a.side<0?r.initialLeft:r.initial
   // Die Finger lösen sich beim freien Fall bereits vor der Übergabe.
   // Bei einem Teilwechsel bleibt der Griff um den alten Kasten geschlossen.
   const abwurf=r.fast||!rest&&!v.trommel
   if(!['pkm','m60','mg42','lmg','flamer','mg34','m1919','mag58','rpd','gatling'].includes(a.id)){
    const oben=['p90','g11','bren','garand','dp27','lewis'].includes(a.id)
    if(abwurf){
     los=Math.max(los,puls(p,raus-(oben?.055:.036),raus+.002,raus+.071,raus+.143))
     main.thumb.rotation.z-=.23*puls(p,.095,.17,.23,raus)
     off.finger.rotation.y-=(oben?.31:.18)*los
    }else{
     const doppel=!a.neu&&!oben&&a.id!=='bizon'
     los=Math.max(los,(doppel?.26:.85)*puls(p,raus+.025,raus+.076,raus+.094,raus+.154))
     press=.74*puls(p,raus-.137,raus-.059,raus+.042,raus+.109)
    }
   }
   press=Math.max(press,puls(p,ein-.11,ein-.016,ein+.007,ein+.085))
  }else los=Math.max(puls(p,.012,.064,.092,.19),puls(p,.784,.867,.909,1))
 }
 if(view.strike)los=0
 const schub=Math.max(v.druck||0,druckpunkt)
 greifen(off,los,schub,Math.max(press,schub))
 off.daumen.rotation.x=-.31*schub
 off.glieder[0].ende.rotation.y+=.17*schub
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
