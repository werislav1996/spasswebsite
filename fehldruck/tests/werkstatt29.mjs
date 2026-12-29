import {anzahlRahmen} from './werkstatt29a-liste.mjs'
// node tests/werkstatt29.mjs
import assert from 'node:assert/strict'
import {W,V,probe,hand,lokal,nah,recoil} from './animationsprobe.mjs'
import {pruefeSerie} from './werkstatt-serie.mjs'
import {neu37,alle100} from './arsenal100-liste.mjs'
import {gehaeuse,laeufe} from '../werkstatt-teile.js'
import {rahmen29} from '../werkstatt-rahmen.js'
import {treffer} from '../werkstatt-suche.js'
import {pruefung63} from '../arsenal63-profile.js'
import {hatImpuls} from '../arms-gesten63.js'
const {benchModel}=await import('../arms.js')
const ids=['lever','aug','famas','pump','sechser','spas','fmg9']
assert.deepEqual(Object.keys(rahmen29).sort(),ids.slice().sort())
for(const id of alle100){
 const n=Object.keys(gehaeuse[id]??{}).length
 assert.equal(n,anzahlRahmen(id),id)
}

for(const id of ids){
 const [key,titel]=rahmen29[id],name='Gehäusebeschlag · '+id
 assert.deepEqual(treffer(titel),titel==='Sattelrahmen'?[id,'lemat']:[id])
 const p=probe(id,60,{gehaeuse:key})
 p.draw()
 const teil=p.b.getObjectByName(name)
 assert(teil?.visible&&teil.parent!==p.b&&teil.children.some(n=>n.isMesh),id)
 const ruhe=teil.parent.matrix.clone()
 let bewegt=false
 p.step({inspect:true})
 const r=p.w.inspect
 for(const u of [.23,.38,.47,.54,.61,1.05]){
  p.phase(r,u)
  teil.parent.updateMatrix()
  if(!ruhe.equals(teil.parent.matrix))bewegt=true
 }
 p.step({pressed:true})
 for(const t of [.019,.22,.14,.1,.71]){
  p.step({},t)
  teil.parent.updateMatrix()
  if(!ruhe.equals(teil.parent.matrix))bewegt=true
 }
 assert(bewegt,id+' Beschlag ohne Gelenkbewegung')
 for(const form of ['none',...Object.keys(gehaeuse[id]),'none']){
  p.g.gehaeuse=form
  p.draw()
  assert.equal(teil.visible,form===key,id)
  assert.equal(p.b.getObjectByName(name),teil)
  assert.equal(!!benchModel(id,{gehaeuse:form}).getObjectByName(name),form===key,id)
 }
 for(const barrel of laeufe(id)){
  // Die sichtbare Mündung muss auch am kürzesten Lauf frei bleiben.
  const modell=benchModel(id,{barrel,gehaeuse:key})
  const anker='Anker · Mündungsaufsatz',m=modell.getObjectByName(anker).position
  assert(m.equals(benchModel(id,{barrel}).getObjectByName(anker).position),id+' '+barrel)
  modell.updateMatrixWorld()
  const flaechen=[]
  modell.traverseVisible(q=>{if(q.isMesh&&q.geometry.attributes.paint)flaechen.push(q)})
  const strahl=new THREE.Raycaster(new V(m.x+.29,m.y+.37,-2000),new V(0,0,1))
  const hit=strahl.intersectObjects(flaechen,false)[0]
  // Wie in werkstatt22 steht die Mündungskappe bis zu 4 mm über den Anker vor.
  assert(hit&&Math.abs(m.z-hit.point.z)<4.01,id+' '+barrel+' Mündung '+m.z+' / '+hit?.point.z)
 }
}
const {staende,modelle}=pruefeSerie(ids,{},[])
assert.equal(modelle,7)
console.log('588 Wechselaufbauten, 7 bewegliche Beschläge und',staende,'Zwischenstände geprüft')

const kurven=new Set()
for(const id of [...ids,...neu37]){
 assert(hatImpuls(id),id)
 const t=W.GUNS[id].settle
 const profil=Array.from({length:101},(_,i)=>recoil(id,t*i/100))
 nah(profil[0],0)
 nah(profil.at(-1),0)
 assert(profil.every(x=>Number.isFinite(x)&&x>=0&&x<=1.001),id)
 assert(Math.max(...profil)>.98,id)
 kurven.add(profil.map(x=>x.toFixed(3)).join())
}
assert.equal(kurven.size,44)
for(const id of 'ppsh thompson mp40 mac10 vz61 fal an94 stg44 wa2000 g3 sg553 mg34 m1919 lewis chauchat bren dp27 m1918 mag58 rpd'.split(' ')){
 const p=probe(id,120)
 p.draw()
 const schlitten=p.b.getObjectByName('slide'),griff=p.b.getObjectByName('Ladegriff')
 const start=lokal(griff,p.b)
 p.step({pressed:true})
 p.step({},p.shots()[0].time+.019-p.s.t)
 assert(schlitten.position.z>25,id+' Rücklauf')
 if(id==='g3')nah(lokal(griff,p.b).distanceTo(start),0)
 p.step({},.3)
 nah(schlitten.position.z,0)
}
console.log('44 Bewegungsprofile und 20 Verschlusswege geprüft')

for(const id of ['bren','dp27','six12','ppsh','m1911','fal','sg553']){
 const p=probe(id,120,id==='ppsh'?{magazine:'drum'}:{})
 p.draw()
 const m=p.b.getObjectByName('mag'),raste=p.b.getObjectByName('Magazinraste')
 const sitz=m.position.clone(),bestand=p.count()
 p.step({inspect:true})
 const r=p.w.inspect,[,,[ab],[bis]]=pruefung63[id]
 p.phase(r,ab-.07)
 assert(raste.rotation.x>.3,id+' Entriegelung')
 p.phase(r,(ab+bis)/2)
 const weg=m.position.clone().sub(sitz)
 if(id==='six12')assert(weg.x<-60)
 else if(id==='bren'||id==='dp27')assert(weg.y>25)
 else assert(weg.y<-20,id)
 const pose=m.matrix.clone()
 p.draw()
 assert(m.matrix.equals(pose),id+' erneutes Zeichnen')
 p.phase(r,1.05)
 nah(raste.rotation.x,0)
 nah(m.position.distanceTo(sitz),0)
 assert.equal(p.count(),bestand)
 p.fill(3)
 p.g.reserve=p.cap
 p.step({reload:true})
 const laden=p.w.reload
 const ersatz=p.b.getObjectByName('Ersatzmagazin')
 const rand=p.b.getObjectByName('Griff am Magazinrand')||m
 // Das teilgefüllte Magazin bleibt bis zum Verstauen in der Hand.
 const aus=laden.marks.find(k=>k[1]==='out')[0]/laden.duration
 p.phase(laden,aus-.012)
 const griff=lokal(hand('L'),rand)
 p.phase(laden,aus+.028)
 assert(m.visible,id)
 nah(lokal(hand('L'),rand).distanceTo(griff),0,.02)
 p.phase(laden,.56)
 assert(ersatz.visible&&!m.visible,id)
 assert(Math.abs(ersatz.position.x)>1,id+' Einführbogen')
 p.phase(laden,1.05)
 assert(m.visible&&!ersatz.visible)
 nah(m.position.distanceTo(sitz),0)
 nah(raste.rotation.x,0)
 assert.equal(p.mag(),p.cap)
}
console.log('Prüfgriffe, Zuführrichtungen, Handkontakt und Verriegelung geprüft')

// Der Handballen darf beim Prüfen nicht mit der gerade aktiven Kammer
// wandern. Der Füllstand bestimmt die Drehung des Magazins.
for(const id of ['sechser','six12','dp27','lewis']){
 function griff(n){
  const p=probe(id,120,id==='sechser'?{gehaeuse:'kranrahmen'}:{})
  p.fill(p.cap-n)
  if(id==='sechser')p.g.chamber=n
  if(id==='six12')p.g.spent=n
  p.step({inspect:true})
  p.phase(p.w.inspect,.45)
  return lokal(hand('L'),p.b)
 }
 nah(griff(0).distanceTo(griff(2)),0,.01)
}
console.log('Stützhand bei wechselnden Kammern geprüft')
