// In beiden Fassungen muss der Sehstrahl das Glas vor dem Gehäuse treffen.
import assert from 'node:assert/strict'
import {probe,rig,W} from './animationsprobe.mjs'
import {neu29a} from './werkstatt29a-liste.mjs'
import {config,groups} from '../ausruestung.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const geprueft=new Set()
for(const id of neu29a){
 for(const art of [true,'frei']){
  const {config}=entwurf(id,null,art)
  const opt=groups({id,...config,akimbo:false}).find(r=>r.key==='optic')?.options??[]
  for(const {value:optic,disabled} of opt){
   if(disabled)continue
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
   assert(hit?.object===glas,name+' verdeckt')
   let gruppe=glas
   while(gruppe.parent!==p.b&&gruppe.parent.name!=='Visieraufnahme')gruppe=gruppe.parent
   const boden=new THREE.Box3().setFromObject(gruppe)
   const eigenesTeil=new Set()
   gruppe.traverse(k=>eigenesTeil.add(k))
   assert(teile.some(q=>!eigenesTeil.has(q)&&boden.intersectsBox(new THREE.Box3().setFromObject(q))),name+' schwebt')
   geprueft.add(name)
  }
 }
}
for(const rahmen of ['modern29','frei29'])assert(geprueft.has('mp5 '+rahmen+' reflex'))
assert.equal(geprueft.size,126)
console.log(geprueft.size,'Gläser mit freier Sicht und Kontakt am Modell')

// Der Wechsel zwischen beiden Aufnahmen darf kein Glas ausblenden oder
// nach der Montage abseits der Waffe stehen lassen.
const p=probe('p210',60,entwurf('p210',null,true).config)
p.draw()
for(const optic of ['reflex','dot','reflex','iron','reflex']){
 const vor=p.g.optic
 assert(W.commitConfig(p.w,{...config(p.g),optic},p.s.t))
 const r=p.w.install
 for(const phase of [.28,.55,.78,1.03]){
  p.phase(r,phase)
  const aktiv=phase<.405&&vor!=='iron'?vor:phase<.69&&optic==='iron'?vor:optic
  const glas=[]
  p.b.traverseVisible(k=>{if(k.name==='Visierglas')glas.push(k)})
  const name=[vor,optic,phase].join(' ')
  assert.equal(glas.length,+(aktiv!=='iron'),name)
  if(glas.length){
   let q=glas[0]
   while(q&&q.name!=='Visieraufnahme')q=q.parent
   assert(q,name)
   assert.equal(q.parent.name==='slide',aktiv==='dot',name)
   assert.equal(q.position.x!==0,phase<.69,name)
  }
 }
}
