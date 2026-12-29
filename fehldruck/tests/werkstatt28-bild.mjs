// Werkstattmodell und bewegliche Teile der Handkamera.
import assert from 'node:assert/strict'
import {probe,lokal,nah} from './animationsprobe.mjs'
import {canLaser,canPair,groups,config,validConfig} from '../ausruestung.js'
import {modelle} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const {benchModel}=await import('../arms.js')

function sichtbar(g,name,n=1){
 const teile=[]
 g.traverseVisible(q=>{if(q.name===name)teile.push(q)})
 assert.equal(teile.length,n,g.name+' '+name)
 return teile[0]
}
let modelleMitLicht=0,paare=0
const mitLaser=modelle.filter(id=>canLaser(id))
assert.deepEqual(mitLaser,modelle.filter(id=>{
 const g={id,...config({id})}
 return groups(g).find(r=>r.key==='laser')?.options.some(o=>o.value==='on'&&!o.disabled)
}))
for(const id of mitLaser){
 // Die Werkstatt verwendet dieselben Modellteile nach einem Wechsel erneut.
 for(const laser of ['combo','light','on','none']){
  assert(validConfig({id},null,{...config({id}),laser}),id+' '+laser)
  const m=benchModel(id,{laser})
  sichtbar(m,'Laserdiode',+(laser==='on'||laser==='combo'))
  sichtbar(m,'Taschenlampe',+(laser==='light'||laser==='combo'))
  sichtbar(m,'Kombimodul',+(laser==='combo'))
 }
 modelleMitLicht++
 if(canPair(id)){
  const paar=benchModel(id,{akimbo:true,laser:'combo'})
  for(const name of ['Laserdiode','Taschenlampe','Kombimodul'])sichtbar(paar,name,2)
  paare++
 }
}
assert.equal(modelleMitLicht,101)
assert.equal(paare,mitLaser.filter(canPair).length)
for(const id of ['w1887','hs10']){
 const {config}=entwurf(id,null,true)
 const paar=benchModel(id,config)
 sichtbar(paar,'Schalldämpfer',2)
 sichtbar(paar,'Taschenlampe',2)
 sichtbar(paar,'Visierglas',0)
 const einzeln=benchModel(id,{...config,akimbo:false})
 sichtbar(einzeln,'Visierglas')
}
// Abstand zum Gelenk lokal konstant, Bewegung gegenüber dem Gehäuse messbar.
for(const [id,gelenk,teile] of [
 ['double','Kipplauf',['Doppeldämpfer · Farbringe','Taschenlampe']],
 ['mg34','Gehäusedeckel',['Prisma 4×']]
]){
 const p=probe(id,60,entwurf(id,null,true).config)
 p.fill(0);p.draw()
 const achse=sichtbar(p.b,gelenk)
 const punkte=teile.map(name=>{
  const teil=sichtbar(achse,name)
  return {teil,ort:lokal(teil,achse),start:lokal(teil,p.b),hub:0}
 })
 if(id==='double')sichtbar(p.b,'Schalldämpfer',0)
 else assert.equal(p.cap,35)
 const bestand=p.count()
 p.step({reload:true})
 const r=p.w.reload
 for(let i=1;i<=20;i++){
  p.phase(r,i/20)
  for(const q of punkte){
   nah(lokal(q.teil,achse).distanceTo(q.ort),0)
   q.hub=Math.max(q.hub,lokal(q.teil,p.b).distanceTo(q.start))
  }
 }
 p.phase(r,1.05)
 assert.equal(p.mag(),p.cap)
 assert.equal(p.count(),bestand)
 for(const q of punkte){
  assert(q.hub>40,q.teil.name+' bewegt sich beim Nachladen')
  nah(lokal(q.teil,p.b).distanceTo(q.start),0)
 }
}
console.log({modelleMitLicht,paare,gelenke:2})
