// Kombinationen über Aufnahme, Magazin, Griff, Schaft und Lauf hinweg.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,capacity,waehleTeil,validConfig} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,hauptSpec} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {werkstattlage} from '../werkstatt-winkel.js'
import {rahmen46} from '../werkstatt-46.js'
import {aufnahmen41,stiele41} from '../teile41.js'
import {laufDelta,laserOffset} from '../arms-punkte.js'
import {laufspitze} from '../muendungsbild.js'
import {getrennt} from './werkstatt-kontakt.mjs'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const draw=s=>rig.probe(renderer,s,{})[0]
const pruefeNah=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' statt '+y)
const gesehen=new Set()
let bilder=0,posen=0
const faelle=[
 ['striker',{gehaeuse:'freilauf46',barrel:'short',grip:'steep'}],
 ['striker',{gehaeuse:'panzer46',barrel:'short',grip:'skeleton'}],
 ['xm25',{gehaeuse:'gitter46',barrel:'short',magazine:'clear',grip:'skeleton'},4],
 ['xm25',{gehaeuse:'gitter46',barrel:'long',magazine:'drum'}],
 ['intervention',{gehaeuse:'leiter46',schaft:'stumpf',magazine:'drum',grip:'steep',extra:'stegbuegel'},14],
 ['fern',{gehaeuse:'freisteg46',magazine:'drum',support:'bipod'}],
 ['svd',{gehaeuse:'heck46',barrel:'short',magazine:'twin',schaft:'none',grip:'steep'},36],
 ['m14ebr',{gehaeuse:'heck46',barrel:'short',magazine:'twin',grip:'steep',support:'vertical'}],
 ['m14ebr',{gehaeuse:'heck46',barrel:'short',support:'bipod',laser:'combo'}],
 ['g28',{gehaeuse:'block46',barrel:'short',support:'bipod',laser:'combo'}],
 ['g28',{gehaeuse:'block46',barrel:'short',support:'bridge',magazine:'twin',grip:'steep',laser:'combo'}],
 ['billard',{gehaeuse:'block46',barrel:'short',grip:'skeleton',extra:'speichen'}],
 ['billard',{gehaeuse:'block46',barrel:'standard',support:'vertical',extra:'block'}],
 ['m2',{extra:'platte46',magazine:'beltDrum'},75],
 ...['gabelkopf','keilkopf'].flatMap(extra=>Object.keys(stiele41).map(support=>['tomahawk',{extra,support}]))
]
for(const [id,wahl,n] of faelle){
 let c=config({id})
 for(const [key,value] of Object.entries(wahl)){
  const opt=groups({id,...c}).find(r=>r.key===key)?.options.find(o=>o.value===value)
  assert(opt&&!opt.disabled,id+' '+key+' '+value)
  c=waehleTeil({id,...c},key,value)
 }
 assert(validConfig({id},null,c),id)
 for(const [k,v] of Object.entries(wahl))assert.equal(c[k],v)
 const plan={config:c},mods={[id]:plan},s=schiessstand(id,mods),g=current(s.w)
 assert.deepEqual(decodeProfiles({version:9,mods}),mods)
 assert.deepEqual(config(g),c)
 const voll=capacity(g)
 if(n)assert.equal(voll,n)
 const bild=mag=>{
  const b=benchModel(id,plan,false,false,{mag})
  const inseln=getrennt(b)
  assert.equal(inseln.length,1,id+' '+c.gehaeuse+' '+inseln.map(q=>q.name))
  bilder++
  return b
 }
 const b=bild(voll)
 if(wahl.gehaeuse){
  const name=rahmen46[id][c.gehaeuse][0]
  const teil=b.getObjectByName('Gehäuse · '+name)
  assert(teil?.children.some(m=>m.geometry?.attributes.paint),name)
  gesehen.add(name)
 }
 if(n){
  const sichtbar=b=>b.getObjectByName('Magazin · '+c.magazine).getObjectByName('Sichtpatronen')
  assert(sichtbar(b).children[0].geometry.drawRange.count>sichtbar(bild(1)).children[0].geometry.drawRange.count)
  assert(!sichtbar(bild(0)))
 }
 if(id==='xm25'&&c.magazine==='clear')assert(b.getObjectByName('Klarsichthülle').material.transparent)
 if(id==='intervention'||id==='fern'){
  const trommel=b.getObjectByName('Trommel · '+id)
  assert.equal(trommel.rotation.y,0)
 }
 if(c.magazine==='twin'){
  for(const seite of ['links','rechts'])assert(b.getObjectByName('Doppeltrommel · '+seite))
 }
 if(id==='tomahawk'){
  const griff=c.support==='none'?'Stiel':stiele41[c.support][0]
  for(const name of [griff,aufnahmen41[id][1][c.extra][0]])assert.equal(b.getObjectByName(name).parent.name,'Tomahawk links')
  werkstattlage(b,id)
  assert.equal(getrennt(b).length,2,'Pistole und Beil auf dem Drehteller getrennt zeigen')
 }
 if(id==='m2'){
  assert(b.getObjectByName('Gurttrommel · m2'))
  assert.equal(b.getObjectsByProperty('name','Tellerlafette').length,3)
  const kick=extra=>hauptSpec({...s.w,m2Stand136:{}},{...g,extra}).kick
  assert(kick(c.extra)<kick('none'))
 }
 s.t=5
 const a=draw(s)
 pruefeNah(laufspitze(a).z,-a.front-laufDelta(g))
 // Vom freien Raum aus in die tatsächliche Rohrmündung blicken. Der
 // erste Treffer soll der Laufabschluss sein, kein Überstand der Schale.
 const p=laufspitze(a),teile=[]
 a.body.traverseVisible(m=>{
  if(m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)
 })
 const start=a.body.localToWorld(p.clone().add(new THREE.Vector3(0,0,-60)))
 const richtung=a.body.localToWorld(p.clone()).sub(start).normalize()
 const hit=new THREE.Raycaster(start,richtung).intersectObjects(teile,false)[0]
 assert(hit,id+' Mündung fehlt')
 const abstand=a.body.worldToLocal(hit.point).distanceTo(p)
 assert(abstand<4,id+' '+c.gehaeuse+' '+hit.object.parent.name+' '+abstand)
 if(id==='billard'){
  const korn=a.korn.getObjectByName('Korn').getWorldPosition(new THREE.Vector3())
  pruefeNah(a.body.worldToLocal(korn).z-p.z,25)
 }
 if(c.gehaeuse==='block46')assert(laufDelta(g)<laufDelta({...g,gehaeuse:'none'}))
 if(id==='g28'){
  assert(a.laser.visible&&a.laser.position.z>-330)
  pruefeNah(a.laser.position.z-p.z,laserOffset(g).back*1000)
 }
 if(c.gehaeuse==='heck46'){
  assert(a.magHome[2]>130)
  assert(Math.abs(a.fenster.position.z-a.magHome[2])<5)
  assert(a.heckschlitten.position.z>160)
 }
 if(id==='striker'){
  assert.equal(a.neu.aussen46.visible,c.gehaeuse!=='freilauf46')
  assert.equal(a.rahmenAktiv.gelenkTeil.parent,a.neu.walze)
 }
 if(id!=='tomahawk'||c.support==='kurzholm')for(const art of ['shot','reload','inspect']){
  const film=vorfuehrung(g,plan,art)
  for(const u of [0,.22,.44,.68,.91,.44,0]){
   const p=draw(film.zeige(film.dauer*u))
   assert.equal(p.rahmenAktiv,p.rahmen[c.gehaeuse])
   assert(p.body.matrixWorld.elements.every(Number.isFinite))
   if(id==='billard'){
    for(const q of p.neu.extra41.aktiv){
     assert.equal(q.parent,p.neu.kippblock)
     pruefeNah(q.scale.z,p.neu.wanne.scale.z)
     pruefeNah(q.position.z,p.neu.wanne.position.z)
    }
   }
   posen++
  }
 }
 // Nach dem Rückbau müssen auch ausserhalb der Schale liegende Teile
 // wieder am Serienplatz sitzen. Kein dritter Kranz an der Serienwalze.
 const serie=schiessstand(id,{})
 serie.t=5
 const grund=draw(serie)
 if(id==='striker')assert(grund.neu.aussen46.visible)
 if(c.gehaeuse==='heck46'){
  assert(grund.magHome[2]<0&&grund.fenster.position.z<0)
  assert.equal(grund.heckschlitten.position.z,0)
 }
}
assert.equal(gesehen.size,9)
console.log({gehaeuse:gesehen.size,kombinationen:faelle.length,bilder,posen})
