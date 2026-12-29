// Spieleraktionen für die drei separaten Durchgänge. Ohne Schalter
// verwenden die beiden Testspieler weiterhin ihre bisherigen Varianten.
import assert from 'node:assert/strict'
import {radUmbau} from '../aktionen.js'
import {current} from '../weapons.js'

const stile=['offensiv','leise','nebenweg'].filter(k=>process.argv.includes('--'+k))
assert(stile.length<=1)
export const stil=stile[0],leise=stil==='leise'
export function rundgang(s){
 let geduckt=0,gedaempft=0,schuesse=0,naechsterVersuch=0
 let x=s.p.x,z=s.p.z
 return {
  // Bei offenem Feuer sind Gegenwehr und der Wechsel zur Hauptwaffe erlaubt.
  meiden(e,d){
   return leise&&d>11&&!e.visible&&!e.wind&&e.state==='patrol'
  },
  aufstehen(advance){
   if(!leise||!s.p.crouch)return
   advance({crouch:true})
   for(let n=0;n<36&&s.p.eye<1.63;n++)advance()
  },
  eingabe(i,dest,aim,eilig=false){
   if(!leise)return
   const {p,w,t}=s,g=current(w)
   const ducken=!!dest&&!aim&&!i.sprint&&!eilig
   if(ducken!==p.crouch)i.crouch=true
   if(!w.reload&&!w.install&&!w.outgoing&&w.slot!==0&&w.slots[0].mag&&!aim)i.slot=0
   if(w.slot===0&&g.id==='pistol'&&!g.silencer&&!w.install&&!i.fire&&t>=naechsterVersuch){
    radUmbau(s,'silencer',()=>{})
    naechsterVersuch=t+.5
   }
   if(!g.mag&&!g.reserve&&!w.slot)i.slot=1
  },
  takt(){
   if(s.p.crouch)geduckt+=Math.hypot(x-s.p.x,z-s.p.z)
   if(current(s.w).silencer)gedaempft+=s.stats.shots-schuesse
   schuesse=s.stats.shots;x=s.p.x;z=s.p.z
  },
  bericht(){
   if(!stil)return
   if(leise)assert(geduckt>1,'Kein Schleichweg')
   console.log(JSON.stringify({id:s.op,stil,sekunden:+s.elapsed.toFixed(2),hp:s.p.hp,
    geduckteMeter:+geduckt.toFixed(2),gedaempft,schuesse,alarm:s.stats.alarms,
    entdeckt:s.stats.detections||0,abschuesse:s.stats.kills,ko:s.stats.ko}))
  }
 }
}
