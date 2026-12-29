import {haende,gehfaehig} from './impact-pose.js'
import {einstiege,posten,streifen} from './trainingshof.js'
import {gefecht,trainingsplatz} from './trainingsart.js'
import {clear,dist,eyes,face,path,stand} from './space.js'
import {bergen142} from './drohnendienst142.js'
import {setRounds} from './munition.js'
import {resetTrigger} from './weapons.js'
import {resetFocus} from './fokus.js'

export function wachwechsel(s,spawn){
 s.training='combat'
 s.trainingDamage=true
 s.w.rack={}
 Object.assign(s.p,{x:18,z:75,yaw:0,pitch:-.012})
 s.enemies=spawn([posten])
 for(const e of s.enemies){
  const [name,x,z]=streifen[e.id]
  Object.assign(e,{slot:e.id,posten:'Hof/'+name,yaw:face(e,{x,z}),halt:1})
 }
 return s
}
// Der Körper muss selbst vollständig verdeckt sein, auch bei einer schnellen
// Drehung oder am Rand eines breiten Sichtfeldes. Rauch allein genügt nicht.
export function eintritt(s,q,toter){
 if(dist(s.p,q)<10||dist(toter.todesort||toter,q)<3||!stand(s,q.x,q.y,q.z,.42)||
    s.enemies.some(e=>e.hp>0&&dist(e,q)<2.4))return false
 const auge=eyes(s.p)
 for(const x of [q.x-.45,q.x+.45])for(const y of [.13,1.05,1.97])
  for(const z of [q.z-.32,q.z+.32])if(clear(s,auge,{x,y,z}))return false
 return true
}
export function nachbesetzen(s,spawn){
 if(!gefecht(s)||s.probe53)return
 const tot=s.enemies.filter(e=>e.hp<=0)
 if(!tot.length)return
 for(const e of tot)e.todesort??={x:e.x,z:e.z}
 if(s.t<(s.nachschubAb||0))return
 // Erst nach einem beendeten Gefecht oder einer längeren ruhigen Phase.
 // Der letzte Treffer setzt die Wartezeit für die ganze Gruppe zurück.
 const kannKaempfen=e=>haende(e)>0&&(gehfaehig(e)||e.impact?.pistol&&
  (e.impact.mag>0||e.impact.reserve>0&&haende(e)===2))
 if(s.enemies.some(e=>e.hp>0&&kannKaempfen(e)&&(!['patrol','return'].includes(e.state)||e.wind||e.reload>s.t))||
    tot.some(e=>s.t-e.dead<4.8))return
 s.nachschubAb=s.t+.5
 for(const e of tot){
  const optionen=einstiege.filter(q=>eintritt(s,q,e)).sort((a,b)=>dist(a,e.home)-dist(b,e.home))
  for(const q of optionen){
   const route=path(s,q,e.home,700)
   if(!route.length||dist(route.at(-1),e.home)>.8)continue
   const neu=spawn([posten])[e.id]
   Object.assign(neu,q,{generation:(e.generation??0)+1,slot:e.slot,posten:e.posten,route,think:s.t+1,yaw:face(q,route[0]),antritt:s.t})
   s.enemies[e.id]=neu
   for(const o of s.enemies)if(o.watch?.id===e.id)delete o.watch
   break
  }
 }
}
// Nur reale Exemplare übernehmen. Keine Flugobjekte, Angriffe oder
// abgelaufenen Zeitmarken aus dem vorherigen Versuch mitnehmen.
export function neuAntreten(next,alt){
 if(!alt?.practice||alt.drill)return next
 const w=next.w,nextGeschuetz=w.slots[1]
 w.slots=structuredClone(alt.w.slots)
 w.slot=alt.w.slot
 w.underStock=structuredClone(alt.w.underStock)
 w.rack=structuredClone(alt.w.rack||{})
 for(const q of alt.abgelegt142||[])w.rack[q.gun.id]=structuredClone(q.gun)
 delete next.schild138;delete next.turm142;delete next.boden138;delete next.peil142
 w.optic=w.slots[w.slot].zoom
 for(const g of [...w.slots,...Object.values(w.rack)])if(g){
  for(const k of ['fireAt','leftFireAt','nextAt'])g[k]=Math.max(0,(g[k]||0)-alt.t)
  if(g.under){
   const u=g.under
   u.ready=Math.max(0,u.ready-alt.t)
   if(u.pump!==null){
    u.pump-=u.pause??alt.t
    u.ready=Math.max(0,u.pump+.52);delete u.pause
   }
  }
  if(g.funk142!=null&&g.funk142===alt.boden138?.serial){
   bergen142(g,alt.boden138);setRounds(g,[alt.boden138.load])
  }
  delete g.funk142
  if(g.id==='gatling')Object.assign(g,{thermalAt:0,motor:false,spin:0})
  delete g.heat;delete g.heatedAt;delete g.stand142;delete g.abgestellt138;delete g.pause138
 }
 if(next.schwer142&&w.slots[w.slot]?.id==='pistol'&&!w.slots[1]){
  w.slots[1]=w.rack.javelin??nextGeschuetz
  delete w.rack.javelin
  w.slot=1;w.optic=w.slots[1].zoom
 }
 next.trainingDamage=alt.trainingDamage!==false
 return next
}
export function papierRuhe(s){
 resetFocus(s)
 resetTrigger(s.w)
 s.projectiles=[];s.clouds=[];s.bolts=[]
 delete s.fireZones;delete s.fireWaves;delete s.beacon;delete s.muzzleFlash
 s.alert=0;s.reporting=null;s.pose=null;delete s.nextAttack
 s.p.hurt=-10;s.hit=-10;delete s.spurUhr51;delete s.faehrte51
 for(const q of [s.p,...s.enemies]){
  for(const k of ['zeuge56','umgriff56','binden55','nachlauf53','panikBis54','panik53','vorbei53','flashUntil','flashAt','gasUntil','burn','russ','glow','sohle51','blut51','zeug51','schreckBis','schreckZiel','hilferuf','versorgungSeit','loeschenSeit','hilftBrand','hazardGoal','hazardUntil','hazardAt','scorchedUntil','wellen','druckBis','kopfBis','kopfArt','entwaffnetBis'])delete q[k]
 }
 if(!trainingsplatz(s))return
 for(const e of s.enemies){
  if(e.hp<=0)continue
  for(const k of ['tactic','edge','wing','heardUntil','lastEdge','evidence','linger','leadX','leadZ','suppressing','wartet','watch','examining','withdrawUntil'])delete e[k]
  Object.assign(e,{state:'return',aim:null,wind:0,goal:null,visible:false,route:[],cover:null,flank:null,
   lastSeen:-10,suspicion:0,check:s.t+.5,think:0,shot:s.t+1.35,stun:0,walk:0,burstLeft:0})
 }
}
