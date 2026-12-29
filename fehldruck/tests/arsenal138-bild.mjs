// node tests/arsenal138-bild.mjs
import assert from 'node:assert/strict'
import {probe,rig,lokal,hand} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {neu138,ladeDauer138} from '../arsenal138.js'
const {benchModel}=await import('../arms.js')
const teil=(p,name)=>p.b.getObjectByName(name)
let bilder=0
function pruefen(p){
 const vorher=structuredClone(p.g)
 p.draw()
 assert.deepEqual(p.g,vorher,p.id+' Darstellung verändert den Spielstand')
 p.b.updateWorldMatrix(true,true)
 p.b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' '+o.name))
 bilder++
}
function sicht(p){
 const teile=[]
 rig.camera.updateMatrixWorld(true)
 p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 const treff=strahl.intersectObjects(teile,false)[0]
 assert(!treff,p.id+' Sicht durch '+treff?.object.parent.name+' blockiert')
}
for(const id of neu138){
 for(const key of [null,true,false,'frei','kitmodern','kittaktik']){
  const plan=key===null?{}:entwurf(id,null,key)
  const modell=benchModel(id,plan)
  assert.equal(getrennt(modell).length,1,id+' '+key+' lose Teile')
  const p=probe(id,120,plan.config)
  p.w.aim=1;pruefen(p)
  if(p.g.optic==='iron')sicht(p)
 }
}
for(const hz of [30,120]){
 for(const sonder of [false,true]){
  const p=probe('gotthard',hz,sonder?entwurf('gotthard',null,'kittaktik').config:{})
  p.s.flags={}
  const dauer=ladeDauer138(p.g)
  p.step({pressed:true,fire:true})
  p.step({fire:true},dauer*.55)
  assert.equal(p.shots().length,0)
  assert(teil(p,'Ladestand').visible)
  assert(teil(p,'Induktion 4').visible&&!teil(p,'Induktion 8').visible)
  p.step({fire:true},dauer*.52);pruefen(p)
  assert(teil(p,'Induktion 8').visible)
  p.step({});pruefen(p)
  assert.equal(p.shots().length,1)
  p.step({},.04)
  assert(teil(p,'Spulenschlitten').parent.position.z>25)
  assert(teil(p,'Temperaturgrenze').visible)
  p.step({},2.41);pruefen(p)
  assert(!teil(p,'Temperaturgrenze').visible)
  p.step({reload:true})
  const r=p.w.reload
  assert(r)
  for(const f of [.13,.22,.36,.51,.62,.76,.9,1.02]){p.phase(r,f);pruefen(p)}
  assert.equal(p.g.mag,p.cap)
 }
 for(const [load,teilname] of [['normal','Kompaktmodul'],['emp','Störsender'],['explosive','Werfermodul']]){
  const p=probe('murmeltier',hz)
  p.g.selected=load;p.fill(1);pruefen(p)
  assert(teil(p,teilname).visible)
  if(load!=='normal')continue
  p.step({fire:true,pressed:true})
  p.step({},.19);pruefen(p)
  assert(teil(p,'Murmeltier').position.z< -400)
  assert(Math.abs(teil(p,'Laufrolle').rotation.x)>2)
  p.step({},.62);pruefen(p)
  assert(!teil(p,'Murmeltier').visible)
  if(!p.w.reload)p.step({reload:true})
  const r=p.w.reload
  assert(r)
  for(const f of [.22,.29,.51,.68,.87,1.02]){p.phase(r,f);pruefen(p)}
  assert(teil(p,'Murmeltier').visible)
 }
 for(const id of ['mg42','pkm','m2']){
  const p=probe(id,hz)
  pruefen(p)
  p.w.lauf138={id,start:p.s.t,dauer:1}
  for(const t of [.07,.24,.34,.49,.63,.75,.94,1]){
   p.s.t=p.w.lauf138.start+t
   pruefen(p)
   const q=teil(p,'Wechselaufnahme')
   if(t===.34||t===.75){
    assert.equal(teil(p,'Glühendes Rohr').visible,t===.34)
    assert(q.position.x< -140)
    assert(lokal(hand('L'),teil(p,'Wechselgriff')).length()<100)
   }
   if(t===.49)assert(!q.visible)
   if(t===1)assert.equal(q.position.length(),0)
  }
 }
}
{
 const p=probe('shield')
 p.w.stellen138=p.s.t
 p.g.abgestellt138=true;p.s.t+=.18;pruefen(p)
 const schild=teil(p,'Schutzplatte')
 assert(schild.visible&&schild.position.z< -286)
 p.s.t+=.28;pruefen(p);assert(!schild.visible)
 p.g.abgestellt138=false;p.w.stellen138=p.s.t
 p.s.t+=.05;pruefen(p)
 assert(schild.visible&&schild.position.z< -430)
}
{
 const p=probe('gatling')
 pruefen(p)
 const alt=teil(p,'Zuführschlauch 7').position.clone()
 p.s.t+=.27;pruefen(p)
 assert(teil(p,'Munitionsrucksack').visible)
 assert(alt.distanceTo(teil(p,'Zuführschlauch 7').position)>.05)
}
{
 const p=probe('flamer')
 p.fill(20);pruefen(p)
 assert.equal(teil(p,'Brennstoffsäule').scale.y,20/p.cap)
}
{
 const p=probe('tomahawk')
 p.w.ziehen138=p.s.t;p.s.t+=.09;pruefen(p)
 assert(teil(p,'Tomahawk links').position.z< -315)
}
{
 const p=probe('luchs')
 p.w.bolzen138=1;pruefen(p)
 assert(teil(p,'Kamerabolzen').visible&&!teil(p,'Seilbolzen').visible)
 p.w.bolzen138=2;pruefen(p)
 assert(!teil(p,'Kamerabolzen').visible&&teil(p,'Seilbolzen').visible)
 p.w.bolzen138=3;pruefen(p)
 assert(teil(p,'Geräuschsensor').visible&&!teil(p,'Kamerabolzen').visible&&!teil(p,'Seilbolzen').visible)
}
console.log({modelle:neu138.length,nachruestungen:8,bilder})
