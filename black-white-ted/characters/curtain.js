// Acht Abgänge der Studiomaschinen. Gelöste Teile bleiben im selben SkinnedMesh.
// Die Knochen wechseln vom alten Gelenk zur lokalen Wurzel und folgen einer Flugbahn.
const T=window.THREE
const {cos,sin,PI,max,min,abs,sqrt}=Math
const smooth=(t,a=0,b=1)=>{const v=min(1,max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
const matrix=new T.Matrix4()
function shake(t,count){return sin(t*PI*count)*(1-smooth(t,.27,.94))}

function inspector(b,t){
  const [left,right]=b.limbs
  // Letzter Stempelversuch. Der Arm klemmt und der Wagen kippt.
  const press=smooth(t,.18,.315),fall=smooth(t,.33,.86)
  left.arm.rotation.x=-2.74*smooth(t,0,.18)+2.63*press
  left.elbow.rotation.x=-.46+.41*press
  right.arm.rotation.z+=.94*sin(PI*t)
  b.body.rotation.x=-.33*sin(t*PI*3)+fall*1.08
  b.hips.rotation.z=-.37*fall
  b.hips.position.y=.88-.18*fall
  b.head.rotation.y=shake(t,16)*.64
  for(const wheel of b.wheels)wheel.rotation.x=t*19
}
function scrapper(b,t){
  const loose=smooth(t,.27,.7)
  b.body.rotation.y=shake(t,10)*.68
  b.head.rotation.z=shake(t,19)*.52
  b.body.rotation.z=loose*1.35
  b.hips.position.y=.87-.62*loose
  for(const {arm,a,knee,leg} of b.limbs){
    arm.rotation.z=a*(.62+smooth(t,0,.3)*1.64)+.31*shake(t,13)
    knee.rotation.x=2*loose
    leg.rotation.x=-1.09*loose
  }
}
function traffic(b,t){
  // Das Fahrwerk blockiert erst links, dann rechts.
  const turn=smooth(t,.06,.68),sink=smooth(t,.33,.71)
  b.hips.rotation.y=turn*2*PI
  b.hips.rotation.z=sin(t*PI*4)*.27*(1-sink)
  b.hips.position.y=.884+.301*abs(shake(t,7))-.19*sink
  b.body.rotation.x=.77*sink
  for(const wheel of b.wheels)wheel.rotation.x=-t*40
}
function retail(b,t){
  const crank=smooth(t,.09,.56),bow=smooth(t,.46,.9)
  b.body.rotation.x=bow*1.28
  b.head.rotation.z=.29*shake(t,10)+.44*bow
  b.hips.position.y=.87-.32*bow
  b.receipt.scale.y=.32+crank*2.2
  b.receipt.rotation.x=.38+shake(t,16)*.24
  for(const {arm,a,elbow,leg,knee} of b.limbs){
    arm.rotation.x=-1.147-a*.8*shake(t,11)
    elbow.rotation.x=-.73-.5*cos(t*PI*9)*a
    leg.rotation.x=-.88*bow;knee.rotation.x=1.74*bow
  }
}
function clown(b,t){
  const flat=smooth(t,.65,.96)
  b.hips.position.y=.85+.62*abs(shake(t,4))-.54*flat
  b.hips.rotation.z=shake(t,6)*.57
  b.head.rotation.z=shake(t,9)*.89
  b.body.rotation.y=smooth(t,.18,.71)*2*PI
  b.body.rotation.x=.77*flat
  for(const {arm,a,leg,knee} of b.limbs){
    arm.rotation.z=a*(1.4+shake(t,7)*1.12)
    leg.rotation.x=-1.11*flat;knee.rotation.x=2.1*flat
  }
}
function prison(b,t){
  // Salut, dann ein ruckweises Einknicken wie ein ausfallendes Schütz.
  const one=smooth(t,.31,.4),two=smooth(t,.58,.66),three=smooth(t,.75,.93)
  b.limbs[0].arm.rotation.x=-1.28*smooth(t,0,.17)
  b.limbs[0].elbow.rotation.x=-1.63*smooth(t,0,.17)+1.32*two
  b.limbs[1].arm.rotation.z=1.36*one-.98*two
  b.head.rotation.y=shake(t,5)*.713
  b.hips.position.y=.87-.22*one-.14*two-.21*three
  b.body.rotation.x=.17*one+.38*two+.78*three
  for(const {leg,knee} of b.limbs){leg.rotation.x=-.62*one-.52*two;knee.rotation.x=-leg.rotation.x*2}
}
function opener(b,t){
  const squash=smooth(t,.32,.96)
  b.head.rotation.y=t*PI*8
  b.body.rotation.y=-t*PI*4
  b.body.scale.y=1-.66*squash
  b.body.scale.x=1+.19*squash
  b.hips.position.y=.87-.45*squash
  for(const {arm,a,leg,knee} of b.limbs){
    arm.rotation.z=a*(.43+smooth(t,0,.42)*1.16)
    leg.rotation.x=-1.14*squash;knee.rotation.x=2.05*squash
  }
}
function board(b,t){
  const drop=smooth(t,.56,.95),rise=smooth(t,.02,.31)
  b.body.rotation.z=.28*shake(t,13)
  b.head.rotation.y=shake(t,7)*.63
  b.hips.position.y=.86+rise*.214-drop*.75
  b.body.rotation.x=.93*drop
  b.head.scale.y=1-.937*smooth(t,.48,.81)
  b.head.scale.x=1-.981*smooth(t,.802,.946)
  for(const {arm,a,leg,knee} of b.limbs){
    arm.rotation.z=a*(.44+1.94*rise-1.82*drop)
    leg.rotation.x=-.994*drop;knee.rotation.x=1.91*drop
  }
}
const exits=[inspector,scrapper,traffic,retail,clown,prison,opener,board]

function schedule(b){
  const parts=[]
  const send=(node,start,vx,vy,vz,radius=.15)=>{
    if(node)parts.push({node,start,vx,vy,vz,radius,parent:node.parent,rest:node.position.clone(),scale:node.scale.clone()})
  }
  const [left,right]=b.limbs
  if(b.kind==='enemy'){
    const sign=b.id%2?1:-1
    if(b.id===11){
      b.rotors.forEach((m,i)=>send(m,.05+i*.08,i?3.8:-3.8,5.5,-1.32))
      send(b.head,.22,.62,2.9,1.48,.257)
    }else{
      send(b.shield||left.palm,.041,sign*3.7,3.2,1.72,b.shield?.34:.13)
      send(right.elbow,.185,-sign*3.1,4.3,-1.63,.24)
      if([0,2,4,6,9,12,15].includes(b.id))send(b.head,.27,sign*1.93,4.21,-.84,.23)
      if(b.id===7)for(let j=0;j<b.wheels.length;j+=2)send(b.wheels[j],.12+j*.026,(j-2)*2,3.1,1.37)
    }
  }else switch(b.id){
    case 0:
      send(b.cap,.216,-2.57,4.8,-.88,.17)
      send(left.palm,.324,3.18,2.12,1.77,.29)
      send(b.wheels[0],.494,-2.34,3.44,1.93,.213)
      break
    case 1:
      b.pipes.forEach((m,i)=>send(m,.113+i*.076,(i-1)*3.17,4.9+i*.54,-1.8-i*.41))
      send(b.rotors[0],.31,3.44,4.23,1.4,.22)
      send(left.palm,.473,-2.88,2.19,.87,.23)
      break
    case 2:
      b.wheels.forEach((m,i)=>send(m,.21+.089*i,i<2?-3.14:3.14,3+i*.36,i%2?2.38:-2.38,.236))
      send(b.beacon,.538,1.62,5.28,-1.31)
      break
    case 3:
      send(right.palm,.179,3.47,4.39,1.69,.221)
      send(left.palm,.378,-2.71,4.61,-1.34,.21)
      send(b.receipt,.543,2.41,5.35,2.08,.37)
      break
    case 4:
      send(b.nose,.152,1.83,4.67,3.34,.095)
      b.bells.forEach((bell,i)=>send(bell,.28+i*.092,i?2.21:-2.21,4.29,-1.62))
      send(left.palm,.44,-3.67,4.6,1.52,.22)
      send(right.palm,.518,3.79,3.87,1.29,.22)
      break
    case 5:
      b.cameras.forEach((m,i)=>send(m,.16+i*.119,i?2.84:-2.97,4.32,-1.79,.21))
      send(left.palm,.45,-2.27,4.73,2.49,.32)
      send(right.palm,.587,3.41,3.43,1.42,.26)
      break
    case 6:
      send(b.lid,.116,1.4,5.93,-.84)
      b.rotors.forEach((m,i)=>send(m,.279+i*.107,i?3.51:-3.51,2.53,1.44,.233))
      send(b.head,.453,-2.73,5.11,1.46,.206)
      break
    case 7:
      b.broadcast.forEach((m,i)=>send(m,.094+i*.085,i<2?-2.47:2.47,4.33+i*.24,i%2?2.57:-2.57,.181))
      send(left.palm,.464,-3.2,3.61,1.78,.206)
      send(right.palm,.511,3.2,3.77,1.61,.206)
      break
  }
  return parts
}

function separate(piece,mesh,a){
  const {node}=piece
  matrix.identity()
  for(let p=node;p&&p!==mesh;p=p.parent){
    p.updateMatrix()
    matrix.premultiply(p.matrix)
  }
  piece.initial=new T.Vector3()
  piece.orientation=new T.Quaternion()
  piece.size=new T.Vector3()
  matrix.decompose(piece.initial,piece.orientation,piece.size)
  piece.origin=[a.x||0,a.y||0,a.z||0]
  mesh.add(node)
  node.userData.separated=true
}

function fly(piece,mesh,a,time){
  if(!piece.initial)separate(piece,mesh,a)
  const {node,initial,vx,vy,vz,radius}=piece
  const [x,y,z]=piece.origin,angle=a.yaw||0,c=cos(angle),s=sin(angle)
  const dx=x-(a.x||0),dz=z-(a.z||0)
  const gravity=15.8,drop=initial.y+(y-(a.y||0))/mesh.scale.y-radius
  const touchdown=(vy+sqrt(max(0,vy*vy+2*gravity*drop)))/gravity
  const reboundTime=max(0,time-touchdown)
  const spinTime=min(time,touchdown)+min(.33,reboundTime)*.43
  const rolling=min(time,touchdown)+.415*(1-Math.exp(-reboundTime*2.34))
  const arc=time<touchdown?drop+vy*time-.5*gravity*time*time:
    max(0,(gravity*touchdown-vy)*.255*reboundTime-.5*gravity*reboundTime*reboundTime)
  node.position.set(initial.x+vx*rolling+(dx*c-dz*s)/mesh.scale.x,radius+arc,
    initial.z+vz*rolling+(dx*s+dz*c)/mesh.scale.z)
  node.quaternion.copy(piece.orientation)
  node.rotateX(spinTime*(7+vz))
  node.rotateZ(spinTime*(vx>0?-9:9))
  node.scale.copy(piece.size).multiplyScalar(1-.999*smooth(reboundTime,.23,.79))
}

export function resetExit(b){
  if(!b.exitParts)return
  for(const {parent,node,rest,scale} of b.exitParts){
    if(!node.userData.separated)continue
    parent.add(node)
    node.position.copy(rest)
    node.quaternion.identity()
    node.scale.copy(scale)
    delete node.userData.separated
  }
  b.exitParts=null
  b.body.scale.setScalar(1)
  b.head.scale.setScalar(1)
}

export function curtain(b,mesh,a){
  if(b.kind==='hero')return
  const duration=a.duration>0&&Number.isFinite(a.duration)?a.duration:b.kind==='boss'?2.35:.67
  const t=min(1,(a.t||0)/duration)
  b.exitParts??=schedule(b)
  if(b.kind==='boss')exits[b.id](b,t)
  for(const piece of b.exitParts){
    if(t>=piece.start)fly(piece,mesh,a,(t-piece.start)*duration)
  }
}
