// Zwei Fahrprofile. Die Steuerung berechnet Kurven- und Haltegeschwindigkeit
// unterhalb der jeweiligen Sollgrenze. Die Zeiten sind keine Erstspielerwerte.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {spielen} from './swiss-weg.mjs'

for(const [modus,ufer,obst,erste,zweite] of [[3,false,true,16,11],[1,true,false,34.4,34.4]]){
 const s=newGame(false,'swiss03')
 s.difficulty='normal'
 const intervalle={car1:0,car2:0}
 const option={ufer,obst,tempo:erste,vorTakt(g){
  const id=g.sw.seat
  option.tempo=id==='car1'?erste:zweite
  intervalle[id]++
 }}
 const lauf=spielen(s,modus,undefined,option)
 assert.equal(s.mode,'report')
 assert(s.sw.passed.car1&&s.sw.passed.car2&&!s.sw.seat)
 const r=n=>+n.toFixed(2)
 console.log(JSON.stringify({modus,ufer,obst,erste,zweite,car1:r(intervalle.car1/120),car2:r(intervalle.car2/120),
  fuss:r(lauf.sekunden-(intervalle.car1+intervalle.car2)/120),gesamt:lauf.sekunden,hp:s.sw.ride.flotte.map(v=>r(v.hp))}))
}
