// Verbindliche Zeit- und Munitionsproben, zuerst am Ausgangsstand 2651977 ausgeführt.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {current,cancelReload,pickup,select,updateWeapons,zoom} from '../weapons.js'
import {restore} from '../save.js'
const dt=1/120
function aufbau(){
 const s=newGame(),w=s.w,ereignisse=[]
 s.t=s.uiTime=3
 const schritt=(i={},n=1)=>{
  while(n--){
   s.t+=dt;s.uiTime=s.t
   updateWeapons(s,i,dt,e=>ereignisse.push(e))
  }
 }
 return {s,w,g:current(w),ereignisse,schritt}
}
{
 const {s,w,g,ereignisse,schritt}=aufbau()
 g.mag=7
 schritt({reload:true})
 assert.equal(w.reload.duration,1.12)
 schritt({},91)
 assert.equal(g.mag,7)
 assert.equal(g.reserve,36)
 schritt()
 assert.equal(g.mag,7)
 schritt()
 assert.equal(g.mag,12)
 assert.equal(g.reserve,31)
 assert.equal(ereignisse.filter(e=>e.action==='lock').length,1)
 cancelReload(w)
 const kopie=restore(JSON.stringify(s))
 assert(kopie)
 assert.equal(current(kopie.w).reserve,31)
 assert.equal(kopie.energy,200)
 schritt({alt:true})
 assert.equal(w.mode.duration,.63)
 schritt({},76)
 schritt({fire:true})
 assert(ereignisse.find(e=>e.type==='shot')?.silent)
 assert.equal(g.mag,11)
}
{
 const {s,w,g,ereignisse,schritt}=aufbau()
 s.items.mp=pickup(w,s.items.mp,s.t)
 assert.equal(w.draw,3.105)
 assert.ok(Math.abs(w.ready-3.245)<1e-10)
 schritt({aim:true},68)
 assert.equal(zoom(w),1.29)
 schritt({fire:true},240)
 assert.equal(ereignisse.filter(e=>e.type==='shot').length,26)
 assert.equal(current(w).mag,4)
 select(w,0,s.t)
 assert.equal(current(w),g)
 assert.equal(g.mag,12)
 schritt({},41)
 assert(!w.outgoing)
}
console.log('Korrex einrasten, Reserve, Schalldämpfer, Spielstand, Fokus, Anschlag und 26 Schüsse der Lettern geprüft.')
