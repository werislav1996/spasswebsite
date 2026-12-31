// node fehldruck/tests/huttwil-windton.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {treeForm,treeGeometry} from '../huttwil/trees.js'
import {bachort,glockenschlag,ortston} from '../huttwil/ortston.js'
import {stoff,windBogen,windFarbe,windGLSL} from '../huttwil/wind.js'
import {druckbogen} from '../druckbogen.js'
import {loadWays} from '../huttwil/ways.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const ways=await loadWays().finally(()=>{globalThis.fetch=original})
const laeufe=ways.water.filter(w=>w.water.kind==='stream')
assert(laeufe.length>0)
for(const {rings:[[x,z]]} of laeufe){
 assert.equal(bachort(ways,{x,z,yaw:0}).laut,1)
}
const baeder={water:ways.water.filter(w=>['bath','pool','pond'].includes(w.water.kind))}
assert(baeder.water.length>0)
for(const {rings:[[x,z]]} of baeder.water){
 assert.equal(bachort(baeder,{x,z,yaw:0}).laut,0)
}
const [bach]=laeufe,[x,z]=bach.rings[0]
const ort=w=>bachort({water:[bach]},{x:x+.42,z,yaw:w})
assert(Math.abs(ort(0).seite+ort(Math.PI).seite)<.00001)
assert.equal(glockenschlag(8.998,9.01),9)
assert.equal(glockenschlag(23.998,0),12)
assert.equal(glockenschlag(null,12),0)
assert.equal(glockenschlag(12,12.05),0)
assert.equal(glockenschlag(12,19),0)
assert.equal(glockenschlag(9.001,8.999),0)
const stumm=ortston({ways},{near:()=>false})
assert.equal(await stumm.schalten(false),false)
stumm.pause(true);stumm.update({},{});stumm.pause(false)

// Gleiche Biegelinie auf allen drei Stufen. Auch im Wind stehen die
// Wurzelpunkte und die ersten Zentimeter des Stamms unverrückbar fest.
const tree=treeForm(0,0,13,false,0,'birke')
let top
for(const stufe of [1,2,3]){
 const g=treeGeometry(THREE,[tree],()=>3,stufe)
 const {position,biegsam}=g.attributes
 assert.equal(position.count,biegsam.count)
 const werte=new Set()
 for(let i=0;i<position.count;i++){
   const y=position.getY(i),wert=biegsam.array[i]
   if(y<=3.39)assert.equal(wert,0)
   if(y===16){
     assert(wert>100)
     if(top!==undefined)assert.equal(wert,top)
     top=wert
   }
   werte.add(wert)
 }
 assert(werte.size>=4)
 g.dispose()
}
assert(top>100)

// Bei unterteilten Stoffbahnen bleibt der Druck am Träger. Gewöhnliche
// Plakate behalten ihr altes Material und ihre zwei Dreiecke.
const before=globalThis.document
globalThis.document={createElement:()=>({getContext:()=>({})})}
const root=new THREE.Group()
const kit=druckbogen(root,()=>'',[],{luftzug:{value:new THREE.Vector2()}},
 {faerbung:windFarbe,deklaration:windGLSL,projektion:windBogen})
kit.box(0,2,0,1.5,2,.03,0xff0000,stoff(1))
kit.poster([0,0,1,1],0,1,.023,1,.5,0,0,0,stoff(2,true))
kit.poster([0,0,1,1],3,1,.023,1,.5)
kit.finish()
globalThis.document=before
assert.equal(root.children.length,3)
for(const {geometry:g} of root.children){
 const tag=g.attributes.pigment.array[3]
 if(tag===1)assert.equal(g.index.count,6)
 else{
   const y=Math.floor(tag)===168?2:1
   assert.equal(y+(tag%1)*8,3)
   assert(g.index.count>80)
 }
 g.dispose()
}
console.log('Wind an drei Baumstufen und Fahnen,',laeufe.length,'Bachabschnitte,',baeder.water.length,'ruhige Gewässer und Stundenschlag OK')
