// node tests/kit32c-mp.mjs
// Die Sonderprobe läuft auf einer Waffenkopie. Zeitsprünge müssen den
// richtigen Zustand von Verschluss, Schaft und beiden Magazinen liefern.
import assert from 'node:assert/strict'
import {rig,W,nah,lokal,nearMatrix} from './animationsprobe.mjs'
import {mp as erwartet} from './werkstatt29a-liste.mjs'
import {detailsMP,ankerMP,probenMP} from '../werkstatt-32c-mp.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {schiessstand} from '../progress.js'

const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const ids=Object.keys(detailsMP)
assert.deepEqual(ids,erwartet)
assert.deepEqual(Object.keys(ankerMP),ids)
assert.deepEqual(Object.keys(probenMP),ids)

function aktiv(a,name){
 const teile=[]
 a.body.traverseVisible(p=>{if(p.name===name)teile.push(p)})
 assert.equal(teile.length,1,a.id+' · '+name)
 return teile[0]
}
function pose(a){
 const matrix=new Map()
 a.body.updateWorldMatrix(true,true)
 a.body.traverseVisible(p=>{
  assert(!p.userData.build)
  if(p.name.startsWith('Detail · '))matrix.set(p,p.matrixWorld.clone())
 })
 assert(matrix.size,a.id)
 return matrix
}

for(const id of ids){
 const plan=entwurf(id,null,'kittaktik')
 const g=W.current(schiessstand(id,{[id]:plan}).w)
 const vorher=structuredClone(g)
 const [probe]=sonderproben(g)
 assert.equal(probe.name,probenMP[id].name)
 const film=vorfuehrung(g,plan,probe.art,probe.wechsel)
 const bild=t=>rig.probe(renderer,film.zeige(t),{})[0]
 const teil=(t,name)=>aktiv(bild(t),'Detail · '+name)
 const ort=(t,name)=>{
  const a=bild(t)
  return lokal(aktiv(a,'Detail · '+name),a.body)
 }
 const dauer=film.zeige(.05).w[probe.art]?.duration
 const t=probe.art==='shot'?.175:probe.art==='inspect'?.4*dauer:.2*dauer
 const start=pose(bild(0)),mitte=pose(bild(t))
 const ende=W.current(film.zeige(film.dauer).w)
 if(probe.art==='reload')assert.equal(ende.mag,W.capacity(ende))
 bild(film.dauer)
 for(const [zeit,vorlage] of [[t,mitte],[0,start]]){
  const sprung=pose(bild(zeit))
  for(const [p,m] of vorlage)nearMatrix(sprung.get(p),m)
 }
 switch(id){
  case 'mp':
   assert(teil(t,'Prüfbügel').rotation.x>1)
   nah(teil(0,'Prüfbügel').rotation.x,0)
   break
  case 'mp5':
   assert.equal(W.current(film.zeige(0).w).mag,0)
   assert(ort(.48*dauer,'Schlagfläche').z>-160)
   assert(teil(.82*dauer,'Schlagfläche').rotation.z>.35)
   assert(ort(.93*dauer,'Schlagfläche').z<-220)
   break
  case 'uzi':
   assert(ort(.17,'Griffflügel').z-ort(0,'Griffflügel').z>32)
   nah(ort(.22,'Griffflügel').z,-52)
   break
  case 'p90':
   nah(aktiv(bild(0),'P90 · Restladung').scale.z,.5)
   assert(ort(.22*dauer,'Sichtstreifen').y>100)
   nah(aktiv(bild(.6*dauer),'P90 · Restladung').scale.z,1)
   nah(aktiv(bild(0),'P90 · Zubringer').position.z,0)
   break
  case 'vector':
   assert.equal(vorher.mag-ende.mag,2)
   assert(ort(.175,'Massenschieber').y<-84)
   assert(ort(.2,'Massenschieber').y>-42)
   assert(ort(.225,'Massenschieber').y<-84)
   break
  case 'mp7':
   assert.equal(g.schaft,'telescopic')
   nah(ort(0,'Profilkappe').z-ort(.62*dauer,'Profilkappe').z,58)
   assert(teil(.62*dauer,'Schaftraste').position.y<-11)
   nah(ort(film.dauer,'Profilkappe').z,ort(0,'Profilkappe').z)
   break
  case 'bizon':
   assert(ort(.23*dauer,'Drehkranz').y<-80)
   assert(aktiv(bild(.59*dauer),'Bizon · Schneckenstand').rotation.z>1.5)
   assert(aktiv(bild(0),'Bizon · Schneckenstand').rotation.z<.1)
   break
  case 'fmg9':{
   const a=bild(t)
   const stock=a.schulter.fold.getObjectByName('Scharnier')
   nah(stock.rotation.x,Math.PI)
   nah(a.schulter.fold.rotation.y,0)
   nah(a.mag.rotation.x,Math.PI/2)
   for(const griff of Object.values(a.schalen))nah(griff.rotation.x,Math.PI/2)
   nah(aktiv(a,'Detail · Bodenplatten').position.y,-77)
   nah(aktiv(a,'Detail · Schliessplatten').position.y,-38)
   for(const zeit of [film.dauer,.46*dauer,0]){
    const zu=zeit>0&&zeit<film.dauer
    bild(zeit)
    nah(stock.rotation.x,zu?Math.PI:0)
    nah(a.mag.rotation.x,zu?Math.PI/2:0)
    nah(aktiv(a,'Detail · Bodenplatten').position.y,zu?-77:0)
   }
   break
  }
  case 'mp9':
   assert(teil(t,'Grifflasche').rotation.x>1.2)
   nah(teil(.66*dauer,'Grifflasche').rotation.x,0)
   break
  case 'ppsh':
   assert.equal(g.magazine,'drum')
   assert(teil(t,'Magazindrücker').rotation.x<-.8)
   nah(teil(.74*dauer,'Magazindrücker').rotation.x,0)
   break
  case 'thompson':
   assert(ort(.17,'Rändelknauf').z-ort(0,'Rändelknauf').z>50)
   nah(ort(.27,'Rändelknauf').z,-71)
   break
  case 'mac10':
   assert(aktiv(bild(.175),'MAC · Gurtglied 1').rotation.x>.3)
   nah(aktiv(bild(.175),'MAC · Gurtglied 4').rotation.x,.025)
   assert(aktiv(bild(.225),'MAC · Gurtglied 4').rotation.x>.17)
   break
  case 'vz61':
   assert(teil(t,'Magazinwippe').rotation.x<-.9)
   nah(teil(film.dauer,'Magazinwippe').rotation.x,0)
   break
 }
 assert.deepEqual(g,vorher)
}
console.log('3.2c · 13 MP-Sonderproben mit Hin- und Rücksprüngen geprüft.')
