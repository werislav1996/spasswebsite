// Die Simulation ist WebGL-unabhängig. Die 15 Weltpunkte werden hier in die
// nicht einheitlich skalierte Bindepose zurückgebracht.
const T=window.THREE
const vec=()=>new T.Vector3(),quat=()=>new T.Quaternion()
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0)
const delta=vec(),right=vec(),vertical=vec(),front=vec(),basis=new T.Matrix4()
const torso=quat(),inverse=quat(),segment=quat(),rest=quat(),joint=quat()

function track(bone,axis,from,to,parent,amount){
  delta.subVectors(to,from).normalize()
  inverse.copy(parent).invert()
  delta.applyQuaternion(inverse)
  joint.setFromUnitVectors(axis,delta)
  bone.quaternion.slerp(joint,amount)
  return segment.multiplyQuaternions(parent,joint)
}

export function physicalPose(b,a){
  if(!a.rag&&!(a.state==='rise'&&b.lastRag)){
    b.lastRag=null
    return
  }
  if(a.rag)b.lastRag=a.rag
  const rag=b.lastRag, pts=b.localPoints??=rag.points.map(vec)
  const blend=a.rag?Math.min(1,rag.age*18):1-Math.min(1,a.t/a.duration)
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
  for(let i=0;i<pts.length;i++){
    const p=rag.points[i],x=p.x-a.x,z=p.z-a.z
    pts[i].set((c*x-s*z)/b.width,(p.y-a.y)/b.height,(c*z+s*x)/b.height)
  }
  b.hips.position.lerp(pts[0],blend)
  // Ein rechter Winkel statt einer starren Euler-Lage lässt den Rumpf frei rollen.
  vertical.subVectors(pts[1],pts[0]).normalize()
  right.subVectors(pts[6],pts[3]).normalize()
  front.crossVectors(right,vertical)
  if(front.lengthSq()<1e-8)return
  front.normalize()
  right.crossVectors(vertical,front).normalize()
  torso.setFromRotationMatrix(basis.makeBasis(right,vertical,front))
  b.hips.quaternion.slerp(torso,blend)
  b.body.quaternion.slerp(rest,blend)
  track(b.head,up,pts[1],pts[2],torso,blend)
  for(const limb of b.limbs){
    const shoulder=limb.a<0?3:6,hip=shoulder+6
    const upper=track(limb.arm,down,pts[shoulder],pts[shoulder+1],torso,blend)
    track(limb.elbow,down,pts[shoulder+1],pts[shoulder+2],upper,blend)
    const thigh=track(limb.leg,down,pts[hip],pts[hip+1],torso,blend)
    track(limb.knee,down,pts[hip+1],pts[hip+2],thigh,blend)
    limb.palm.quaternion.slerp(rest,blend)
    limb.foot.quaternion.slerp(rest,blend)
  }
}
