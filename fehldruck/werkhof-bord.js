// Gemeinsamer Verschluss und Schusstakt am Leitstand und in Huttwil.
// Orbit, Kollisionsraum und Treffer gehören zur jeweiligen Spielwelt.
import {bordUhren,bordAbzug} from './swiss-bord.js'
import {hofLadung} from './werkhof-flotte87.js'

export function bordTakt(ac,dt,i,aktiv,tempo,emit,nachfuehren,feuern){
 ac.pull=Math.max(0,ac.pull-3.75*dt)
 const g=ac.bord.minigun
 const rest=g.takt&&ac.abzug?Math.min(0,g.takt-dt):0
 bordUhren(ac,dt)
 nachfuehren()
 if(!aktiv||!bordAbzug(ac,{...i,zoomCycle:i.optik||i.zoomCycle},dt,emit))return
 feuern()
 if(ac.waffe!=='minigun'){
  const fach=ac.bord[ac.waffe]
  fach.takt/=tempo
  fach.reload/=tempo
  return
 }
 // Den Überhang mitnehmen, damit auch unter 33 FPS mehrere
 // echte Geschosse in einem Zeitschritt abgefeuert werden können.
 const intervall=hofLadung.minigun.takt/tempo
 let takt=intervall+rest
 while(takt<=1e-8&&i.fire&&!g.hot){
  g.takt=0
  if(!bordAbzug(ac,{fire:true,aim:i.aim},0,emit))break
  feuern()
  takt+=intervall
 }
 g.takt=Math.max(0,takt)
}
