import {findeSpur,spurLesbar52} from './faehrte51.js'
import {gefahr,geschuetzt,gefahrBlick} from './dienst-schutz.js'
import {haende,gehfaehig} from './impact-pose.js'
import {detach,reserved} from './dienst-wege.js'
import {callGuard} from './dienst-einsatz.js'
import {freieSicht,freieSchussbahn} from './dienst-sicht.js'
import {armor,duty,emptyHanded,heldDuty,rank,role} from './dienst.js'
import {add,angle,clamp,clear,dist,eyes,face,path,smokeFree,sound,stand,vec} from './space.js'
import {breakables,floorAt} from './layout.js'
import {spielorte as editions} from './extras.js'
import {recentDamage} from './nebenwege.js'

const copy=({x,y,z})=>({x,y,z})
const verfügbar=g=>(g.dienst??g).mag+(g.dienst??g).reserve
function report(s,e,emit,action,key,more={}){
 const pos=copy(e),name=rank(e,s)?.name||duty(e,s)?.name||'Wache'
 emit({type:'watch',action,attacker:e.id,pos,name,...more})
 if(!key||dist(e,s.p)>28||action!=='phase'&&s.t<(e.barkAt??-5)+2.2)return
 e.barkAt=s.t;s.nextBark=Math.max(s.nextBark??0,s.t+2.6)
 emit({type:'say',key,pos,actor:e.id,ambient:true,...(more.partner!=null?{partner:more.partner}:{})})
}

// Kein zweites Inventar. Die Nummer verweist immer auf den Posten, an dem
// die Waffe ausgegeben wurde. Ein Tauschgegenstand gehört Martin.
function available(s,e,q){
 const at=q.drop
 if(!at||at.exchanged||!q.disarmed||!verfügbar(at.gun)||
    Math.abs(e.y+.12-at.y)>.41||s.t-q.disarmedAt<.58||dist(s.p,at)<1.47||
    dist(e,at)>5.4||s.enemies.some(o=>o!==e&&o.fetch?.from===q.id&&o.fetch.until>s.t))return false
 return clear(s,eyes(e),at,.015)&&smokeFree(s,e,at)&&clear(s,{...copy(e),y:e.y+.32},at,.015)
}
export function recover(s,e,dt,emit,order){
 if(!gehfaehig(e)||haende(e)<2||e.impact?.pistol||e.impact?.spent||e.burn)return false
 const t=s.t
 if(e.wind||e.shield||e.retryAt>t||dist(e,s.p)<2.16||t-e.disarmedAt<.91){
  delete e.fetch
  return false
 }
 if(!e.fetch){
  e.retryAt=t+.48
  let near=null,best=Infinity
  for(const q of s.enemies){
   if(!q.drop)continue
   const d=dist(e,q.drop)
   if(d<best&&available(s,e,q)){near=q;best=d}
  }
  if(!near)return false
  e.fetch={from:near.id,until:t+3.29};e.think=0;e.route=[];delete e.retryAt
 }
 const q=s.enemies[e.fetch.from],at=q?.drop
 if(!at||t>=e.fetch.until||at.exchanged||!verfügbar(at.gun)||dist(s.p,at)<1.47){
  delete e.fetch;e.retryAt=t+.68;e.think=0;e.route=[]
  return false
 }
 const a=face(e,at)
 if(dist(e,at)>.62){
  delete e.fetch.grab
  order(s,e,at,2.75,dt,emit)
 }else{
  e.walk=0
  e.fetch.grab??=t
  // Erst der vollständige Griff übergibt die Beutewaffe und die Restmunition.
  const greifen=.48+.22*Math.min(1,Math.max(e.impact?.damage?.armL||0,e.impact?.damage?.armR||0)/100)
  if(t-e.fetch.grab>=greifen){
   if(!available(s,e,q)){delete e.fetch;e.retryAt=t+.68;return false}
   e.rearm={from:q.id,gun:at.gun};q.drop=null;e.rearmAt=t
   e.ammo=(at.gun.dienst??at.gun).mag;e.shot=Math.max(e.shot,t+.68);e.reload=e.volley=e.burstLeft=0
   e.aim=e.flank=e.cover=null;e.route=[];e.think=0;delete e.fetch
   sound(emit,'rearmGun',copy(at),at.gun.id)
   report(s,e,emit,'rearm','rearm',{id:at.gun.id})
  }
 }
 e.yaw+=clamp(angle(a-e.yaw),-dt*8,dt*8)
 return true
}
export function reloadRecovered(e,job){
 if(haende(e)<2)return
 const gun=e.rearm.gun,dienst=gun.dienst??gun
 const n=Math.min(dienst.reserve,Math.max(0,job.ammo-dienst.mag))
 dienst.reserve-=n;dienst.mag+=n;e.ammo=dienst.mag;e.reload=0
 if(gun.dienst){
  // Ein Teil des Dienstmagazins kann bereits im grösseren Fundmagazin
  // stecken. Nur fehlende Patronen physisch aus der Reserve umlegen.
  const fehlen=Math.max(0,dienst.mag-gun.mag)
  if(fehlen){
   gun.mag+=fehlen;gun.reserve-=fehlen
   if(gun.baseLoad)gun.rounds=[...(gun.rounds??[]),...Array(fehlen).fill(gun.baseLoad)]
  }
 }
}

// Ein durchgehender Rückweg darf um eine Ecke führen, aber weder vom
// Laufsteg noch durch das Schussfeld des Angreifers. Die Suche läuft
// nur beim Verwunden, nicht in der Denk- oder Zeichenschleife.
export function retreat(s,e,position){
 if(!gehfaehig(e))return {goal:null,route:[]}
 const threat=e.visible||!e.goal?s.p:e.goal
 const d=dist(e,threat),from=eyes({yaw:0,...threat}),away=face(threat,e)
 const direct=position(s,e,true,true)||position(s,e,true)
 if(direct&&dist(threat,direct)>d-.58)return {goal:direct,route:[]}
 if(s.armory===5){
  for(const side of [e.direction,-e.direction])for(const turn of [.59,1.23]){
   const goal=add(e,vec(away+turn*side),3.27)
   if(!stand(s,goal.x,e.y,goal.z)||Math.abs(floorAt(goal.x,goal.z,e.y,s)-e.y)>.23||
      !geschuetzt(s,from,goal)||gefahr(s,goal)||reserved(s,e,goal))continue
   const route=path(s,e,goal,52),end=route.at(-1)
   if(end&&dist(end,goal)<.78&&route.length<6&&route.every(q=>!gefahr(s,q)&&dist(threat,q)>=d-.48&&Math.abs(q.y-e.y)<.33))
    return {goal,route}
  }
 }
 return {goal:direct||position(s,e,false,true),route:[]}
}

// Keine neue Wegsuche in jedem Takt. Erst bei freier Schusslinie,
// belegtem oder zerstörtem Platz das alte Laufziel verwerfen.
export function deckungswechsel(s,e,position,emit){
 if(e.deckCheck>s.t||e.wind||e.wing||e.edge||e.einsatz||e.shield||e.kind==='boss')return
 const blick=gefahrBlick(s,e)
 if(!blick)return
 e.deckCheck=s.t+.32+(e.id%4)*.047
 const alt=e.cover,laden=e.reload>s.t,rueckzug=e.withdrawUntil>s.t
 const gesperrt=alt&&(gefahr(s,alt)||reserved(s,e,alt)||!stand(s,alt.x,alt.y,alt.z,.33)||
  Math.abs(floorAt(alt.x,alt.z,alt.y,s)-alt.y)>.34)
 if(alt&&!gesperrt&&geschuetzt(s,blick,alt))return
 const bleiben=laden&&!gefahr(s,e)&&!reserved(s,e,e)&&geschuetzt(s,blick,e)
 const neu=bleiben?copy(e):position(s,e,true,rueckzug)
 // Ein freier Rückwärtsschritt bleibt möglich, wenn es im offenen
 // Gelände keinen geschützten Platz gibt.
 if(!neu&&!gesperrt&&(!alt||rueckzug||laden&&dist(e,alt)<.32))return
 e.cover=neu;e.flank=null;e.route=[];e.think=e.stall=0
 if(neu&&alt&&dist(neu,alt)>.35)report(s,e,emit,'relocate')
}

// Feuerschutz bindet den Partner an seine gerade freie Schusslinie.
// Ohne eigenes Sichtfeld oder bei einem leeren Magazin endet der Auftrag.
export function cover(s,e,emit){
 if(s.armory!==5||e.coverAt>s.t-2.4)return
 e.coverAt=s.t;delete e.support
 report(s,e,emit,'retreat')
 let best=14,pair
 for(const q of s.enemies){
  if(q===e||q.group!==e.group||q.hp<=0||q.state!=='combat'||q.stun>s.t||q.reload>s.t||
    q.assisting!=null||q.rescuedBy!=null||q.board||q.schlaf||q.burn||q.resigned||!gehfaehig(q)||!haende(q)||
    q.withdrawUntil>s.t||q.support?.until>s.t||!q.visible||!q.goal||q.ammo===0||
    emptyHanded(q)||!heldDuty(q,s)?.id||Math.abs(q.y-e.y)>.9)continue
  const d=dist(q,e)
  if(d>=best||dist(q,s.p)>=heldDuty(q,s).range||!freieSicht(s,eyes(q),eyes(e))||
    !freieSicht(s,eyes(q),eyes(s.p))||!freieSchussbahn(s,q,eyes(q),eyes(s.p)))continue
  best=d;pair=q
 }
 if(pair){
  detach(s,pair);pair.support={...copy(pair),id:e.id,until:e.withdrawUntil+.19}
  pair.flank=null;pair.route=[];pair.think=0
  if(!pair.wind)pair.shot=Math.min(pair.shot,s.t+.27)
  report(s,e,emit,'cover','crossfire',{partner:pair.id})
 }
 // Das Deckungsgespräch hat Vorrang. Ein einzelner Rückzugsruf
 // würde im selben Takt die Warteschlange für beide Stimmen belegen.
 if(dist(s.p,e)<17&&s.nextBark<s.t){
  emit({type:'say',speaker:'Wache',text:'Ich gehe zurück!',pos:copy(e),actor:e.id,ambient:true});s.nextBark=s.t+2.3
 }
}
export function guarding(s,e){
 if(!e.support)return false
 const other=s.enemies[e.support.id]
 if(e.support.until<=s.t||!e.visible||!other?.hp||other.withdrawUntil<=s.t||e.stun>s.t||
    e.reload>s.t||e.ammo===0||emptyHanded(e)){delete e.support;return false}
 return true
}

// Platten liegen nur vor der Brust. Ein Treffer in die Flanke, ein
// gezielter Griff und der offene Kopf bleiben besonders wirkungsvoll.
export function plate(s,e,amount,at,emit,hard){
 const r=rank(e,s)
 if(!(s.probe53?e.vest>0:r&&e.vest!==0))return amount
 const remaining=e.vest??armor(r,s)
 const saved=Math.min(remaining,amount*(hard?.25:.69))
 e.vest=Math.max(0,remaining-saved)
 emit({type:'impact',mat:'metal',pos:copy(at),force:e.vest?3:8,kind:'plate'})
 return amount-saved
}
export function rally(s,e,emit,position){
 const r=rank(e,s)
 if(s.probe53||!r||e.rallyAt!=null||e.vest!==0&&e.hp>43)return
 e.rallyAt=s.t;e.vest=0
 e.shot=Math.max(e.shot,s.t+.61)
 if(!emptyHanded(e)&&!e.cover){
  e.flank=position(s,e,false,true)||position(s,e,false)
  if(e.flank){e.peekAt=e.stun+.95;e.seekAt=e.peekAt+.16;e.think=0}
 }
 report(s,e,emit,'phase','eliteBreak',{leader:!!r.leader})
}
export function challenge(s,e,emit,handoff){
 const r=rank(e,s)
 if(!r||e.warnedAt!=null||e.rallyAt!=null)return
 e.warnedAt=s.t
 // Vorarbeiter alarmieren alle sichtbaren Posten in Hörweite. Nur der
 // Funker kann tatsächlich einen Funkalarm auslösen.
 handoff(s,e,false,r.leader?3:2)
 report(s,e,emit,'elite','elite',{leader:!!r.leader})
}
const fixtures=new Map([[null,breakables],...Object.entries(editions).map(([id,m])=>[id,m.breakables||[]])].map(([id,list])=>
 [id,list.filter(b=>['pane','screen','roll','inkCan'].includes(b.kind))]))
export function investigateTrace(s,e,a,emit,investigate){
 const t=s.t,tracker=role(e,s)==='tracker'
 // Der Verdacht entsteht am Fundort. Er gibt keine Auskunft über Martins
 // Standort oder die spätere Bewegung des Verletzten.
 function seen(at,tol){
  return Math.abs(at.y-e.y)<2.65&&Math.abs(angle(face(e,at)-e.yaw))<1.47&&clear(s,a,at,tol)&&smokeFree(s,a,at)
 }
 function melden(b){
  b.found=true;investigate(s,e,b)
  if(tracker){e.heardUntil=t+3.1;callGuard(e,'Spur am Boden!',emit)}
  report(s,e,emit,'evidence',tracker?null:'evidence',{evidence:'stain'})
  return true
 }
 for(const q of s.enemies){
  if(q===e||q.drillAbsent||q.escaped||q.verschüttet)continue
  const l=q.impact?.lache
  if(l&&!l.found&&dist(e,l)<(tracker?12:8)&&spurLesbar52(s,l,tracker?31:21)&&seen({...l,y:l.y+.04},.06))return melden(l)
  const b=q.stain
  if(b&&!b.found&&dist(e,b)<=(tracker?12:8)&&spurLesbar52(s,b,tracker?16:10)&&seen(b,.06))return melden(b)
 }
 const spur=findeSpur(s,e,tracker,seen)
 if(spur)return melden(spur)
 const sample=recentDamage(s,e)
 if(sample&&seen(sample,.22)){
  s.flags['seen_'+sample.id]=true
  investigate(s,e,{...sample,y:floorAt(sample.x,sample.z,e.y,s)})
  report(s,e,emit,'evidence',sample.kind==='serviceDoor'?'gateCheck':'damageCheck',{evidence:sample.kind})
  return true
 }
 for(const b of fixtures.get(s.op??null)||[]){
  const id=b.damageId,h=s.damage?.[id]
  if(!h||s.flags['seen_'+id]||t-h.at>10||dist(e,b)>10||!seen(b,.21))continue
  s.flags['seen_'+id]=true
  investigate(s,e,{x:b.x,y:floorAt(b.x,b.z,e.y,s),z:b.z})
  report(s,e,emit,'evidence','damageCheck',{evidence:b.kind})
  return true
 }
 return false
}
export function checkFixture(s,e,emit,kind){
 report(s,e,emit,'evidence',kind==='gate'?'gateCheck':'damageCheck',{evidence:kind})
}
