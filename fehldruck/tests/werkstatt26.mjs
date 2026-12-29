// node tests/werkstatt26.mjs
import assert from 'node:assert/strict'
import {pruefeKatalog} from './werkstatt-auswahl.mjs'
import './swiss-three.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {vorschlaege,entwurf,geaendert} from '../werkstatt-vorschlag.js'
import {belag} from '../werkstatt-belag.js'
import {canPair,waehleTeil,config,groups,validConfig} from '../ausruestung.js'
import {GUNS,current,makeGun,weaponSpec,commitConfig,updateWeapons,planGun} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {saveProfiles,profiles} from '../werkstatt-profil.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
pruefeKatalog()
assert.equal(new Set(modelle.map(id=>GUNS[id].name)).size,modelle.length)
pruefeKatalog(Object.keys(vorschlaege))
assert.equal(new Set(Object.values(vorschlaege).map(v=>v.text)).size,modelle.length)
const muster=Object.fromEntries(alle100.map(id=>[id,entwurf(id)]))
const bestand={pistol:{config:{...config({id:'pistol'}),grip:'rush'}}}
assert(saveProfiles(bestand))
let paare=0,teile=0
// Prüfen, dass das Relief auf der Aussenseite liegt. Ein vorhandenes
// Griffobjekt allein erkennt vom Gehäuse verdeckte Schalen nicht.
function belegSichtbar(id,model,griff){
 if(id==='bar')return // Zwei ringförmige Wicklungen ohne seitliche Schalen.
 const {hell,dunkel}=belag(id),mesh=griff.children.find(o=>o.isMesh)
 const {position,paint}=mesh.geometry.attributes,farbe=paint.array
 const ray=new THREE.Raycaster(),v=new THREE.Vector3(),richtung=new THREE.Vector3()
 for(const seite of [-1,1]){
  let zahl=0,frei=0
  for(let i=0;i<position.count;i+=3){
   const k=i*4,rgb=(farbe[k]<<16)+(farbe[k+1]<<8)+farbe[k+2]
   if(rgb!==hell&&rgb!==dunkel)continue
   v.fromBufferAttribute(position,i)
   if(v.x*seite<=0)continue
   v.applyMatrix4(mesh.matrixWorld)
   v.x+=500*seite
   ray.set(v,richtung.set(-seite,0,0))
   const hit=ray.intersectObject(model,true).find(t=>t.object.material.side===THREE.FrontSide)
   if(hit&&hit.distance>=499.3)frei++
   zahl++
  }
  assert(zahl>0&&frei>=zahl*.6,id+' Sicht auf Belag '+seite+' · '+frei+'/'+zahl)
 }
}
function griffprobe(id,profil,n){
 const model=benchModel(id,profil)
 const griffe=[]
 model.traverseVisible(k=>{if(k.userData.griff)griffe.push(k)})
 assert.equal(griffe.length,n,id+' Griffanzahl')
 for(const k of griffe){
  assert.equal(k.userData.griff,'struktur',id)
  const masse=new THREE.Box3().setFromObject(k).getSize(new THREE.Vector3()).toArray()
  assert(masse.every(v=>Number.isFinite(v)&&v>0&&v<1800),id+' Griff '+masse)
  if(n===1)belegSichtbar(id,model,k)
 }
}
function patronen(g){
 return (g.mag||0)+(g.left||0)+(g.zweitMag||0)+(g.reserve||0)+Object.values(g.stock||{}).reduce((a,b)=>a+b,0)
}
for(const id of alle100){
 const p=muster[id],c=p.config,serie=config({id})
 assert(validConfig({id},null,c),id)
 assert.equal(c.grip,'struktur')
 assert.equal(c.akimbo,false)
 const liste=geaendert(id,c)
 teile+=liste.length
 assert.equal(liste.find(t=>t.key==='grip').teil,belag(id).name,id)
 assert(treffer(belag(id).name).includes(id),id+' in Suche')
 for(const r of groups({id,...c})){
  assert.equal(new Set(r.options.map(o=>o.value)).size,r.options.length,id+' '+r.key)
  assert.equal(new Set(r.options.map(o=>o.label)).size,r.options.length,id+' '+r.label)
  assert(r.options.every(o=>o.label),id+' '+r.label)
  const o=r.options.find(o=>o.value===c[r.key])
  assert(o&&!o.disabled,id+' '+r.key+' '+o?.disabled)
 }
 const s=schiessstand(id,{[id]:p}),w=s.w,g=current(w)
 assert.deepEqual(config(g),c,id+' am Schiessstand')
 assert.deepEqual(profiles(),bestand)
 assert.notEqual(w.mods[id],p)
 const basis=makeGun(id),nurGriff=planGun(basis,null,{...serie,grip:'struktur'}).gun
 assert.deepEqual(weaponSpec(w,basis),weaponSpec(w,nurGriff),id+' Spielwerte')
 const vorher=patronen(g)
 for(const ziel of [serie,c]){
  assert(commitConfig(w,ziel,s.t),id+' Wechsel')
  const dauer=w.install.duration
  s.t+=dauer+.01
  updateWeapons(s,{},dauer+.01)
  assert.deepEqual(config(current(w)),ziel,id+' montiert')
  assert.equal(patronen(current(w)),vorher,id+' Munitionsbilanz')
 }
 griffprobe(id,p,1)
 if(canPair(id)){
  const paar={config:waehleTeil({id,...serie,grip:'struktur'},'akimbo',true)}
  assert(validConfig({id},null,paar.config))
  griffprobe(id,paar,2)
  paare++
 }
}
assert.equal(paare,33)
assert(saveProfiles(muster))
assert.deepEqual(profiles(),muster)
assert.deepEqual(entwurf('pistol',{load:'normal',variant:'match'}),{...muster.pistol,load:'normal'})
assert.equal(teile,240)
assert.throws(()=>entwurf('constructor'),RangeError)
assert.throws(()=>entwurf('unbekannt'),RangeError)
console.log(modelle.length+' Vorschläge mit eindeutigen Namen, '+teile+' Einstellungen für die ersten '+alle100.length+' Modelle, '+paare+' Paare, Griffgeometrie, Vorschau, Profile, Rückbau und Munitionsbilanz bestanden.')
