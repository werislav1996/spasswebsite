import {teileLimit,brandrand56} from './impact-teile.js'

// Alle Trümmer teilen sich zwei Instanzpuffer. Deckel, Nähte und Öffnung
// folgen derselben Drehung wie das jeweilige Teil in der Simulation.
export function auswurf51(root){
 const T=globalThis.THREE,teil=new T.Object3D(),dekor=new T.Object3D(),farbe=new T.Color()
 const material=new T.MeshLambertMaterial({color:0xffffff})
 function puffer(name,geo,max){
  const darstellung=new T.InstancedMesh(geo,material,max)
  darstellung.name=name
  darstellung.userData.max=max
  darstellung.frustumCulled=false
  darstellung.instanceMatrix.setUsage(T.DynamicDrawUsage)
  darstellung.setColorAt(0,farbe)
  darstellung.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(darstellung)
  return darstellung
 }
 const kisten=puffer('Lose Ausrüstung',new T.BoxGeometry(),6*teileLimit)
 const splitter=puffer('Panzerungssplitter',new T.TetrahedronGeometry(.66),teileLimit)
 function stueck(farbton,b,h,t,x=0,y=0,z=0,mesh=kisten){
  dekor.position.set(x,y,z);dekor.scale.set(b,h,t)
  dekor.updateMatrix()
  dekor.matrix.premultiply(teil.matrix)
  mesh.setMatrixAt(mesh.count,dekor.matrix)
  mesh.setColorAt(mesh.count++,farbe.setHex(farbton))
 }
 function reset(){
  kisten.count=splitter.count=0
  kisten.visible=splitter.visible=false
 }
 function zeigen(s,options={}){
  reset()
  let anzahl=0
  for(const e of s.enemies){
   if(!e.zeug51||options.versteckt51?.has(e))continue
   for(const q of e.zeug51){
    if(anzahl>=teileLimit)break
    const d=(s.p.x-q.x)**2+(s.p.y-q.y)**2+(s.p.z-q.z)**2
    const einfach=options.physik==='einfach'||options.physik!=='voll'&&(options.low||d>15**2)
    if(einfach&&q.art==='splitter'&&d>12**2||d>45**2)continue
    anzahl++
    teil.position.set(q.x,q.y,q.z)
    teil.rotation.set(q.pitch,q.yaw,q.roll,'YXZ')
    teil.updateMatrix()
    const dunkel=q.verkohlt52,glut=q.glutBis52>s.t
    if(q.art==='fetzen'){
     const ton=dunkel?0x2c211b:0x665e46,k=brandrand56(q,s.t)
     stueck(ton,.165-.023*k,.014,.113-.04*k)
     if(!einfach)for(let i=0;i<5;i++){
      const rest=1-k*(i%2?.41:1)
      if(rest<.075)continue
      const rand=glut&&i===Math.floor(k*5)
      stueck(rand?0xdd701e:i%2?0x37312c:ton,.019,.011,(.042+.011*(i%3))*rest,
       (i*.031-.061)*(1-.14*k),.007,.054-.02*k+.014*rest)
     }
    }else if(q.art==='tasche'){
     stueck(dunkel?0x2e231d:0x56513d,.16,.084,.19)
     if(einfach)continue
     const k=brandrand56(q,s.t)
     stueck(dunkel?0x443325:0x71674f,.164,.016,.106-.045*k,0,.046,-.047-.022*k)
     stueck(0x322f27,.036,.013,.131-.064*k,0,.057,-.021-.032*k)
     stueck(glut?0xd87127:dunkel?0x5c4837:0xa19880,.043,.015,.022,0,.063,.015-.064*k)
    }else if(q.art==='magazin'){
     stueck(dunkel?0x242323:0x44494b,.067,.046,.194)
     if(einfach)continue
     stueck(0x181e21,.073,.05,.025,0,0,.09)
     stueck(0x090d0f,.057,.031,.004,0,0,-.098)
     for(const x of [-.018,.018])stueck(glut?0xac542d:dunkel?0x413b35:0x707677,.007,.004,.133,x,.024,-.01)
    }else if(q.art==='platte'){
     stueck(dunkel?0x252423:0x41484d,.205,.041,.215)
     if(einfach)continue
     stueck(glut?0x8a462e:dunkel?0x3b312a:0x565e62,.136,.039,.066,0,0,-.132)
     stueck(0x292d2c,.192,.006,.021,0,.023,.067)
    }else stueck(0xa9acaa,.07,.037,.12,0,0,0,splitter)
   }
  }
  for(const m of [kisten,splitter])if(m.count){
   m.visible=true
   m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
 reset()
 return {zeigen,reset}
}
