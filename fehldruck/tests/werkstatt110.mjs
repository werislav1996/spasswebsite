// Montage, Vorführungen und die beweglichen Aufnahmen in der Handkamera.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,waehleTeil,setConfig} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {ids110,titel110,vorne110} from '../werkstatt-110.js'
import {treffer} from '../werkstatt-suche.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),optionen={low:true,mobile:true},kamera=werkstattkamera(rig,optionen)
let bild,filme=0,kombinationen=0,ohneSchaft=0
const gl={domElement:{width:390,height:844},compile(){},clearDepth(){},render(root,k){
 if(root.isScene||!k.isOrthographicCamera)return
 k.updateMatrixWorld()
 bild=new THREE.Matrix4().multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
}}
const probe=s=>rig.probe(gl,s,optionen)[0]
const option=(g,k)=>groups(g).find(o=>o.key===k).options.filter(q=>!q.disabled).map(q=>q.value)
assert.deepEqual(new Set(treffer('11.0')),new Set(ids110))
assert.equal(ids110.length,8)
for(const id of ids110){
 const basis={id,...config({id})},titel=new Set(titel110(id)),formen=new Set()
 const key=vorne110[id]?'vorderschaft':'gehaeuse'
 for(const teil of option(basis,key).filter(k=>k.endsWith('110'))){
  const name=id+'/'+teil,c=waehleTeil(basis,key,teil),m={config:c}
  assert(c[key]===teil&&validConfig(basis,null,c),name)
  const s=schiessstand(id,{[id]:m}),g=current(s.w)
  const liste=vorfuehrproben(g).filter(q=>q.teil110)
  assert.equal(liste.length,1,name)
  const p=liste[0]
  assert(p.key110===key&&p.teil110===teil&&titel.delete(p.name),name)
  assert(treffer('Sonderprobe '+p.name).includes(id),p.name)
  const f=vorfuehrung(g,m,p.art,p.wechsel),clip=f.ablauf()
  let start,bewegung=0
  const zeiten=[0,.21,.39,.54,.7,.81,1].map(u=>u*f.dauer)
  for(const marke of clip.marken)if(marke.art==='shot')zeiten.push(marke.zeit+.024)
  for(const t of zeiten.sort((x,y)=>x-y)){
   const zustand=f.zeige(t)
   const a=probe(zustand),modell=vorne110[id]?a.vorn:a.rahmenAktiv
   assert(modell.visible,name)
   if(!t){
    assert.equal(getrennt(a.body).length,1,name)
    const geo=modell.children[0].geometry
    geo.computeBoundingBox()
    formen.add(geo.boundingBox.getSize(new THREE.Vector3()).toArray().map(Math.round).join())
   }
   if(vorne110[id]){
    assert(modell.parent===a.neu.pumpe,name)
    const z=modell.parent.position.z
    if(!t)start=z
    bewegung=Math.max(bewegung,start-z)
    if(t===f.dauer)assert(Math.abs(z-start)<.001,name+' Rückweg')
   }
   if(id==='mortar'||id==='af2011'){
    const q=modell.gelenkTeil
    assert(q.visible&&q.parent===(id==='mortar'?a.neu.klappe:a.slide),name)
    bewegung=Math.max(bewegung,Math.abs(id==='mortar'?q.parent.rotation.x:q.parent.position.z))
   }
   if(t===0||t===zeiten[3]||t===f.dauer){
    bild=null
    kamera.bild(gl,zustand,0,clip,t,p.art,p.kamera,{...p,probe:p,dauer:f.dauer,zoom:100,haende:true})
    assert(bild?.elements.every(Number.isFinite),name+' Kamera')
    const feld=new THREE.Frustum().setFromProjectionMatrix(bild)
    assert(feld.intersectsObject(modell.children[0]),name+' Bildausschnitt')
   }
  }
  if(vorne110[id])assert(bewegung>60,name+' Pumpweg')
  if(teil==='offen110')assert(bewegung>1,name+' Ladeklappe')
  if(id==='af2011')assert(bewegung>30,name+' Schlitten')
  filme++
  // Auch die älteren Schlitten- und Gabelgehäuse müssen beide Griffe tragen.
  if(vorne110[id])for(const h of option(g,'gehaeuse')){
   const q=waehleTeil({id,...c},'gehaeuse',h)
   assert(q.gehaeuse===h&&q.vorderschaft===teil&&validConfig(basis,null,q),name+'/'+h)
   setConfig(g,q)
   const a=probe(s)
   assert(a.vorn.visible&&a.vorn.parent===a.neu.pumpe,name+'/'+h)
   assert.equal(getrennt(a.body).length,1,name+'/'+h)
   kombinationen++
  }
  // Ohne Schaft dürfen keine Anbauteile oder Visierfüsse frei schweben.
  if(key==='gehaeuse'){
   const kurz=waehleTeil({id,...c},'schaft','none')
   for(const optik of option({id,...kurz},'optic')){
    const q=waehleTeil({id,...kurz},'optic',optik)
    assert(q.gehaeuse===teil&&q.schaft==='none'&&q.optic===optik&&validConfig(basis,null,q),name+'/'+optik)
    setConfig(g,q)
    assert.equal(getrennt(probe(s).body).length,1,name+'/'+optik)
    ohneSchaft++
   }
  }
  setConfig(g,c)
  const a=probe(s),alt=a.vorn??a.rahmenAktiv
  setConfig(g,config({id}))
  const neu=probe(s)
  assert(!alt.visible&&!alt.gelenkTeil?.visible,name+' Abbau')
  if(id==='mortar')assert.equal(neu.neu.klappe.scale.z,1)
  if(id==='af2011'){
   const paar=waehleTeil({id,...c},'akimbo',true)
   setConfig(g,paar)
   const proben=vorfuehrproben(g)
   assert(proben.some(o=>o.teil95===teil)&&!proben.some(o=>o.teil110),name+' Akimbo')
   const [r,l]=rig.probe(gl,s,optionen)
   assert([r,l].every(q=>q.rahmenAktiv===q.rahmen[teil]&&q.rahmenAktiv.gelenkTeil.visible),name)
  }
 }
 assert.equal(titel.size,0,id)
 assert.equal(formen.size,titel110(id).length,id+' unterschiedliche Formen')
}
assert.equal(filme,11)
assert(kombinationen>=28)
console.log({modelle:ids110.length,filme,kombinationen,ohneSchaft})
