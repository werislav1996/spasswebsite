// node tests/werkstatt29b-bild.mjs
import assert from 'node:assert/strict'
import {probe,rig,lokal,nah,hand} from './animationsprobe.mjs'
import {gewehre29b} from '../werkstatt-29bc.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {neuesModul} from '../unterlauf.js'
const {benchModel}=await import('../arms.js')

function geraet(id,frei=true,extra={}){
 const c=entwurf(id,null,frei?'frei':true).config
 const p=probe(id,60,{...c,...extra})
 p.draw()
 return p
}
function sichtbar(b,name){
 const treffer=[]
 b.traverseVisible(q=>{if(q.name===name)treffer.push(q)})
 return treffer
}
function teil(b,name){
 const q=sichtbar(b,name)
 assert.equal(q.length,1,b.name+' · '+name)
 return q[0]
}
function pruefen(p){
 p.step({inspect:true})
 const aktion=p.w.inspect
 assert(aktion,p.id+' Prüfung')
 return t=>p.phase(aktion,t)
}
function gueltig(b){
 b.traverseVisible(o=>{
  assert(!o.userData.build,b.name+' · unfertiger Beschlag '+o.name)
  assert(o.matrixWorld.elements.every(Number.isFinite),b.name+' · '+o.name)
 })
}

assert.equal(new Set(gewehre29b).size,29)
for(const id of gewehre29b)for(const frei of [false,true]){
 const p=geraet(id,frei),{b,g}=p
 const name=(frei?'Freier Aufbau · ':'Modernisierung · ')+id
 const aufbau=teil(b,name),profil=g.gehaeuse
 const modell=benchModel(id,{},false,false,g)
 teil(modell,name)
 gueltig(b)
 const phase=pruefen(p)
 for(const u of [.23,.42,.59,.8,1.1]){phase(u);gueltig(b)}
 p.step({pressed:true})
 p.step({},.037)
 assert(p.shots().length,id+' Schuss')
 gueltig(b)
 p.step({},1.9)
 p.fill(Math.max(0,p.cap-2));p.step({reload:true})
 const r=p.w.reload
 if(r)for(const u of [.16,.34,.56,.78,1.12]){
  p.phase(r,u)
  gueltig(b)
 }
 g.gehaeuse='none';p.draw()
 assert(!sichtbar(b,name).length,id+' Rückbau')
 assert(!sichtbar(benchModel(id,{},false,false,g),name).length,id+' Werkbank')
 g.gehaeuse=profil;p.draw()
 assert(teil(b,name)===aufbau,id+' doppelter Aufbau')
}

// Das aktive Gehäuse darf nach dem Rückbau auch keine Blenden, Kappen
// oder Teile auf der Ersatzgruppe zurücklassen.
for(const id of ['sg550','g36c']){
 const p=geraet(id),{b,g}=p
 p.fill(7);g.zweitMag=21;g.zweitAktiv=false;p.draw()
 function kontrolle(aktiv,reserve,bVorn){
  for(const [i,n] of [aktiv,reserve].entries()){
   const k=teil(b,'Kasten '+(i?'Reserve':'Aktiv'))
   teil(k,'Kennung '+((!!i)!==bVorn?'B':'A'))
   for(const bar of sichtbar(k,'Rest '+i))nah(bar.scale.y,n/30)
   const reihe=teil(k,'Doppelreihe '+i)
   assert.equal(reihe.children[0].geometry.drawRange.count,n*reihe.userData.indices)
  }
 }
 kontrolle(7,21,false)
 p.step({koppeln:true})
 const r=p.w.reload
 assert.equal(r.kind,'koppeln')
 p.phase(r,.15);kontrolle(7,21,false)
 p.phase(r,.74);kontrolle(21,7,true)
 p.phase(r,1.03);kontrolle(21,7,true)
 g.gehaeuse='none';p.draw()
 assert(!sichtbar(b,'Kasten Aktiv').length)
 assert(teil(b,'Koppelmagazin').children.some(o=>o.isMesh&&o.visible))
}

for(const id of ['carbine','sg553']){
 const p=geraet(id),{b,g}=p
 g.under={...neuesModul(),rounds:['normal']}
 p.fill(7);p.draw()
 const haupt=teil(b,'Hauptvorrat'),unten=teil(b,'Unterlaufvorrat'),wahl=teil(b,'Modulwahl')
 nah(haupt.scale.z,7/p.cap);nah(unten.scale.z,1);nah(wahl.position.y,9)
 p.step({under:true})
 p.step({},.16);assert(Math.abs(wahl.position.y)<8)
 p.step({},.25);nah(wahl.position.y,-9)
 p.step({pressed:true})
 assert.equal(g.under.rounds.length,0,id)
 assert(!unten.visible);nah(haupt.scale.z,7/p.cap)
 assert.equal(g.mag,7,id)
}

for(const n of [1,2,3]){
 const p=geraet('g11')
 p.fill(n);p.step({pressed:true})
 for(let j=1;j<=3;j++){
  if(j>1)p.step({},.035)
  const felder=[1,2,3].filter(i=>sichtbar(p.b,'Impuls '+i).length)
  assert.equal(felder.length,p.shots().length)
  assert.equal(felder.length,Math.min(j,n))
 }
 p.step({},.5);assert(!sichtbar(p.b,'Impuls 1').length)
}
{
 const p=geraet('g11',false),zeiger=teil(p.b,'Kanalzeiger')
 const voll=zeiger.position.z
 p.fill(5);p.draw()
 assert(zeiger.position.z>voll+200)
}
for(const optic of ['variable','scope']){
 const p=geraet('fern',true,{optic}),k=teil(p.b,'AWM · Schutzkappe')
 for(const [aim,ziel] of [[0,0],[.32,.1],[0,0],[.99,2],[.1,0]]){
  p.w.aim=aim;p.draw()
  if(ziel)assert(k.rotation.x>ziel)
  else nah(k.rotation.x,0)
 }
 p.g.gehaeuse='none';p.draw()
 assert(!sichtbar(p.b,'AWM · Schutzkappe').length)
}
for(const id of ['wa2000','g28','m95']){
 const p=geraet(id),{b,w,g}=p
 for(const stufe of [0,1]){
  g.zoom=w.optic=stufe;p.draw()
  if(id==='m95')nah(teil(b,'Zoomschieber').position.z,stufe?18:-18)
  else teil(b,stufe?'6×':'1×')
 }
 p.fill(1);p.step({reload:true});p.phase(p.w.reload,.54)
 if(id!=='m95')teil(b,'6×')
}
{
 const p=geraet('bow'),{b}=p
 const vier=teil(b,'Zählerfeld 4')
 nah(vier.rotation.z,0)
 p.step({pressed:true});p.step({},.04)
 assert(vier.rotation.z<-1)
 assert(!sichtbar(b,'Bolzenindex').length)
 p.step({},1.95);teil(b,'Bolzenindex')
}
{
 const p=geraet('s18'),{b}=p,fahne=teil(b,'Ladefahne')
 nah(fahne.rotation.x,0)
 p.fill(0);p.draw();assert(fahne.rotation.x<-1)
}
for(const id of ['lever','k31','an94','m82']){
 const p=geraet(id),{b}=p
 const name={lever:'Winchester · Hebelring',k31:'K31 · Riegelringe',an94:'AN-94 · Sichtschlitten',m82:'M82 · Rücklaufstreifen'}[id]
 const q=teil(b,name),vorher=lokal(q,b).z
 p.fill(1);p.step({pressed:true})
 p.step({},{lever:.39,k31:.38,an94:.039,m82:.08}[id])
 assert.equal(p.shots().length,1)
 if(id==='lever'){
  assert(q.parent.rotation.x>.25)
  assert(lokal(hand('R'),q).length()<160)
 }else assert(lokal(q,b).z>vorher+1,id+' Hub')
}
for(const id of ['fal','g3']){
 for(const frei of [true,false]){
  const p=geraet(id,frei),mag=teil(p.b,'mag')
  assert.equal(mag.position.z>0,frei,id+' Magazinsitz')
 }
}
for(const id of ['scar','m14ebr','svd','fal','rifle']){
 const p=geraet(id),b=p.b
 p.g.zoom=1;p.w.optic=1;p.w.aim=1;p.draw()
 const gl=teil(b,'Visierglas'),teile=[]
 b.traverseVisible(k=>{if(k.isMesh&&k.geometry.attributes.paint)teile.push(k)})
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 assert(strahl.intersectObjects([gl,...teile])[0]?.object===gl,id+' Seitenfenster verdeckt')
}
console.log('2.9b · 58 Gewehrmodelle, Prüfung, Nachladen, Rückbau, Sichtachsen, Unterlauf und Koppelmagazine')
