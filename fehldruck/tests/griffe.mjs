import {alt47} from './arsenal63-liste.mjs'
// Lokale Koordinaten der echten Modell- und Handgelenke bei Griffwechsel,
// Schuss, Werkstatt, Akimbo und Nachladen. Keine eigene Waffenlogik.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import * as W from '../weapons.js'
import {canPair,config,groups,paarConfig,setConfig,validConfig} from '../ausruestung.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms(),gl={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const ids=Object.keys(W.GUNS).filter(id=>alt47.includes(id)),dt=1/60,V=THREE.Vector3
const haende={R:rig.scene.getObjectByName('Hand-R'),L:rig.scene.getObjectByName('Hand-L')}
const ziele={vertical:[-4,-51,-2],kurz:[-4,-28,-2],angled:[-4,-38,-2],schraeg:[-7,-51,-2],fold:[-4,-51,-2],loop:[-9,0,0]}
function aufbau(id,extra={}){
 const s={w:W.createWeapons(),t:4,practice:true,p:{x:0,y:0,z:0,ground:true,hp:100,eye:1.65,yaw:0,pitch:0,speed:0}}
 const g=s.w.slots[0]=W.makeGun(id),c=paarConfig(id,{...config(g),...extra})
 assert(validConfig(g,null,c),id+' '+JSON.stringify(extra))
 setConfig(g,c)
 if(g.akimbo){g.left=g.mag;g.leftLoaded=true}
 const b=rig.scene.getObjectByName(id+'-R')
 const draw=()=>rig.render(gl,s,dt)
 return {s,g,b,draw}
}
function einzig(root,k,v){
 const treffer=[]
 root.traverseVisible(o=>{if(o.userData[k]!=null)treffer.push(o)})
 assert.deepEqual(treffer.map(o=>o.userData[k]),[v],root.name+' · '+k)
 return treffer[0]
}
function sitz(hand,rahmen,xyz){
 const p=rahmen.worldToLocal(haende[hand].getWorldPosition(new V()))
 assert(p.distanceTo(new V(...xyz))<.001,rahmen.name+' '+hand+' '+p.toArray())
}
function geometrie(teil){
 const gesehen=new Set()
 let anzahl=0
 teil.traverseVisible(o=>{
  const q=o.geometry
  if(!q||gesehen.has(q))return
  gesehen.add(q)
  for(const [k,a] of Object.entries(q.attributes))assert(a.array.every(Number.isFinite),teil.name+' '+k)
  assert(q.index?.count>0,teil.name+' leere Fläche')
  const pos=q.getAttribute('position')
  assert(q.index.array.every(i=>i<pos.count),teil.name+' ungültiger Index')
  anzahl+=pos.count
 })
 return anzahl
}
let griffe=0,vorn=0,paare=0,handlagen=0,bewegung=0
assert.equal(ids.length,47)
for(const id of ids){
 const auswahl=groups(W.makeGun(id))
 const werte=key=>auswahl.find(f=>f.key===key)?.options.map(o=>o.value)||[]
 for(const grip of werte('grip')){
  const {s,g,b,draw}=aufbau(id,{grip})
  draw()
  const teil=einzig(b,'griff',grip)
  if(id!=='bar')assert(geometrie(teil)>100,id+' '+grip)
  sitz('R',b,[3,-66,8])
  const kopie=benchModel(id,g)
  einzig(kopie,'griff',grip)
  s.montage={gun:g,time:.75}
  draw()
  if(!['bar','shield'].includes(id))sitz('R',b,[-2,-98,22])
  delete s.montage
  draw();sitz('R',b,[3,-66,8])
  griffe++
 }
 for(const support of werte('support').filter(k=>k in ziele||k==='carrier')){
  const {s,b,draw}=aufbau(id,{support})
  const kontur=support==='loop'?'Auflage am Bügel':['schraeg','kurz'].includes(support)?'Handauflage':'Stützhand'
  for(let i=0;i<3;i++){
   s.w.aim=[0,.54,1][i];s.t+=dt;draw()
   const oben=einzig(b,'vordergriff',support)
   if(!i)assert(geometrie(oben)>100)
   sitz('R',b,[3,-66,8])
   if(support in ziele){
    sitz('L',oben.getObjectByName(kontur),ziele[support]);handlagen++
   }
  }
  vorn++
 }
 if(canPair(id)){
  const {draw,b,g}=aufbau(id,{grip:'rush',akimbo:true,...(werte('support').includes('fold')?{support:'fold'}:{})})
  if(id==='double')assert(g.barrel==='short'&&g.schaft==='none')
  draw()
  for(const [hand,p] of [['R',b],['L',rig.scene.getObjectByName(id+'-L')]]){
   einzig(p,'griff','rush')
   sitz(hand,p,[hand==='R'?3:-3,-66,8])
   const f=p.getObjectByName('Klappgriff')
   if(f)assert(f.getObjectByName('Stützhand').rotation.x>1.4)
  }
  paare++
 }
}
for(const [id,grip,support] of [['pistol','tape','none'],['mp5','contour','kurz'],['carbine','rubber','vertical'],['akm','wood','schraeg'],['scar','weight','angled'],['mp7','rubber','fold']]){
 const {s,b,draw}=aufbau(id,{grip,support})
 for(let j=0;j<190;j++){
  s.t+=dt
  W.updateWeapons(s,{pressed:j===1,fire:j===1,reload:j===32},dt)
  draw();sitz('R',b,[3,-66,8])
  einzig(b,'griff',grip)
  if(s.w.reload)bewegung++
 }
 assert(!s.w.reload)
}
assert(griffe>=47*3&&vorn>30&&bewegung>0)
assert.equal(paare,14)
console.log({modelle:ids.length,griffe,vorn,handlagen,paare,nachladebilder:bewegung})
