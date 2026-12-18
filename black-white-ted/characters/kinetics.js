// Winkel in der lokalen Bindepose. +Z ist vorn. Das Vorzeichen der Seite
// entspricht der seitlichen Weltachse (cos(yaw), 0, -sin(yaw)).
const T=window.THREE
const {max,min,acos,hypot,atan2,sin,PI}=Math
export const clamp=x=>min(1,max(0,x))
export const mix=(a,b,t)=>a+(b-a)*t
export function ramp(x,a=0,b=1){
  const k=clamp((x-a)/max(.0001,b-a))
  return k*k*(3-2*k)
}
export const arc=x=>sin(PI*clamp(x))

// Alle Zeitpunkte stammen aus der Kampfsimulation. Mehrere Kontakte erlauben
// ein zweites Ausholen, auch wenn sich der Zustand dabei nicht ändert.
export function timing(a){
  const waiting=a.state==='windup',duration=a.duration>0&&Number.isFinite(a.duration)?a.duration:.8
  const t=a.t||0,active=a.active>0?a.active:duration*.36
  const end=a.end>active?a.end:active+.09
  const u=clamp(t/duration),before=waiting?u:clamp(t/active)
  const after=waiting?0:clamp((t-end)/max(.01,duration-end))
  const pass=waiting?0:clamp((t-active)/max(.01,end-active))
  const punch=waiting?0:ramp(before,.51,1)*(1-ramp(after,.02,.93))
  const ready=waiting?ramp(u,0,.77):a.state==='attack'?1-ramp(before):ramp(before,0,.49)*(1-ramp(before,.49,1))
  const settle=ramp(after)
  const beats=a.plan?.beats
  const second=beats?.length>1?beats[1]:active+(end-active)*.72
  const split=waiting?0:clamp((t-active)/max(.025,second-active))
  return {u,t,active,end,before,after,pass,punch,ready,settle,split,waiting,side:a.plan?.side<0?-1:1}
}

export function arm(l,w,upper,flex,turn=0,spread=0,wrist=0){
  const r=l.arm.rotation
  r.set(mix(r.x,upper,w),mix(r.y,turn,w),mix(r.z,spread,w),'YZX')
  l.elbow.rotation.x=mix(l.elbow.rotation.x,flex,w)
  l.palm.rotation.x=mix(l.palm.rotation.x,wrist,w)
}
export function leg(l,w,upper,bend,spread=0,turn=0,ankle=-upper-bend){
  const r=l.leg.rotation
  r.set(mix(r.x,upper,w),mix(r.y,turn,w),mix(r.z,spread,w),'YXZ')
  l.knee.rotation.x=mix(l.knee.rotation.x,bend,w)
  l.foot.rotation.x=mix(l.foot.rotation.x,ankle,w)
  l.foot.rotation.z=mix(l.foot.rotation.z,-spread,w)
}
// Knie neu lösen, wenn sich das Becken bei einem Stoss oder einer Landung senkt.
export function brace(b,w,y,step=.135,spread=.073){
  if(!w||b.cart||b.kind==='enemy'&&b.id===11)return
  b.hips.position.y=mix(b.hips.position.y,y,w)
  const h=max(.035,y-.147)
  const half=acos(clamp(hypot(h,step,spread)/.744))
  for(const l of b.limbs){
    const pitch=-atan2(step*l.a,h)
    leg(l,w,pitch-half,2*half,l.a*atan2(spread,h))
  }
}

const shaft=new T.Vector3(),up=new T.Vector3(0,1,0)
const parent=new T.Quaternion(),goal=new T.Quaternion()
// Der lokale Schaft liegt auf +Y. Zuerst die gewünschte Richtung im Körperraum
// festlegen, dann die Drehung der vollständigen Handkette herausrechnen.
export function aim(b,l,w,x,y,z){
  if(!l.tool||w<=0)return
  parent.copy(b.hips.quaternion).multiply(b.body.quaternion)
    .multiply(l.arm.quaternion).multiply(l.elbow.quaternion).multiply(l.palm.quaternion)
  shaft.set(x,y,z).normalize().applyQuaternion(parent.invert())
  goal.setFromUnitVectors(up,shaft)
  l.tool.quaternion.slerp(goal,clamp(w))
}

const front=new T.Vector3(0,0,1)
export function mounted(b,l,w,x,y,z,shield=false){
  const node=shield?b.shield:l.palm
  if(!node||w<=0)return
  parent.copy(b.hips.quaternion).multiply(b.body.quaternion).multiply(l.arm.quaternion).multiply(l.elbow.quaternion)
  if(shield)parent.multiply(l.palm.quaternion)
  shaft.set(x,y,z).normalize().applyQuaternion(parent.invert())
  goal.setFromUnitVectors(shield?front:up,shaft)
  node.quaternion.slerp(goal,clamp(w))
}

export function response(b,a){
  if(a.rag||a.state==='dead'||a.state==='fall'||a.state==='thrown'||a.state==='held')return
  const [r,l]=b.limbs
  if(a.state==='stun'){
    const u=clamp((a.t||0)/Math.max(.001,a.duration))
    const weak=ramp(u,0,.13)*(1-ramp(u,.71,1))
    brace(b,weak,.562,.107,.115)
    b.body.rotation.x+=.66*weak
    b.body.rotation.z+=.19*sin(PI*u*3)*weak
    b.head.rotation.x+=.47*weak
    for(const limb of b.limbs)arm(limb,weak,.487,-.184,0,limb.a*.29)
  }
  // Beim Abprall bewegt sich auch die Waffe des Angreifers zurück.
  if(a.rebound>0){
    const recoil=clamp(a.rebound/.14)
    const hand=a.move?.name==='link'&&a.weapon<0?l:r
    hand.elbow.rotation.x-=.96*recoil
    hand.palm.rotation.x-=.42*recoil
    hand.arm.rotation.z+=hand.a*.465*recoil
    b.body.rotation.y+=hand.a*.27*recoil
  }
  if(!a.reaction||!(a.flash>0))return
  const {yaw,heavy,blocked}=a.reaction
  const angle=(yaw||0)-(a.yaw||0)
  const push=ramp(a.flash,0,.128)*(heavy?1:.62)
  const side=sin(angle)*push,front=Math.cos(angle)*push
  if(blocked){
    const plate=b.shield
    if(plate){plate.rotation.x-=.22*push;plate.rotation.y+=.23*side}
    for(const hand of b.limbs)hand.elbow.rotation.x-=.47*push
    b.body.rotation.x+=.115*front
    b.head.rotation.x-=.19*front
    return
  }
  b.body.rotation.z-=.43*side
  b.body.rotation.y+=.92*side
  b.body.rotation.x+=.38*front
  b.head.rotation.z-=.39*side
  b.head.rotation.x+=.27*front
  b.head.rotation.y-=.41*side
  const hand=side<0?r:l
  hand.arm.rotation.z+=hand.a*push*.43
  hand.elbow.rotation.x+=.29*push
}
