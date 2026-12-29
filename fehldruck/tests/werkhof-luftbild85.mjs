import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {hofLadung} from '../werkhof-luft.js'
import {atmosphaere} from '../werkhof-atmosphaere82.js'
import {spur83} from '../werkhof-effekte83.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {fahrzeugMasse} from '../swiss-fahrzeugrahmen.js'
import {waermeWagen} from '../swiss-waerme.js'
import './anwesenheit.mjs'

const s=werkhofStart(newGame(),77),h=s.hof,T=globalThis.THREE
const root=new T.Group(),scene=new T.Scene()
scene.background=new T.Color()
const uniforms=Object.fromEntries(['hofLicht','hofMasten','hofHimmel'].map(id=>[id,{value:new T.Vector4()}]))
const zeigen=atmosphaere(scene,{root,uniforms})
const netz=bezeichnung=>root.children.find(m=>m.name.endsWith(bezeichnung))
const druck=netz('Druckwellen'),staub=netz('Asche und Flugspur'),rand=netz('Kraterränder')
function darstellen(t,opt={}){
 h.zeit=t
 zeigen(s,{x:0,y:110,z:-50},opt)
 for(const m of root.children){
  assert(m.count<=m.instanceMatrix.count,m.name)
  assert(m.instanceMatrix.array.subarray(0,16*m.count).every(Number.isFinite),m.name)
 }
}
const einschlag=(waffe,nr=4,boden=true)=>{
 const pred=waffe==='predator',at={x:8,y:boden?0:8,z:-17}
 spur83(h,{waffe,nr,predator:pred,...hofLadung[waffe]},{body:boden?{floor:true}:null,at})
}
for(const art of ['ac','predator']){
 h.luft={art,waerme:true}
 const kaliber=art==='ac'?'schwer':'predator'
 h.wellenbild=[{ab:0,radius:hofLadung[kaliber].radius,kaliber,x:8,y:0,z:-17}]
 h.zeit=0;h.einschlaege83=[]
 einschlag(kaliber)
 darstellen(.33)
 assert.equal(druck.count,36)
 const viel=staub.count
 assert(viel>12)
 darstellen(.33,{low:true})
 assert(staub.count<viel&&druck.count===16)
 darstellen(.33,{motion:true,flash:true})
 assert.equal(druck.count,0)
 darstellen(.75);assert(druck.count>0)
 darstellen(5);assert.equal(druck.count,0);assert(staub.count>0)
 darstellen(55);assert.equal(rand.count,1);assert.equal(staub.count,0)
 darstellen(100);assert.equal(rand.count,0)
}
h.zeit=0;h.einschlaege83=[];h.wellenbild=[]
einschlag('schwer',4,false)
darstellen(.4);assert.equal(rand.count,0);assert(staub.count)
h.einschlaege83=[]
einschlag('spreng')
for(let i=1;i<=360;i++)einschlag('minigun',i)
assert.equal(h.einschlaege83.length,36)
darstellen(30);assert.equal(rand.count,1)
darstellen(61);assert.equal(rand.count,0)
h.wellenbild=Array.from({length:8},(_,j)=>({ab:61,radius:25,kaliber:'schwer',x:j*7,y:0,z:19}))
for(let i=0;i<120;i++)einschlag('schwer')
darstellen(61.48);assert.equal(rand.count,36);assert.equal(druck.count,8*36)

// Echte Instanzmaterialien. Beim Wechsel zwischen Optiken dürfen sich
// weder Restwärme, Material des Normalbildes noch die Zeitbasis ändern.
for(const typ of ['tank','apc','van','bus','truck','tractor','tow','snow','boat','ferry','car','heli','transportheli']){
 const v=fahrzeug(typ,1),m=fahrzeugMasse(v.kind),original=new T.MeshBasicMaterial()
 const obj=new T.InstancedMesh(new T.BoxGeometry(),original,1)
 obj.geometry.setAttribute('pigment',new T.InstancedBufferAttribute(new Float32Array([.2,.2,.2,6]),4))
 const ir=waermeWagen(obj,m)
 v.speed=5;s.t=4;v.ausgeloest=s.t;v.turret=0
 ir.zeige(v,s,true)
 const u=obj.material.uniforms
 assert.equal(u.motor.value,1)
 assert.equal(u.turm85.value.w,+['tank','apc'].includes(typ))
 if(typ==='tank')assert(u.block85.value.x<0)
 if(typ==='car')assert(u.block85.value.x>0)
 if(v.kind==='heli')assert(u.block85.value.z>2)
 v.speed=0;v.antriebsausfall=true;v.motorAus85=4;s.t+=27
 ir.zeige(v,s,false);assert.equal(obj.material,original)
 ir.zeige(v,s,true);assert(u.motor.value<.15&&u.turm85.value.w<.01)
 v.hit=s.t;v.hp=0;s.t+=2.6
 ir.zeige(v,s,true);assert.equal(u.rest.value,0)
 ir.dispose();assert.equal(obj.material,original)
}
console.log('8.5g · AC-130 und Predator, Druckfronten, Staub, Krater, reduzierte Bewegung, Wärme und Abkühlung von 13 Fahrzeugtypen bestanden')
