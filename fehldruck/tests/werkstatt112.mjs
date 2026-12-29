// Die Auswahl kommt aus dem echten Teilemenü. Die Kamera muss die
// montierte Baugruppe beim Spulen im Bild halten, auch im Hochformat.
import './swiss-three.mjs'
import assert from 'node:assert/strict'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,validConfig,setConfig} from '../ausruestung.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),optionen={low:true,mobile:true},kamera=werkstattkamera(rig,optionen)
const feld=new THREE.Frustum(),matrix=new THREE.Matrix4()
const arten={optic:0,muzzle:0,barrel:0,vorderschaft:0,grip:0,schaft:0}
const auswahl=new Set(),fehler=[],titel=new Set()
let bilder=0,filme=0,neu=0,bild
const gl={domElement:{},compile(){},clearDepth(){},render(root,k){
 if(root.isScene||!k.isOrthographicCamera)return
 k.updateMatrixWorld()
 matrix.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
 feld.setFromProjectionMatrix(matrix)
 let sichtbar=false
 root.traverseVisible(o=>{
  if(!sichtbar&&o.isMesh&&o.geometry.attributes.paint&&feld.intersectsObject(o))sichtbar=true
 })
 bild=sichtbar&&matrix.elements.every(Number.isFinite)&&matrix.elements.map(x=>Math.round(x*1e6))
 bilder++
}}
function film(g,p){
 const s=structuredClone(g),m={config:config(g)}
 const f=vorfuehrung(g,m,p.art,p.wechsel),clip=f.ablauf()
 if(p.wechsel==='bogen111'){
  assert.deepEqual(clip.marken.map(o=>o.art),['hoch111','anlegen','absetzen','flach111'])
  assert(f.zeige(.7).w.hoch120&&!f.zeige(1.8).w.hoch120)
  assert(!f.zeige(0).w.hoch120)
 }
 function pose(t){
  bild=null
  kamera.bild(gl,f.zeige(t),0,clip,t,p.art,p.kamera,{...p,probe:p,dauer:f.dauer,zoom:100,haende:true})
  if(!bild)fehler.push([p.name,t,'kein Bild'])
  return bild
 }
 optionen.motion=false
 gl.domElement={width:920,height:510}
 const anfang=pose(0)
 pose(f.dauer*.55)
 pose(f.dauer)
 assert.deepEqual(pose(0),anfang,p.name)
 gl.domElement={width:390,height:844}
 optionen.motion=true
 pose(f.dauer*.43)
 assert.deepEqual(g,s,p.name)
 filme++
}
for(const [version,n] of [['10.8',3],['10.9',21],['11.0',8],['11.1',142],['11.2',142]])assert.equal(treffer(version).length,n,version)
for(const id of modelle){
 const b={id,...config({id})},serie=vorfuehrproben(b)
 if(id==='mortar')film(current(schiessstand(id).w),serie.find(p=>p.wechsel==='bogen111'))
 for(const {key,options} of groups(b)){
  if(!Object.hasOwn(arten,key))continue
  for(const {value,disabled} of options){
   if(disabled||value===b[key])continue
   const c=waehleTeil(b,key,value)
   if(c[key]!==value||!validConfig(b,null,c))continue
   arten[key]++
   const g={id,...c},liste=vorfuehrproben(g)
   const probe=liste.find(p=>(p.key112??p.key110??p.key106??p.key101)===key&&
    (p.teil112??p.teil110??p.teil106??p.teil101)===value)
   assert(probe?.kamera==='detail'&&!probe.montage81,id+'/'+key+'/'+value)
   if(!probe.teil112)continue
   neu++
   if(titel.has(probe.name))fehler.push([id,probe.name,'doppelt'])
   titel.add(probe.name)
   if(!treffer('Sonderprobe '+probe.name).includes(id))fehler.push([id,probe.name,'Suche'])
   const form=key+'/'+value
   if(!auswahl.has(form)||process.argv.includes('--alle')){
    auswahl.add(form)
    film(current(schiessstand(id,{[id]:{config:c}}).w),probe)
   }
  }
 }
}
console.log({arten,neu,filme,bilder,fehler:fehler.length})
assert.deepEqual(fehler,[])
assert.deepEqual(arten,{optic:442,muzzle:260,barrel:466,vorderschaft:250,grip:745,schaft:521})

// Spät gebaute Varianten benötigen im abgewählten Zustand keine
// Weltmatrizen. Das Wiedereinblenden muss die echten Matrizen herstellen.
for(const [id,key,teil] of [['gotthard','schaft','raute106'],['fg42','barrel','fenster106']]){
 const s=schiessstand(id),g=current(s.w),serie=config(g)
 const c=waehleTeil(g,key,teil)
 setConfig(g,c)
 const a=rig.probe(gl,s,optionen)[0]
 const teil3d=(key==='schaft'?a.schulter:a.laeufe)[teil]
 assert(teil3d.visible)
 const vorher=teil3d.matrixWorld.clone()
 setConfig(g,serie)
 rig.probe(gl,s,optionen)
 assert(!teil3d.visible)
 teil3d.matrixWorld.makeTranslation(77,88,99)
 rig.probe(gl,s,optionen)
 assert.equal(teil3d.matrixWorld.elements[12],77)
 setConfig(g,c)
 rig.probe(gl,s,optionen)
 assert(teil3d.visible&&teil3d.matrixWorld.equals(vorher))
}
