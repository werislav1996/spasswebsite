import {amDach} from './werkhof-dach.js'
import {dachSchritt,lenkflug} from './werkhof-dachfeuer.js'
import {kolonne87,beschleunigung87} from './werkhof-abwehr87.js'
import {grad86,rang86,strom86} from './werkhof-posten86.js'
import {befehl86} from './werkhof-abwehr86.js'
import {schaden86} from './werkhof-treffer86.js'
import {getäuscht84} from './werkhof-abwehr84.js'
import {sperrbereich} from './werkhof-posten84.js'
import {brueckenAbwehr} from './werkhof-bruecken83.js'
import {deckungAngriff,netzSchritt,ausserBetrieb,modulAktion} from './werkhof-module83.js'
import {module82} from './werkhof-basis82.js'
import {blastDamage} from './environment.js'
import {posten,ladungen} from './werkhof-schutz.js'
import {active,injure} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {clear,smokeFree,dist,face,sound} from './space.js'

const passiv=new Set(['sack','stahl','generator','mg','draht','schiebetor','beton','hesco','mauer','poller','festungstor','fern','graben','panzerigel','schleuse','drehbruecke','schutzwand'])
const türen=Object.entries(posten),zufahrten=Object.entries(ladungen)
const vor=(p,d,y)=>({x:p.x+d*p.dx,y,z:p.z+d*p.dz})
const mitte=e=>({x:e.x,y:e.y+1.1-(e.duck||0),z:e.z})
const frei=(s,von,nach)=>clear(s,von,nach)&&smokeFree(s,von,nach)

function meldung(h,text){
 h.meldung=text;h.warnBis=h.zeit+1.8
}

// Einziehbare Sperre im Türrahmen. Eigene Leute passieren, feindliche
// Fusstrupps müssen sie erst durchbrechen. Die Schutzpoller auf der Brückenebene sind unabhängig davon.
export function barriere(s,e,dt,emit){
 const v=s.hof.versorgung
 if(!v)return false
 if(getäuscht84(s,e,dt))return true
 e.draht82=1
 if(s.hof.deckung83?.length&&deckungAngriff(s,e,dt,emit))return true
 if(v.bauten?.length)for(const b of v.bauten){
  if(b.art==='zaun'&&b.rest&&!ausserBetrieb(s.hof,b)&&sperrbereich(b,e,.31))e.draht82=.46
  if(b.art!=='draht'||!b.rest||ausserBetrieb(s.hof,b)||Math.abs(b.y-e.y)>.5||dist(b,e)>module82.draht.radius||
    !clear(s,{x:b.x,y:b.y+.4,z:b.z},mitte(e)))continue
  e.draht82=.4;b.rest=Math.max(0,b.rest-dt)
  if(!b.rest){sound(emit,'metal',b);meldung(s.hof,'Stacheldraht durchbrochen')}
  break
 }
 if(e.y>.4)return brueckenAbwehr(s,e,dt,emit)
 for(const [seite,p] of türen){
  const q=s.hof.versorgung.posten[seite]
  if(!q.halt)continue
  const dx=e.x-p.x,dz=e.z-p.z,a=dx*p.dx+dz*p.dz
  if(a<-.2||a>1.12||Math.abs(dx*p.dz-dz*p.dx)>p.b+.08)continue
  e.yaw=Math.atan2(-p.dx,p.dz);e.walk=e.wind=e.sabotage=e.erfasst=0
  e.raise=s.t;e.visible=false
  const vorher=q.halt
  q.halt=Math.max(0,q.halt-(e.typ==='pionier'?72:24)*dt)
  if(!q.halt||Math.ceil(vorher/24)!==Math.ceil(q.halt/24)){
   const pos={x:e.x-a*p.dx,y:.86,z:e.z-a*p.dz}
   sound(emit,'metal',pos);emit({type:'impact',pos,mat:'metal',force:7})
   meldung(s.hof,'Sperre '+seite+(q.halt?' wird angegriffen':' durchbrochen'))
  }
  return true
 }
 return false
}

function wache(s,p,q,seite,emit){
 const mobil=q.art==='wache'
 const pos=mobil?{x:q.x,y:q.y+1.18,z:q.z}:vor(p,.45,2.58)
 const radius=mobil?module82.wache.radius:22
 let ziel,abstand,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||!mobil&&(e.x-pos.x)*p.dx+(e.z-pos.z)*p.dz<=0)continue
  const d=dist(pos,e)
  const rang=rang86(q,e,d)
  if(d<radius&&rang<wert&&(!mobil||Math.hypot(d,e.y-q.y)<=module82.wache.radius)&&frei(s,pos,mitte(e))){ziel=e;abstand=d;wert=rang}
 }
 // Auch erfolglose Suchen drosseln, besonders bei drei aktiven Türen.
 if(!ziel){q.zeit=.16;return}
 const end=mitte(ziel)
 q.zeit=.32;q.yaw=face(pos,end);q.pitch=Math.atan2(end.y-pos.y,abstand)
 if(mobil)q.rest--
 else q.schuss--
 emit({type:'hostile',id:'steinwaechter',pos,end,time:s.t})
 schaden86(mobil?q:null,s,ziel,30,end,'steinwaechter',emit,{owner:'player',source:pos,direct:true,hofWaffe:'steinwaechter'})
 if(!(mobil?q.rest:q.schuss))meldung(s.hof,mobil?'Dreibein-MG leer':'Steinwächter '+seite+' leer')
}

function blitz(s,b,emit){
 const pos={x:b.x,y:b.y+.85,z:b.z}
 let anzahl=0
 for(const e of s.enemies){
  if(!active(s,e)||Math.abs(e.y-b.y)>1.4||dist(e,b)>module82.sensor.radius||!frei(s,pos,mitte(e)))continue
  e.stun=Math.max(e.stun,s.t+(e.kind==='boss'?.4:1.5));e.sabotage=e.wind=0
  anzahl++
 }
 if(!anzahl){b.zeit=.16;return}
 b.rest--;b.zeit=5
 emit({type:'flash',pos,mark:true});sound(emit,'scopeWarn',pos,'rifle')
 meldung(s.hof,'Blitzsensor · '+anzahl+' geblendet · '+(b.x<0?'West':'Ost')+' / '+Math.round(b.y)+' m')
}

function mine(s,p,q,seite,emit){
 const pos=vor(p,2.6,.18)
 if(!s.enemies.some(e=>active(s,e)&&e.y<.6&&dist(e,pos)<1.8&&clear(s,pos,mitte(e))))return
 q.mine=false
 sound(emit,'explode',pos);emit({type:'boom',pos,klasse:3,id:'grenade',ball:2.5})
 for(const e of s.enemies){
  if(!active(s,e))continue
  const d=Math.hypot(dist(e,pos),e.y),at=mitte(e)
  if(d>=4||!clear(s,pos,at))continue
  const druck=Math.round(185*(1-d/4))
  if(druck)injure(s,e,druck,at,'grenade',emit,{owner:'player',source:pos,explosive:true,
   environment:true,druck,impuls:druck/220,hofWaffe:'grenade'})
 }
 blastDamage(s,pos,emit,4)
 meldung(s.hof,'Mine '+seite+' ausgelöst')
}

function fahrbahn(s,seite,p,emit){
 const h=s.hof,v=h.wagen.find(a=>a.front===seite&&a.hp>0&&dist(a,p)<2.4)
 if(!v)return
 h.versorgung.ladungen[seite]=false
 const pos={...p,y:.22}
 wagenTreffer(s,v.id,225,'rocket',pos,emit,null,false,'grenade')
 if(v.hp>0){
  sound(emit,'explode',pos);emit({type:'boom',pos,klasse:3,id:'grenade',ball:3})
 }
 blastDamage(s,pos,emit,5)
 meldung(h,'Sprengladung '+seite+' ausgelöst')
}

export function versorgungSchritt(s,dt,emit){
 const h=s.hof,v=h.versorgung
 if(!v)return
 netzSchritt(s,dt,emit)
 const flares=h.systeme.ac?.flugschutz
 if(v.kühler&&flares)flares.kuehlung=Math.max(0,flares.kuehlung-.5*dt)
 if(v.funk)for(const a of Object.values(h.systeme)){
  if(!(a?.stoerung>h.zeit))continue
  const alarm=h.luft===a&&h.warnBis===a.stoerung&&h.meldung==='Datenlink gestört'
  a.stoerung=Math.max(h.zeit,a.stoerung-dt)
  if(alarm)h.warnBis=a.stoerung
  if(h.luft===a)h.stoerung=a.stoerung
 }
 if(h.phase==='pause'&&v.wartung!==undefined&&v.wartung<h.fertig){
  v.wartung=h.fertig
  const plus=Math.min(h.maxHp-h.hp,60)
  if(plus>0){
   h.hp+=plus;meldung(h,'Reparaturautomat · HQ +'+plus)
   sound(emit,'latch')
  }
 }
 kolonne87(s,dt,emit)
 lenkflug(s,dt,emit)
 if(h.phase!=='welle')return
 if(v.bauten?.length)for(const b of v.bauten){
  // Höhere Stufen verkürzen die Zielsuche, Kühlung und Serviceintervalle.
  // Ein Kommandobunker wirkt nur einmal, auch bei überlappenden Radien.
  const delta=dt*(1+.1*grad86(b)+Math.max(befehl86(h,b)?.2:0,beschleunigung87(h,b)))
  if(amDach(b)){dachSchritt(s,b,delta,ausserBetrieb(h,b),emit);continue}
  b.zeit=Math.max(0,b.zeit-delta)
  if(b===h.mg83||!b.rest||b.zeit||ausserBetrieb(h,b))continue
  if(b.art==='sensor')blitz(s,b,emit)
  else if(b.art==='wache')wache(s,b,b,null,emit)
  else if(!passiv.has(b.art))modulAktion(s,b,emit)
 }
 for(const [seite,p] of türen){
  const q=v.posten[seite]
  if(q.mine)mine(s,p,q,seite,emit)
  q.zeit=Math.max(0,q.zeit-dt)
  if(h.mg83?.torRecord!==q&&q.schuss&&!q.zeit&&strom86(h))wache(s,p,q,seite,emit)
 }
 for(const [seite,p] of zufahrten)if(v.ladungen[seite])fahrbahn(s,seite,p,emit)
}
