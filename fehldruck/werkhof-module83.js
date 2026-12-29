import {posten88,klang88} from './werkhof-posten88.js'
import {posten87,klang87} from './werkhof-posten87.js'
import {abwehr87} from './werkhof-abwehr87.js'
import {ausbau86} from './werkhof-felder85.js'
import {posten86,rang86,grad86,strom86} from './werkhof-posten86.js'
import {abwehr86,dienste86} from './werkhof-abwehr86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
// Alle stationären Aktionen werden in der Spielsimulation ausgeführt,
// unabhängig von Sichtweite, Luftkamera und rendernden Bildern.
import {aktiv85,deckungTon85,posten85} from './werkhof-posten85.js'
import {abwehr85,flug85} from './werkhof-abwehr85.js'
import {abwehr84,raketenSchritt84} from './werkhof-abwehr84.js'
import {deckungNeu,module82} from './werkhof-basis82.js'
import {aussenOrt} from './werkhof-aussen83.js'
import {wetterlage} from './werkhof-wetter82.js'
import {active} from './combat.js'
import {blastDamage} from './environment.js'
import {clear,dist,len,angle,face,eyes,sound,wall,smokeFree} from './space.js'
import {maxReserve,current,variantFor} from './weapons.js'
import {capacity} from './ausruestung.js'
import {reserveOf,addReserve} from './munition.js'

const mitte=e=>({x:e.x,y:e.y+1.06-(e.duck||0),z:e.z})
const ort=(b,h)=>({x:b.x,y:b.y+h,z:b.z})
function melden(h,text){
 if(h.warnBis>h.zeit)return
 h.meldung=text;h.warnBis=h.zeit+1.65
}
function ausrichten(b,pos,end){
 b.yaw=face(pos,end)
 b.pitch=Math.atan2(end.y-pos.y,dist(pos,end))
}

// Physische Deckung wirkt auch bei Stromausfall. Bei Kontakt halten
// Angreifer an, bis der letzte Sandsack oder die Stahlplatte nachgibt.
export function deckungAngriff(s,e,dt,emit){
 for(const q of s.hof.deckung83||[]){
  if(Math.abs(e.y-q.low)>.56||e.x<q.left-.56||e.x>q.right+.56||e.z<q.back-.56||e.z>q.front+.56)continue
  const b=q.b,halt=b.rest
  e.yaw=face(e,b);e.walk=e.wind=e.sabotage=e.erfasst=0
  e.raise=s.t;e.visible=false
  b.rest=Math.max(0,b.rest-(b.art==='graben'?4:1)*(e.typ==='pionier'?75:e.kind==='boss'?48:24)*dt)
  if(!b.rest||Math.ceil(halt/24)!==Math.ceil(b.rest/24)){
   const pos=ort(b,.82)
   sound(emit,deckungTon85(b.art),pos)
   emit({type:'impact',pos,mat:q.mat,force:6})
   melden(s.hof,module82[b.art].name+(b.rest?' unter Beschuss':' durchbrochen'))
  }
  if(!b.rest)deckungNeu(s.hof)
  return true
 }
 return false
}

function nachschub(s,b,emit){
 const p=s.p
 if(Math.abs(p.y-b.y)>.6||dist(p,b)>module82[b.art].radius||!clear(s,ort(b,.74),eyes(p)))return
 if(b.art==='sani'){
  const n=Math.min(10,100-p.hp,b.rest)
  if(n<=0)return
  p.hp+=n;b.rest-=Math.ceil(n);b.zeit=1
  sound(emit,'hofSanitaet',b)
  melden(s.hof,'Station · +'+n+' Gesundheit')
 }else{
  const w=s.w,g=current(w)
  if(!g||w.reload||w.install||w.outgoing||g.under?.active||s.hof.mg83)return
  const n=Math.min(maxReserve(g.id)-reserveOf(g),capacity(g,variantFor(w,g)))
  if(!Number.isInteger(n)||n<=0)return
  addReserve(g,g.selected??'normal',n)
  b.rest--;b.zeit=3
  sound(emit,'latch',b)
  melden(s.hof,'Vorrat · +'+n+' Reserve')
 }
}

function aufklären(s,b,emit){
 const h=s.hof,licht=b.art==='licht',radar=b.art==='melder'
 if(licht&&wetterlage(h).nacht<.4)return
 const pos=ort(b,radar?.85:1.7),richtung=b.grundwinkel||0
 let anzahl=0,ziel,nah=Infinity
 for(const e of s.enemies){
  if(!active(s,e))continue
  const d=len(b,e)
  if(d>module82[b.art].radius)continue
  if(radar){
   if(Math.abs(b.y-e.y)>1.85||!(e.walk>.15))continue
  }else{
   const end=mitte(e)
   if(Math.abs(angle(face(b,e)-richtung))>(licht?Math.PI/2:Math.PI/3)||!clear(s,pos,end)||!smokeFree(s,pos,end))continue
  }
  const rang=rang86(b,e,d)
  if(rang<nah){nah=rang;ziel=e}
  anzahl++
  if(!licht)e.markiert83=h.zeit+3
 }
 if(!ziel){
  b.yaw=b.art==='kamera'?angle(richtung+.44*Math.sin(h.zeit*1.55)):richtung
  b.pitch=0
  return
 }
 b.rest--
 b.zeit=radar?2.5:licht?1.35:1
 if(!radar)ausrichten(b,pos,mitte(ziel))
 if(licht){
  ziel.markiert83=h.zeit+2
  if(ziel.typ!=='nachtsicht'&&ziel.kind!=='boss')ziel.stun=Math.max(ziel.stun,s.t+.28)
  emit({type:'flash',pos:mitte(ziel),mark:true})
 }else if(radar){
  sound(emit,'hofRadar',pos)
  melden(h,'Bewegung · '+anzahl+' · '+(b.x<0?'West':'Ost')+' / '+Math.round(b.y)+' m')
 }
}

function flak(s,b,emit){
 const pos=ort(b,1.44)
 let ziel,end,wert=Infinity
 function prüfe(e,p){
  const d=len(pos,p),rang=rang86(b,e,d)
  if(d>module82.flak.radius||rang>=wert||!clear(s,pos,p,.03,false,e.box?e.id:null)||!smokeFree(s,pos,p))return
  ziel=e;end=p;wert=rang
 }
 for(const v of s.hof.wagen)if(v.hp>0&&v.front==='Luft')prüfe(v,ort(v,1.1))
 if(!ziel||b.prio86)for(const e of s.enemies)if(e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85&&active(s,e))prüfe(e,mitte(e))
 if(!ziel)return
 ausrichten(b,pos,end)
 b.rest--;b.zeit=.24
 sound(emit,'hofFlak',pos)
 emit({type:'hostile',id:'steinwaechter',pos,end,time:s.t})
 if(ziel.box)wagen86(b,s,ziel.id,48,'m2',end,emit)
 else schaden86(b,s,ziel,54,end,'m2',emit,{owner:'player',direct:true,source:pos,hofWaffe:'m2'})
}

function granate(s,b,emit){
 const pos=ort(b,1.18)
 let ziel,abstand,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85)continue
  const end=mitte(e),d=len(pos,end),rang=rang86(b,e,d)
  if(d<7||d>module82.granat.radius||rang>=wert||!clear(s,pos,end)||!smokeFree(s,pos,end))continue
  ziel=e;abstand=d;wert=rang
 }
 if(!ziel)return
 const end=mitte(ziel),t=abstand/38
 // Parabel, die am anvisierten Punkt auf Brusthöhe endet. Die
 // Geschossbahn kann vorher an Unterzügen oder Decken anschlagen.
 const v={x:(end.x-pos.x)/t,y:(end.y-pos.y)/t+4.905*t,z:(end.z-pos.z)/t}
 b.yaw=face(pos,end);b.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
 b.rest--;b.zeit=2.2
 const flug=s.hof.granaten83??=[]
 flug.push({pos,v,rest:t,b})
 sound(emit,'hofGranate',pos)
}

function einschlag(s,pos,emit,b){
 const quelle=b.art==='salve'?'posten_salve':'grenade'
 emit({type:'boom',pos,klasse:3,id:'grenade',ball:2.7})
 sound(emit,'explode',pos)
 for(const e of s.enemies){
  if(!active(s,e))continue
  const at=mitte(e),d=len(pos,at)
  if(d>=4||!clear(s,pos,at))continue
  const druck=Math.ceil(175*(1-d/4))
  schaden86(b,s,e,druck,at,'grenade',emit,{owner:'player',source:pos,environment:true,explosive:true,druck,impuls:druck/220,hofWaffe:quelle})
 }
 blastDamage(s,pos,emit,4)
}

function fliegen(s,dt,emit){
 const g=s.hof.granaten83
 if(!g||!dt)return
 for(let i=g.length-1;i>=0;i--){
  const a=g[i],t=Math.min(dt,a.rest),v=a.v,y=v.y-4.905*t,m=Math.hypot(v.x,y,v.z)
  const q=wall(s,a.pos,{x:v.x/m,y:y/m,z:v.z/m},m*t)
  a.pos=q.at;a.rest-=t;v.y-=9.81*t
  if(a.rest<=0||q.body){
   g.splice(i,1)
   if(q.body?.fahrzeug)wagen86(a.b,s,q.body.fahrzeug,92,'grenade',a.pos,emit,null,false,a.b.art==='salve'?'posten_salve':'grenade')
   einschlag(s,a.pos,emit,a.b)
  }
 }
}

// Pulszeiten begrenzen alle Zielprüfungen unabhängig von der Bildrate.
// Ein leeres Zielgebiet kostet weder Stromladungen noch Munition.
export function modulAktion(s,b,emit){
 b.zeit=.23
 if(Object.hasOwn(posten87,b.art)||Object.hasOwn(posten88,b.art))return abwehr87(s,b,emit)
 if(Object.hasOwn(posten86,b.art))return abwehr86(s,b,emit)
 if(Object.hasOwn(posten85,b.art))return abwehr85(s,b,emit)
 switch(b.art){
  case 'munition':case 'sani':nachschub(s,b,emit);break
  case 'kamera':case 'melder':case 'licht':aufklären(s,b,emit);break
  case 'flak':flak(s,b,emit);break
  case 'granat':granate(s,b,emit);break
  default:abwehr84(s,b,emit)
 }
}

const strombedarf=new Set(['kamera','licht','melder','granat','flak','wache','turm','flamme','rakete','reparatur','foerderer','flutlicht','koeder','zaun',
 'schrot','praezision','minigun','moerser','abfang','werkstatt','radar','bunker'])
export function ausserBetrieb(h,b){
 return !aktiv85(h,b)||b.ausBis83>h.zeit||(strombedarf.has(b.art)||!!module82[b.art]?.strom)&&!strom86(h,b)
}
export function netzSchritt(s,dt,emit){
 const h=s.hof,v=h.versorgung
 if(h.montage83&&!h.montage83.gespielt){
  const b=h.montage83.teil
  sound(emit,'hofAufbau')
  if(b&&posten88[b.art]?.höhe)sound(emit,klang88(b.art),b)
  if(b&&posten87[b.art]?.höhe)sound(emit,klang87(b.art),b)
  if(b&&posten86[b.art]?.höhe)sound(emit,'hof'+b.art[0].toUpperCase()+b.art.slice(1)+'86',b)
  h.montage83.gespielt=true
 }
 if(h.phase!=='welle'){
  if(h.granaten83)h.granaten83.length=0
 }else fliegen(s,dt,emit)
 raketenSchritt84(s,dt,emit)
 flug85(s,dt,emit)
 const ausfall=h.plan.totalausfall85||h.netzDefekt84||[h.plan.spezial,h.plan.zweite].some(name=>name==='Stromausfall'||name==='Blackout')
 const zentral=(!h.plan.totalausfall85||h.notbetrieb85)&&h.maxHp>=3000&&!h.netzDefekt84
 const netz=ausfall&&h.gesichert83===h.welle&&aussenOrt(h).typ==='strom'
 if(h.pufferWelle84!==h.welle||h.phase!=='welle'){h.pufferWelle84=h.welle;h.puffer84=30+15*(ausbau86(v,2)-1)}
 const reserve=ausfall&&!zentral&&!netz&&h.umspann84&&h.puffer84>0
 const generator=ausfall&&!zentral&&!netz&&!reserve&&v.bauten?.find(b=>b.art==='generator'&&aktiv85(h,b)&&b.rest>0&&!(b.ausBis83>h.zeit))
 const vorher=h.generator83
 h.generator83=h.phase==='welle'&&generator||null
 h.strom83=!!(zentral||netz||reserve||generator)
 h.dunkel83=ausfall&&!h.strom83
 dienste86(s,emit)
 if(h.phase!=='welle')return
 if(reserve)h.puffer84=Math.max(0,h.puffer84-dt)
 if(generator){
  const rest=generator.rest
  generator.rest=Math.max(0,rest-dt/((h.umspann84?1.5:1)+.1*grad86(generator)))
  if(generator!==vorher||Math.ceil(rest/6)!==Math.ceil(generator.rest/6))sound(emit,'hofGenerator',generator)
 }
 if((zentral||h.maxHp>=3000&&h.dunkel83&&strom86(h))&&!h.radarDefekt84&&!(h.radar83>h.zeit)){
  h.radar83=h.zeit+4
  const verbund=h.umspann84&&v.fest86?.[2]>=3
  for(const e of s.enemies)if(active(s,e)&&dist(e,{x:0,z:7})<=55*(verbund?1.5:h.umspann84?1.25:1))
   e.markiert83=Math.max(e.markiert83||0,h.zeit+(verbund?3:2))
 }
}
