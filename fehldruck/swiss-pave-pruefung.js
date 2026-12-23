import {angle,add,len} from './space.js'
import {FOKUS} from './fokus.js'
import {fluglage,station,spielraum,landung,wechselanteil} from './swiss-pave-route.js'
import {kabinenpunkt,schwenk} from './swiss-heligeschuetz.js'
import {bugWinkel,bugUrsprung,ladezeit} from './swiss-pave-waffen.js'
import {ankerzahl,drehung,lenktakt,strecke} from './swiss-pave-rakete.js'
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
 if(!seite(a.naechste)||8-l-r>sw.ride.schuss||
  a.zeit<83.4&&(l+r!==8||a.raketenTakt||b.reload||b.pull||b.heat||b.hot||b.zoom)||
  a.raketenTakt&&l+r===8)return false
 if(a.waffenVersion===undefined)return r-l===(a.naechste===-1?0:1)&&
  !['reserve','nachschub','starts','altBis','laden','lock','modus','miniguns','zuendung','letzte','feuer'].some(k=>k in a)
 if(a.waffenVersion!==4||!ganz(a.reserve,24)||!ganz(a.altBis,sw.ride.schuss)||!wahr(a.feuer)||
  !paar(a.starts,n=>ganz(n,28))||!paar(a.nachschub,n=>ganz(n,24))||
  a.starts[0]+a.starts[1]>sw.ride.schuss||a.nachschub[0]+a.nachschub[1]+a.reserve!==24||
  a.starts.some((n,j)=>4+a.nachschub[j]-n!==a.raketen[j])||
  (a.starts[0]+a.starts[1]===0?a.letzte!==0||a.naechste!==-1:
   a.letzte!==-a.naechste||!a.starts[a.letzte<0?0:1]))return false
 if(a.laden!==null&&(!a.laden||a.laden.dauer!==ladezeit||!wert(a.laden.rest,1e-10,ladezeit)||
  a.laden.menge!==Math.min(8-l-r,a.reserve)||!a.laden.menge))return false
 const z=a.zuendung
 if(z!==null&&(!z||!wert(z.rest,1e-10,.125)||z.seite!==a.letzte||!seite(z.seite)||
  !ganz(z.kammer,3)||a.raketen[z.seite<0?0:1]!==z.kammer))return false
 if(b.reload||!paar(a.miniguns,m=>m&&norm(m.spin)&&wert(m.winkel,0,2*Math.PI)&&norm(m.heat)&&
  wahr(m.hot)&&(!m.hot||m.heat>.23)&&wert(m.blitz,0,.036)&&wert(m.reload,0,.057))||
  b.heat!==Math.max(...a.miniguns.map(m=>m.heat))||b.hot!==a.miniguns.every(m=>m.hot))return false
 if(!['frei','lock'].includes(a.modus)||a.zeit<83.4&&(a.reserve!==24||a.modus!=='frei'||
  a.miniguns.some(m=>m.spin||m.blitz||m.winkel||m.reload)))return false
 const c=a.lock
 if(c===null)return true
 const w=sw.konvoi.find(w=>w.id===c?.id)
 return a.station==='bug'&&a.modus==='lock'&&!!w&&ganz(c.teil,ankerzahl-1)&&
  xyz(c.punkt)&&len(w,c.punkt)<20&&norm(c.fortschritt)&&wert(c.verlust,0,.2)
}
const ganz=(n,max)=>Number.isSafeInteger(n)&&wert(n,0,max)
const paar=(q,ok)=>Array.isArray(q)&&q.length===2&&q.every(ok)
const xyz=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite)
const normiert=p=>xyz(p)&&Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-6
function kurve(q,sw){
 if(!normiert(q.ursprung)||!wahr(q.verloren)||!wert(q.alter,0,6.62)||
  Math.abs(strecke(q.alter)-q.flug)>1e-6||!Array.isArray(q.bahn)||q.bahn.length>198)return false
 if(q.ziel===null){
  if(q.bahn.length||q.teil!==null||q.verloren)return false
 }else if(!sw.konvoi.some(w=>w.id===q.ziel)||!ganz(q.teil,ankerzahl-1))return false
 let p=q.quelle,d=q.ursprung,t=0
 // Die Richtung jedes Lenktakts ist unabhängig vom späteren Zielzustand
 // rekonstruierbar. Schrittlängen folgen exakt aus dem Beschleunigungsprofil.
 for(const teil of q.bahn){
  if(!Array.isArray(teil)||teil.length!==4)return false
  const [u,x,y,z]=teil,neu={x,y,z}
  if(!wert(u,t+lenktakt-1e-8,q.alter)||Math.abs(u/lenktakt-Math.round(u/lenktakt))>1e-6||
   !normiert(neu)||len(neu,d)>2*Math.sin(drehung/2)+1e-7)return false
  p=add(p,d,strecke(u)-strecke(t));t=u;d=neu
 }
 return len(d,q.richtung)<1e-6&&len(q,add(p,d,q.flug-strecke(t)))<.002
}
// Eine Quelle wird aus dem Startzustand rekonstruiert. Der Querflug ist
// durch die damals freie Gasse begrenzt, der Kurs folgt der Flugversion.
export function pruefePaveSchuss(v,q,tempo,sw){
 const a=q.abschuss,neu=q.version===4,flug=neu&&q.pave==='rakete'
 if(neu){
  if(v.pave.waffenVersion!==4||q.nr<=v.pave.altBis||!['rakete','bugmg'].includes(q.pave))return false
  if(flug?!ganz(q.kammer,3)||!kurve(q,sw)||!v.pave.starts[q.seite<0?0:1]:
   q.kammer!==null||q.ziel!==null||q.ursprung!==undefined||q.bahn!==undefined||q.alter!==undefined)return false
 }else if(q.version!==undefined||q.kammer!==undefined||q.ziel!==undefined||q.bahn!==undefined||
  q.ursprung!==undefined||q.alter!==undefined||v.pave.waffenVersion===4&&q.nr>v.pave.altBis&&
  ['rakete','bugmg'].includes(q.pave))return false
 // Die Multiplikation mit der Schienenposition und anschliessende
 // Division durch zwölf können am Anschlag um ein ULP aufrunden.
 if(!a||!wert(a.zeit,0,v.pave.zeit)||!wert(a.quer,-spielraum(a.zeit)-1e-9,spielraum(a.zeit)+1e-9)||
  !wert(a.bank,-.21,.21)||!wert(a.nicken,-.14,.14)||!wert(a.rueck,0,.041)||!seite(q.seite)||
  v.pave.zeit-a.zeit>(flug?q.alter:q.flug/tempo)+.025)return false
 // Die Geschossuhr läuft im Fokus weiter. Bei der kleinsten Weltstufe
 // sind höchstens 2,5 Geschosstakte je Welttakt möglich, plus Resttakte.
 if(neu&&(flug?q.alter:q.flug/tempo)*FOKUS.rate>v.pave.zeit-a.zeit+.025)return false
 const trag={...fluglage(a.zeit,a.quer),bank:a.bank,lafette:{nicken:a.nicken}}
 const d=flug?q.ursprung:q.richtung,n=q.seite,h=Math.atan2(d.x,-d.z),k=Math.atan2(d.y,Math.hypot(d.x,d.z)),rel=angle(h-trag.yaw)
 const pl=station(a.zeit)
 let basis,laenge
 if(pl==='bug'&&['bugmg','rakete'].includes(q.pave)){
  const rak=q.pave==='rakete'
  if(q.sek!==rak||a.rueck||Math.abs(rel)>(rak?.75:1.31)||k< -1.23||k>.54)return false
  if(neu)return len(q.quelle,bugUrsprung(trag,n,rak,d,q.kammer).start)<.002
  if(rak&&v.pave.waffenVersion!==4&&v.pave.raketen[n<0?0:1]===4)return false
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
