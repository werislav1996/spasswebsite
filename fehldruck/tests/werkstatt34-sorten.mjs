// Farbfelder auf den tatsächlichen Werkstatt- und Handmodellen prüfen.
import assert from 'node:assert/strict'
import {probe,W,V} from './animationsprobe.mjs'
import {zusammen} from './werkstatt33-faelle.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups} from '../ausruestung.js'
import {loadTypes,setRounds} from '../munition.js'
import {rohrStand} from '../arsenal63-mechanik.js'
const {benchModel}=await import('../arms.js')
const {farbe}=await import('../arms-ladung.js')
const {modellnummer}=await import('../actors.js')
const namen={ksg:'KSG · Röhre A',six12:'SIX12 · Zugeführt',gm94:'GM-94 · Platz 1',rocket:'RPG-7 · Geladen'}
let wahlen=0,aufbauten=0,sichtlinien=0
function marken(root){
 const liste=[]
 root.traverseVisible(m=>{if(m.name.startsWith('Sorte · '))liste.push(m)})
 return liste
}
function sorte(root,feld){
 const schilder=marken(root).filter(m=>m.parent.name===feld)
 assert(schilder.length<=1,feld)
 if(!schilder.length)return null
 const schild=schilder[0],k=schild.name.slice('Sorte · '.length)
 const rgb=schild.children[0].geometry.attributes.paint.array
 let gefunden=false
 for(let i=0;i<rgb.length;i+=4)if(rgb[i]*65536+rgb[i+1]*256+rgb[i+2]===farbe[k])gefunden=true
 assert(gefunden,feld+' '+k)
 return k
}
function frei(root,id,gehaeuse){
 root.updateMatrixWorld(true)
 const teile=[]
 root.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 for(const schild of marken(root)){
  // Oben verdeckt die Brücke der SIX12 die erste Kammer. Für den
  // nächsten Schuss sitzt deshalb ein zweites Zeichen an der Wange.
  if(schild.parent.name==='SIX12 · Kammer 1')continue
  const d=schild.getWorldDirection(new V())
  const start=schild.getWorldPosition(new V()).addScaledVector(d,120)
  const hit=new THREE.Raycaster(start,d.negate()).intersectObjects(teile,false)[0]
  assert(hit?.object.parent===schild,[id,gehaeuse,schild.parent.name,hit?.object.parent.name].join(' '))
  sichtlinien++
 }
}
for(const [id,name] of Object.entries(namen)){
 const p=probe(id,60,zusammen(id))
 for(const load of loadTypes(id)){
  const {g,w}=p
  w.mods={[id]:{config:zusammen(id),load}}
  const archiv=W.applyDefault(w,W.makeGun(id))
  const bild=benchModel(id,w.mods[id],false,false,archiv)
  assert.equal(sorte(bild,name),load,id+' Archiv')
  if(g.ksg)g.ksg.wahl[0]=load
  g.selected=load
  setRounds(g,Array(p.cap).fill('normal'))
  const vor=modellnummer(w,g)
  setRounds(g,Array(p.cap).fill(load))
  if(load!=='normal')assert.notEqual(modellnummer(w,g),vor)
  const kopie=structuredClone(g)
  p.draw()
  assert.deepEqual(g,kopie,id+' Zeichnen')
  assert.equal(sorte(p.b,name),load,id+' Hand')
  setRounds(g,[])
  p.draw()
  assert.equal(sorte(p.b,name),null,id+' leer')
  assert.equal(sorte(bild,name),load,id+' Archiv unverändert')
  wahlen++
 }
 for(const {value:gehaeuse} of groups({id}).find(r=>r.key==='gehaeuse').options){
  const bild=benchModel(id,{...zusammen(id),gehaeuse})
  assert.equal(getrennt(bild).length,1,id+' '+gehaeuse)
  frei(bild,id,gehaeuse)
  aufbauten++
 }
 assert.equal(marken(benchModel(id)).length,0,id+' Rückbau')
}
{
 const p=probe('ksg',60,zusammen('ksg')),k=p.g.ksg
 k.rohre=[['slug','bird','normal','dragon','explosive','slug','normal'],['dragon']]
 k.zu=0;k.wahl=['normal','explosive']
 rohrStand(p.g);p.draw()
 for(let i=0;i<7;i++)assert.equal(sorte(p.b,'KSG · Röhre A · '+(i+1)),k.rohre[0][i])
 assert.equal(sorte(p.b,'KSG · Röhre B'),'dragon')
 assert.equal(sorte(p.b,'KSG · Röhre B · 2'),null)
 p.step({alt:true})
 assert.equal(k.aktiv,1)
 assert.equal(k.zu,0)
 assert(p.b.getObjectByName('KSG · Gewählte Röhre').position.y>0)
 assert(p.b.getObjectByName('KSG · Zugeführt').position.y<0)
 p.step({pressed:true})
 assert.equal(p.shots()[0].load,'slug')
 assert.equal(sorte(p.b,'KSG · Röhre A'),'bird')
 assert(!p.b.getObjectByName('KSG · Zugeführt').visible)
 p.step({},.75)
 assert(p.b.getObjectByName('KSG · Zugeführt').position.y>0)
}
{
 const p=probe('gm94',60,{...zusammen('gm94'),magazine:'long'})
 setRounds(p.g,['signal','gas','normal','smoke'])
 p.draw()
 assert.equal(sorte(p.b,'GM-94 · Platz 4'),'smoke')
 p.step({pressed:true})
 assert.equal(p.shots()[0].load,'signal')
 assert.equal(sorte(p.b,'GM-94 · Platz 1'),'gas')
 assert.equal(sorte(p.b,'GM-94 · Platz 4'),null)
}
{
 // Die schon eingelagerte Granate behält ihre sichtbare Sorte bei
 // einem Abbruch, auch wenn bereits eine andere zum Laden gewählt ist.
 const p=probe('gm94',60,zusammen('gm94')),{g,w}=p
 setRounds(g,['smoke'])
 assert(W.commitConfig(w,config(g),p.s.t,()=>{},'flash'))
 const r=w.reload
 const erste=r.marks.find(([t,k])=>k==='shell')[0]
 p.step({},erste-.01)
 assert.equal(sorte(p.b,'GM-94 · Platz 1'),'smoke')
 p.step({},.02)
 W.cancelReload(w);p.draw()
 assert.equal(sorte(p.b,'GM-94 · Platz 1'),'flash')
 assert.equal(sorte(p.b,'GM-94 · Platz 2'),'smoke')
 assert.equal(sorte(p.b,'GM-94 · Platz 3'),null)
}
for(const [id,load] of [['six12','bird'],['rocket','emp']]){
 const p=probe(id,60,zusammen(id)),{g,w}=p
 assert(W.commitConfig(w,config(g),p.s.t,()=>{},load))
 const r=w.reload
 assert(r,id+' Wechsel')
 p.phase(r,.12)
 assert.equal(sorte(p.b,namen[id]),'normal')
 if(id==='rocket')assert.equal(sorte(p.b,'RPG-7 · Reserve'),load)
 else{
  p.phase(r,.58)
  assert.equal(sorte(p.b,'SIX12 · Kammer 1'),load)
  assert.equal(sorte(p.b,namen[id]),null)
 }
 p.phase(r,1.1)
 assert.equal(sorte(p.b,namen[id]),load)
 if(id==='rocket'){
  assert.equal(sorte(p.b,'RPG-7 · Reserve'),load)
  g.reserve=0;p.draw()
  assert.equal(sorte(p.b,'RPG-7 · Reserve'),null)
 }else{
  p.step({pressed:true})
  assert.equal(p.shots()[0].load,'bird')
  assert.equal(sorte(p.b,'SIX12 · Kammer 1'),null)
  assert.equal(sorte(p.b,'SIX12 · Kammer 2'),'bird')
 }
}
console.log({wahlen,aufbauten,sichtlinien})
