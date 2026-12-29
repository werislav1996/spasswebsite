// Die tatsächlichen Bügel, Auflagen und Lampen am Modell prüfen.
// node tests/werkstatt35-beschlaege.mjs
import assert from 'node:assert/strict'
import {W,probe,rig,nah,lokal,matrix,nearMatrix} from './animationsprobe.mjs'
import {teile33} from '../werkstatt-zubehoer.js'
import {config,groups,validConfig} from '../ausruestung.js'
import {klappbar,mitLicht,mitLaser} from '../werkstatt-teile.js'
import {getrennt} from './werkstatt-kontakt.mjs'
const {benchModel}=await import('../arms.js')
let montagen=0,achsen=0,lichtwege=0,faltungen=0,hoehen=0,pruefungen=0
const fehler=[]
const sichtbar=(b,test)=>{
 const treffer=[]
 b.traverseVisible(o=>{if(test(o))treffer.push(o)})
 return treffer
}
function teil(b,name){
 const treffer=sichtbar(b,o=>o.name===name)
 assert.equal(treffer.length,1,b.name+' · '+name)
 return treffer[0]
}
function montage(id,c,name){
 assert(validConfig({id},null,c),id)
 const b=benchModel(id,{config:c}),gruppe=teil(b,'Zubehör · '+name)
 assert(!new THREE.Box3().setFromObject(gruppe).isEmpty(),id)
 const inseln=getrennt(b)
 if(inseln.length!==1)fehler.push([id,c.gehaeuse,c.schaft,c.geklappt,name,...inseln.map(i=>i.name)])
 montagen++
}
function sicht(p,name){
 const gruppe=teil(p.b,'Zubehör · '+name)
 const meshes=sichtbar(gruppe,o=>o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)
 const blick=new THREE.Raycaster()
 blick.setFromCamera({x:0,y:0},rig.camera)
 const hit=blick.intersectObjects(meshes,false)[0]
 if(hit)fehler.push([p.id,p.g.optic,name,'Sicht',hit.object.parent.name])
 achsen++
}
function lampen(id,c,name){
 for(const laser of ['none','on','light','combo']){
  const p=probe(id,60,{...c,laser})
  p.draw()
  const gruppe=teil(p.b,'Zubehör · '+name)
  const leuchtet=()=>sichtbar(gruppe,o=>o.name==='Leuchte · Lichtkranz').length
  assert.equal(leuchtet(),+mitLicht(laser),id+' '+laser)
  const deckel=teil(gruppe,'Leuchte · Staubkappe')
  assert.equal(Math.abs(deckel.rotation.y)>1.5,mitLicht(laser))
  const teile=sichtbar(gruppe,o=>o.geometry?.attributes.paint)
  for(const [k,aktiv,d] of [['Taschenlampe',mitLicht(laser),21],['Laserdiode',mitLaser(laser),4]]){
   if(!aktiv)continue
   const quelle=teil(p.b,k)
   const start=quelle.localToWorld(new THREE.Vector3(0,0,-d))
   const achse=quelle.localToWorld(new THREE.Vector3(0,0,-d-5)).sub(start).normalize()
   const hit=new THREE.Raycaster(start,achse).intersectObjects(teile,false)[0]
   if(hit)fehler.push([id,laser,k,hit.object.parent.name])
   lichtwege++
  }
  if(laser!=='combo')continue
  p.step({inspect:true})
  const r=p.w.inspect
  p.phase(r,.5)
  assert.equal(leuchtet(),0)
  p.phase(r,1.1)
  assert.equal(leuchtet(),1)
  if(id==='pump'){
   const z=lokal(gruppe,p.b).z,lampe=teil(p.b,'Taschenlampe'),vorher=lokal(lampe,p.b).z
   p.step({pressed:true})
   p.step({},.42)
   const hub=lokal(gruppe,p.b).z-z
   assert(hub>30)
   nah(hub,lokal(lampe,p.b).z-vorher)
  }
 }
}
function pruefen(p,name,achse='x',schub=false){
 p.draw()
 const q=teil(p.b,name),vektor=schub?q.position:q.rotation
 const anfang=vektor[achse]
 p.step({inspect:true})
 const r=p.w.inspect
 p.phase(r,.5)
 assert(Math.abs(vektor[achse]-anfang)>(schub?5:.5),p.id+' '+name)
 p.phase(r,1.1)
 nah(vektor[achse],anfang)
 pruefungen++
}
function hoehe(id,c,key){
 const p=probe(id,60,c)
 p.draw()
 const y=()=>lokal(teil(p.b,'Wange · Schlitten'),p.b).y
 const unten=y()
 assert(W.commitConfig(p.w,{...config(p.g),[key]:'hoch'},p.s.t),id)
 const m=p.w.install
 p.phase(m,.44)
 const mitte=y()
 p.phase(m,1.05)
 const oben=y()
 assert(oben>unten+9&&mitte>unten&&mitte<oben,id+' '+[unten,mitte,oben])
 assert(W.commitConfig(p.w,{...config(p.g),[key]:'wange'},p.s.t))
 p.phase(p.w.install,1.1)
 nah(y(),unten)
 hoehen++
}
function falten(id,c,name){
 const p=probe(id,60,c)
 p.draw()
 const gruppe=teil(p.b,'Zubehör · '+name),arm=teil(p.b,'Schaft · '+c.schaft)
 const anfang=matrix(gruppe,arm),start=lokal(gruppe,p.b)
 for(const geklappt of [true,false]){
  assert(W.commitConfig(p.w,{...config(p.g),geklappt},p.s.t))
  const m=p.w.install
  for(const u of [.3,.54,.76,1.1]){
   p.phase(m,u)
   if(c.schaft==='fold'||c.schaft==='wire')nearMatrix(matrix(gruppe,arm),anfang)
  }
  const distanz=lokal(gruppe,p.b).distanceTo(start)
  if(geklappt)assert(distanz>30,id+' '+c.schaft)
  else nah(distanz,0)
  faltungen++
 }
}
for(const [id,teile] of Object.entries(teile33))for(const [key,{value,label}] of Object.entries(teile)){
 if(!['wange','haube','deckel','licht','buegel','mantel'].includes(value))continue
 const c={...config({id}),[key]:value,gehaeuse:'kittaktik'}
 for(const gehaeuse of ['none','kittaktik']){
  montage(id,{...c,gehaeuse},label)
  if(value==='wange')montage(id,{...c,gehaeuse,[key]:'hoch'},'Erhöhte Wange')
 }
 const optionen=k=>groups({id,...c}).find(g=>g.key===k)?.options.map(o=>o.value)??[]
 if(value==='wange'){
  hoehe(id,c,key)
  for(const schaft of optionen('schaft').filter(klappbar)){
   const q={...c,schaft,[key]:'hoch'}
   montage(id,{...q,geklappt:true},'Erhöhte Wange')
   falten(id,q,'Erhöhte Wange')
  }
 }
 if(value==='licht')lampen(id,c,label)
 if(value==='deckel')pruefen(probe(id,60,c),'Haube · Schutzdeckel')
 if(id==='vz61'&&value==='haube')pruefen(probe(id,60,c),'Haube · Klapprahmen')
 if(value==='haube'&&['g3','s18','g28','f2000','scar','striker'].includes(id))
  pruefen(probe(id,60,c),'Haube · Auszug','z',true)
 if(id==='fg42')pruefen(probe(id,60,c),'Wange · Auflage','z')
 if(id==='m14ebr')pruefen(probe(id,60,c),'Wange · Stellrad')
 if(id==='six12')pruefen(probe(id,60,c),'Kassettenhaube · Riegel')
 if(id==='harpoon'){
  const p=probe(id,60,{...c,support:'reel'})
  p.draw()
  const rad=teil(p.b,'Spulenhaube · Rad'),spule=teil(p.b,'Spule')
  p.step({pressed:true})
  const vorher=rad.rotation.x
  p.step({},.32)
  nah(rad.rotation.x,spule.rotation.x)
  assert(Math.abs(rad.rotation.x-vorher)>.5,id)
 }
 if(value==='deckel'&&(id==='rpd'||id==='neostead')){
  const p=probe(id,60,c)
  p.fill(0)
  p.draw()
  const ring=teil(p.b,'Zubehör · '+label),aufnahme=teil(p.b,'Visieraufnahme')
  const start=matrix(ring,aufnahme)
  p.step({reload:true})
  const r=p.w.reload
  for(const u of [.19,.4,.6,.83,1.05]){
   p.phase(r,u)
   nearMatrix(matrix(ring,aufnahme),start)
  }
 }
 for(const optic of optionen('optic').filter(k=>['iron','dot','holo','reflex','panorama'].includes(k))){
  const p=probe(id,60,{...c,optic,[key]:value==='wange'?'hoch':value})
  p.w.aim=1
  p.draw()
  sicht(p,value==='wange'?'Erhöhte Wange':label)
 }
}
console.log({montagen,achsen,lichtwege,faltungen,hoehen,pruefungen})
assert.deepEqual(fehler,[])
