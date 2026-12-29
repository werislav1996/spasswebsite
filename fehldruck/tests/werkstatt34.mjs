// node tests/werkstatt34.mjs
import assert from 'node:assert/strict'
import {W,probe,nah,lokal,hand,V} from './animationsprobe.mjs'
import {neu120,masse120} from '../arsenal120.js'
import {drehpunkt120,sensor,schwenk120} from '../spezial120.js'
import {aufsatzLaenge,laufDelta,laserOffset} from '../arms-punkte.js'
import {treffer} from '../werkstatt-suche.js'
import {groups,config} from '../ausruestung.js'

assert.deepEqual(treffer('3.4'),neu120)
const gleich=(a,b,tol=.0001)=>nah(a.distanceTo(b),0,tol)
const optionen=(id,k)=>groups({id,...config({id})}).find(row=>row.key===k)?.options.map(o=>o.value)??['standard']
let kopfproben=0,marken=0
for(const barrel of optionen('corner','barrel'))for(const muzzle of ['standard','brake','suppressor']){
 for(const support of optionen('corner','support')){
  const p=probe('corner',120,{laser:'combo',barrel,muzzle,support})
  const {w,b,g,s}=p
  const teil=name=>b.getObjectByName(name)
  const k=teil('Kameragelenk')
  const len=masse120.corner[0]+laufDelta(g)+aufsatzLaenge(g)-drehpunkt120
  const {right,up,back}=laserOffset(g)
  w.aim=1
  let griff
  for(const i of [1,2,0]){
   w.winkel120=i
   for(const u of [0,.25,.5,.75,1]){
    w.schwenk120=s.t-u*.18
    p.draw()
    const winkel=schwenk120(w,s.t)
    nah(k.rotation.y,-winkel)
    const r=W.laserRay(s),blick=sensor(s)
    nah(Math.atan2(r.direction.x,-r.direction.z),winkel,.003)
    if(winkel){
     nah(blick.yaw,winkel)
     const m=W.muzzle(s)
     nah(m.x,Math.sin(winkel)*len/1000)
     nah(m.x,blick.x);nah(m.y,blick.y);nah(m.z,blick.z)
    }
    gleich(lokal(teil('Mündungslicht'),k),new V(0,22,-len-4))
    gleich(lokal(teil('Laserdiode'),k),new V(right*1000,22+up*1000,back*1000-len))
    // Ohne Zusatzgriff liegt die Hand am festen Teil vor dem Gelenk.
    const pos=lokal(hand('L'),support==='none'?b:k)
    griff??=pos
    gleich(pos,griff)
    kopfproben++
   }
  }
 }
}
for(const winkel of [1,2]){
 const p=probe('corner',120,{laser:'combo',barrel:'long',muzzle:'suppressor'})
 p.w.aim=1;p.w.winkel120=winkel
 p.step({aim:true,fire:true,pressed:true})
 const shot=p.shots()[0],kamera=sensor(p.s)
 assert(shot.winkel)
 for(const achse of ['x','y','z'])nah(shot.origin[achse],kamera[achse])
 nah(shot.yaw,kamera.yaw,.05)
}
// Beim Auszug bleibt die Nocke auf der Sehne. Beide Enden reichen bis zu den Rollen.
{
 const p=probe('compound',120),{b,w,s}=p
 const sehnen=b.getObjectsByProperty('name','Sehne')
 const pfeil=b.getObjectByName('Einsatzstück')
 for(const d of [0,.08,.24,.4,.72,.8,1]){
  w.zug120=s.t-d;p.draw()
  const nocke=b.worldToLocal(pfeil.localToWorld(new V(0,0,229)))
  nah(nocke.z,-26+192*Math.min(d/.8,1))
  for(const [i,seil] of sehnen.entries()){
   gleich(nocke,lokal(seil,b))
   gleich(b.worldToLocal(seil.localToWorld(new V(0,i?300:-300,0))),new V(6,i?304:-304,-61))
  }
  if(d>=.24)assert(nocke.distanceTo(lokal(hand('L'),b))<20)
 }
}
// Ein einzelner Zahn passiert beide Geraden und beide Umlenkungen, ohne neue Geometrie.
{
 const p=probe('saw',120),{b,w,s}=p
 const k=b.getObjectByName('Sägekette')
 const pos=k.children[0].geometry.attributes.position
 const bogen=Math.PI*40
 for(const [weg,y,z] of [[0,49,-206],[385,49,-591],[385+bogen/2,9,-631],[385+bogen,-31,-591],[770+bogen,-31,-206],[770+2*bogen,49,-206],[0,49,-206]]){
  w.anlauf120=s.t-(weg?.145+weg/792:0);p.draw()
  assert.equal(k.children[0].geometry.attributes.position,pos)
  const mitte=new V(),n=pos.count/72
  for(let i=0;i<n;i++)mitte.add(new V().fromBufferAttribute(pos,i))
  gleich(mitte.divideScalar(n),new V(0,y,z))
 }
}
// Jedes Modell besitzt eine eigene, rücksetzbare Prüfbewegung.
const bewegungen={
 corner:['Klappmonitor','rotation','y'],sticky:['Rastbacke','rotation','z'],
 compound:['Sehne','position','z'],throwing:['Reserveklinge','rotation','y'],
 blade:['Spannhülse','position','z'],saw:['Tankriegel','rotation','z'],
 tvrocket:['Ladesattel','rotation','z'],mortar:['Ladeklappe','rotation','x']
}
for(const id of neu120){
 const p=probe(id),[name,art,achse]=bewegungen[id]
 p.draw()
 const wert=()=>p.b.getObjectByName(name)[art][achse]
 const vor=wert()
 p.step({inspect:true})
 const i=p.w.inspect
 let diff=0
 for(let n=1;n<=21;n++){
  p.phase(i,n/20)
  diff=Math.max(diff,Math.abs(wert()-vor))
 }
 assert(diff>.12,id+' Inspektion')
 nah(wert(),vor)
 for(const magazine of optionen(id,'magazine')){
  const q=probe(id,120,{magazine})
  q.fill(0);q.step({reload:true})
  const r=q.w.reload
  assert(r,id+' '+magazine)
  for(const [zeit,aktion] of r.marks){
   q.phase(r,(zeit-.000002)/r.duration)
   const a=lokal(hand('L'),q.b)
   q.phase(r,(zeit+.000002)/r.duration)
   assert(a.distanceTo(lokal(hand('L'),q.b))<.4,id+' '+magazine+' '+aktion)
   if(id==='throwing'&&aktion==='shell'){
    let anzahl=0
    q.b.traverseVisible(n=>{if(n.name==='Reserveklinge'||n.name==='Einsatzstück')anzahl++})
    assert.equal(anzahl,q.g.mag)
   }
   marken++
  }
  assert.equal(q.g.mag,q.cap,id+' '+magazine)
 }
}
console.log(kopfproben,'Schwenkpositionen,',marken,'Nachlademarken und alle acht Inspektionen geprüft')
