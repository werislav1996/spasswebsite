import {ladezeit} from './swiss-adlerauge-drohnen.js'
import {anlegen,bordDaten,bordUhren,bordAbzug} from './swiss-bord.js'
import {clamp,face,dist,len,clear,sound,add,vec,eyes,smokeFree,flightObstacles} from './space.js'
import {active,injure,aimHit,rememberGuards} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {verzeichnis} from './werkhof-wellen.js'
import {randX,randZ,kanalZ} from './werkhof-plan.js'
import {station} from './werkhof-handel.js'
import {resetTrigger} from './weapons.js'
import {resetFocus} from './fokus.js'

export function startLuft(s,art){
 const h=s.hof
 if(!h||s.mode!=='play'||h.phase!=='welle'||h.luft||h.hp<=0||s.p.hp<=0||s.pose||s.w.reload||
    !Object.hasOwn(h.bereit,art)||h.zeit+1e-8<h.bereit[art]||station(s)?.key!=='pult')return false
 const a=h.luft={art,kind:art,ab:h.zeit,x:0,z:-10,schuss:0,zoom:false,state:'fahrt'}
 if(art==='ac')anlegen(a)
 else erfassen(s,a)
 h.shop=null;s.p.sprinting=false;s.p.speed=s.w.aim=s.w.sprint=0
 resetFocus(s);resetTrigger(s.w)
 return true
}
export function endeLuft(s,zeit=s.hof.zeit){
 const h=s.hof,a=h.luft
 if(!a)return false
 h.bereit[a.art]=zeit+30
 h.luft=null;h.sperre=true;resetTrigger(s.w)
 return true
}
function richtung(a,b){
 const d=len(a,b)||1
 return {x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
}
export function blick(h){
 const a=h.luft
 if(!a)return null
 const ac=a.art==='ac',u=ac?(h.zeit-a.ab)*.215:0
 const pos=ac?{x:Math.sin(u)*32,y:49,z:Math.cos(u)*34}:{x:a.x,y:55,z:a.z+12}
 // Feste Nordrichtung auch beim Lenken über die Senkrechte hinaus.
 if(a.flug){
  const {pos,v}=a.flug,yaw=Math.atan2(v.x,-v.z)
  return {...pos,yaw,roll:yaw,pitch:Math.atan2(v.y,Math.hypot(v.x,v.z)),fov:a.zoom?16:48}
 }
 const b={x:a.x,y:0,z:a.z},p=pos
 return {...p,yaw:face(p,b),pitch:Math.atan2(b.y-p.y,dist(p,b)),fov:ac?a.bildwinkel:a.zoom?16:48}
}
export function prognose(s){
 const q=s.hof.luft?.flug
 return q&&aimHit(s,q.pos,q.v,160).at
}
export function fussgegner(s,e){
 return !!e&&s.enemies[e.id]===e&&e.posten==='Hof/'+e.typ&&Object.hasOwn(verzeichnis,e.typ)&&
  !verzeichnis[e.typ][6]&&!e.abgerechnet&&!e.board&&!e.ko&&!e.friendly&&!e.civilian&&!e.protected&&
  (!e.faction||e.faction==='enemy')&&active(s,e)
}
// Im Werkhof bleibt der freie Einschlag erlaubt. Das Fadenkreuz erkennt
// nur den ersten sichtbaren Gegner, ohne den späteren Flug an ihn zu binden.
export function werkhofZiel(s){
 const h=s.hof,a=h.luft,b=blick(h)
 const hit=aimHit(s,b,richtung(b,{x:a.x,y:0,z:a.z}),160)
 const e=hit.victim,id=hit.body?.fahrzeug
 const ziel={art:null,id:null,artZiel:'Gelände',entfernung:hit.d,
  grund:h.zeit+1e-8<a.schuss?'Lädt':''}
 if(e&&!fussgegner(s,e))return {...ziel,grund:'Person geschützt'}
 if(h.stoerung>h.zeit||!smokeFree(s,b,hit.at))return ziel
 if(e)return {...ziel,art:'person',id:e.id,artZiel:'Infanterie'}
 if(id!=null&&h.wagen.some(v=>v.id===id&&v.hp>0))return {...ziel,art:'fahrzeug',id,artZiel:'Fahrzeug'}
 return ziel
}
function erfassen(s,a){
 const z=werkhofZiel(s)
 a.ziel=z.id;a.schluessel=z.art?z.art+'/'+z.id:null;a.artZiel=z.artZiel
 a.entfernung=z.entfernung;a.grund=z.grund;a.frei=z.grund?0:1
}
// Der nächste Schnitt vergleicht die Flugstrecke mit der Bewegung der
// Figuren seit dem letzten Takt, auch nach Rückgabe des Bedienpults.
const spuren=new WeakMap()
function vormerken(s,q){
 let p=spuren.get(q)
 if(!p){p={foes:[]};spuren.set(q,p)}
 rememberGuards(s,p);flightObstacles(s,p)
}
function einschlag(s,hit,q,emit){
 const {at,body,victim}=hit,h=s.hof
 if(q.predator&&victim&&!fussgegner(s,victim)){
  h.quittung={text:'Person geschützt',bis:h.zeit+.65}
  return
 }
 const src=add(at,q.v,-.13)
 if(q.radius){
  const klein=q.id==='gatling',ball=q.radius*.47
  sound(emit,'explode',at,{klasse:klein?1:3,ball})
  emit({type:'boom',pos:at,klasse:klein||q.id==='gl'?2:3,ball,id:q.id})
 }else emit({type:'impact',pos:at,mat:body?.mat||'metal',force:2})
 let getroffen=false,abpraller=false
 for(const e of s.enemies){
  if(!fussgegner(s,e))continue
  const direkt=e===victim,b=eyes(e),d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b)))continue
  const wert=direkt?q.kraft:q.kraft*(1-d/q.radius)
  injure(s,e,wert,direkt?at:b,q.id,emit,{owner:'player',source:src,environment:true,explosive:!!q.radius,druck:wert,velocity:q.v})
  getroffen=true
 }
 for(const v of h.wagen){
  if(!v.hp)continue
  const direkt=body?.fahrzeug===v.id,b={x:v.x,y:v.box.y,z:v.z},d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b,.02,false,v.id)))continue
  if(direkt&&q.id==='gatling'&&v.kind==='tank'){
   abpraller=true;continue
  }
  wagenTreffer(s,v.id,direkt?q.kraft:q.kraft*(1-d/q.radius),q.id,at,emit,null,true)
  getroffen=true
 }
 h.quittung={text:getroffen?'Treffer':abpraller?'Abpraller':'Einschlag',bis:h.zeit+.65}
}
// Flug, Steuerung und Uhren verwenden aktive Sekunden. Die Kamera besitzt
// nur einen Verweis, die Ladung selbst fliegt nach der Rückkehr weiter.
export function luftSchritt(s,i,dt,emit){
 const h=s.hof,a=h.luft
 if(a){
  const ac=a.art==='ac',q=a.flug
  const impuls=i.pressed&&!a.gehalten
  if(!ac){a.gehalten=!!i.fire;a.zoom=!!i.aim}
  if(i.cancel||i.use)endeLuft(s)
  else if(q){
   if(impuls&&q.losgelassen&&!q.boost){q.speed*=1.8;q.boost=true}
   if(!i.fire)q.losgelassen=true
   const faktor=a.zoom?.5:1.55,dx=(i.dx||0)*faktor,dz=-(i.dy||0)*faktor,f=-1/q.v.y
   const breite=Math.min(.68,(h.format||1)*.51)
   q.v=richtung({x:0,y:0,z:0},{x:clamp(q.v.x*f+dx,-breite,breite),y:-1,z:clamp(q.v.z*f+dz,-.79,.32)})
  }else{
   const b=blick(h),k=ac?Math.tan(b.fov*Math.PI/360)*102:a.zoom?18:56
   const rechts=vec(b.yaw+Math.PI/2),vor=vec(b.yaw),dx=(i.dx||0)*k,dz=(i.dy||0)*k
   a.x=clamp(a.x+rechts.x*dx+vor.x*dz,-randX,randX);a.z=clamp(a.z+rechts.z*dx+vor.z*dz,-randZ,kanalZ+3)
   if(ac)bordUhren(a,dt)
   else erfassen(s,a)
   const feuern=ac?bordAbzug(a,{...i,zoomCycle:i.optik||i.zoomCycle},dt,emit):
    impuls&&a.frei
   if(feuern){
    const [id,,speed,kraft,radius]=ac?bordDaten[a.waffe]:['rocket',6,21,550,9]
    const pos=blick(h),v=richtung(pos,{x:a.x,y:0,z:a.z})
    const flug={pos,v,id,speed,kraft,radius}
    h.ladungen.push(flug)
    if(!ac){
     flug.predator=true;flug.boost=false;flug.losgelassen=!i.fire
     a.flug=flug;a.schuss=h.zeit+ladezeit
    }
    emit({type:'shot',id,time:s.t,origin:pos,air:true})
   }
  }
 }
 for(let j=h.ladungen.length-1;j>=0;j--){
  const q=h.ladungen[j],hit=aimHit(s,q.pos,q.v,q.speed*dt,spuren.get(q))
  q.pos=hit.at
  if(!hit.body&&!hit.victim&&q.pos.y>0){
   if(q.predator)vormerken(s,q)
   continue
  }
  einschlag(s,hit,q,emit);h.ladungen.splice(j,1)
  if(a?.flug===q){delete a.flug;if(h.luft===a)erfassen(s,a)}
 }
}
