// In beiden Fassungen muss der Sehstrahl das Glas vor dem Gehäuse treffen.
import assert from 'node:assert/strict'
import {probe,rig,W} from './animationsprobe.mjs'
import {mg29b,ids29b,ids29c} from '../werkstatt-29bc.js'
import {config,groups} from '../ausruestung.js'
import {entwurf} from '../werkstatt-vorschlag.js'
let anzahl=0
for(const id of [...ids29b,...ids29c]){
 const opt=groups({id}).find(r=>r.key==='optic')?.options??[]
 for(const art of [true,'frei']){
  const {config}=entwurf(id,null,art)
  for(const {value:optic} of opt){
   if(!['dot','panorama','holo','reflex','twin'].includes(optic))continue
   const p=probe(id,60,{...config,optic,akimbo:false}),teile=[],glaeser=[]
   const name=[id,config.gehaeuse,optic].join(' ')
   p.w.aim=1;p.draw()
   p.b.updateWorldMatrix(true,true)
   p.b.traverseVisible(k=>{
    if(k.name==='Visierglas')glaeser.push(k)
    else if(k.isMesh&&k.geometry.attributes.paint)teile.push(k)
   })
   assert.equal(glaeser.length,1,name)
   const [glas]=glaeser,strahl=new THREE.Raycaster()
   strahl.setFromCamera({x:0,y:0},rig.camera)
   const hit=strahl.intersectObjects([glas,...teile])[0]
   assert.equal(hit?.object===glas,true,name+' verdeckt')
   let gruppe=glas
   while(gruppe.parent!==p.b&&gruppe.parent.name!=='Visieraufnahme')gruppe=gruppe.parent
   const boden=new THREE.Box3().setFromObject(gruppe)
   const eigenesTeil=new Set()
   gruppe.traverse(k=>eigenesTeil.add(k))
   assert(teile.some(q=>!eigenesTeil.has(q)&&boden.intersectsBox(new THREE.Box3().setFromObject(q))),name+' schwebt')
   anzahl++
  }
 }
}
assert.equal(anzahl,212)

function sichtbar(p,name){
 const teile=[]
 p.b.traverseVisible(k=>{if(k.name===name)teile.push(k)})
 assert(teile.length,p.id+' '+name)
 return teile[0]
}
for(const id of mg29b)for(const art of [true,'frei']){
 const c=entwurf(id,null,art).config,p=probe(id,60,c)
 p.draw()
 const vorrat=({lewis:'Tellervorrat',dp27:'Tellervorrat',chauchat:'Restmarken',bren:'Restmarken',
  lmg:'Gurtfenster',m60:'Gurtfenster',pkm:'Gurtfenster',rpd:'Gurtfenster',m1919:'Gurtfenster',mag58:'Gurtfenster'})[id]
 if(art==='frei'&&vorrat){
  const zaehler=['lmg','m60','pkm','m1919','mag58'].includes(id)?sichtbar(p,'Gurtzeiger'):null
  if(zaehler)assert(zaehler.rotation.x>2,id+' voller Gurt')
  const band=sichtbar(p,vorrat),bereich=band.children[0].geometry.drawRange
  const ganz=bereich.count
  assert(ganz>0&&Number.isFinite(ganz),id)
  p.fill(1);p.draw()
  assert(bereich.count>0&&bereich.count<ganz,id+' Teilfüllung')
  p.fill(0);p.draw();assert(!band.visible,id+' leer')
  if(zaehler)assert(zaehler.rotation.x< -2,id+' leerer Gurt')
  p.fill(p.cap);p.draw()
 }
 if(id==='gatling'){
  p.g.temp=.67;p.g.spin=.5;p.draw()
  const band=sichtbar(p,art==='frei'?'Drehzahlsegmente':'Wärmefelder')
  assert.equal(band.children[0].geometry.drawRange.count,9*band.userData.indices)
  p.g.temp=p.g.spin=0;p.draw();assert(!band.visible)
 }
 if(id==='mg42'&&art==='frei'){
  p.g.heat=.88;p.g.heatedAt=p.s.t;p.draw()
  const band=sichtbar(p,'Wärmefelder')
  p.s.t+=8;p.draw();assert(!band.visible)
 }
 p.step({fire:true,pressed:true})
 if(id==='gatling')p.until(()=>p.shots().length,{fire:true})
 assert(p.shots().length,id)
 p.step({},3)
 p.fill(3)
 p.step({reload:true})
 const r=p.w.reload
 assert(r,id+' Wechsel')
 for(const t of [.12,.39,.53,.71,.81,.93,1.01]){
  p.phase(r,t)
  p.b.traverseVisible(k=>assert(k.matrixWorld.elements.every(Number.isFinite),id))
  if(t===.39&&['lmg','m60','mg42','pkm','m1919','mag58','rpd'].includes(id)){
   const deckel=sichtbar(p,'Deckelschiene · '+id).parent
   assert(Math.abs(deckel.rotation.x)>.7,id+' Deckel')
   assert.equal(sichtbar(p,'Visieraufnahme').parent.parent===deckel,true,id+' Optik')
  }
 }
 p.step({},2)
 assert(W.commitConfig(p.w,{...config(p.g),gehaeuse:'none'},p.s.t),id)
 p.step({},4)
 p.b.traverseVisible(k=>assert(!/^(Deckelschiene · |Trommelbezug|Tellereinfassung|Sichtbogen|Gurtbezug · |M134 · |Minimi · |Gurtzähler · |Dämpferhaube · )/.test(k.name),id+' '+k.name))
}
console.log(anzahl,'freie Sichtlinien und 26 Maschinengewehrumbauten geprüft')
