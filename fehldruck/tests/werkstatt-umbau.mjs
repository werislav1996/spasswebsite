import {anzahlRahmen} from './werkstatt29a-liste.mjs'
// node tests/werkstatt-umbau.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {laufDelta} from '../arms-punkte.js'
import {restore} from '../save.js'
import {makeGun,current,commitConfig,updateWeapons} from '../weapons.js'
import {capacity,config,fitsSlot,groups,validConfig} from '../ausruestung.js'
import {gehaeuse,schaefte} from '../werkstatt-teile.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {waermeVisier,waermeSicht,waermePerson} from '../swiss-waerme.js'

globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const neu=['fern','xm25','fmg9','svd','m14ebr','g28','sg550sn','stgw57','pkm']
const modelle=Object.keys(schaefte)
const trommelModelle='aa12 akm alien ash12 aug b93 bren carbine compact eagle f2000 famas fern fg42 fmg9 g18 g28 g36c gyrojet intervention lewis lmg m14ebr m1911 m60 m82 m92 m95 mac10 mg42 mp mp5 mp7 mp9 p08 p210 pistol ppsh rifle scar sg550 sg550sn shield snake stgw57 svd thompson uzi vector vss vz61 wa2000 xm25'.split(' ')
const trommeln=modelle.filter(id=>capacity({id,magazine:'drum'}))
assert.deepEqual(trommeln.sort(),trommelModelle)
assert.deepEqual(Object.keys(gehaeuse).sort(),modelle.slice().sort())
function start(id){
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.t=2
 return s
}
function speichern(s){
 const q=restore(JSON.stringify(s),s.op)
 assert(q,current(s.w).id+' Spielstand')
 assert.deepEqual(current(q.w),current(s.w))
 assert.deepEqual(q.w.install,s.w.install)
 return q
}
// Altstand vor Einführung des eigenen Platzes, einschliesslich einer
// angefangenen Montage. Waffenteile und Reserven nach der Migration prüfen.
{
 const s=start('fern'),g=current(s.w)
 assert(commitConfig(s.w,{...config(g),magazine:'drum'},s.t))
 const alt=JSON.parse(JSON.stringify(s,(k,v)=>k==='gehaeuse'?undefined:v))
 const geladen=restore(JSON.stringify(alt),alt.op)
 assert(geladen)
 assert.deepEqual(geladen.w.install,s.w.install)
 assert.deepEqual(current(geladen.w),g)
 const c={...config(g),extra:'sportchassis'}
 delete c.gehaeuse
 const mods=decodeProfiles({version:8,mods:{fern:{config:c}}})
 assert.deepEqual(mods.fern.config,{...config(g),gehaeuse:'sportchassis'})
}
let anzahl=0
for(const id of [...neu,'mp9','g18']){
 const serie=makeGun(id),teile=groups(serie),wahl=teile.find(k=>k.label==='Gehäuse')
 const formen=Object.keys(gehaeuse[id]||{})
 if(formen.length){
  assert.equal(formen.length,anzahlRahmen(id),id)
  assert.deepEqual(wahl.options.map(o=>o.value),['none',...formen])
 }else assert(!wahl)
 assert(!validConfig(serie,null,{...config(serie),extra:'unbekannt'}))
 for(const extra of [...formen,'none']){
  const c={...config(serie),gehaeuse:extra,schaft:'none',magazine:id==='pkm'?'standard':'drum'}
  assert(validConfig(serie,null,c),id+' '+extra)
  const mods={[id]:{config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const b=benchModel(id,c),find=k=>b.getObjectByName(k)
  if(formen.length){
   assert.equal(!!find('Seriengehäuse'),extra==='none')
   for(const k of formen)assert.equal(!!find('Gehäuse · '+gehaeuse[id][k][0]),extra===k)
   const serie=benchModel(id),anker='Anker · Mündungsaufsatz'
   const ziel=serie.getObjectByName(anker).position.clone()
   ziel.z-=laufDelta({id,...c})
   assert(find(anker).position.equals(ziel),id+' Mündung')
  }
  assert(!find('Serienschaft')&&!find('Schulterstütze'),id)
  if(neu.includes(id))assert(find('Abschlusskappe'),id)
  if(c.magazine==='drum'){
   const trommel=find('Magazin · drum').getObjectByName('Trommel · '+id)
   assert(trommel,id)
   if(id!=='g18')assert.equal(trommel.rotation.y,0,id+' Längsachse')
  }
  const s=start(id),w=s.w,g=current(w),bestand=g.mag+g.reserve
  assert(commitConfig(w,c,s.t),id)
  const dauer=w.install.duration
  for(const zeit of [.21,.45,.39]){
   s.t+=zeit*dauer
   updateWeapons(s,{},zeit*dauer)
   speichern(s)
  }
  assert(!w.install)
  assert.deepEqual(config(current(w)),c)
  assert.equal(current(w).mag+current(w).reserve,bestand,id)
  anzahl++
 }
}
const optiken=modelle.filter(id=>groups(makeGun(id)).some(k=>k.key==='optic'&&k.options.some(o=>o.value==='thermal')))
assert.deepEqual(optiken.sort(),['alpenblick','ash12','carbine','f2000','fern','fg42','g28','gotthard','intervention','javelin','m14ebr','m2','m82','m95','martini','neostead','quad','rifle','s18','scar','sg550','sg550sn','sg553','snake','steinwaechter','svd','tkb059','vss','xm25'])
// Beim Murmeltier sitzt das Wärmebild in der Drohnenkamera. Der
// Bediener braucht dafür kein montiertes Wärmebildvisier.
{
 const s=start('murmeltier')
 for(const modus of [0,1,2]){
  s.boden138={modus,dienst:'hand'}
  assert.equal(waermeVisier(s),modus===2)
 }
}
for(const id of optiken){
 const s=start(id),w=s.w,g=current(w)
 g.optic='thermal'
 for(const zoom of [0,1]){
  g.zoom=zoom
  assert(validConfig(g,null,config(g)))
  w.aim=.7
  assert(!waermeVisier(s))
  w.aim=1
  assert(waermeVisier(s))
  const label=groups(g).find(k=>k.key==='zoom').options[zoom].label
  assert(label.includes(zoom?'5×':'2×'))
  assert(waermeSicht(s,{fov:63}))
  for(const key of ['outgoing','inspect','install']){
   w[key]={}
   assert(!waermeVisier(s),key)
   w[key]=null
  }
  for(const seat of ['tank','ac']){
   const panzer={kind:'tank',waerme:false}
   s.sw={seat,ride:{flotte:[panzer]}}
   assert(!waermeVisier(s))
   assert.equal(waermeSicht(s,{fov:53}),seat==='ac')
   assert(!waermeSicht(s,{fov:54}))
   panzer.waerme=true
   assert.equal(waermeSicht(s,{fov:54}),seat==='tank')
  }
  delete s.sw
 }
 g.optic='scope'
 assert(!waermeVisier(s))
}
// Der gleiche Körper bleibt tiefengeprüft und erhält nach dem Absetzen
// sein bisheriges Material zurück, auch wenn er inzwischen abgekühlt ist.
const figur=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial())
const stoff=mesh.material
mesh.geometry.setAttribute('color',new THREE.Float32BufferAttribute([1,1,1],3))
figur.add(mesh)
waermePerson(figur,true,{hp:10},1)
assert(mesh.material.depthTest&&mesh.material.uniforms.warm.value===1)
waermePerson(figur,true,{hp:0,dead:1},3)
assert(mesh.material.uniforms.warm.value<.1)
waermePerson(figur,false)
assert.equal(mesh.material,stoff)
console.log(anzahl+' Umbauten mit Zwischenständen und '+optiken.length+' Wärmebildvisiere geprüft')
