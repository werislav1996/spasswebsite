// Neue Sonderproben mit gültigen Katalogteilen. Die Zeit lässt sich
// in beiden Richtungen ändern, ohne das geladene Exemplar anzutasten.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {treffer} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {current,capacity} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {formen94,ids94,titel94,zusatzproben94} from '../werkstatt-94.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
const hand=rig.scene.getObjectByName('Hand-L')
const gelenke=['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(n=>hand.getObjectByName(n))
let name,bild,bilder=0,katalog=0,neu=0,filme=0,vorschub=0
const matrix=new THREE.Matrix4(),feld=new THREE.Frustum()
const gl={
 domElement:{width:940,height:521},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  matrix.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
  feld.setFromProjectionMatrix(matrix)
  let sichtbar=false
  root.traverseVisible(o=>{
   if(o.isMesh&&o.geometry.attributes.paint&&!sichtbar&&feld.intersectsObject(o))sichtbar=true
  })
  assert(sichtbar,name+' leeres Kamerabild')
  const runden=x=>Math.round(x*100000)
  const finger=gelenke.flatMap(o=>o.rotation.toArray().slice(0,3))
  assert([...matrix.elements,...finger].every(Number.isFinite),name)
  bild={kamera:matrix.elements.map(runden),finger:finger.map(runden)}
  bilder++
 }
}
const titel=new Set(),fahrten=new Set()
const optionen=(g,key)=>groups(g).find(q=>q.key===key)?.options.filter(t=>!t.disabled)??[]
const ids=process.argv.length>2?process.argv.slice(2):ids94
for(const id of ids){
 const b={id,...config({id})}
 for(const [mag,o] of Object.entries(formen94[id])){
  name=id+'/'+mag
  assert.equal(o.teil94,mag,name)
  assert(!titel.has(o.name),name)
  titel.add(o.name)
  const weg=JSON.stringify([o.ort,o.fahrt91.ziel,o.yaw,o.pitch,o.fahrt91.schwenk])
  assert(!fahrten.has(weg),name)
  fahrten.add(weg)
  assert(titel94(id).includes(o.name)&&treffer('Sonderprobe '+o.name).includes(id),o.name)
  const sitze=new Set()
  for(const {value:h} of optionen(b,'gehaeuse')){
   const a={id,...waehleTeil(b,'gehaeuse',h)}
   if(!optionen(a,'magazine').some(q=>q.value===mag))continue
   const c=waehleTeil(a,'magazine',mag)
   if(c.gehaeuse!==h||c.magazine!==mag||!validConfig(b,null,c))continue
   name=[id,h,mag].join('/')
   const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
   assert.deepEqual(config(g),c,name)
   assert(!zusatzproben94({...g,akimbo:true}).length,name)
   const basis=vorfuehrproben({...g,magazine:'standard'})
   const extra=vorfuehrproben(g).filter(t=>!basis.some(q=>q.name===t.name))
   assert(extra.includes(o),name)
   if(extra.length===1)neu++
   katalog++
   // Für jede zur Verfügung stehende Gehäuseposition einmal prüfen,
   // damit Vorder- und Hinteraufnahme das bewegte Magazin zeigen.
   const [teil]=rig.probe(gl,schiessstand(id,{[id]:profil}),{low:true})
   const sitz=teil.magHome.join(',')
   if(sitze.has(sitz))continue
   sitze.add(sitz)
   const vorher=structuredClone({profil,g})
   const f=vorfuehrung(g,profil,o.art,o.wechsel),clip=f.ablauf()
   function pose(t){
    bild=null
    kamera.bild(gl,f.zeige(t),0,clip,t,o.art,'detail',{...o,probe:o,zoom:100,haende:true})
    assert(bild,name)
    return {...bild,mag:teil.mag.position.toArray(),ersatz:teil.spare.position.toArray()}
   }
   const start=pose(0)
   const schuss=clip.marken.find(m=>m.art==='shot')
   if(o.art==='shot')assert(schuss,name)
   const u=schuss?schuss.zeit+.017:f.dauer*.52
   const mitte=pose(u)
   assert.notDeepEqual(mitte.kamera,start.kamera,name+' Kamerafahrt')
   if(schuss){
    const {schacht,rounds,mag:kasten}=teil.feeder[mag]
    const n=kasten.userData.rest
    assert(schacht&&rounds.position.y<0,name+' Nachrücken')
    assert.equal(rounds.children[0].geometry.drawRange.count,n*rounds.userData.indices,name)
    const y=-schacht.userData.h*n/schacht.userData.n
    assert(Math.abs(schacht.children[0].position.y-y-rounds.position.y)<.0001,name)
    pose(u+.12)
    assert.equal(rounds.position.lengthSq(),0,name)
    assert(Math.abs(schacht.children[0].position.y-y)<.0001,name)
    vorschub++
   }else{
    assert.notDeepEqual(mitte.finger,start.finger,name+' Handwechsel')
    assert(clip.marken.some(m=>m.art==='lock'),name)
    const ende=current(f.zeige(f.dauer).w)
    assert.equal(ende.mag,capacity(g),name)
    if(o.wechsel==='koppeln')assert.equal(ende.zweitMag,0,name)
   }
   pose(f.dauer*.74)
   pose(f.dauer)
   assert.deepEqual(pose(u),mitte,name+' Rücksprung')
   assert.deepEqual({profil,g},vorher,name+' Profil')
   filme++
  }
  assert(sitze.size,name+' ohne Gehäuse')
 }
}
// Auch ein einzelner verbleibender Schuss wird nur in seiner Schiene
// gezeigt. Der Federfuss bleibt beim Befüllen am gleichen Anschlag.
let staende=0
if(ids.includes('tkb059')){
 const id='tkb059',c=waehleTeil({id,...config({id})},'magazine','clear')
 const s=schiessstand(id,{[id]:{config:c}}),g=current(s.w)
 for(let n=capacity(g);n>=0;n--){
  g.mag=n
  const [a]=rig.probe(gl,s,{low:true})
  const {block94,round}=a.feeder.clear
  for(let i=0;i<3;i++){
   const platte=block94.children[i],feder=platte.children[0]
   const zahl=Math.floor((n+2-i)/3)
   assert.equal(round.children[i].visible,zahl>0)
   assert.equal(platte.position.y,-9-zahl*block94.userData.schritt)
   if(feder.visible)assert(Math.abs(platte.position.y-128*feder.scale.y+block94.userData.h-10)<1e-5)
  }
  staende++
 }
}
console.log({modelle:ids.length,titel:titel.size,katalog,neu,filme,bilder,vorschub,staende})
if(process.argv.length===2){
 assert.equal(ids.length,27)
 assert.equal(titel.size,30)
 assert(katalog>=264&&neu>=233&&vorschub>=5)
 assert.deepEqual(new Set(treffer('9.4')),new Set(ids94))
}
