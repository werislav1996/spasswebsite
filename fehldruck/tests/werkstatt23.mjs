// node tests/werkstatt23.mjs
import assert from 'node:assert/strict'
import {W,rig,probe,hand,lokal,nah,V} from './animationsprobe.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {neu12} from './arsenal112-liste.mjs'
import {neu138} from './arsenal138-liste.mjs'
import {anzahlRahmen} from './werkstatt29a-liste.mjs'
import {montierbar,pruefeSuche} from './werkstatt-auswahl.mjs'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {config,groups,waehleTeil,hatZoom,validConfig,fitsSlot,canPair} from '../ausruestung.js'
import {rahmen26} from '../werkstatt-26.js'
import {gehaeuse} from '../werkstatt-teile.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {treffer} from '../werkstatt-suche.js'
import {radAktionen,waffenAktion} from '../aktionen.js'
const {benchModel}=await import('../arms.js')
const glas=rig.scene.getObjectByName('Okular')
const anzahl={steep:0,funnel:0,skeleton:0,target:0,bridge:0,variable:0,panorama:0,thermal:0}
const sicht35={spant:[],stufe:[],mulde:[]}
let modelle=0,sitze=0,sichtlinien=0,staende=0
function speichert(s){
 const neu=restore(JSON.stringify(s),s.op)
 assert(neu,W.current(s.w).id+' laden')
 assert.deepEqual(neu.w.install,s.w.install)
 assert.deepEqual(neu.w.slots,s.w.slots)
 staende++
}
function montage(id,neu){
 const s=newGame(false,'tower'),w=s.w
 s.t=2;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp',id==='lever'?'carbine':'lever']
 w.slots=[s.startSide,...s.startGuns].map(W.makeGun)
 const g=W.current(w),bestand=g.mag+g.reserve
 for(const next of [neu,config(g)]){
  assert(W.commitConfig(w,next,s.t),id)
  const r=w.install
  for(const f of [.3,.72,1.03]){
   const dt=r.start+f*r.duration-s.t
   s.t+=dt
   W.updateWeapons(s,{},dt)
   speichert(s)
  }
  assert.deepEqual(config(W.current(w)),next)
  assert.equal(W.current(w).mag+W.current(w).reserve,bestand)
 }
}
// Von oben auf den Gehäusedeckel prüfen. Die Unterkante des Visiers
// muss mindestens bis auf die Schiene reichen, auch beim Kurzgehäuse.
function sitzt(id,optic,h){
 const base=benchModel(id,{optic,gehaeuse:h})
 base.updateMatrixWorld()
 const g=base.getObjectByName('Visieraufnahme')
 const box=new THREE.Box3().setFromObject(g),pos=box.getCenter(new V())
 assert(!box.isEmpty())
 g.visible=false
 const teile=[]
 base.traverseVisible(k=>{if(k.isMesh&&k.geometry.attributes.paint)teile.push(k)})
 const liegtAuf=[0,-12,12].some(z=>{
  const strahl=new THREE.Raycaster(new V(.3,400,pos.z+z),new V(0,-1,0))
  const treffer=strahl.intersectObjects(teile)[0]
  return treffer&&treffer.point.y>=box.min.y-.01
 })
 assert(liegtAuf,[id,h,optic].join(' '))
 sitze++
}
for(const id of alle100){
 const g=W.makeGun(id),c=config(g),rows=groups(g)
 const werte=key=>rows.find(r=>r.key===key)?.options.map(o=>o.value)??[c[key]]
 const neu=key=>werte(key).filter(k=>Object.hasOwn(anzahl,k))
 const griffe=neu('grip'),visiere=neu('optic'),vorn=neu('support')
 for(const k of [...griffe,...visiere,...vorn])anzahl[k]++
 for(const key of ['grip','optic','support']){
  const liste=werte(key)
  assert.equal(new Set(liste).size,liste.length)
  for(const k of Object.keys(anzahl))assert.equal(validConfig(g,null,{...c,[key]:k}),liste.includes(k),id+' '+key+' '+k)
 }
 const serie=W.weaponSpec(probe(id).w)
 for(const grip of griffe){
  const bild=benchModel(id,{grip}),teil=bild.getObjectByName('Griff · '+grip)
  assert(teil&&!bild.getObjectByName('Seriengriff'),id+' '+grip)
  assert(new THREE.Box3().setFromObject(teil).getSize(new V()).y>85)
  for(const magazine of werte('magazine')){
   const profil={...c,magazine,grip}
   assert(validConfig(g,null,profil))
   const mods={[id]:{config:profil}}
   assert.deepEqual(decodeProfiles({version:9,mods}),{[id]:{config:profil}})
  }
  const spec=W.weaponSpec(probe(id,60,{grip}).w)
  assert.equal(spec.cap,serie.cap)
  assert.equal(spec.damage,serie.damage)
  if(grip==='funnel')nah(spec.empty,serie.empty*.91)
  if(grip==='steep')nah(spec.ads,serie.ads*.875)
  if(grip==='target')assert(spec.kick<serie.kick&&spec.settle<serie.settle)
  if(grip==='skeleton')assert(spec.kick>serie.kick&&spec.ads<serie.ads)
 }
 if(vorn.length){
  const p=probe(id,60,{support:'bridge'})
  p.draw()
  const griff=p.b.getObjectByName('Brückengriff')
  assert(griff.visible)
  assert(lokal(hand('L'),griff).length()<80,id+' Stützhand')
  nah(W.weaponSpec(p.w).settle,serie.settle*.84)
  if(canPair(id)){
   const paar=benchModel(id,{support:'bridge',akimbo:true,optic:'panorama',grip:griffe[0]})
   assert(!paar.getObjectByName('Brückengriff')&&!paar.getObjectByName('Panoramavisier'))
   assert.equal(paar.children.filter(n=>n.getObjectByName('Griff · '+griffe[0])).length,2)
  }
 }
 for(const optic of visiere){
  if(id==='quad')continue
  for(const h of ['none',...Object.keys(gehaeuse[id])])sitzt(id,optic,h)
  const p=probe(id,60,{optic})
  p.w.aim=1;p.draw()
  if(optic==='panorama'){
   const glasP=p.b.getObjectByName('Panoramavisier').getObjectByName('Visierglas')
   assert(!glas.visible&&!hatZoom(p.g))
   assert.equal(glasP.material.uniforms.holo.value,3)
   assert.equal(glasP.material.uniforms.lit.value,1)
   // Der mittlere Sehstrahl muss zuerst das echte Glas treffen.
   for(const h of ['none',...Object.keys(gehaeuse[id])]){
    p.g.gehaeuse=h
    p.draw()
    p.b.updateWorldMatrix(true,true)
    const strahl=new THREE.Raycaster(),teile=[glasP]
    strahl.setFromCamera({x:0,y:0},rig.camera)
    p.b.traverseVisible(k=>{if(k.isMesh&&k.geometry.attributes.paint)teile.push(k)})
    assert(strahl.intersectObjects(teile)[0]?.object===glasP,id+' '+h+' Sicht verdeckt')
    if(Object.hasOwn(sicht35,h))sicht35[h].push(id)
    sichtlinien++
   }
   nah(W.zoom(p.w),1)
   continue
  }
  assert(hatZoom(p.g)&&glas.visible)
  const ring=p.b.getObjectByName('Zoomring'),gross=optic==='variable'
  if(gross){
   nah(ring.rotation.z,0)
   if(id==='lever')assert.equal(waffenAktion(p.s).icon,'lever')
  }
  assert.equal(glas.material.uniforms.kind.value,gross?8:2)
  nah(W.zoom(p.w),gross?1:2)
  assert(radAktionen(p.s).some(a=>a.icon==='zoom'&&a.text.includes(gross?'6×':'5×')))
  p.step({aim:true,optik:true})
  assert.equal(p.g.zoom,1)
  p.step({aim:true},.1)
  if(gross)assert(glas.visible&&p.w.aim===1&&ring.rotation.z<0&&ring.rotation.z>-1.31)
  p.until(()=>p.w.optic===1&&p.w.aim===1,{aim:true})
  nah(W.zoom(p.w),gross?6:5)
  if(gross)nah(ring.rotation.z,-1.31)
  const merker=['rifle','fern','m82','vss'].includes(id)
  assert.equal(waehleTeil(p.g,'optic','iron').zoom,+merker)
  p.step({aim:true,optik:true})
  p.until(()=>p.w.optic===0&&p.w.aim===1,{aim:true})
  if(gross)nah(ring.rotation.z,0)
 }
 if(!griffe.length)continue
 modelle++
 const neuOptik=visiere.includes('variable')?'variable':visiere[0]??c.optic
 const next={...c,grip:griffe.at(-1),support:vorn[0]??c.support,optic:neuOptik,zoom:+hatZoom({id,optic:neuOptik})}
 montage(id,next)
}
assert.deepEqual(anzahl,{steep:45,funnel:12,skeleton:36,target:34,bridge:16,variable:29,panorama:49,thermal:16})
assert.equal(modelle,67)
pruefeSuche('brueckengriff',25,id=>montierbar(id,'support','bridge'))
pruefeSuche('Wärmebild',37,id=>id==='murmeltier'||montierbar(id,'optic','thermal'))
pruefeSuche('Wechselglas',46,id=>montierbar(id,'optic','variable'))
pruefeSuche('Panoramavisier',75,id=>montierbar(id,'optic','panorama'))
// Die ersten 100 und der Ausbau auf 112 behalten ihre eigenen
// Erwartungen. Bei späteren Ausgaben zählen nur die zusätzlichen Treffer.
const glas112=['martini','tkb059','fg42','ash12','f2000','neostead']
for(const [wort,alt,bis112,spaeter] of [
 ['brueckengriff',22,['tkb059','ash12','f2000'],[]],
 ['Wärmebild',23,glas112,['snake','javelin','intervention','m2',...neu138,'steinwaechter','alpenblick']],
 ['Wechselglas',40,glas112,[]],
 ['Panoramavisier',63,neu12,[]]
]){
 const liste=treffer(wort)
 assert.equal(liste.filter(id=>alle100.includes(id)).length,alt,wort)
 assert.deepEqual(liste.filter(id=>neu12.includes(id)),bis112,wort)
 assert.deepEqual(liste.filter(id=>!alle100.includes(id)&&!neu12.includes(id)),spaeter,wort)
}
assert.deepEqual(treffer('DMR Kapitel 7 Wechselglas').sort(),['g28','svd'])
assert.deepEqual(treffer('Glock 18 Trichtergriff'),['g18'])
// Frühere und später ergänzte Gehäuse müssen dieselbe freie Sicht bieten.
assert.deepEqual(sicht35,{
 spant:['vector','carbine','sg550','scar','g36c','rotation'],
 stufe:['mp','mp5','mp7','bizon','akm','aa12'],
 mulde:['m14ebr','g28']
})
const panorama=alle100.filter(id=>groups(W.makeGun(id)).some(r=>r.key==='optic'&&r.options.some(o=>o.value==='panorama')))
assert.equal(sichtlinien,panorama.reduce((n,id)=>n+1+anzahlRahmen(id),0))
// Die neuen Modelle haben auch eigene Leitern, Zielrahmen und Tragebügel.
for(const [id,[form]] of Object.entries(rahmen26)){
 const optik=groups(W.makeGun(id)).find(r=>r.key==='optic')
 for(const o of optik?.options??[])if(o.value!=='iron')sitzt(id,o.value,form)
}
console.log({modelle,anzahl,sitze,sichtlinien,staende})
