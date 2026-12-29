// Die Zeichenspannen im echten Handmodell prüfen, einschliesslich der
// beiden getrennt entnehmbaren Magazine der Snake und des Stativbetriebs.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,waehleTeil,validConfig,capacity} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {setRounds} from '../munition.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel,aufsetzen142}=await import('../arms.js')
const rig=createArms({vorladen:false}),gl={domElement:{width:390,height:844},compile(){}}
const bild=s=>rig.probe(gl,s,{low:true,mobile:true})[0]
const behaelter={
 lmg:['drum'],pkm:['standard','light','long'],ppsh:['drum'],thompson:['drum'],
 mg34:['standard','long','light'],m1919:['standard','long'],lewis:['standard','drum'],
 chauchat:['standard'],dp27:['standard','long'],mag58:['standard','long','light'],
 rpd:['standard','light'],ash12:['drum'],calico:['standard','long','light'],f2000:['drum'],
 alien:['standard','long','stick','drum'],af2011:['standard','long','stick','clear','twin'],
 snake:['standard','long','drum','clear','compactDrum'],chronos:['long','stick'],
 tomahawk:['long','stick'],m2:['standard','light','long'],
 steinwaechter:['standard','light','long','beltDrum']
}
let varianten=0,staende=0,wechsel=0,rollen=0
function stand(q,n){
 assert.equal(q.visible,n>0)
 for(const mesh of q.children){
  assert(Number.isFinite(q.userData.indices))
  assert.equal(mesh.geometry.drawRange.count,n*q.userData.indices)
  assert(mesh.geometry.drawRange.count<=mesh.geometry.index.count)
 }
}
function lager(f,n){
 assert.equal(f.mag.userData.rest,n)
 if(f.rechts109){
  const links=f.mag.userData.links109
  stand(f.rounds,links)
  stand(f.rechts109,n-links)
 }else stand(f.rounds,n)
}
for(const [id,typen] of Object.entries(behaelter))for(const k of typen){
 const name=id+'/'+k,basis={id,...config({id})},c=waehleTeil(basis,'magazine',k)
 assert(k===c.magazine&&validConfig(basis,null,c),name)
 const profil={config:c},s=schiessstand(id,{[id]:profil}),g=current(s.w),cap=capacity(g)
 s.t=5
 assert.equal(g.magazine,k,name)
 const hole=a=>id==='lmg'?a.rolle109:a.feeder[k]
 const a=bild(s),f=hole(a),neu=a.spareFeeder?.[k]
 if(f.links104)rollen++
 if(neu){
  for(const teil of f.rechts109?['rounds','rechts109']:['rounds']){
   const alt=f[teil].children[0].geometry,ersatz=neu[teil].children[0].geometry
   assert.notEqual(alt.drawRange,ersatz.drawRange)
   assert.equal(alt.index,ersatz.index)
   for(const [key,wert] of Object.entries(alt.attributes))assert.equal(wert,ersatz.attributes[key])
  }
 }
 for(let n=0;n<=cap;n++){
  setRounds(g,Array(n).fill('normal'))
  bild(s)
  lager(f,n)
  staende++
 }
 const voll=benchModel(id,profil,false,false,g)
 assert.equal(getrennt(voll).length,1,name)
 if(id==='snake'){
  for(const [links,rechts] of [[0,cap/2],[cap/2,0],[4,2],[1,3]]){
   setRounds(g,Array(links+rechts).fill('normal'))
   g.links128=links
   bild(s)
   stand(f.rounds,links)
   stand(f.rechts109,rechts)
   for(const [rad,n] of [[f.links104,links],[f.rechts104,rechts]]){
    if(rad)assert.equal(rad.rotation.z===0,n===cap/2)
   }
  }
  const halb=benchModel(id,profil,false,false,{...g,mag:cap/2,links128:0})
  assert(!halb.getObjectByName('Sichtpatronen'))
  stand(halb.getObjectByName('Sichtpatronen · rechts'),cap/2)
  stand(voll.getObjectByName('Sichtpatronen'),cap/2)
  setRounds(g,Array(cap).fill('normal'))
 }
 if(id==='steinwaechter'){
  const ding={waffe:new THREE.Group()},aktualisieren=aufsetzen142(ding,g)
  const rad=ding.waffe.getObjectByName('Spannrad 104 · 0')
  for(const n of [cap,cap-1,1,0,cap]){
   aktualisieren(n)
   stand(ding.waffe.getObjectByName('Sichtpatronen'),n)
   stand(voll.getObjectByName('Sichtpatronen'),cap)
   if(k==='beltDrum')assert.equal(rad.rotation.z===0,n===cap)
  }
 }
 // Auch beim Zurückspulen darf das Ersatzmagazin die noch eingesteckte
 // Ladung nicht überschreiben. Die Minimi tauscht am selben Gurtträger.
 const film=vorfuehrung(g,profil,'reload','leer')
 let tausch=false
 for(const t of [0,.19,.39,.47,.54,.61,.76,.94,1,.54,0]){
  const m=bild(film.zeige(film.dauer*t)),alt=hole(m)
  lager(alt,alt.mag.userData.rest)
  if(m.spare?.visible&&neu?.mag.visible){
   lager(neu,neu.mag.userData.rest)
   if(neu.mag.userData.rest===cap)tausch=true
  }
  if(id==='lmg'&&alt.mag.userData.rest===cap)tausch=true
  if(!t)assert.equal(alt.mag.userData.rest,0,name)
  if(t===1)assert.equal(alt.mag.userData.rest,cap,name)
 }
 assert(tausch,name)
 wechsel++
 varianten++
}
assert.deepEqual([varianten,rollen,staende,wechsel],[51,17,3480,51])
console.log({varianten,rollen,staende,wechsel})
