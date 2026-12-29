import {blastDamage} from './environment.js'
import {posten,ladungen} from './werkhof-schutz.js'
import {active,injure} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {clear,smokeFree,dist,face,sound} from './space.js'

const türen=Object.entries(posten),zufahrten=Object.entries(ladungen)
const vor=(p,d,y)=>({x:p.x+d*p.dx,y,z:p.z+d*p.dz})
const mitte=e=>({x:e.x,y:e.y+1.1-(e.duck||0),z:e.z})
const frei=(s,von,nach)=>clear(s,von,nach)&&smokeFree(s,von,nach)

function meldung(h,text){
 h.meldung=text;h.warnBis=h.zeit+1.8
}

// Einziehbare Sperre im Türrahmen. Eigene Leute passieren, feindliche
// Fusstrupps müssen sie erst durchbrechen. Der Dachweg bleibt offen.
export function barriere(s,e,dt,emit){
 if(e.y>.4||!s.hof.versorgung)return false
 for(const [seite,p] of türen){
  const q=s.hof.versorgung.posten[seite]
  if(!q.halt)continue
  const dx=e.x-p.x,dz=e.z-p.z,a=dx*p.dx+dz*p.dz
  if(a<-.2||a>1.12||Math.abs(dx*p.dz-dz*p.dx)>p.b+.08)continue
  e.yaw=Math.atan2(-p.dx,p.dz);e.walk=e.wind=e.sabotage=e.erfasst=0
  e.raise=s.t;e.visible=false
  const vorher=q.halt
  q.halt=Math.max(0,q.halt-24*dt)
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
 const pos=vor(p,.45,2.58)
 let ziel,abstand=22
 for(const e of s.enemies){
  if(!active(s,e)||(e.x-pos.x)*p.dx+(e.z-pos.z)*p.dz<=0)continue
  const d=dist(pos,e)
  if(d<abstand&&frei(s,pos,mitte(e))){ziel=e;abstand=d}
 }
 // Auch erfolglose Suchen drosseln, besonders bei drei aktiven Türen.
 if(!ziel){q.zeit=.16;return}
 const end=mitte(ziel)
 q.zeit=.32;q.yaw=face(pos,end);q.pitch=Math.atan2(end.y-pos.y,abstand);q.schuss--
 emit({type:'hostile',id:'steinwaechter',pos,end,time:s.t})
 injure(s,ziel,30,end,'steinwaechter',emit,{owner:'player',source:pos,direct:true,hofWaffe:'steinwaechter'})
 if(!q.schuss)meldung(s.hof,'Steinwächter '+seite+' leer')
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
 const flares=h.systeme.ac?.flugschutz
 if(v.kühler&&flares)flares.kuehlung=Math.max(0,flares.kuehlung-.5*dt)
 if(v.funk)for(const a of Object.values(h.systeme)){
  if(!(a?.stoerung>h.zeit))continue
  const alarm=h.luft===a&&h.warnBis===a.stoerung&&h.meldung==='Datenlink gestört'
  a.stoerung=Math.max(h.zeit,a.stoerung-dt)
  if(alarm)h.warnBis=a.stoerung
  if(h.luft===a)h.stoerung=a.stoerung
 }
 if(h.phase!=='welle')return
 for(const [seite,p] of türen){
  const q=v.posten[seite]
  if(q.mine)mine(s,p,q,seite,emit)
  q.zeit=Math.max(0,q.zeit-dt)
  if(q.schuss&&!q.zeit)wache(s,p,q,seite,emit)
 }
 for(const [seite,p] of zufahrten)if(v.ladungen[seite])fahrbahn(s,seite,p,emit)
}
