// Die gebauten Instanzen im Weltmass prüfen, einschliesslich Drehung des Laubs.
import assert from 'node:assert/strict'
import './swiss-three.mjs'

const ctx=new Proxy({measureText:()=>({width:42})},{get:(o,p)=>o[p]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {newGame}=await import('../mission.js')
const {karte,untergrund}=await import('../swiss-karte.js')
const {stand,move,wall,clear}=await import('../space.js')
const {buildSwiss}=await import('../swiss-welt.js')
const T=globalThis.THREE,s=newGame(false,'swiss12'),m=karte(s.op)
const staemme=m.solids.filter(b=>b.id==='Promenadenbaum')
assert.deepEqual(staemme.map(b=>b.x),[-210,-203,-195,-187])
function aufbau(){
 const scene=new T.Scene(),kamera=new T.PerspectiveCamera(76,16/9,.04,500)
 const welt=buildSwiss(scene,m,{},kamera),sichtbar=[],teile=[]
 Object.assign(s.p,{x:-195,y:12,z:134})
 kamera.position.set(-195,13.6,134)
 kamera.lookAt(-195,12,130.5)
 welt.update(s,0,{low:false,mobile:false},kamera.position)
 scene.updateMatrixWorld(true)
 const mat=new T.Matrix4(),p=new T.Vector3(),ecke=new T.Vector3()
 scene.traverseVisible(o=>{
  if(o.isMesh)sichtbar.push(o)
  if(!o.isInstancedMesh)return
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,mat)
   p.setFromMatrixPosition(mat.premultiply(o.matrixWorld))
   if(p.x<=-213||p.x>=-184||p.y<12||p.y>=21||p.z<=128.3||p.z>=132.4)continue
   const box=new T.Box3(),a=o.geometry.attributes.position
   for(let j=0;j<a.count;j++)box.expandByPoint(ecke.fromBufferAttribute(a,j).applyMatrix4(mat))
   teile.push({typ:o.geometry.type,x:p.x,y:p.y,z:p.z,box})
  }
 })
 return {sichtbar,teile}
}
const {sichtbar,teile}=aufbau()
assert.deepEqual(aufbau().teile,teile,'Die Baumreihe soll bei jedem Aufbau gleich aussehen')
const profile=new Set()
for(const [i,b] of staemme.entries()){
 const {x,y,z,w,h,d}=b,nah=teile.filter(t=>Math.abs(t.x-x)<2.2)
 const stamm=nah.find(t=>t.typ==='BoxGeometry'&&Math.abs(t.y-y)<.001)
 assert(stamm.box.min.distanceTo(new T.Vector3(x-w/2,y-h/2,z-d/2))<.0001)
 assert(stamm.box.max.distanceTo(new T.Vector3(x+w/2,y+h/2,z+d/2))<.0001)
 assert.equal(y-h/2,untergrund(m,x,z,12))
 assert(!stand(s,x,12,z))
 const laub=nah.filter(t=>t.typ==='SphereGeometry'),aeste=nah.filter(t=>t.typ==='CylinderGeometry')
 assert.equal(laub.length,[4,5,4,6][i])
 assert.equal(aeste.length,laub.length*2)
 assert(aeste.every(t=>t.box.min.y>14.3))
 const krone=laub.reduce((h,t)=>h.union(t.box),new T.Box3())
 assert(krone.min.y>15&&krone.max.y<20.6)
 if(x===-195)assert(krone.max.z<132.32,'Laub im Zytbogen')
 profile.add(JSON.stringify(aeste.map(t=>[t.x-x,t.y,t.z-z].map(v=>v.toFixed(2)))))
 // Sichtstrahl gegen das Holz und jeweils knapp links und rechts vorbei.
 for(const dx of [0,-.84,.84]){
  const auge=new T.Vector3(x+dx,13.56,132.12),v=new T.Vector3(0,0,-1)
  const hit=wall(s,auge,v,6),bild=new T.Raycaster(auge,v,0,6).intersectObjects(sichtbar,false)
  if(dx)assert(!hit.body&&!bild.length)
  else{
   assert.equal(hit.body.id,b.id)
   assert(Math.abs(hit.d-bild[0].distance)<.0001)
  }
 }
}
assert.equal(profile.size,4)
const p={x:-211.25,y:12,z:131.43}
assert(clear(s,{...p,y:13.56},{...p,x:-180.25,y:13.56},.02,true))
for(const dx of [.1,-.1])for(let i=0;i<310;i++){
 const x=p.x
 move(s,p,dx,0)
 assert(Math.abs(p.x-x-dx)<.0001&&p.y===12&&stand(s,p.x,p.y,p.z))
}
console.log('Bern · vier eigenständige Buchen in zwei Aufbauten, 12 Sichtstrahlen und 620 Schritte am Geländer')
