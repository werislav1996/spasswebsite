// Fernstation. Gleicher Zeitschritt wie der Orbit, unabhängig vom Flug der Ladung.
import {clamp,sound} from './space.js'
import {panzerFov} from './swiss-strassenantrieb.js'
export const kaliber=['minigun','spreng','schwer']
export const optiken=[53,15,5]
// Nur die letzte Brennweite ist je nach Einsatzgebiet verschieden.
export const bordWinkel=(v,stufe)=>stufe===2?v.nahwinkel??optiken[2]:optiken[stufe]
export const bordDaten={
 minigun:['gatling',.045,840,48,2.6],
 spreng:['gl',.18,560,165,5.6],
 schwer:['rocket',4,390,820,15],
 // Nur für bereits abgefeuerte Ladungen in einem alten Kontrollpunkt.
 'alt-m82':['m82',.21,630,126,2.6],
 'alt-rocket':['rocket',2.17,400,355,8]
}
const magazin={minigun:0,spreng:4,schwer:1}
export const ladezeit={minigun:0,spreng:1.8,schwer:4}
export const wechsel=v=>kaliber[(kaliber.indexOf(v.waffe)+1)%3]
export const fernoptik=s=>s.sw?.seat==='ac'&&s.sw.ride.flotte.find(v=>v.id==='ac')
export function anlegen(v){
 v.bord=Object.fromEntries(kaliber.map(id=>[id,{mag:magazin[id],reload:0,takt:0,heat:0,hot:false,spin:0}]))
 v.waffe='minigun';v.stufe=0;v.bildwinkel=53
 v.abzug=false;v.sperre=false;v.stoss=0;v.zielen=false
}
export function ladeBord(sw){
 if(sw.n!==10)return true
 const r=sw.ride
 if(!r||r.bordVersion!==undefined)return r?.bordVersion===1
 const v=r.flotte?.find(q=>q.id==='ac')
 if(!v||['waffe','bord','stufe','bildwinkel','abzug','stoss','sperre','zielen'].some(k=>k in v)||
    ![v.secondary,v.zoom,v.hot].every(k=>typeof k==='boolean')||
    !bereich(v.reload,3)||!bereich(v.heat,1)||!Array.isArray(r.flug)||r.flug.length>42)return false
 for(const q of r.flug){
  if(q.art!=='ac'||typeof q.sek!=='boolean'||'waffe' in q)return false
  q.waffe=q.sek?'alt-rocket':'alt-m82'
  delete q.sek
 }
 anlegen(v)
 v.waffe=v.secondary?'schwer':'minigun'
 v.bildwinkel=optiken[v.stufe=+v.zoom]
 v.zielen=v.zoom
 const g=v.bord.minigun
 g.heat=v.heat;g.hot=v.hot
 // Die alte Sperre galt für beide Rohre, auch nach dem Umschalten.
 if(v.reload)v.altsperre=v.reload
 v.reload=v.heat=0;v.hot=v.secondary=false
 r.bordVersion=1
 return true
}
export function bordUhren(v,dt){
 if(v.altsperre&&(v.altsperre-=dt)<=0)delete v.altsperre
 for(const id of kaliber){
  const g=v.bord[id]
  g.takt=Math.max(0,g.takt-dt)
  if(g.reload>0){
   g.reload=Math.max(0,g.reload-dt)
   if(g.reload<1e-8){g.reload=0;g.mag=magazin[id]}
  }
 }
 const g=v.bord.minigun
 g.heat=Math.max(0,g.heat-dt*(g.hot?.355:.171))
 if(g.heat<=.22)g.hot=false
 if(v.waffe!=='minigun'||v.state!=='fahrt'||g.hot||!(v.abzug||v.stoss)||v.sperre)g.spin=Math.max(0,g.spin-3.35*dt)
}
export function optikFaktor(s){
 if(s.sw?.seat==='tank'){
  const tank=s.sw.ride.flotte.find(v=>v.kind==='tank')
  return Math.tan(panzerFov(tank)*Math.PI/360)/Math.tan(Math.PI/5)
 }
 const v=fernoptik(s)
 return v&&v.state==='fahrt'?Math.tan(v.bildwinkel*Math.PI/360)/Math.tan(53*Math.PI/360):1
}
function optik(v,i,dt){
 if(i.zoomStep)v.stufe=clamp(v.stufe+Math.sign(i.zoomStep),0,2)
 else if(i.zoomCycle)v.stufe=(v.stufe+1)%3
 else if(!!i.aim!==v.zielen)v.stufe=i.aim?1:0
 v.zielen=!!i.aim;v.zoom=v.stufe!==0
 const ziel=bordWinkel(v,v.stufe),diff=ziel-v.bildwinkel
 v.bildwinkel=Math.abs(diff)<.025?ziel:v.bildwinkel+diff*(1-Math.exp(-dt*21))
}
export function bordAbzug(v,i,dt,emit){
 optik(v,i,dt)
 const neu=i.pressed||i.fire&&!v.abzug
 v.abzug=!!i.fire
 if(!i.fire)v.sperre=false
 if(i.alt||i.use||v.state!=='fahrt'||i.inputLocked){
  if(i.alt){v.waffe=wechsel(v);sound(emit,'latch')}
  v.stoss=0;v.sperre=v.abzug
  return false
 }
 if(v.sperre||v.altsperre)return false
 const id=v.waffe,g=v.bord[id]
 if(g.hot||g.reload)return false
 if(id==='minigun'){
  if(neu)v.stoss=Math.max(2,v.stoss)
  if(!v.stoss&&!v.abzug)return false
  g.spin=Math.min(1,g.spin+dt*9)
  if(g.spin<.82)return false
 }else if(!neu&&(id==='schwer'||!v.abzug))return false
 if(g.takt>1e-8)return false
 if(id==='minigun'){
  v.stoss=Math.max(0,v.stoss-1)
  g.heat=clamp(g.heat+.024)
  if(g.heat===1){g.hot=true;v.stoss=0}
 }else if(!--g.mag){
  g.reload=ladezeit[id]
  v.sperre=v.abzug
 }
 g.takt=bordDaten[id][1]
 v.pull=id==='minigun'?.17:id==='spreng'?.43:1
 return true
}
const bereich=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max
export function bordGueltig(v,r){
 if(v.altsperre!==undefined&&(!bereich(v.altsperre,3)||v.altsperre===0))return false
 if(r.bordVersion!==1||!kaliber.includes(v.waffe)||!v.bord||Object.keys(v.bord).length!==3||
   ![0,1,2].includes(v.stufe)||!bereich(v.bildwinkel,53)||v.bildwinkel<5||
   v.secondary||v.reload||v.heat||v.hot||v.zoom!==(v.stufe!==0)||
   ![v.abzug,v.sperre,v.zielen].every(k=>typeof k==='boolean')||v.sperre&&!v.abzug||
   ![0,1,2].includes(v.stoss)||v.stoss&&v.waffe!=='minigun')return false
 for(const id of kaliber){
  const g=v.bord[id],max=magazin[id]
  if(!g||!Number.isInteger(g.mag)||!bereich(g.mag,max)||!bereich(g.reload,ladezeit[id])||
    !bereich(g.takt,bordDaten[id][1])||id==='schwer'&&Math.abs(g.reload-g.takt)>1e-7||!bereich(g.heat,1)||typeof g.hot!=='boolean'||!bereich(g.spin,1)||
    max&&((g.mag===0)!==(g.reload>0)||g.spin||g.hot||g.heat)||
    !max&&(g.hot&&g.heat<=.22||!g.hot&&g.heat===1))return false
 }
 return true
}
