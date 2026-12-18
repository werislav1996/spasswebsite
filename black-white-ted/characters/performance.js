const {sin,cos,PI,min,max,abs}=Math
const clamp=t=>min(1,max(0,t))
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const T=window.THREE

// Bei Zustandswechseln wird die letzte gezeichnete Pose einmal eingefroren.
// Die Überblendung endet vor dem ersten Kontakt. Hitstop verbraucht keine Blendzeit.
export function transition(b,a,dt){
  if(!b.bridge){
    const joints=[b.hips,b.body,b.head,...b.limbs.flatMap(l=>[l.leg,l.knee,l.foot,l.arm,l.elbow,l.palm])]
    b.bridge=joints.map(node=>({node,from:new T.Quaternion(),xyz:new T.Vector3()}))
    b.blendAge=1
  }
  const name=a.move?.route||a.move?.name||a.state
  if(b.motionState!==name||(a.t||0)<b.sampleTime){
    b.blendAge=b.motionState===undefined||a.state==='dead'||a.rag?1:0
    b.motionState=name
    b.blendDuration=min(a.active>0?a.active*.63:.12,a.duration>0?a.duration*.48:.12,b.kind==='hero'?.104:.135)
    for(const pose of b.bridge){
      pose.from.copy(pose.node.quaternion)
      pose.xyz.copy(pose.node.position)
    }
  }
  b.sampleTime=a.t||0
  b.blendAge+=dt
}
export function blend(b,a){
  if(a.rag||a.state==='dead'||b.blendAge>=b.blendDuration)return
  const progress=max(b.blendAge,min(b.blendDuration,a.t||0))
  const tail=1-ease(progress/b.blendDuration)
  for(const p of b.bridge){
    p.node.quaternion.slerp(p.from,tail)
    p.node.position.lerp(p.xyz,tail)
  }
}

export function expression(b,a,dt,pose){
  const {strike,prep,walk,win,guard,hurt,breath}=pose
  const yaw=a.yaw||0
  const delta=yaw-(b.oldYaw??yaw)
  if(dt>0){
    b.turn=(b.turn||0)*Math.exp(-dt*9)+Math.sin(delta)*.52
    b.turn=Math.min(.35,Math.max(-.35,b.turn))
    b.oldYaw=yaw
  }
  const lean=b.turn||0
  b.body.rotation.y-=lean*.52
  b.head.rotation.y+=lean*.92
  b.body.rotation.z-=walk*lean*.24
  if(!b.brows)return
  const intent=clamp(strike+prep*.8+(guard?.59:0))
  const glance=cos(b.clock*1.71)*.0023+lean*.012
  for(let i=0;i<2;i++){
    const sign=i?1:-1
    b.brows[i].rotation.z=sign*(intent*.18+.041*breath+(win?.093:0))
    b.brows[i].position.y=.047+(b.id===0?.004:b.id===1?.005:.009)-.007*intent+.008*(hurt?1:0)+sign*.002*breath
    b.irises[i].position.set(glance,-intent*.002,0)
    b.eyes[i].scale.y*=max(.1,1-intent*.18-(hurt?.46:0))
  }
  b.mouth.scale.y=1+intent*.16-(hurt?.24:0)
  b.mouth.rotation.z=win?.054*sin(b.clock*4):-.028*intent
}

// Zusätzliche Bewegungsbahnen für Griffabschlüsse, Luftketten und Spezialabzweige.
export function flourish(b,a,pose){
  const {strike,prep,u}=pose, state=a.state
  const heavy=b.id===0,diana=b.id===1,lara=b.id===2,ted=b.id===3
  const [right,left]=b.limbs
  const phase=a.active>0?clamp(a.t/a.active):0
  if(state==='finisher'){
    const end=a.end??a.duration*.66
    const contact=ease(phase)*(1-ease((a.t-end)/max(.02,a.duration-end)))
    const gather=ease(phase/.51),release=ease((phase-.51)/.49)
    const follow=1-ease((u-.64)/.36)
    const wind=(gather-release)*follow
    const snap=release*follow
    if(heavy){
      // Beide Hände steigen. Die freie Hand hilft am Beginn des Hammerbogens.
      left.arm.rotation.x=mix(left.arm.rotation.x,-2.19,wind)
      left.arm.rotation.y-=.56*wind
      left.elbow.rotation.x=mix(left.elbow.rotation.x,-.62,wind)
      left.arm.rotation.z-=.463*wind
      b.body.rotation.x-=.093*wind
      b.head.rotation.x+=.2*wind
    }else if(diana){
      b.body.rotation.y+=.55*wind-.36*snap
      b.hips.rotation.y+=.22*snap
      for(const {a:side,arm,elbow,palm,tool} of b.limbs){
        arm.rotation.set(-1.24-.44*wind+side*.16*snap,side*(1.28*wind-.86*snap),side*(.61*wind+.085),'YZX')
        elbow.rotation.x=-.52*wind-.128
        palm.rotation.x=-.184*wind
        if(tool)tool.rotation.set(2.45+side*.28*snap,side*.19,-side*(.31*wind-.58*snap))
      }
    }else if(lara){
      const spin=ease(phase)
      b.hips.rotation.y=2*PI*spin-.47*wind
      b.body.rotation.z=.63*wind-.61*snap
      b.body.rotation.x=-.337*snap
      right.leg.rotation.set(-1.46*contact,.22*snap,-.463*wind)
      right.knee.rotation.x=1.79*wind+.08
      right.foot.rotation.x=.97*snap
      left.leg.rotation.x=-.39*wind-.53*snap
      left.knee.rotation.x=1.74*contact
      for(const {a:side,arm,elbow} of b.limbs){
        arm.rotation.z=side*(.46+1.12*contact)
        arm.rotation.x=-.28+side*.91*wind
        elbow.rotation.x=-.22
      }
    }else if(ted){
      b.body.rotation.y*=.27
      b.body.rotation.x=.058+.277*snap
      for(const {a:side,arm,elbow,claws,palm} of b.limbs){
        arm.rotation.set(-1.27*contact,side*(.92*wind-.4*snap),side*.276,'YZX')
        elbow.rotation.x=-.48-.44*wind+.221*snap
        palm.rotation.y=-side*.37*snap
        claws.forEach((p,j)=>p.rotation.x=(j?1:-1)*(.17-.93*wind+.53*snap))
      }
    }
  }
  if(state==='launch'){
    b.hips.position.y+=-.133*prep+.11*strike
    b.body.rotation.x+=.301*prep-.44*strike
    b.head.rotation.x-=.325*strike
    right.arm.rotation.x=-.23-2.047*strike
    right.elbow.rotation.x=-.67-1.04*prep
    left.arm.rotation.x+=.57*strike
    left.leg.rotation.x-=.729*strike
    left.knee.rotation.x+=.561*strike
    if(right.tool)right.tool.rotation.x=1.846
  }
  if(state==='air'){
    // Die Kontaktzahl ändert sich im Trefferfenster. Erst die nächste Aktion wechselt das Bein.
    if(!b.airTime||a.t<b.airTime)b.airSide=((a.aerial||0)%2)
    b.airTime=a.t
    const lead=b.limbs[b.airSide],trail=b.limbs[1-b.airSide]
    if(!lead)return
    b.body.rotation.z-=lead.a*.425*strike
    b.hips.rotation.y+=lead.a*.471*strike
    lead.leg.rotation.x=-.55-1.24*strike
    lead.knee.rotation.x=1.33-1.203*strike
    trail.knee.rotation.x=1.22+.43*strike
    lead.arm.rotation.z+=lead.a*strike*.62
  }else b.airTime=null
  if(state==='plunge'){
    b.body.rotation.x+=.311*prep
    for(const {a:side,leg,knee,foot,arm} of b.limbs){
      leg.rotation.set(-1.17*prep-.198*strike,0,side*.14)
      knee.rotation.x=2.01*prep+.091
      foot.rotation.x=.29*strike
      arm.rotation.z+=side*.84*prep
    }
  }
  if(state!=='special')return
  if(a.specialBranch==='power'){
    b.body.rotation.x+=.193*strike
    b.hips.position.y-=.082*prep
    for(const {a:side,arm} of b.limbs)arm.rotation.z+=side*.4*prep
  }else if(a.specialBranch==='rush'){
    const hand=(a.pulse||0)%2
    b.body.rotation.y=sin(u*PI*6)*.32
    for(let i=0;i<2;i++){
      const {arm,elbow}=b.limbs[i]
      const reach=hand===i?strike:1-strike
      arm.rotation.x=mix(-.42,-1.47,reach)
      elbow.rotation.x=mix(-1.639,-.119,reach)
    }
  }else if(a.specialBranch==='sky'){
    b.hips.rotation.x=-2*PI*ease(u)
    b.hips.position.y+=.14*sin(u*PI)
    for(const {leg,knee} of b.limbs){
      leg.rotation.x-=.88*sin(PI*u)
      knee.rotation.x=.18+1.42*sin(PI*u)
    }
  }
}
