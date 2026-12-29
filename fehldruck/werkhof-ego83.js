// Die Karte und die Egoansicht lösen denselben Bauauftrag aus. Die Vorschau
// ist eine reine Projektion und besitzt weder einen Kontoeintrag noch Deckung.
import {aktiv85} from './werkhof-posten85.js'
import {torFokus84,schalten84} from './werkhof-abwehr84.js'
import {hqEtagen} from './werkhof-plan.js'
import {bauPause,richtung,bauen,bauplan,module82} from './werkhof-basis82.js'
import {aimHit} from './combat.js'
import {posten86,tor86,vorrat86,strom86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {credits} from './werkhof-kasse.js'
import {dist,clear,eyes,angle,clamp,vec,add,sound} from './space.js'
import {resetTrigger} from './weapons.js'
import {eingabeart} from './eingabeart.js'
import {station} from './werkhof-handel.js'

const sperre={inputLocked:true,focusEnabled:false}
function verlassen(s){
 const sitz=s.hof.fernblick86
 if(sitz){
  s.p.yaw=sitz.yaw;s.p.pitch=sitz.pitch
  delete s.hof.fernblick86
 }
 delete s.hof.ego83
 delete s.hof.mg83
 s.hof.sperre=true
 resetTrigger(s.w)
 return {...sperre}
}
// Das optische Ziel folgt dem Geschütz, der Körper bleibt am Ausgangsort.
// Nach einem Strom- oder Signalverlust wird der vorherige Blick hergestellt.
export function fern86(s,b){
 const h=s.hof,p=s.p
 if(!h||!b||b.art!=='fern'||!b.rest||!h.versorgung.bauten?.includes(b)||h.phase!=='welle'||
  !['paused','play'].includes(s.mode)||s.pose||!p.ground||p.hp<=0||h.hp<=0||s.w.reload||s.w.install||
  h.ego83||h.shop||h.luft||h.fahrt84||h.mg83||!aktiv85(h,b)||b.ausBis83>h.zeit||!strom86(h,b))return false
 h.fernblick86={pitch:p.pitch,yaw:p.yaw}
 h.mg83=b
 resetTrigger(s.w)
 p.yaw=b.yaw;p.pitch=b.pitch
 return true
}
export function startEgo83(s,art,yaw=0){
 if(!bauPause(s)||!Object.hasOwn(module82,art))return false
 s.hof.ego83={art,yaw:richtung(yaw)}
 vorschau(s,s.hof.ego83)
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
 const neu=!e.punkt||['x','y','z','yaw'].some(k=>q[k]!==e.punkt[k])||e.geld!==h.geld||e.nr!==h.bauNr||e.rabatt!==h.rabatt84||e.defekt!==h.netzDefekt84||e.reviere!==h.reviere84||e.ausbau!==h.versorgung.erweitert85
 if(neu){
  const plan=bauplan(s,e.art,q)
  Object.assign(e,{punkt:q,teil:plan.teil,preis:plan.preis,grund:plan.sperre,geld:h.geld,nr:h.bauNr,rabatt:h.rabatt84,defekt:h.netzDefekt84,reviere:h.reviere84,ausbau:h.versorgung.erweitert85})
 }
 e.sperre=y===undefined?'Auf die Etage gehen':e.grund
 if(!e.sperre&&!clear(s,a,{...q,y:y+.46}))e.sperre='Keine Sicht auf die Position'
}
function erreichbar(s){
 const h=s.hof,p=s.p
 if(!h.versorgung?.bauten?.length||!p.ground||s.pose||s.w.reload||s.w.install||h.shop||h.luft||h.fahrt84||station(s))return
 let ziel,abstand=Infinity
 for(const b of h.versorgung.bauten){
  if(b.art!=='mg'&&b.art!=='fern'&&!tor86(b)||!aktiv85(h,b))continue
  const d=dist(p,b),tor=tor86(b)
  if(d>=abstand)continue
  if(tor?!torFokus84(s,b):Math.abs(b.y-p.y)>=.3||d>=1.75||!clear(s,eyes(p),{...b,y:b.y+1.56}))continue
  ziel=b;abstand=d
 }
 return ziel
}
// Touch hält über zielId denselben Bedienplatz fest. Der Blick ins
// Gefecht darf aus einem laufenden Abbruch keinen Schrankkauf machen.
export function bauFokus83(s){
 const h=s.hof
 if(!h||h.shop||h.luft)return
 const ziel=(key,text)=>({key,text,count:1,index:1})
 if(h.ego83)return ziel('bauEnde','Ego-Bau beenden')
 if(h.mg83)return ziel('mgEnde',h.fernblick86?'Fernturm verlassen':'M2 verlassen')
 const mg=erreichbar(s)
 if(mg?.art==='fern')return ziel('mgStart','Fernturm · '+(h.phase!=='welle'?'Im Angriff verfügbar':!strom86(h,mg)?'Kein Strom':mg.ausBis83>h.zeit?'Gestört':mg.rest?mg.rest+' Schuss':'Leer'))
 if(tor86(mg))return ziel('bauTor84',(mg.art==='schiebetor'?'Schiebetor':module82[mg.art].kurz)+' '+(mg.offen84?'schliessen':'öffnen'))
 if(mg&&mg.rest&&!(mg.ausBis83>h.zeit))return ziel('mgStart','M2 bedienen · '+mg.rest+' Schuss')
}
export function bauHinweis83(s){
 const h=s.hof,e=h?.ego83,b=h?.mg83
 if(e){
  const a=module82[e.art],drehen=eingabeart==='touch'?'Nachladen':eingabeart==='pad'?'X':'R'
  return a.name+' · '+(e.sperre||credits(e.preis)+' · Feuer zum Bauen')+' · '+drehen+' drehen'
 }
 if(b)return (h.fernblick86?'Fernsteuerung':'M2')+' · '+b.rest+' / '+vorrat86(b)
 if(!h?.versorgung.bauten?.some(b=>b.art==='mg'))return ''
 const mg=erreichbar(s)
 return mg?.art!=='mg'?'':mg.ausBis83>h.zeit?'M2 gestört':!mg.rest?'M2 leer · Karte zum Versorgen':''
}
function schuss(s,b,emit){
 const pos={x:b.x,y:b.y+1.56,z:b.z}
 const hit=aimHit(s,pos,vec(b.yaw,b.pitch),module82[b.art].radius)
 const {at,body,victim,contact}=hit
 b.rest--
 const fern=b.art==='fern',quelle=fern?'posten_fern':'m2'
 b.zeit=fern?posten86.fern.takt:.105
 s.stats.shots++
 sound(emit,fern?'hofFern86':'hofMG',pos)
 emit({type:'hostile',id:'m2',pos:{...pos,y:pos.y-.17},end:at,time:s.t})
 if(victim){
  schaden86(b,s,victim,fern?138:112,at,'m2',emit,{owner:'player',direct:true,source:pos,distance:hit.d,contact,hofWaffe:quelle})
 }else if(body){
  if(body.fahrzeug)wagen86(b,s,body.fahrzeug,fern?82:64,'m2',at,emit,null,false,quelle)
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
  if(i.use||i.cancel||!aktiv85(h,b)||b.ausBis83>h.zeit||!h.versorgung.bauten.includes(b)||
   (b.art==='fern'?!strom86(h,b)||h.phase!=='welle'||!b.rest:dist(p,b)>2))return verlassen(s)
  const dx=i.dx||0,dy=clamp(p.pitch+(i.dy||0),-1.1,1.17)-p.pitch
  b.yaw=angle(p.yaw+dx);b.pitch=p.pitch+dy
  if(h.phase==='welle'&&b.rest&&!b.zeit&&(i.fire||i.pressed))schuss(s,b,emit)
  return {...sperre,dx,dy}
 }
 if(!i.use||i.inputLocked||!h.versorgung.bauten?.length)return
 const mg=erreichbar(s)
 if(mg?.art==='fern'){
  if(fern86(s,mg))sound(emit,'latch',p)
  return {...sperre}
 }
 if(tor86(mg)){
  schalten84(s,mg,emit)
  return {...sperre}
 }
 if(!mg||!mg.rest||mg.ausBis83>h.zeit)return
 h.mg83=mg
 resetTrigger(s.w)
 p.yaw=mg.yaw;p.pitch=mg.pitch
 sound(emit,'latch',mg)
 return {...sperre}
}
