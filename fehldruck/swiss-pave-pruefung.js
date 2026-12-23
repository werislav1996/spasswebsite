import {angle,add,len} from './space.js'
import {fluglage,station,spielraum,landung,wechselanteil} from './swiss-pave-route.js'
import {kabinenpunkt,schwenk} from './swiss-heligeschuetz.js'
import {bugWinkel} from './swiss-pave-waffen.js'
const wert=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const norm=n=>wert(n,0,1)
const seite=n=>n===-1||n===1
const wahr=n=>typeof n==='boolean'
export function pruefePave(v,sw){
 const a=v.pave,b=a?.bug
 if(!a||a.version!==3||a.route!=='see'||!v.tief||!b||!wert(a.zeit,0,landung)||
  a.station!==station(a.zeit)||!norm(a.wechsel)||Math.abs(a.wechsel-wechselanteil(a.zeit))>1e-7)return false
 if(!wert(a.schiene,-12,12)||!wert(a.quer,-12,12)||!wert(a.drift,-5.7,5.7)||
  Math.abs(a.quer-a.schiene*spielraum(a.zeit)/12)>1e-6||
  a.station!=='bug'&&(a.schiene||a.quer||a.drift)||a.station!=='tuer'&&v.secondary)return false
 const lage=fluglage(a.zeit,a.quer)
 if(len(lage,v)>.01||Math.abs(lage.meter-v.meter)>.01||Math.abs(lage.speed-v.speed)>.01||
  Math.abs(angle(lage.yaw-v.yaw))>1e-4||a.zeit>sw.ride.zeit+.02)return false
 const gelandet=a.zeit===landung
 if(gelandet!==!!sw.passed.heli||gelandet!==['halt','aus','abgestellt'].includes(v.state)||
  ['ein','bereit'].includes(v.state)&&a.zeit!==0)return false
 if(!wahr(a.abzug)||!a.sperre||!['fire','alt','aim','x'].every(k=>wahr(a.sperre[k]))||
  !wert(a.rohrYaw,-.4,.4)||!wert(a.rohrPitch,-.56,.16)||!wert(a.raketenTakt,0,.7)||
  !wert(b.yaw,bugWinkel[0],bugWinkel[1])||!wert(b.pitch,bugWinkel[2],bugWinkel[3])||
  !wahr(b.hot)||!norm(b.zoom)||!norm(b.heat)||!wert(b.pull,0,.22)||!wert(b.reload,0,.057)||!seite(b.seite))return false
 if(!Array.isArray(a.raketen)||a.raketen.length!==2||!a.raketen.every(n=>Number.isInteger(n)&&wert(n,0,4)))return false
 const [l,r]=a.raketen
 return r-l===(a.naechste===-1?0:1)&&seite(a.naechste)&&8-l-r<=sw.ride.schuss&&
  !(a.zeit<83.4&&(l+r!==8||a.raketenTakt||b.reload||b.pull||b.heat||b.hot||b.zoom))&&
  !(a.raketenTakt&&l+r===8)
}
// Eine Quelle wird aus dem Startzustand rekonstruiert. Der Querflug ist
// durch die damals freie Gasse begrenzt, der Kurs folgt der Flugversion.
export function pruefePaveSchuss(v,q,tempo){
 const a=q.abschuss
 // Die Multiplikation mit der Schienenposition und anschliessende
 // Division durch zwölf können am Anschlag um ein ULP aufrunden.
 if(!a||!wert(a.zeit,0,v.pave.zeit)||!wert(a.quer,-spielraum(a.zeit)-1e-9,spielraum(a.zeit)+1e-9)||
  !wert(a.bank,-.21,.21)||!wert(a.nicken,-.14,.14)||!wert(a.rueck,0,.041)||!seite(q.seite)||
  v.pave.zeit-a.zeit>q.flug/tempo+.025)return false
 const trag={...fluglage(a.zeit,a.quer),bank:a.bank,lafette:{nicken:a.nicken}}
 const {richtung:d,seite:n}=q,h=Math.atan2(d.x,-d.z),k=Math.atan2(d.y,Math.hypot(d.x,d.z)),rel=angle(h-trag.yaw)
 const pl=station(a.zeit)
 let basis,laenge
 if(pl==='bug'&&['bugmg','rakete'].includes(q.pave)){
  const rak=q.pave==='rakete'
  if(q.sek!==rak||a.rueck||Math.abs(rel)>(rak?.75:1.31)||k< -1.23||k>.54)return false
  if(rak&&v.pave.raketen[n<0?0:1]===4)return false
  basis=rak?kabinenpunkt(trag,n*2.29,1.10,-.99):kabinenpunkt(trag,n*1.26,1.17,-3.27)
  laenge=rak?1.31:.96
 }else if(pl==='tuer'&&['gatling','gl'].includes(q.pave)){
  if(q.sek!==(q.pave==='gl')||n!==1||rel<Math.PI/2+schwenk[0]-.001||rel>Math.PI/2+schwenk[1]+.001||
   k<schwenk[2]-.001||k>schwenk[3]+.001)return false
  basis=kabinenpunkt(trag,1.60,1.62,.24)
  if(q.sek)basis=add(basis,{x:-Math.sin(h)*Math.sin(k),y:Math.cos(k),z:Math.cos(h)*Math.sin(k)},-.134)
  laenge=(q.sek?.87:1.293)-a.rueck
 }else return false
 return len(q.quelle,add(basis,d,laenge))<.002
}
