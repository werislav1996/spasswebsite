// Die echten Werkstatt- und Spielmodelle samt Nachladeuhr, ohne WebGL-Kontext.
// Aus fehldruck/ mit node tests/trommel-modelle.mjs starten.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import * as W from '../weapons.js'
import {capacity,config,setConfig,validConfig} from '../ausruestung.js'
import {setRounds} from '../munition.js'

globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms(),gl={domElement:{width:1366,height:768},compile(){},clearDepth(){},render(){}}
const neu={g18:50,b93:40,mp7:60,scar:50,aug:60,famas:60,g36c:60,vss:30,shield:25,rifle:15,fern:12,m82:15,lmg:120,m60:150,mg42:125,
 xm25:8,fmg9:42,svd:24,m14ebr:40,g28:30,sg550sn:30,stgw57:36,mp9:45}
const paar=['g18','b93','mp7'],gurt=['lmg','m60','mg42']
const anzahl={modelle:0,einbau:0,ausbau:0,nachladen:0,paare:0,deckel:0}
const hand=k=>rig.scene.getObjectByName('Hand-'+k)
const laden=(g,n,links=false)=>setRounds(g,Array(n).fill('normal'),links)
function sichtbar(root,name){
 const out=[]
 root.traverseVisible(obj=>{if(obj.name===name)out.push(obj)})
 return out
}
function rolle(b){
 const t=sichtbar(b,'Magazin · drum')
 assert.equal(t.length,1,b.name+' sichtbare Trommel')
 return t[0]
}
function stand(d){
 const p=d.getObjectByName('Sichtpatronen')
 return !p||!p.visible?0:p.children[0].geometry.drawRange.count/p.userData.indices
}
function probe(id,extra={}){
 const w=W.createWeapons(),g=w.slots[0]=W.makeGun(id)
 const s={w,t:4,practice:true,p:{x:0,y:0,z:0,speed:0,eye:1.65,ground:true,hp:100,pitch:0,yaw:0}}
 const c={...config(g),...extra}
 assert(validConfig(g,null,c),id+' '+JSON.stringify(extra))
 setConfig(g,c)
 const rechts=rig.scene.getObjectByName(id+'-R'),links=rig.scene.getObjectByName(id+'-L')
 function draw(){
  rig.render(gl,s,1/60)
  for(const root of [rechts,hand('L'),hand('R'),...(g.akimbo?[links]:[])]){
   root.updateWorldMatrix(true,true)
   root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),id+' '+o.name))
  }
 }
 function weiter(delta,input={}){
  assert(delta>=0);s.t+=delta;W.updateWeapons(s,input,delta);draw()
 }
 const zeit=(a,p)=>weiter(Math.max(0,a.start+a.duration*p-s.t))
 return {w,g,s,rechts,links,draw,weiter,zeit}
}
function deckel(id,b,offen){
 if(!gurt.includes(id))return
 const lid=b.getObjectByName('Gurtdeckel')
 assert(offen?lid.rotation.x<-1:Math.abs(lid.rotation.x)<1e-6,id+' Deckel '+lid.rotation.x)
 const glied=id==='lmg'?'Gurtglied-0':'Gurtglied 1'
 assert.equal(sichtbar(b,glied).length,offen?0:1,id+' Gurt')
 anzahl.deckel++
}
for(const [id,cap] of Object.entries(neu)){
 const {g,s,w,rechts:b,weiter,draw,zeit}=probe(id,{magazine:'drum'})
 assert.equal(capacity(g),cap)
 const felder=Math.min(10,cap)
 for(const [n,k] of [[0,0],[1,1],[cap-1,felder-1],[cap,felder]]){
  laden(g,n);draw()
  const m=rolle(b)
  assert.equal(stand(m),k,id+' Füllstand')
  if(id!=='lmg')assert.equal(m.getObjectByName('Zubringerpatrone').visible,!!n)
 }
 const kopie=benchModel(id,g)
 assert.equal(stand(rolle(kopie)),felder)
 if(id==='g36c'){
  for(const k of ['links','rechts'])assert(rolle(kopie).getObjectByName('Doppeltrommel · '+k))
 }else assert(rolle(kopie).getObjectByName((gurt.includes(id)?'Gurttrommel · ':'Trommel · ')+id))
 laden(g,1)
 assert.equal(stand(rolle(benchModel(id,g))),1)
 assert.equal(stand(rolle(kopie)),felder,id+' unabhängiger Koffer')
 draw();deckel(id,b,false)
 const start=rolle(b).parent.position.clone()
 weiter(1/60,{reload:true})
 const r=w.reload
 assert(r,id+' Nachladen')
 zeit(r,.315)
 assert(rolle(b).parent.position.distanceTo(start)>20,id+' Entnahme')
 zeit(r,.47);deckel(id,b,true)
 const frisch=rolle(b)
 assert(stand(frisch)>1,id+' neue Ladung')
 if(id!=='lmg')assert.equal(frisch.parent.name,'Ersatzmagazin')
 zeit(r,.84);deckel(id,b,false)
 assert(rolle(b).parent.position.distanceTo(start)<.001,id+' Sitz')
 zeit(r,1.01)
 assert(!w.reload&&g.mag>1,id+' eingerastet')
 assert.equal(stand(rolle(b)),Math.max(1,Math.floor(felder*g.mag/cap)),id+' Sichtpatronen nach Wechsel')
 anzahl.nachladen++
 anzahl.modelle++
}
for(const id of Object.keys(neu)){
 const {s,w,g,rechts:b,zeit,draw}=probe(id)
 for(const ziel of ['drum','standard']){
  const ein=ziel==='drum'
  draw()
  assert(W.commitConfig(w,{...config(g),magazine:ziel},s.t),id+' Umbau '+ziel)
  const a=w.install
  zeit(a,.04)
  assert.equal(sichtbar(b,'Magazin · drum').length,+!ein)
  zeit(a,.49)
  assert.equal(sichtbar(b,'Magazin · drum').length,+ein,id+' Übergabe')
  deckel(id,b,true)
  zeit(a,1.01)
  assert(!w.install)
  assert.equal(sichtbar(b,'Magazin · drum').length,+ein,id+' Einrasten')
  if(id==='lmg')assert.equal(sichtbar(b,'Kastenhülle').length,+!ein)
  deckel(id,b,false)
  anzahl[ein?'einbau':'ausbau']++
 }
}
for(const id of paar){
 const {s,w,g,rechts,links,draw,weiter,zeit}=probe(id,{magazine:'drum',akimbo:true})
 g.leftLoaded=true;laden(g,1);laden(g,capacity(g),true)
 for(const left of [false,true]){
  s.montage={gun:g,time:.72,left}
  draw()
  assert.equal(stand(rolle(rechts)),1)
  assert.equal(stand(rolle(links)),10)
  const a=rig.anchors()
  for(const p of [a.magazine,a.L.magazine])assert(p.x>0&&p.x<1&&p.y>0&&p.y<1)
  assert((a.magazine.x-a.L.magazine.x)>.08,id+' Paarabstand')
 }
 delete s.montage
 weiter(1/60,{reload:true})
 const r=w.reload
 assert(r)
 zeit(r,.48)
 assert(!links.visible,id+' linke Waffe im Holster')
 assert.equal(rolle(rechts).parent.name,'Ersatzmagazin')
 zeit(r,1.01)
 assert(g.mag>1&&g.left===capacity(g))
 assert.equal(stand(rolle(links)),10,id+' linke Trommel bleibt voll')
 anzahl.paare++
}
console.log(anzahl)
