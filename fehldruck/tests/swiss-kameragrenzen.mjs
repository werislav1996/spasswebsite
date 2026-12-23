// Ein Kameraobjekt bleibt über Laden, Stations- und Kartenwechsel erhalten.
import assert from 'node:assert/strict'
import {sichtbereich} from '../swiss-sicht.js'
import {folge} from '../swiss-reihenfolge.js'

const kamera={near:.048,far:196,fov:83,aspect:2.17}
function pruefe(s,q,near,far){
 const alt=JSON.stringify([s,q])
 sichtbereich(kamera,s,q)
 assert.deepEqual(kamera,{near,far,fov:83,aspect:2.17})
 assert.equal(JSON.stringify([s,q]),alt)
}
for(const n of folge){
 const sw={n,seat:null,ride:{flotte:[]}}
 const s={sw},weit=[3,6,9,10,11].includes(n)?2400:480
 pruefe(s,null,.048,weit)
 if(n===13){
  pruefe(s,{far:480,fov:16},.65,480)
  pruefe(s,null,.048,480)
 }
 for(const kind of ['heli','ac','car','gondel','tank','lift']){
  const v={id:kind,kind,state:'ein'}
  sw.seat=v.id;sw.ride.flotte=[v]
  if(n===6&&kind==='heli')v.pave={station:'tuer'}
  pruefe(s,{far:1150},.048,1150)
  v.state='fahrt'
  if(v.pave){
   for(const station of ['tuer','vor','bug','zurueck','tuer']){
    v.pave.station=station
    pruefe(s,{far:3100},station==='bug'?.3:.16,3100)
   }
  }else if(kind==='ac'){
   for(const fov of [53,15,5])pruefe(s,{far:3100,fov},.65,3100)
  }else{
   const far=kind==='heli'?3100:1350
   pruefe(s,{far},.048,far)
  }
  v.state='aus';pruefe(s,{far:1150},.048,1150)
  sw.seat=null
  pruefe(s,null,.048,weit)
  pruefe({},null,.048,196)
 }
}
console.log('Kameragrenzen aller 13 Karten und Zustandswechsel geprüft.')
