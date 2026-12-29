import assert from 'node:assert/strict'
import {W,probe,hand,lokal,nah} from './animationsprobe.mjs'
import {seite} from './serienprofil.mjs'
import {config,groups,validConfig} from '../ausruestung.js'

// Drei einzeln lesbare Spitzen und Hefte im Profil, mit Luft zwischen
// den Klingen. Die Federklinge hat einen Handschutz und keinen Abzug.
const trio=seite('throwing')
for(const y of [10,-39,-87])trio(-164,y)
for(const y of [-17,-62])trio(-164,y,false)
for(const y of [10,-23,-57])trio(-13,y)
for(const y of [-7,-40])trio(-13,y,false)
const skelett=seite('throwing',{grip:'skeleton'})
skelett(-43,10,false)
skelett(-43,19)
skelett(-28,10)
const messer=seite('blade')
for(let z=-267;z<=48;z+=7)messer(z,11)
messer(-74,40)
messer(-74,-17)
messer(-42,-48,false)
messer(12,-85,false)

function sichtbar(p,name){
 const liste=[]
 p.b.traverseVisible(q=>{if(q.name===name)liste.push(q)})
 return liste
}
let n=0
for(const id of ['throwing','blade']){
 const g=W.makeGun(id),wurf=id==='throwing'
 const optionen=key=>groups(g).find(row=>row.key===key)?.options.map(o=>o.value)??['standard']
 for(const gehaeuse of optionen('gehaeuse'))for(const grip of optionen('grip')){
  const c={...config(g),gehaeuse,grip,zubehoer:'band',beschlag:wurf?'scheide':'manschette'}
  if(gehaeuse==='kittaktik')c.detail='plus'
  if(!wurf)c.laser='combo'
  if(!validConfig(g,null,c))continue
  seite(id,c)
  n++
 }
 for(const magazine of optionen('magazine')){
  const p=probe(id,120,{magazine})
  for(let j=0;j<=p.cap;j++){
   p.fill(j)
   p.draw()
   assert.equal(sichtbar(p,'Einsatzstück').length,+(j>0))
   if(wurf){
    assert.equal(sichtbar(p,'Reserveklinge').length,Math.max(0,j-1))
    assert.equal(sichtbar(p,'Reserveheft').length,Math.max(0,j-1))
    assert.equal(sichtbar(p,'Trägerfach').length,p.cap-1)
   }
   const rechts=lokal(hand('R'),p.b)
   nah(rechts.y,wurf?10:11)
   nah(rechts.z,-16)
   const profil=seite(id,{magazine,mag:j})
   profil(-183,wurf?10:11,j>0)
  }
  p.step({pressed:true,fire:true})
  assert.equal(p.g.mag,p.cap-1)
  p.step({},.7)
  p.step({reload:true})
  const r=p.w.reload
  assert(r)
  p.phase(r,.5)
  if(wurf)assert.equal(sichtbar(p,'Nachschubklinge').length,1)
  else assert(p.b.getObjectByName('Spannhülse').position.z>-80)
  p.until(()=>!p.w.reload)
  assert.equal(p.g.mag,p.cap)
  p.step({alt:true})
  p.step({},.2)
  assert(p.w.hieb120)
  assert.equal(p.g.mag,p.cap)
 }
}
// Die Trägerplätze und die nachgelegte Klinge verwenden dasselbe sichtbare
// Griffmaterial. Beim Zurückwechseln bleibt nur jeweils ein Heft sichtbar.
const p=probe('throwing',60,{magazine:'long'})
for(const grip of ['wood','struktur','tape','factory','wood']){
 p.g.grip=grip
 p.draw()
 const hefte=sichtbar(p,'Reserveheft')
 const haupt=p.b.getObjectByName('Einsatzstück').children.find(q=>q.visible&&q.userData.griff)
 assert.equal(hefte.length,4)
 assert.equal(haupt.userData.griff,grip)
 for(const q of hefte)assert.equal(q.children[0].geometry,haupt.children[0].geometry)
}
console.log(n+' Gehäuse- und Griffkombinationen mit Zubehör, Wurfvorrat, Feder, Hieb und Handlage geprüft')
