// Kurze Stützkorrektur im Modellraum. Die Trefferentscheidung bleibt bei combat.
// Die Geometrie einer Fundwaffe ist entlang +Y des Griffs modelliert.
const T=window.THREE
const v=()=>new T.Vector3()
const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
const origin=v(),tip=v(),wanted=v(),dir=v(),elbow=v(),axis=v(),normal=v()
const old=v(),tangent=v(),end=v(),start=v(),diff=v()
const inverse=new T.Matrix4(),delta=new T.Quaternion(),q=new T.Quaternion()
const {sqrt,min,max,abs,ceil}=Math
const clamp=(x,l,r)=>max(l,min(r,x))

// Vom alten Ellbogen aus die Beugeebene bestimmen und zum korrigierten Ziel
// zwei unveränderte Segmentlängen lösen. Die lokale Handdrehung bleibt erhalten.
function fold(l,target){
  const arm=l.arm,forearm=l.elbow
  inverse.copy(arm.parent.matrixWorld).invert()
  end.copy(target).applyMatrix4(inverse).sub(arm.position)
  const a=forearm.position.length(),b=l.palm.position.length()
  const d=clamp(end.length(),abs(a-b)+.062,a+b-.004)
  if(end.lengthSq()<1e-8)return
  dir.copy(end).normalize()
  old.copy(down).applyQuaternion(arm.quaternion)
  tangent.copy(old).addScaledVector(dir,-dir.dot(old))
  if(tangent.lengthSq()<.0004){
    tangent.set(l.a*.6,0,-1)
    tangent.addScaledVector(dir,-dir.dot(tangent))
  }
  const c=clamp((d*d+a*a-b*b)/(2*d*a),-1,1)
  elbow.copy(dir).multiplyScalar(c).addScaledVector(tangent.normalize(),sqrt(1-c*c))
  arm.quaternion.premultiply(delta.setFromUnitVectors(old,elbow))
  axis.copy(dir).multiplyScalar(d).addScaledVector(elbow,-a).normalize()
  axis.applyQuaternion(q.copy(arm.quaternion).invert())
  old.copy(down).applyQuaternion(forearm.quaternion)
  forearm.quaternion.premultiply(delta.setFromUnitVectors(old,axis))
  l.palm.updateWorldMatrix(true,false)
}

// Ziel im Raum der Spielfigur (in Metern), vor der Rückführung an eine Wand.
export function gripAt(b,l,x,y,z,amount){
  const root=b.hips.parent.parent
  l.palm.updateWorldMatrix(true,false)
  wanted.set(x,y,z).applyMatrix4(root.matrixWorld)
  if(amount<1)wanted.lerp(start.setFromMatrixPosition(l.palm.matrixWorld),1-amount)
  fold(l,wanted)
}

// Die erste berührte Stelle entscheidet. Bei einem frontalen Anschlag wird
// der Schaft an die Oberfläche gekippt, ohne Griff oder Waffe zu verkürzen.
function guide(tool,floor,a,l){
  const {length,radius}=tool.userData.contact
  const count=min(10,max(2,ceil(length*tool.scale.y/.214)))
  for(let attempt=0;attempt<5;attempt++){
    tool.updateWorldMatrix(true,false)
    origin.setFromMatrixPosition(tool.matrixWorld)
    let touched=false
    for(let i=attempt===4?count:1;i<=count;i++){
      tip.set(0,length*i/count,0).applyMatrix4(tool.matrixWorld)
      wanted.copy(tip)
      const r=i===count?radius:.056
      if(!floor.pointContact(wanted,r,a))continue
      diff.subVectors(wanted,tip)
      const depth=diff.length()
      if(depth<.00005)continue
      normal.copy(diff).multiplyScalar(1/depth)
      dir.subVectors(tip,origin)
      const size=dir.length()
      if(size<.001)return
      dir.multiplyScalar(1/size)
      const dot=dir.dot(normal)
      tangent.copy(dir).addScaledVector(normal,-dot)
      if(tangent.lengthSq()<.0064){
        tangent.set(l.a*.22,1,-.21)
        tangent.addScaledVector(normal,-normal.dot(tangent))
      }
      const slope=clamp(dot+(depth+.002)/size,-1,.99)
      axis.copy(tangent).normalize().multiplyScalar(sqrt(1-slope*slope)).addScaledVector(normal,slope)
      inverse.copy(tool.parent.matrixWorld).invert()
      axis.transformDirection(inverse)
      old.copy(up).applyQuaternion(tool.quaternion)
      tool.quaternion.premultiply(delta.setFromUnitVectors(old,axis))
      touched=true
      break
    }
    if(!touched)break
  }
}
export function touchStage(b,a,floor){
  if(!floor?.pointContact||a.rag||a.caught||a.machine?.left>0||
     ['dead','fall','held','thrown','loss','rise'].includes(a.state))return
  if(b.kind!=='hero'&&a.state!=='windup'&&a.state!=='attack')return
  if(b.kind==='enemy'&&b.id===11)return
  for(const l of b.limbs){
    const hand=l.palm
    hand.updateWorldMatrix(true,false)
    start.setFromMatrixPosition(hand.matrixWorld)
    wanted.copy(start)
    if(floor.pointContact(wanted,b.kind==='boss'?.18:.098,a))fold(l,wanted)
    if(l.tool?.visible&&l.tool.userData.contact)guide(l.tool,floor,a,l)
  }
}
export function probe(tool){
  const mesh=tool.children[0],geo=mesh.geometry
  if(!geo.boundingBox)geo.computeBoundingBox()
  const {min:lo,max:hi}=geo.boundingBox
  const radius=clamp(max(hi.x-lo.x,hi.z-lo.z)*.34,.052,.265)
  tool.userData.contact={length:max(.13,hi.y-radius*.72),radius}
}
