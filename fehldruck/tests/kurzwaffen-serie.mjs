import assert from 'node:assert/strict'
import {probe,hand,lokal,rig,V} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,waehleTeil,klappbar,validConfig} from '../ausruestung.js'
const {benchModel}=await import('../arms.js')

// Die feineren offenen Visierungen behalten die alten Zielachsen. Die
// Ausdehnung der Schale wird direkt an den Oberflächen gemessen.
const daten={
 c96:[53,-249,19,36],saa:[49,-203,18,60],revolver:[47,-259,17,68],
 lemat:[62,-253,18,56],p08:[48,-157,18,47],sw500:[57,-289,19,65]
}
const fehler=[]
let montagen=0
for(const [id,[hoehe,vorn,hinten,breite]] of Object.entries(daten)){
 const g={id},serie=config(g),p=probe(id,120)
 p.w.aim=1
 p.draw()
 p.b.updateWorldMatrix(true,true)
 const ort=lokal(hand('R'),p.b)
 const ziel=new THREE.Raycaster(),teile=[]
 p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint)teile.push(o)})
 ziel.setFromCamera({x:0,y:0},rig.camera)
 const hindernis=ziel.intersectObjects(teile,false)[0]
 assert(!hindernis,id+' Visier blockiert durch '+hindernis?.object.parent.name)
 for(const [name,z] of [['Kimme',hinten],['Korn',vorn]]){
  const q=p.b.getObjectByName(name),pos=lokal(q,p.b)
  assert(pos.distanceTo(new V(0,hoehe,z))<.001,id+' '+name+' '+pos.toArray())
 }
 const aufbau=benchModel(id),griff=aufbau.getObjectByName('Seriengriff')
 const fuss=new THREE.Box3(),punkt=new V()
 griff.traverseVisible(o=>{
  const a=o.geometry?.attributes.position
  if(!a)return
  for(let j=0;j<a.count;j++){
   punkt.fromBufferAttribute(a,j)
   if(punkt.y<-88)fuss.expandByPoint(punkt)
  }
 })
 assert(fuss.max.z-fuss.min.z>=breite,id+' Griffende')
 const dreh=p.b.getObjectByName(id==='p08'?'Kniegelenk':'Hahn')
 p.w.aim=0
 p.step({pressed:true,fire:true})
 assert.equal(p.shots().length,1,id)
 p.until(()=>Math.abs(dreh.rotation.x)>.2,{},.4)
 p.step({},1.2)
 p.step({reload:true})
 assert(p.w.reload,id+' Nachladen')
 const r=p.w.reload
 for(const u of [.11,.31,.57,.86,.99])p.phase(r,u)
 const alt=probe(id,120,{grip:'struktur'})
 alt.draw()
 assert(ort.distanceTo(lokal(hand('R'),alt.b))<.001,id+' Griffachse')
 for(const {value} of groups(g).find(q=>q.key==='gehaeuse').options){
  const basis=waehleTeil(g,'gehaeuse',value)
  assert(basis&&value===basis.gehaeuse,id+' '+value)
  const faelle=[basis]
  for(const {key,options} of groups({id,...basis})){
   if(!['barrel','grip','schaft','optic'].includes(key))continue
   for(const o of options){
    if(o.disabled||o.value===basis[key])continue
    const c={...basis,[key]:o.value}
    if(key==='schaft'&&klappbar(o.value))faelle.push({...c,geklappt:true})
    faelle.push(c)
   }
  }
  for(const c of faelle){
   if(!validConfig(g,null,c))continue
   const bild=benchModel(id,{config:c}),inseln=getrennt(bild)
   if(inseln.length!==1)fehler.push([id,value,c.grip,c.schaft,c.barrel,c.optic,...inseln.map(o=>o.name)])
   assert.equal(!!bild.getObjectByName('Korn'),c.optic==='iron',id+' '+c.optic)
   assert.equal(!!bild.getObjectByName('Seriengriff'),c.grip===serie.grip,id+' '+c.grip)
   montagen++
  }
 }
}
console.log('Sechs Kurzwaffen, Schuss, Nachladen, Visierachse und '+montagen+' Montagen geprüft.')
assert.deepEqual(fehler,[])
