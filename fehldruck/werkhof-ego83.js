// Die Karte und die Egoansicht lösen denselben Bauauftrag aus. Die Vorschau
// ist eine reine Projektion und besitzt weder einen Kontoeintrag noch Deckung.
import {hqEtagen} from './werkhof-plan.js'
import {bauPause,richtung,bauen,bauplan,module82} from './werkhof-basis82.js'
import {aimHit,injure} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {credits} from './werkhof-kasse.js'
import {dist,clear,eyes,angle,clamp,vec,add,sound} from './space.js'
import {resetTrigger} from './weapons.js'
import {eingabeart} from './eingabeart.js'
import {station} from './werkhof-handel.js'

const sperre={inputLocked:true,focusEnabled:false}
function verlassen(s){
 delete s.hof.ego83
 delete s.hof.mg83
 s.hof.sperre=true
 resetTrigger(s.w)
 return {...sperre}
}
export function startEgo83(s,art,yaw=0){
 if(!bauPause(s)||!Object.hasOwn(module82,art))return false
 s.hof.ego83={art,yaw:richtung(yaw)}
 resetTrigger(s.w)
 return true
}
function vorschau(s,e){
 const p=s.p,a=eyes(p),h=s.hof
 const y=hqEtagen.find(y=>Math.abs(y-p.y)<.1)
 const d=clamp((a.y-p.y)/Math.tan(Math.max(.15,-p.pitch)),1.8,6)
 const ort=add(a,vec(p.yaw),d)
 const x=Math.round(ort.x),z=Math.round(ort.z)
 const q={x,z,y:y??p.y,yaw:e.yaw}
 const neu=!e.punkt||['x','y','z','yaw'].some(k=>q[k]!==e.punkt[k])||e.geld!==h.geld||e.nr!==h.bauNr
 if(neu){
  const plan=bauplan(s,e.art,q)
  Object.assign(e,{punkt:q,teil:plan.teil,preis:plan.preis,grund:plan.sperre,geld:h.geld,nr:h.bauNr})
 }
 e.sperre=y===undefined?'Auf die Etage gehen':e.grund
 if(!e.sperre&&!clear(s,a,{...q,y:y+.46}))e.sperre='Keine Sicht auf die Position'
}
function erreichbar(s){
 if(!s.p.ground||s.pose||s.w.reload||s.w.install||s.hof.shop||s.hof.luft||station(s))return
 const h=s.hof
 return h.versorgung.bauten?.find(b=>b.art==='mg'&&Math.abs(b.y-s.p.y)<.3&&
  dist(s.p,b)<1.75&&clear(s,eyes(s.p),{...b,y:b.y+1.56}))
}
// Touch hält über zielId denselben Bedienplatz fest. Der Blick ins
// Gefecht darf aus einem laufenden Abbruch keinen Schrankkauf machen.
export function bauFokus83(s){
 const h=s.hof
 if(!h||h.shop||h.luft)return
 const ziel=(key,text)=>({key,text,count:1,index:1})
 if(h.ego83)return ziel('bauEnde','Ego-Bau beenden')
 if(h.mg83)return ziel('mgEnde','M2 verlassen')
 if(!h.versorgung?.bauten?.some(b=>b.art==='mg'))return
 const mg=erreichbar(s)
 if(mg&&mg.rest&&!(mg.ausBis83>h.zeit))return ziel('mgStart','M2 bedienen · '+mg.rest+' Schuss')
}
export function bauHinweis83(s){
 const h=s.hof,e=h?.ego83,b=h?.mg83
 if(e){
  const a=module82[e.art],drehen=eingabeart==='touch'?'Nachladen':eingabeart==='pad'?'X':'R'
  return a.name+' · '+(e.sperre||credits(a.preis)+' · Feuer zum Bauen')+' · '+drehen+' drehen'
 }
 if(b)return 'M2 · '+b.rest+' / '+module82.mg.vorrat
 if(!h?.versorgung.bauten?.some(b=>b.art==='mg'))return ''
 const mg=erreichbar(s)
 return !mg?'':mg.ausBis83>h.zeit?'M2 gestört':!mg.rest?'M2 leer · Karte zum Versorgen':''
}
function schuss(s,b,emit){
 const pos={x:b.x,y:b.y+1.56,z:b.z}
 const hit=aimHit(s,pos,vec(b.yaw,b.pitch),module82.mg.radius)
 const {at,body,victim,contact}=hit
 b.rest--
 b.zeit=.105
 s.stats.shots++
 sound(emit,'hofMG',pos)
 emit({type:'hostile',id:'m2',pos:{...pos,y:pos.y-.17},end:at,time:s.t})
 if(victim){
  injure(s,victim,112,at,'m2',emit,{owner:'player',direct:true,source:pos,distance:hit.d,contact,hofWaffe:'m2'})
 }else if(body){
  if(body.fahrzeug)wagenTreffer(s,body.fahrzeug,64,'m2',at,emit)
  emit({type:'impact',pos:at,mat:body.mat||'concrete',force:5})
 }
}
export function bauEingabe83(s,i,dt,emit){
 const h=s.hof,e=h.ego83,b=h.mg83,p=s.p
 if(e){
  if(i.use||i.cancel||!bauPause(s))return verlassen(s)
  if(i.reload)e.yaw=richtung(e.yaw+Math.PI/2)
  vorschau(s,e)
  if(i.pressed&&!e.sperre&&bauen(s,e.art,e.punkt))return verlassen(s)
  return {...sperre,x:i.x,z:i.z,dx:i.dx,dy:i.dy}
 }
 if(b){
  if(i.use||i.cancel||b.ausBis83>h.zeit||!h.versorgung.bauten.includes(b)||dist(p,b)>2)return verlassen(s)
  const dx=i.dx||0,dy=clamp(p.pitch+(i.dy||0),-1.1,1.17)-p.pitch
  b.yaw=angle(p.yaw+dx);b.pitch=p.pitch+dy
  if(h.phase==='welle'&&b.rest&&!b.zeit&&(i.fire||i.pressed))schuss(s,b,emit)
  return {...sperre,dx,dy}
 }
 if(!i.use||i.inputLocked||!h.versorgung.bauten?.length)return
 const mg=erreichbar(s)
 if(!mg||!mg.rest||mg.ausBis83>h.zeit)return
 h.mg83=mg
 resetTrigger(s.w)
 p.yaw=mg.yaw;p.pitch=mg.pitch
 sound(emit,'latch',mg)
 return {...sperre}
}
