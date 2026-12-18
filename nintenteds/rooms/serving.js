// Gefässe kippen um die Öffnung. Jede Portion folgt nach dem Austritt einer
// Fallparabel. Das Füllniveau im Napf selbst kommt aus dem Spielstand.
const colors=[0xcb604c,0xc68b36,0x4d9696,0x9a5772,0x448473,0x7b7aaa,0x4695ad]
const food=[0xc77950,0xd89d64,0xe4ad83,0x994123,0x94542a,0x755032,0x7cd6dd]
const trim=0xffe8bd,silver=0xd2cebf
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))

function vessel(a,root,i){
  const {group,tube,round,flat,ring,oval,merge,tex}=a
  const pivot=group(root), body=group(pivot), lid=group(pivot)
  const c=colors[i]
  if(i<4){
    const r=[.119,.125,.131,.115][i],h=[.182,.166,.165,.193][i]
    tube(body,c,0,-h/2,0,r,h,r*.986,40)
    for(const y of [-h,0])ring(body,silver,0,y,0,r,.009)
    tube(body,food[i],0,.002,0,r-.009,.006,r-.009,40)
    flat(body,tex.label(i),0,-h/2,r+.001,.173,h-.022)
    lid.position.x=r
    tube(lid,silver,-r,.011,0,r,.01,r,36)
    ring(lid,0xacaa9d,-r,.015,0,r-.018,.004)
    ring(lid,trim,-r-.035,.022,0,.026,.007)
    oval(lid,0x9a8c74,-r,.017,0,.019,.016,.019)
  }else if(i<6){
    const h=i===4?.332:.234,w=i===4?.27:.207
    round(body,c,0,-h*.5,0,w,h,.121,.038)
    round(body,trim,0,-h,0,w,.029,.111,.013)
    flat(body,tex.label(i),0,-h*.536,.062,w*.948,h*.686)
    round(lid,c,0,.012,0,w,.039,.098,.011)
    round(lid,trim,0,.016,.047,w,.008,.013,.002)
  }else{
    tube(body,0x75b9cd,0,-.216,0,.11,.237,.106,28)
    tube(body,0x98cad8,0,-.079,0,.05,.086,.11,28)
    tube(body,0xc3e6de,0,-.025,0,.043,.068,.043,28)
    ring(body,trim,0,.005,0,.043,.008)
    flat(body,tex.label(i),0,-.224,.112,.139,.141)
    tube(lid,0x436986,0,.012,0,.054,.058)
    ring(lid,trim,0,.026,0,.053,.004)
  }
  merge(body);merge(lid)
  return {pivot,lid}
}
export function serving(a,parent){
  const T=globalThis.THREE, root=a.group(parent), containers=[]
  const bit=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshLambertMaterial(),36)
  bit.frustumCulled=false
  root.visible=false
  root.add(bit)
  const seed=new T.Object3D(),tint=new T.Color()
  let current=-1
  function update(fill,spots){
    root.visible=!!fill&&fill.time<=1.4
    if(!root.visible)return
    const {index:i,time:t,key}=fill
    const target=spots[key]
    root.position.set(target.x,0,target.z+.42)
    if(current!==i){
      if(current>=0)containers[current].pivot.visible=false
      containers[i]??=vessel(a,root,i)
      containers[i].pivot.visible=true
      current=i
    }
    const {pivot,lid}=containers[i]
    const enter=ease(t/.143),open=ease((t-.064)/.232),leave=ease((t-1.174)/.226)
    const tilt=ease((t-.172)/.302)*(1-ease((t-.993)/.231))
    const large=i===4||i===6
    pivot.position.set(.174-.111*tilt+.12*leave,(large?.613:.551)-.154*tilt+.07*(1-enter)+.15*leave,0)
    pivot.scale.setScalar(Math.max(.001,Math.min(enter,1-leave)))
    pivot.rotation.z=tilt*2.03+.055*Math.sin(t*12)*tilt
    if(i<4){
      lid.rotation.z=-open*2.29
      lid.scale.setScalar(1-ease((t-.386)/.208))
      lid.position.y=.184*ease((t-.306)/.302)
    }else{
      lid.position.set(.156*open,.095*open,0)
      lid.rotation.z=-.53*open
      lid.scale.setScalar(1-open)
    }
    const drops=i===5?6:i===6?36:i===4?24:15
    const r=i===6?.012:i===4?.018:i===5?.028:i===1?.041:.033
    let count=0
    for(let j=0;j<drops;j++){
      const u=(t-.348-j*.664/drops)/.245
      if(u<0||u>1)continue
      const side=Math.sin(j*6.21+1.57)
      const spread=i===6?.012:.11
      seed.position.set(.051-u*(.043+Math.sin(j*2.41)*spread),(.379+(large?.063:0))-(large?.318:.25)*u*u,Math.cos(j*1.761)*spread*u)
      const size=r*(.935+.11*side)
      seed.scale.set(size,i===6?size*2.78:i===4?size*.7:size,size)
      seed.rotation.set(i===6?0:u*5.6,0,i===6?.114:u*3.5)
      seed.updateMatrix()
      bit.setMatrixAt(count,seed.matrix)
      bit.setColorAt(count,tint.set(food[i]).multiplyScalar(.86+.101*(j%3)))
      count++
    }
    bit.count=count
    bit.instanceMatrix.needsUpdate=true
    if(bit.instanceColor)bit.instanceColor.needsUpdate=true
  }
  return {update,dispose(){bit.dispose();bit.geometry.dispose();bit.material.dispose()}}
}
