import {alt47} from './arsenal63-liste.mjs'
// Prüft die unvereinfachten Spielmodelle, Koffer, Aufsätze und Bewegungen.
// node tests/arsenal47-bild.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import * as W from '../weapons.js'
import {groups,canPair,capacity,config,validConfig,setConfig,paarConfig} from '../ausruestung.js'
import {klappbar,schalldaempfer} from '../werkstatt-teile.js'
import {suppressorLength,suppressorSize,laserOffset} from '../arms-punkte.js'
import {setRounds} from '../munition.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms(),V=THREE.Vector3
const gl={domElement:{width:1366,height:768},compile(){},clearDepth(){},render(){}}
const ids=Object.keys(W.GUNS).filter(k=>alt47.includes(k))
assert.equal(ids.length,47)
function neu(id,extras={}){
 const s={w:W.createWeapons(),p:{x:0,y:0,z:0,ground:true,speed:0,yaw:0,pitch:0,eye:1.65,hp:100},t:3,practice:true}
 const g=s.w.slots[0]=W.makeGun(id)
 Object.assign(g,extras)
 assert(validConfig(g,null,config(g)),id+' '+JSON.stringify(extras))
 if(g.magazine==='coupled'){g.zweitAktiv=false;g.zweitMag=13}
 if(g.akimbo){g.left=capacity(g);g.leftLoaded=true}
 const b=rig.scene.getObjectByName(id+'-R')
 const draw=()=>{
  rig.render(gl,s,1/60);b.updateWorldMatrix(true,true)
  return b
 }
 return {s,g,b,draw}
}
const sichtbar=(node,name)=>{
 let treffer
 node.traverseVisible(o=>{if(o.name===name)treffer=o})
 return treffer
}
const stand=n=>n.children[0].geometry.drawRange.count/n.userData.indices
let teile=0,material=0,paare=0,anker=0
const fehler=[]
for(const id of ids){
 const {s,g,b,draw}=neu(id)
 const grund=benchModel(id,g)
 assert.equal(grund.children.length,1)
 const stern=new THREE.Box3().setFromObject(grund)
 assert(Number.isFinite(stern.getSize(new V()).length())&&!stern.isEmpty(),id)
 b.traverse(o=>{
  if(!o.geometry)return
  assert(o.geometry.attributes.position.array.every(Number.isFinite),id+' '+o.parent?.name)
  material++
 })
 const serie=config(g)
 for(const row of groups(g)){
  for(const {value} of row.options){
   const c={...serie,[row.key]:value}
   if(!validConfig(g,null,c))continue
   setConfig(g,c)
   if(g.magazine==='coupled'){g.zweitMag=17;g.zweitAktiv=true}
   if(g.akimbo){g.left=capacity(g);g.leftLoaded=true}
   g.mag=Math.min(capacity(g),W.GUNS[id].cap)
   const gs=[false]
   if(row.key==='schaft'&&klappbar(value))gs.push(true)
   for(const geklappt of gs){
    g.geklappt=geklappt
    s.montage={gun:g,time:.7,left:false}
    draw()
    b.traverseVisible(q=>assert(q.matrixWorld.elements.every(Number.isFinite),id+' '+q.name))
    const pos=rig.anchors()[row.key]
    if(!pos||!(pos.x>.01&&pos.x<.99&&pos.y>.01&&pos.y<.99))fehler.push([id,row.key,value,pos?.x,pos?.y])
    anker++
    if(row.key==='muzzle'&&schalldaempfer.includes(id))assert.equal(!!sichtbar(b,'Schalldämpfer'),value==='suppressor',id+' Dämpfer')
    if(row.key==='schaft'&&klappbar(value)){
     const n=sichtbar(b,'Schaft · '+value)
     assert(n,id+' '+value)
     // Bei Schubschäften bleibt die Führung am Gehäuse und die Kappe fährt ein.
     const kappe=value==='draht'?'Drahtkappe':value==='telescopic'?'Schubkappe':null
     if(kappe)assert.equal(sichtbar(n,kappe).position.z < -10,geklappt,id+' '+value)
     else assert.equal(Math.abs(n.rotation.y)>1,geklappt,id+' '+value)
    }
    if(row.key==='magazine'&&b.getObjectByName('Magazin · standard')){
     const m=sichtbar(b,'Magazin · '+value);assert(m,id+' '+value)
     if(value==='coupled')assert.equal(stand(sichtbar(m,'Sichtpatronen · Reserve')),17)
    }
    if(row.key==='support'&&value==='flamme'){
     g.under={active:true,rounds:Array(14).fill('normal')};draw()
     assert.equal(stand(sichtbar(b,'Tankpegel')),14)
     delete g.under
    }
    if(row.key==='extra'&&['clear','charge','gauge','cover','frame','glow','light','spare','cable','pad','cooling','insulation'].includes(value)){
     assert(sichtbar(b,'Ausbau · '+value),id+' '+value)
    }
    teile++
   }
   setConfig(g,serie)
   delete s.montage
  }
 }
}
assert.deepEqual(fehler,[])
// Farb- und Konturmesh liefern die Ein- und Austritte des Strahls.
// Unter dem Korn bzw. der Kimmenbasis darf bis zum Gehäuse keine Lücke liegen.
function pruefeSitz(b,name){
 const anker=sichtbar(b,name),visier=anker?.parent
 assert(visier?.parent===b,b.name+' · '+name+' muss am festen Gehäuse sitzen')
 const start=anker.localToWorld(new V(.37,0,.61))
 const ray=new THREE.Raycaster(start,new V(0,-1,0).transformDirection(b.matrixWorld))
 // Die abnehmbare Schale trägt seit 2.0 die festen Modellflächen.
 const schale=sichtbar(b,'Seriengehäuse')
 const teile=[...visier.children,...b.children,...schale.children].filter(o=>o.isMesh&&o.geometry.attributes.paint)
 // Die Oberkante der Kimmenbasis liegt sechs Einheiten unter der Zielachse.
 let innen=0,ende=anker.position.y-6
 for(const hit of ray.intersectObjects(teile,false)){
  const y=b.worldToLocal(hit.point).y
  if(!innen)assert(y>=ende-.01,b.name+' · '+name+' schwebt um '+(ende-y))
  if(hit.object.parent===b||hit.object.parent===schale)return
  innen+=Math.sign(hit.face.normal.y)
  ende=y
 }
 assert.fail(b.name+' · '+name+' ohne festen Unterbau')
}
for(const id of ['p90','vector','mp7','bizon','uzi','mp5','mp']){
 const {s,g,b,draw}=neu(id,{optic:'iron',muzzle:'suppressor',silencer:true})
 const pruefen=()=>{
  draw()
  pruefeSitz(b,'Korn')
  // Bei der MP5 blickt der Strahl durch das offene Loch der Trommel.
  if(id!=='mp5')pruefeSitz(b,'Kimme')
 }
 s.w.aim=1;pruefen()
 for(const name of ['Korn','Kimme']){
  const p=sichtbar(b,name).getWorldPosition(new V()).project(rig.camera)
  assert(Math.hypot(p.x,p.y)<.0001,id+' · '+name+' ausserhalb der Visierlinie')
 }
 W.updateWeapons(s,{fire:true,pressed:true},1/60);pruefen()
 s.t+=.7;W.updateWeapons(s,{reload:true},1/60)
 assert(s.w.reload,id+' · Nachladen')
 s.t=s.w.reload.start+.48*s.w.reload.duration;pruefen()
 for(const {value} of groups(g).find(row=>row.key==='optic').options){
  if(value==='iron')continue
  g.optic=value;draw()
  assert(!sichtbar(b,'Korn')&&!sichtbar(b,'Kimme'),id+' · doppelte Visierung mit '+value)
 }
}
for(const id of ids.filter(canPair)){
 assert(schalldaempfer.includes(id))
 const {s,g,b,draw}=neu(id,{...paarConfig(id,{...config({id}),akimbo:true,muzzle:'suppressor'}),silencer:true})
 const links=rig.scene.getObjectByName(id+'-L')
 let abstand=Infinity
 for(let i=0;i<124;i++){
  s.t+=1/60
  s.p.speed=i<43?4:0
  W.updateWeapons(s,{sprint:i<41,pressed:i===55||i===75,fire:i===55||i===75,reload:i===100},1/60)
  draw()
  links.updateWorldMatrix(true,true)
  if(!b.visible||!links.visible)continue
  if(id==='mp7'||id==='uzi')pruefeSitz(links,'Korn')
  const rechts=sichtbar(b,'Schalldämpfer'),drueben=sichtbar(links,'Schalldämpfer')
  assert(rechts&&drueben,id)
  const l=suppressorLength(id)
  for(let j=0;j<=10;j++)for(let k=0;k<=10;k++){
   const a=new V(0,0,-l*j/10).applyMatrix4(rechts.matrixWorld)
   const z=new V(0,0,-l*k/10).applyMatrix4(drueben.matrixWorld)
   abstand=Math.min(abstand,a.distanceTo(z))
  }
 }
 assert(abstand>suppressorSize(id).width,id+' Paarabstand '+abstand)
 paare++
}
{
 const g={id:'revolver',muzzle:'suppressor',silencer:true,akimbo:true,laser:'on'}
 assert.equal(suppressorLength(g.id),204)
 const mass=suppressorSize(g.id)
 assert.equal(mass.offsetY+mass.height/2,16)
 assert(mass.offsetY-mass.height/2>1000*laserOffset(g).up)
 const model=benchModel(g.id,g)
 assert.equal(model.children.length,2)
 for(const side of model.children)assert(sichtbar(side,'Schalldämpfer'))
 const alt=benchModel('revolver',{...g,muzzle:'standard',silencer:false})
 for(const side of alt.children)assert(!sichtbar(side,'Schalldämpfer'))
}
{
 const {s,g,b,draw}=neu('double',{muzzle:'suppressor',silencer:true,fireMode:'both'})
 draw()
 const can=sichtbar(b,'Schalldämpfer'),hinge=sichtbar(b,'Kipplauf')
 assert.equal(can.parent,hinge)
 const anschluss=can.position.clone()
 W.updateWeapons(s,{pressed:true,fire:true},1/120)
 s.t+=.7;W.updateWeapons(s,{reload:true},1/120)
 assert(s.w.reload,'Kipplauf muss nach Doppelabzug öffnen')
 s.t=s.w.reload.start+.46*s.w.reload.duration
 draw();assert(hinge.rotation.x<-.7)
 assert(can.visible&&anschluss.distanceTo(can.position)<1e-6)
}
for(const fireMode of ['single','pump']){
 const {g,b,s,draw}=neu('spas',{fireMode})
 W.updateWeapons(s,{pressed:true,fire:true},1/60)
 const p=s.w.pulses.at(-1);assert.equal(p.fireMode,fireMode)
 g.fireMode=fireMode==='pump'?'single':'pump'
 s.t=p.time+.43;draw()
 assert.equal(b.getObjectByName('pump').position.z,fireMode==='pump'?134:0)
}
for(const id of ['p90','aug','sg550']){
 const {g,b,draw}=neu(id,{magazine:'clear'})
 for(const n of [capacity(g),1,0]){
  setRounds(g,Array(n).fill('normal'));draw()
  const q=sichtbar(b,'Magazin · clear').getObjectByName('Sichtpatronen')
  assert.equal(stand(q),n)
 }
}
// Die Skalen gehören dem jeweiligen Modell. Beim Wechsel des Exemplars
// im Studio darf sich dessen bereits gezeichneter Stand nicht ändern.
{
 const {s,g,b,draw}=neu('gatling',{optic:'reflex'})
 s.w.aim=1
 for(const [temp,hot,n] of [[0,false,0],[.5,false,6],[1,true,12],[.25,true,3],[.1,false,2]]){
  Object.assign(g,{temp,hot});draw()
  const thermometer=Array.from({length:10},(_,j)=>sichtbar(b,'Wärmefeld '+j))
  assert.equal(thermometer.filter(Boolean).length,Math.ceil(temp*10),'Temperatur auf dem Gehäuse')
  const ring=b.getObjectByName('Hitzering')
  assert.equal(stand(ring),n)
  assert.equal(!!sichtbar(b,'Hitzewarnung'),hot)
  const lens=sichtbar(b,'Reflexrahmen').getObjectByName('Visierglas')
  const mitte=new V().setFromMatrixPosition(lens.matrixWorld).project(rig.camera)
  assert(Math.hypot(mitte.x,mitte.y)<.0001,'Dauerfeuer · Reflexrahmen')
 }
 const heiss=benchModel('gatling',{optic:'reflex',temp:1,hot:true})
 const kuehl=benchModel('gatling',{optic:'reflex',temp:.5,hot:false})
 assert.equal(stand(sichtbar(heiss,'Hitzering')),12)
 assert.equal(stand(sichtbar(kuehl,'Hitzering')),6)
}
for(const magazine of ['standard','light','long']){
 const {s,g,b,draw}=neu('flamer',{optic:'screen',magazine})
 s.w.aim=1
 for(const n of [capacity(g),Math.floor(capacity(g)/2),1,0]){
  setRounds(g,Array(n).fill('normal'));draw()
  const scheibe=sichtbar(b,'Schutzscheibe')
  const skala=scheibe.getObjectByName('Tankfüllstand')
  assert.equal(stand(skala),Math.ceil(10*n/capacity(g)))
  assert.equal(skala.visible,n>0)
  const mitte=new V().setFromMatrixPosition(scheibe.getObjectByName('Visierglas').matrixWorld).project(rig.camera)
  assert(Math.hypot(mitte.x,mitte.y)<.0001,'Hitzesatz · Schutzscheibe')
 }
}
{
 const {s,g,b,draw}=neu('quad',{optic:'frame',grip:'carry'})
 s.w.aim=1;draw()
 const rahmen=sichtbar(b,'Zielrahmen')
 assert(rahmen&&sichtbar(b,'Tragegriff'))
 const mitte=new V().setFromMatrixPosition(rahmen.matrixWorld).project(rig.camera)
 assert(Math.hypot(mitte.x,mitte.y)<.0001,'Vierdruck · Zielrahmen')
 Object.assign(g,{optic:'iron',grip:'factory'});draw()
 assert(!sichtbar(b,'Zielrahmen')&&!sichtbar(b,'Tragegriff'))
}
{
 const {g,b,draw}=neu('nail',{support:'guard'})
 draw();assert(sichtbar(b,'Handschutz'))
 g.support='none';draw();assert(!sichtbar(b,'Handschutz'))
}
console.log(JSON.stringify({modelle:ids.length,teile,anker,material,paare}))
