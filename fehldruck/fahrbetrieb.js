// Verkehr auf den Sondereinsatzkarten. Nur die Spielsimulation rückt die
// Uhren vor. Jede geplante Bewegung wird vor der Übernahme auf Personen geprüft.
import {clamp,move,obstacle,overlaps,sound,stand} from './space.js'
import {editions} from './extras.js'
import {deliveryPose} from './world-maps.js'
import {kunde,POST_ENDE,postBahnX} from './einsatz-ereignis.js'

const zug=editions.tunnel.solids.find(q=>q.kind==='postzug')
const tore=editions.vault.solids.filter(q=>q.kind==='panzer')
const lasten=editions.port.solids.filter(q=>q.dynamic==='freight')
const bord=editions.port.solids.filter(q=>q.dynamic==='frachter')
const ansage=(emit,key)=>emit({type:'say',key})
const lebende=s=>[s.p,...s.enemies.filter(e=>e.hp>0)]
const besetzt=(p,b)=>overlaps(b,p.x,p.y,p.z,.355,p.crouch?1.1:1.79)

// Die Kapsel hat Vorfahrt. Der Zug wartet an seinem Einfahrsignal, falls
// R 17 noch auf der Kreuzung steht. Er fährt danach bis hinter das Ostportal.
function post(s,dt,emit){
 if(s.postFahrt==null){
  if(s.p.z>51||s.p.x>47)return
  const q=deliveryPose(editions.tunnel,s)
  if(!s.flags.carriage&&q.z>32||Math.abs(q.z-35.54)<2.15)return
  s.postFahrt=0
  ansage(emit,'tunnelWarn');sound(emit,'gateWarn',[15,2,36])
 }
 if(s.postFahrt>=POST_ENDE)return
 const before=s.postFahrt
 s.postFahrt=Math.min(POST_ENDE,before+dt)
 if(before<2.3&&s.postFahrt>=2.3)sound(emit,'bell',[8,2,35.54])
 if(s.postFahrt<=2.3)return
 const box=obstacle(s,zug)
 for(const p of lebende(s))if(besetzt(p,box)){
  s.postFahrt=before
  if(p!==s.p)move(s,p,0,(p.z<box.z?-1:1)*2.7*dt,.33)
  if(!s.flags.zugHalt)sound(emit,'airValve',[postBahnX(s)+6,1,35.54])
  s.flags.zugHalt=true
  return
 }
 s.flags.zugHalt=false
}

// Das Tresortor sichert zuerst den Nordflügel. Erst nach seiner Freigabe
// sinkt der Schott im Seitengang. Unterbrochene Lichtschranken kehren
// die Richtung um und lösen beim Freigeben einen neuen Schliessversuch aus.
function bank(s,dt,emit){
 const f=s.flags
 if(!f.gruss&&s.t>3.7&&s.toreAb==null&&!s.stats.alarms){
  f.gruss=true;ansage(emit,'vaultRuhe')
 }
 if(s.toreAb==null){
  if(s.p.z>62)return
  s.toreAb=s.t;s.bankTore=[0,0]
  sound(emit,'gateWarn',[51,2,57]);ansage(emit,'vaultWarn')
 }
 const age=s.t-s.toreAb
 if(!f.schott&&age>9.8){f.schott=true;sound(emit,'gateWarn',[51,2,57])}
 if(age>12.75&&f.besucherNord==null){
  f.besucherNord=s.bankTore[0]>.25
  // Nur eine noch ungebundene Wache im Archiv ändert beim Schliessen
  // ihren Kontrollgang. Ein Kampfauftrag bleibt davon unberührt.
  const e=s.enemies.find(e=>e.group===2&&e.hp>0&&e.state==='patrol'&&!e.visible&&e.x<51)
  if(e){
   e.state='inspect';e.goal=f.besucherNord?{x:24,y:0,z:24}:{x:49,y:0,z:57}
   e.think=0;e.until=s.t+13;e.route=[]
  }
 }
 const bodies=lebende(s),cart=deliveryPose(editions.vault,s)
 for(let i=0;i<2;i++){
  const b=tore[i],v=s.bankTore[i],pos=[b.x,1.25,b.z]
  const close=i?age>=1.45&&age<7.5:age>=11.9&&s.bankTore[1]===0
  let stop=close&&bodies.some(p=>overlaps(b,p.x,p.y,p.z,.62,1.95))
  if(close&&!stop)stop=overlaps(b,cart.x,0,cart.z,.82,1.12)
  if(!i&&close&&!stop)for(let j=0;j<2;j++){
   const p=kunde(s,j)
   if(overlaps(b,p.x,0,p.z,.62,1.95))stop=true
  }
  const key='lichtschranke'+i
  if(stop&&!f[key])sound(emit,'gateStop',pos)
  if(!stop&&close&&(v===0||f[key]))sound(emit,'gateClose',pos)
  if(!close&&v===1)sound(emit,'gateOpen',pos)
  f[key]=stop
  s.bankTore[i]=clamp(v+(close&&!stop?1:-1.27)*dt/(i?2.1:1.76))
  if(v<1&&s.bankTore[i]===1)sound(emit,'gateStop',pos)
 }
}
function hafen(s,dt,emit){
 if(s.seilZeit==null){
  if(s.p.x<=29)return
  s.seilZeit=s.frachter=0
  ansage(emit,'portWarn');sound(emit,'shipHorn',[69,2,60])
 }
 const bodies=lebende(s)
 if(!s.flags.crane&&!(s.hoist>0)){
  const a=s.seilZeit
  s.seilZeit+=dt
  if(a<1.65&&s.seilZeit>=1.65)sound(emit,'chainRun',[71,3,74])
  for(const b of lasten){
   const next=obstacle(s,b)
   if(!bodies.some(p=>besetzt(p,next)))continue
   s.seilZeit=a;break
  }
 }
 if(s.frachter>=2.2||s.seilZeit<1.1&&!s.flags.crane)return
 const last=s.frachter,dz=-Math.min(2.2-last,dt*.142)
 s.frachter=last-dz
 const passagiere=[]
 for(const p of bodies){
  if(p.x<64.4||p.y>4)continue
  if(p.x<65||p.ground===false){
   if(bord.some(b=>besetzt(p,obstacle(s,b)))){s.frachter=last;return}
   continue
  }
  if(!stand(s,p.x,p.y,p.z+dz,p===s.p?.32:.33,p.crouch?1.1:1.76)){
   s.frachter=last;return
  }
  passagiere.push(p)
 }
 for(const p of passagiere)p.z+=dz
}
export function fahrbetrieb(s,dt,emit){
 if(s.duel)return
 if(s.op==='tunnel')post(s,dt,emit)
 else if(s.op==='vault')bank(s,dt,emit)
 else if(s.op==='port')hafen(s,dt,emit)
}
