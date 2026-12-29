// node tests/werkstatt32b.mjs
// Auch nach einem Sprung mitten in eine Sonderprobe müssen die Bewegungen
// zur Ladung des Vorführstücks passen. Beide Kitstufen verwenden dieselbe Uhr.
import assert from 'node:assert/strict'
import {rig,W,nah,probe as modellprobe} from './animationsprobe.mjs'
import {neu12} from './arsenal112-liste.mjs'
import {ids32b,details32b} from '../werkstatt-32b.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {schiessstand} from '../progress.js'
import {treffer} from '../werkstatt-suche.js'
import {kitVersion} from '../werkstatt-kits.js'

assert.deepEqual(ids32b,neu12)
assert.deepEqual(Object.keys(details32b),neu12)
assert.deepEqual(treffer('3.2b'),neu12)
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const namen=new Set()
for(const id of neu12)for(const stufe of ['kitmodern','kittaktik']){
 const p=entwurf(id,null,stufe),g=W.current(schiessstand(id,{[id]:p}).w)
 assert.equal(kitVersion(id),'3.2b')
 const vorher=structuredClone(g)
 const [angebot,...weitere]=sonderproben(g)
 assert.equal(weitere.length,0)
 namen.add(angebot.name)
 // Ab 5.5 hat Kit I eine eigene Vorführung. Den ursprünglichen
 // Mechaniktest weiterhin mit beiden Ausstattungen ausführen.
 const probe=sonderproben({id,gehaeuse:'kittaktik',detail:'plus'})[0]
 if(stufe==='kitmodern'){
  assert.notEqual(angebot.name,probe.name)
  const neu=vorfuehrung(g,p,angebot.art,angebot.wechsel)
  const ende=structuredClone(neu.zeige(neu.dauer))
  assert(neu.ablauf().marken.length,id)
  assert.deepEqual(neu.zeige(neu.dauer),ende,id+' eigener Rücklauf')
 }
 const film=vorfuehrung(g,p,probe.art,probe.wechsel)
 const {anfang,marken,auswurf}=film.ablauf()
 const start=W.current(anfang.w),ende=W.current(film.zeige(film.dauer).w)
 const bild=t=>rig.probe(renderer,film.zeige(t),{})[0]
 const aktiv=(a,name)=>{
  const teile=[]
  a.body.traverseVisible(o=>{if(o.name===name)teile.push(o)})
  assert.equal(teile.length,1,id+' '+name)
  return teile[0]
 }
 const segmente=a=>{
  const d=aktiv(a,'Detail · '+details32b[id].options[1].label)
  return d.children.filter(o=>o.isGroup&&o.visible)
 }
 const plus=stufe==='kittaktik'
 if(probe.art==='reload')assert.equal(ende.mag,W.capacity(ende),id)
 switch(id){
  case 'cop357':{
   const a=bild(.95)
   assert(a.neu.scharnier.rotation.x<-.8)
   assert.deepEqual(a.neu.kammern.map(k=>k.visible),[true,true,false,false])
   break
  }
  case 'martini':
   assert(bild(.81).slide.position.y<-37)
   nah(bild(0).slide.position.y,0)
   break
  case 'tkb059':
   assert.equal(probe.tempo,.125)
   assert.equal(start.mag-ende.mag,3)
   assert.equal(auswurf.length,3)
   assert(bild(.18).slide.position.z>60)
   if(plus){
    assert.equal(segmente(bild(.184)).length,3)
    assert.equal(segmente(bild(.16)).length,1)
    assert.equal(segmente(bild(0)).length,0)
   }
   break
  case 'lemat':
   assert(!start.alt&&ende.alt)
   assert.equal(ende.mag,start.mag)
   assert.equal(ende.schrot,0)
   assert.equal(marken.filter(m=>m.art==='mode').length,1)
   nah(bild(.49).neu.umsteller.rotation.x,-.79)
   assert(bild(.31).neu.umsteller.rotation.x>-.7)
   nah(bild(0).neu.umsteller.rotation.x,0)
   break
  case 'gyrojet':
   assert(probe.muendung&&probe.tempo===.125)
   assert.equal(start.mag-ende.mag,1)
   assert(bild(.22).neu.hahn.rotation.x>.8)
   break
  case 'gm94':
   assert(bild(.65).neu.patrone.visible)
   assert(bild(.65).neu.klappe.rotation.x<-1)
   break
  case 'fg42':
   assert(marken.some(m=>m.art==='halten'&&m.rest>0))
   // Die Seitentrommel ist schwerer und erreicht den Haltepunkt später.
   assert(bild(marken.find(m=>m.art==='halten').zeit).mag.position.x<-44)
   break
  case 'ash12':
   assert(marken.some(m=>m.art==='lock'))
   assert.equal(ende.mag,start.mag)
   break
  case 'piat':
   assert(bild(.91).neu.feder.scale.z<.5)
   nah(bild(0).neu.feder.scale.z,1)
   break
  case 'calico':
   assert.equal(start.mag*2,ende.mag)
   if(plus){
    assert.equal(segmente(bild(film.dauer)).length,10)
    assert.equal(segmente(bild(0)).length,5)
   }
   break
  case 'f2000':
   assert.equal(start.kanal,3)
   assert.equal(ende.kanal,0)
   assert.equal(auswurf.length,4)
   assert(bild(.20).neu.klappe.rotation.z>1)
   if(plus){
    assert.equal(segmente(bild(.31)).length,0)
    assert.equal(segmente(bild(.16)).length,4)
    assert.equal(segmente(bild(0)).length,3)
   }
   break
  case 'neostead':
   assert.equal(ende.mag-start.mag,5)
   assert(bild(1.11).neu.scharnier.rotation.x<-.2)
   if(plus)for(const t of [film.dauer,0,.9,1.46]){
    const n=W.current(film.zeige(t).w).mag
    const anzeigen=segmente(bild(t))
    assert.equal(anzeigen.length,n)
    assert.equal(anzeigen.filter(p=>p.position.x<0).length,Math.ceil(n/2))
   }
   break
 }
 assert.deepEqual(film.zeige(0),anfang,id)
 assert.deepEqual(g,vorher,id)
}
// Auch ohne volle Vierergruppe leert der letzte Schuss den Kanal.
for(const n of [0,1,2]){
 const p=modellprobe('f2000',120,entwurf('f2000',null,'kittaktik').config)
 p.fill(1)
 p.g.count=p.g.kanal=n
 p.step({fire:true,pressed:true})
 const felder=()=>p.b.getObjectByName('Detail · Kontrollfenster').children.filter(k=>k.isGroup&&k.visible)
 assert.equal(felder().length,n+1)
 p.step({},.12)
 assert.equal(felder().length,0)
 assert.equal(p.cases().length,n+1)
}
assert.equal(namen.size,24)
console.log('24 Sonderproben in beiden Kitstufen mit Rücklauf und Füllständen geprüft')
