// Zusätzliche Durchläufe ab Kapitelbeginn. Für Luzern bis Adlerauge
// dieselbe Prüfung mit node tests/see54.mjs 5 6 7 13 starten.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {kennung} from '../swiss-reihenfolge.js'
import {nebenpfad} from './swiss-nebenpfad.mjs'
for(const n of (process.argv.length>2?process.argv.slice(2).map(Number):[1,2,3,4,8,9,10,11,12])){
 const s=newGame(false,kennung(n)),m=karte(s.op)
 s.difficulty='normal'
 const {name,leitweg:pfad}=nebenpfad(m)
 let gesehen=false
 const q=spielen(s,0,()=>{},{leitweg:pfad,zwischenhalt:({z})=>{if(z.name===name)gesehen=true}})
 assert(gesehen&&s.sw.done&&s.mode==='report',name)
 console.log(m.id,name,q.sekunden,'s',q.meter,'m')
}
