// node tests/werkstatt51.mjs
import assert from 'node:assert/strict'
import {neu142} from '../arsenal142.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {treffer} from '../werkstatt-suche.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import './swiss-three.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
const renderer={domElement:{width:900,height:640},compile(){},clearDepth(){},render(szene,k){
 assert(k.projectionMatrix.elements.every(Number.isFinite))
 if(szene.isScene||!k.isOrthographicCamera)return
 k.updateMatrixWorld()
 const matrix=k.projectionMatrix.clone().multiply(k.matrixWorldInverse)
 const feld=new THREE.Frustum().setFromProjectionMatrix(matrix)
 let sichtbar=false
 szene.traverseVisible(o=>{if(o.isMesh&&!sichtbar&&feld.intersectsObject(o))sichtbar=true})
 assert(sichtbar,szene.name+' ohne Bild')
}}
const links=rig.scene.getObjectByName('Hand-L'),rechts=rig.scene.getObjectByName('Hand-R')
const finger=h=>h.getObjectByName('Daumenkuppe')
const abstand=(h,z)=>h.getWorldPosition(new THREE.Vector3()).distanceTo(z.getWorldPosition(new THREE.Vector3()))
const namen=new Set()
let bilder=0,filme=0,kontakte=0
for(const id of neu142){
 for(const art of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const p=entwurf(id,null,art),g=current(schiessstand(id,{[id]:p}).w)
  const vorher=structuredClone(g)
  function bild(f,t){
   const [a]=rig.probe(renderer,f.zeige(t),{low:true})
   for(const teil of [a.body,links,rechts]){
    teil.updateWorldMatrix(true,true)
    teil.traverseVisible(q=>assert(q.matrixWorld.elements.every(Number.isFinite),id+' '+q.name))
   }
   bilder++
   return a
  }
  for(const aktion of ['reload','inspect']){
   const film=vorfuehrung(g,p,aktion),ablauf=film.ablauf()
   const marke=k=>ablauf.marken.find(e=>e.art===k||k==='out'&&e.art==='abwurf').zeit
   const t=aktion==='reload'?marke(id==='steinwaechter'?'lid':'unlatch'):film.dauer*.39
   function pose(t){
    const a=bild(film,t),f=a.neu
    const teil={steinwaechter:f.deckel,gletscher:f.hebel,metalstorm:f.riegel,alpenblick:aktion==='reload'?f.kartenklappe:f.ringe?.[0]}[id]
    return [teil,...[links,rechts].flatMap(h=>[h,finger(h)])].map(q=>q.matrix.toArray())
   }
   const aus=pose(0),griff=pose(t)
   assert.notDeepEqual(griff[0],aus[0],id+' Mechanik '+aktion)
   assert.notDeepEqual(griff[2],aus[2],id+' Griff '+aktion)
   if(aktion==='reload'){
    const m=bild(film,t).neu
    const anker={steinwaechter:m.deckel,gletscher:m.kupplung,metalstorm:m.riegel,alpenblick:m.kartenklappe}[id]
    const griffpunkt=new THREE.Vector3(...{
     steinwaechter:[-31,14,216],gletscher:[-49,-4,12],metalstorm:[-17,-17,0],alpenblick:[-26,-22,7]
    }[id])
    const d=links.getWorldPosition(new THREE.Vector3()).distanceTo(anker.localToWorld(griffpunkt))
    assert(d<12,id+' Handkontakt '+d)
    kontakte++
    if(id==='steinwaechter'){
     const a=bild(film,marke('belt'))
     assert(a.neu.gurt.visible&&a.neu.deckel.rotation.x< -1)
     assert(abstand(links,a.neu.glieder[2])<43,id+' Gurtgriff')
    }
    if(id==='gletscher'){
     const tank=bild(film,marke('out')-.04)
     assert(tank.mag.rotation.y>.7&&tank.neu.zeiger.rotation.z>1.85)
     assert(bild(film,marke('insert')).spare.rotation.y>.56)
    }
    if(id==='alpenblick')assert(!bild(film,marke('out')+.06).neu.ziele.some(o=>o.visible))
    assert.equal(current(film.zeige(film.dauer).w).mag,capacity(g),id)
   }else{
    if(id==='alpenblick'){
     const a=bild(film,t)
     assert(abstand(links,a.neu.ringe[0])<55&&abstand(rechts,a.neu.ringe[1])<55)
     assert.notDeepEqual(griff[4],aus[4])
    }
    const a=bild(film,t)
    assert.deepEqual(a.mag.position.toArray(),a.magHome,id+' Prüfung ohne Entnahme')
   }
   assert.deepEqual(pose(film.dauer)[0],aus[0],id+' Ausgangslage '+aktion)
   assert.deepEqual(pose(t),griff,id+' Rücklauf '+aktion)
   filme++
  }
  if(typeof art!=='boolean')continue
  const [o]=sonderproben(g)
  assert(!namen.has(o.name))
  namen.add(o.name)
  assert(treffer('Sonderprobe '+o.name).includes(id),id+' '+o.name)
  const f=vorfuehrung(g,p,o.art,o.wechsel),a=f.ablauf()
  const schuesse=a.marken.filter(e=>e.art==='shot')
  const vorzeigen=t=>{
   const s=f.zeige(t)
   kamera.bild(renderer,s,0,a,t,o.art,o.kamera,{...o,probe:o,zoom:100})
   return s
  }
  for(let i=0;i<=12;i++)vorzeigen(i*f.dauer/12)
  const ende=structuredClone(vorzeigen(f.dauer))
  if(o.art==='stativ'){
   assert.deepEqual(a.marken.map(e=>e.art),['aufstellen','abbauen'])
   assert(!ende.turm142&&!current(ende.w).stand142)
   for(const t of [.47,1.76]){
    const b=bild(f,t)
    assert(abstand(links,b.neu.teller)<64,id+' Stativkontakt '+t)
   }
   assert(vorzeigen(1.06).turm142)
   assert(abstand(rechts,bild(f,1.06).neu.funk)<91)
   assert(!vorzeigen(0).turm142)
  }
  if(o.wechsel==='takt142'){
   assert.equal(schuesse.length,10)
   assert.equal(a.marken.filter(e=>e.art==='mode').length,2)
   for(const [j,m] of schuesse.entries()){
    const b=bild(f,m.zeit+.018),rohr=b.neu.lauefe[j%4]
    assert(rohr.licht.visible)
    const spitze=b.body.worldToLocal(rohr.p.getWorldPosition(new THREE.Vector3()))
    spitze.z-=4
    assert(spitze.distanceTo(b.flash.position)<1e-6)
    if(b.plume.visible){
     assert.equal(b.plume.position.x,b.flash.position.x)
     assert.equal(b.plume.position.z,b.flash.position.z)
    }
   }
   const b=bild(f,schuesse[5].zeit+.018)
   assert(b.neu.lauefe.filter(o=>o.p.position.z> -598).length>=2,'Überlappender Rücklauf')
   // Die Umbauvorschau darf kurzzeitig mehr Patronen enthalten als
   // die eingesetzte Kassette. Auch dabei muss der Rohrindex gültig sein.
   const s=f.zeige(0)
   current(s.w).mag=capacity(g)+5
   const [stueck]=rig.probe(renderer,s,{low:true})
   assert(stueck.flash.position.toArray().every(Number.isFinite))
   current(s.w).mag=g.mag
  }
  if(o.wechsel==='druck142'){
   const vor=bild(f,0).neu.zeiger.rotation.z
   assert(bild(f,f.dauer).neu.zeiger.rotation.z>vor+.55)
  }
  if(o.wechsel==='fokus142'){
   const b=bild(f,.63)
   assert(abstand(links,b.neu.ringe[0])<55&&abstand(rechts,b.neu.ringe[1])<55)
   assert.equal(schuesse.length,1)
  }
  vorzeigen(0)
  assert.deepEqual(vorzeigen(f.dauer),ende,o.name)
  assert.deepEqual(g,vorher)
  filme++
 }
}
assert.equal(namen.size,8)
console.log({filme,sonderproben:namen.size,bilder,kontakte})
