import {blastDamage} from './environment.js'
import {flugtempo,kamerarauch} from './swiss-adlerauge-drohnen.js'
import {bordmeldung,bordwirkung} from './swiss-trefferbild.js'
import {anlegen,bordDaten,bordUhren,bordAbzug} from './swiss-bord.js'
import {len,clear,sound,add,vec,eyes,flightObstacles} from './space.js'
import {active,injure,aimHit,rememberGuards} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {verzeichnis} from './werkhof-wellen.js'
import {orbit,blick,ausrichten,bordSchwenk,schwenken,lenken,sensor} from './werkhof-luftbahn.js'
import {schutzStart,schutzSchritt} from './werkhof-abwehr.js'
import {station} from './werkhof-handel.js'
import {resetTrigger} from './weapons.js'
import {resetFocus} from './fokus.js'

export {blick}
export {hofFlugwarnung} from './werkhof-abwehr.js'
export const ladezeit=2

export function system(art,t){
 const ac=art==='ac'
 const a={art,kind:art,x:0,y:0,z:-10,waerme:ac,schuss:0,zoom:false,state:'fahrt',wahl:0,stoerung:0}
 if(ac){
  anlegen(a);a.pull=0;a.optik=orbit(t);a.flugschutz=schutzStart()
 }else ausrichten(a,t)
 return a
}
export function startLuft(s,art,emit=()=>{}){
 const h=s.hof
 if(!h||s.mode!=='play'||h.phase==='niederlage'||h.luft||h.hp<=0||s.p.hp<=0||s.pose||s.w.reload||
    !Object.hasOwn(h.bereit,art)||station(s)?.key!=='pult')return false
 const a=h.luft=h.systeme[art]??=system(art,h.zeit)
 a.ab=h.zeit;h.stoerung=a.stoerung;delete h.quittung
 if(art==='predator')erfassen(s,a)
 h.shop=null;s.p.sprinting=false;s.p.speed=s.w.aim=s.w.sprint=0
 resetFocus(s);resetTrigger(s.w);sound(emit,'camera')
 return true
}
function abmelden(s){
 for(const e of s.enemies)if(e.erfasst)e.erfasst=0
}
export function endeLuft(s,emit=()=>{}){
 const h=s.hof,a=h.luft
 if(!a)return false
 if(a.art==='ac'){
  a.abzug=a.sperre=false;a.stoss=0
 }else{
  delete a.flug;a.gehalten=false
 }
 abmelden(s)
 h.luft=null;h.sperre=true;resetTrigger(s.w);sound(emit,'camera')
 return true
}
export function prognose(s){
 const q=s.hof.luft?.flug
 return q&&aimHit(s,q.pos,q.v,q.rest).at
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
 const hit=aimHit(s,b,vec(b.yaw,b.pitch),240)
 const e=hit.victim,id=hit.body?.fahrzeug,laedt=h.zeit+1e-8<a.schuss
 const ziel={art:null,id:null,artZiel:'Gelände',entfernung:hit.d,at:hit.at,frei:+!laedt,
  grund:laedt?'Lädt':hit.body?'Einschlagpunkt':'Freier Schuss'}
 if(kamerarauch(s,b,hit.at))return {...ziel,frei:0,grund:'Rauch im Sichtfeld'}
 if(e&&!fussgegner(s,e))return {...ziel,frei:0,grund:'Person geschützt'}
 if(h.stoerung>h.zeit)return {...ziel,grund:'Datenlink gestört'}
 if(e)return {...ziel,art:'person',id:e.id,artZiel:'Infanterie',
  grund:laedt?'Lädt':e.shield?'Schildträger':e.kind==='sniper'?'Distanzschütze':'Fussgegner'}
 if(id!=null&&h.wagen.some(v=>v.id===id&&v.hp>0))
  return {...ziel,art:'fahrzeug',id,artZiel:'Fahrzeug',grund:laedt?'Lädt':'Fahrzeug'}
 return ziel
}
function erfassen(s,a){
 a.optik=sensor(a.wahl,s.hof.zeit)
 const z=werkhofZiel(s)
 Object.assign(a,z.at)
 a.ziel=z.id;a.schluessel=z.art?z.art+'/'+z.id:null;a.artZiel=z.artZiel
 a.entfernung=z.entfernung;a.grund=z.grund;a.frei=z.frei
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
 const {at,body,victim}=hit,h=s.hof,hofWaffe=q.predator?'predator':'ac_'+q.waffe
 if(q.predator&&victim&&!fussgegner(s,victim))return 'Person geschützt'
 const src=add(at,q.v,-.13)
 if(q.radius){
  const klein=q.id==='gatling',ball=q.radius*.47
  sound(emit,'explode',at,{klasse:klein?1:3,ball})
  emit({type:'boom',pos:at,klasse:klein||q.id==='gl'?2:3,ball,id:q.id})
 }else emit({type:'impact',pos:at,mat:body?.mat||'metal',force:2})
 let meldung
 function bilanz(art){
  if(art)meldung=bordmeldung(meldung&&{...meldung,alter:0},art)||meldung
 }
 for(const e of s.enemies){
  if(!fussgegner(s,e))continue
  const direkt=e===victim,b=eyes(e),d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b)))continue
  const wert=direkt?q.kraft:q.kraft*(1-d/q.radius)
  injure(s,e,wert,direkt?at:b,q.id,emit,{owner:'player',hofWaffe,source:src,environment:true,explosive:!!q.radius,druck:wert,velocity:q.v})
  bilanz('treffer')
 }
 for(const v of h.wagen){
  if(!v.hp)continue
  const direkt=body?.fahrzeug===v.id,b={x:v.x,y:v.box.y,z:v.z},d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b,.02,false,v.id)))continue
  if(direkt&&q.id==='gatling'&&v.kind==='tank'){
   bilanz('abpraller');continue
  }
  const vorher={hp:v.hp,motor:v.antriebsausfall,turm:v.waffenausfall}
  wagenTreffer(s,v.id,direkt?q.kraft:q.kraft*(1-d/q.radius),q.id,at,emit,null,true,hofWaffe)
  bilanz(bordwirkung(v,vorher))
 }
 // Die aktuelle Explosion trifft noch die intakte Deckung.
 if(q.radius)blastDamage(s,src,emit,q.radius,q.id==='gatling'?1:3)
 if(!meldung)return 'Einschlag'
 if(!q.predator&&h.luft?.art==='ac'){
  const alt=h.quittung,art=meldung.art
  if(bordmeldung(alt&&{...alt,alter:h.zeit-alt.ab},art)){
   const text=art==='abpraller'?'Abpraller':meldung.text[0]+meldung.text.slice(1).toLowerCase()
   h.quittung={...meldung,text,ab:h.zeit,bis:h.zeit+meldung.dauer}
   sound(emit,'bord_'+art)
  }
 }
 return meldung.art==='abpraller'?'Abpraller':'Treffer'
}
function abschuss(s,a,i,emit){
 const h=s.hof,b=blick(h),{x,y,z,yaw,pitch}=b,v=vec(yaw,pitch),ac=a.art==='ac'
 let q
 if(ac){
  const [id,,speed,kraft,radius]=bordDaten[a.waffe]
  q={id,speed,kraft,radius,pos:add(b,v,.93),v,rest:b.far,waffe:a.waffe,ab:h.zeit,nr:s.stats.shots+1}
  // Nur die Werkhof-Ladung verstärken. Die Missionen teilen sich bordDaten.
  if(a.waffe==='minigun'){q.kraft=96;q.radius=3.6}
 }else{
  const tempo=Math.max(35,a.entfernung)/3.5,pos={x,y,z}
  q={id:'rocket',predator:true,kraft:900,radius:14,pos,ort:pos,v,art:a.schluessel?.split('/')[0]||'frei',
   ziel:a.ziel,ab:h.zeit,bis:h.zeit+5.4,ende:null,start:pos,kurs:yaw,yaw,pitch,sollYaw:yaw,sollPitch:pitch,
   tempo,speed:tempo,rest:tempo*5.4,losgelassen:!i.fire,boost:false}
  a.flug=q;a.schuss=h.zeit+ladezeit;a.frei=0
  abmelden(s);sound(emit,'latch')
 }
 vormerken(s,q)
 h.ladungen.push(q)
 s.stats.shots++
 emit({type:'shot',id:q.id,time:s.t,origin:q.pos,yaw,pitch,air:true,bord:true,
  ...(ac?{acWaffe:a.waffe}:{predator:true})})
}
function predator(s,a,i,emit){
 const h=s.hof,q=a.flug,impuls=i.pressed&&!a.gehalten&&!i.inputLocked
 a.gehalten=!!i.fire
 if(i.alt){
  if(!q){a.wahl=1-a.wahl;ausrichten(a,h.zeit)}
  delete a.flug
  abmelden(s)
  sound(emit,'camera')
 }else if(q&&q.ende!==null&&(h.zeit-q.ende>=.62||impuls&&h.zeit+1e-8>=a.schuss)){
  delete a.flug
  sound(emit,'camera')
 }
 schwenken(a,i)
 if(!a.flug){
  erfassen(s,a)
  if(impuls&&a.frei&&!i.alt)abschuss(s,a,i,emit)
 }else if(q.ende===null){
  if(impuls&&q.losgelassen&&!q.boost){
   q.boost=true;q.speed=flugtempo(q);q.bis=h.zeit+q.rest/q.speed
  }
  if(!i.fire)q.losgelassen=true
 }
}
// Die Kamera steuert nur den aktuell verbundenen Flug. Nach B oder
// Verlassen des Pults bleibt die Ladung auf ihrem letzten Kurs.
function weiter(s,q,dt,emit){
 const h=s.hof,verbunden=h.luft?.flug===q
 const dauer=Math.min(dt,q.rest/q.speed)
 if(verbunden)lenken(q,dauer)
 const hit=aimHit(s,q.pos,q.v,dauer*q.speed,spuren.get(q))
 const verloren=q.predator&&kamerarauch(s,q.pos,hit.at)
 q.pos=hit.at
 if(q.predator)q.ort=q.pos
 q.rest=Math.max(0,q.rest-hit.d)
 if(!verloren&&!hit.body&&!hit.victim&&q.rest>1e-8){
  vormerken(s,q)
  return false
 }
 q.ende=h.zeit-dt+hit.d/q.speed
 q.ergebnis=verloren?'Sicht verloren':hit.body||hit.victim?einschlag(s,hit,q,emit):'Verfehlt'
 if(verbunden)h.quittung={text:q.ergebnis,bis:h.zeit+.65}
 return true
}
export function luftSchritt(s,i,dt,emit){
 const h=s.hof,a=h.luft,ac=h.systeme.ac
 if(a&&(i.cancel||i.use))endeLuft(s,emit)
 if(h.luft&&i.reload&&!i.inputLocked){
  a.waerme=!a.waerme;sound(emit,'camera')
 }
 if(ac){
  ac.pull=Math.max(0,ac.pull-3.75*dt)
  bordUhren(ac,dt)
  bordSchwenk(s,ac,h.luft===ac?i:{})
  schutzSchritt(h,ac,i,dt,emit)
  if(h.luft===ac&&bordAbzug(ac,{...i,zoomCycle:i.optik||i.zoomCycle},dt,emit))abschuss(s,ac,i,emit)
 }
 if(h.luft?.art==='predator')predator(s,a,i,emit)
 for(let j=h.ladungen.length-1;j>=0;j--){
  const q=h.ladungen[j]
  // Im Abschusstakt steht die Flugkamera noch auf der Sensorposition.
  if(q.predator&&q.ab===h.zeit)continue
  if(weiter(s,q,dt,emit))h.ladungen.splice(j,1)
 }
}
