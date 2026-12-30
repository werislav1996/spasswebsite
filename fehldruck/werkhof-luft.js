import {flugFrei} from './werkhof-stufen10.js'
import {dach87} from './werkhof-hqbau84.js'
import {feuerrate,reichweite,wirkung} from './werkhof-upgrades.js'
import {flugliste88,hintergrund88,rueckflug88,zielhilfe88} from './werkhof-flug88.js'
import {system87,flugSchritt87} from './werkhof-flug87.js'
import {flotte87,modus87} from './werkhof-flotte87.js'
import {zielalarm86} from './werkhof-anflug86.js'
import {flugspur83,spur83} from './werkhof-effekte83.js'
import {blastDamage} from './environment.js'
import {flugtempo,kamerarauch} from './swiss-adlerauge-drohnen.js'
import {bordmeldung,bordwirkung} from './swiss-trefferbild.js'
import {anlegen,bordDaten,bordUhren,bordAbzug} from './swiss-bord.js'
import {len,clear,sound,add,vec,eyes,flightObstacles} from './space.js'
import {active,injure,aimHit,rememberGuards} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {verzeichnis} from './werkhof-wellen.js'
import {orbit,blick,kameraabstand88,sensorblick88,ausrichten,bordSchwenk,schwenken,lenken,sensor} from './werkhof-luftbahn.js'
import {schutzStart,schutzSchritt} from './werkhof-abwehr.js'
import {station} from './werkhof-handel.js'
import {resetTrigger} from './weapons.js'
import {resetFocus} from './fokus.js'

export {blick}
export {hofFlugwarnung} from './werkhof-abwehr.js'
export const ladezeit=2
// Eigene Ladungen für Überleben. Fluggeschwindigkeit, Verschluss und
// Magazin stammen weiter aus der gemeinsamen Fernstation.
export const hofLadung={
 minigun:{kraft:96,radius:3.6,takt:.03},
 spreng:{kraft:225,radius:10.5},
 schwer:{kraft:1050,radius:25},
 predator:{kraft:900,radius:19}
}

export function system(art,t){
 if(Object.hasOwn(flotte87,art))return system87(art)
 const ac=art==='ac'
 // Auch aus dem südlichen Orbit liegt die erste Marke vor dem HQ-Dach.
 const a={art,kind:art,x:0,y:0,z:ac?-21:-10,waerme:ac,schuss:0,zoom:false,state:'fahrt',wahl:0,stoerung:0}
 if(ac){
  anlegen(a);a.pull=0;a.optik=orbit(t);a.flugschutz=schutzStart()
 }else ausrichten(a,t)
 return a
}
export function startLuft(s,art,emit=()=>{}){
 const h=s.hof
 if(!h||s.mode!=='play'||h.phase==='niederlage'||h.luft||h.hp<=0||s.p.hp<=0||s.pose||s.w.reload||
    h.ego83||h.mg83||h.fahrt84||!flugFrei(h,art)||!Object.hasOwn(h.bereit,art)||!h.tablet10&&station(s)?.key!=='pult')return false
 return uebernehmen(s,art,emit)
}
export function wechselLuft88(s,art,emit=()=>{}){
 const h=s.hof
 if(!h?.luft||h.luft.art===art||!flugliste88.includes(art)||!flugFrei(h,art)||h.hp<=0||s.p.hp<=0||h.phase==='niederlage')return false
 const fern=h.fernflug10
 endeLuft(s)
 if(fern)h.fernflug10=true
 return uebernehmen(s,art,emit)
}
function uebernehmen(s,art,emit){
 const h=s.hof,neu=!h.systeme[art],a=h.luft=h.systeme[art]??=system(art,h.zeit)
 if(neu&&art==='littlebird')a.optik.y=Math.max(a.optik.y,dach87(h)+9)
 if(h.landeanflug88===art)delete h.landeanflug88
 delete a.landung88;delete a.raeumen88
 a.zelle88??=100
 a.ab=h.zeit;h.stoerung=a.stoerung;delete h.quittung
 if(art==='predator')erfassen(s,a)
 if(a.fach)sound(emit,flotte87[art].funk)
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
  if(a.fach){a.abzug=false;a.tonBis=a.pull=0;a.zoom=false;delete a.bildkurs}
 }
 abmelden(s)
 rueckflug88(h,a)
 delete h.fernflug10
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
// Nur eine bewusste Zielbindung steuert nach. Der freie Schuss bleibt
// möglich, auch wenn das Fadenkreuz keinen Gegner erkennt.
export function werkhofZiel(s){
 const h=s.hof,a=h.luft,b=sensorblick88(h)
 const hit=aimHit(s,b,vec(b.yaw,b.pitch),b.far)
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
 const {at,body,victim}=hit,h=s.hof,hofWaffe=q.art87||(q.predator?'predator':'ac_'+q.waffe)
 if(q.predator&&victim&&!fussgegner(s,victim))return 'Person geschützt'
 const src=add(at,q.v,-.13)
 spur83(h,q,hit)
 if(!q.art87&&!q.predator&&(q.waffe!=='minigun'||q.nr%3===1)){
  const spuren=h.bordstaub88??=[]
  if(spuren.length===9)spuren.shift()
  spuren.push({...at,waffe:q.waffe,ab:h.zeit,richtung:Math.atan2(q.v.z,q.v.x),nr:q.nr})
 }
 if(q.radius){
  const klein=q.id==='gatling'||q.schnell87,ball=q.radius*.47,kaliber=q.predator?'predator':klein?'minigun':q.waffe
  sound(emit,'explode',at,{klasse:klein?1:3,ball,kaliber})
  emit({type:'boom',pos:at,klasse:klein||q.id==='gl'?2:3,ball,id:q.id,kaliber,mat:body?.mat})
  if(!klein){
   const wellen=h.wellenbild??=[]
   if(wellen.length>=8)wellen.shift()
   wellen.push({ab:h.zeit,radius:q.radius,kaliber,...at})
  }
 }else emit({type:'impact',pos:at,mat:body?.mat||'metal',force:2})
 let meldung,abschuesse=0,wrack=false
 function bilanz(art){
  if(art)meldung=bordmeldung(meldung&&{...meldung,alter:0},art)||meldung
 }
 for(const e of s.enemies){
  if(!fussgegner(s,e))continue
  const direkt=e===victim,b=eyes(e),d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b)))continue
  const wert=direkt?q.kraft:q.kraft*(1-d/q.radius)
  injure(s,e,wert,direkt?at:b,q.id,emit,{owner:'player',hofWaffe,source:src,environment:true,explosive:!!q.radius,druck:wert,velocity:q.v})
  if(!e.hp)abschuesse++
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
  if(!v.hp){abschuesse++;wrack=true}
  bilanz(bordwirkung(v,vorher))
 }
 // Die aktuelle Explosion trifft noch die intakte Deckung.
 if(q.radius)blastDamage(s,src,emit,q.radius,q.id==='gatling'||q.schnell87?1:3)
 if(abschuesse>=2)h.serie={anzahl:abschuesse,bis:h.zeit+1.6}
 if(abschuesse>=2||wrack)sound(emit,abschuesse>=2?'hofSerie84':'hofWagen84')
 if(!meldung)return 'Einschlag'
 if(!q.predator&&h.luft?.art===(q.art87||'ac')){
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
  const [id,,speed]=bordDaten[a.waffe],{kraft,radius}=hofLadung[a.waffe]
  q={id,speed,kraft,radius,pos:add(b,v,.93),v,rest:b.far,waffe:a.waffe,ab:h.zeit,nr:s.stats.shots+1}
 }else if(a.fach){
  const {id,speed,kraft,radius,waffe,gelenkt,auto,bombe88}=modus87(a)
  q={id,speed,kraft,radius,pos:add(b,v,.93),v,rest:b.far,waffe,ab:h.zeit,nr:s.stats.shots+1,
   art87:a.art,schnell87:auto}
  if(bombe88){
   // Ein Abwurf folgt einer Parabel. Die Zieloptik kompensiert die
   // Fallbeschleunigung bis zur ersten mit dem Laser gemessenen Fläche.
   const d=Math.max(1,aimHit(s,q.pos,v,b.far).d)
   q.bombe88={x:v.x*speed,y:v.y*speed+4.905*d/speed,z:v.z*speed}
   sound(emit,'hofAbwurf88')
  }
  if(gelenkt&&!(h.stoerung>h.zeit)&&!h.radarDefekt84){
   const hit=aimHit(s,b,v,b.far)
   if(!kamerarauch(s,b,hit.at)){
    const e=hit.victim
    q.folge87=fussgegner(s,e)?e:h.wagen.find(v=>v.id===hit.body?.fahrzeug&&v.hp>0)
    if(q.folge87)sound(emit,'hofLaser87')
   }
  }
 }else{
  const faktor=feuerrate(h,'predator'),tempo=Math.max(35,a.entfernung)*faktor/3.5,pos={x,y,z}
  q={id:'rocket',predator:true,...hofLadung.predator,pos,ort:pos,v,art:a.schluessel?.split('/')[0]||'frei',
   ziel:a.ziel,ab:h.zeit,bis:h.zeit+5.4/faktor,ende:null,start:pos,kurs:yaw,yaw,pitch,sollYaw:yaw,sollPitch:pitch,
   tempo,speed:tempo,rest:tempo*5.4/faktor,losgelassen:!i.fire,boost:false}
  a.flug=q;a.schuss=h.zeit+ladezeit/faktor;a.frei=0
  abmelden(s);sound(emit,'latch')
 }
 q.kraft*=wirkung(h,a.art)
 q.radius*=reichweite(h,a.art)
 a.abfeuern88=h.zeit
 vormerken(s,q)
 h.ladungen.push(q)
 s.stats.shots++
 emit({type:'shot',id:q.id,time:s.t,origin:q.pos,yaw,pitch,air:true,bord:true,
  ...(ac?{acWaffe:a.waffe}:a.fach?{flug87:a.art,acWaffe:q.schnell87?'minigun':q.waffe}:{predator:true})})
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
 if(q.bombe88){
  const v=q.bombe88
  v.y-=4.905*dt
  q.speed=Math.hypot(v.x,v.y,v.z)
  q.v={x:v.x/q.speed,y:v.y/q.speed,z:v.z/q.speed}
  v.y-=4.905*dt
 }
 const dauer=Math.min(dt,q.rest/q.speed)
 if(verbunden)lenken(q,dauer)
 // Eine Hellfire behält nur das beim Start erfasste Objekt. Rauch oder
 // Störung lösen die Bindung. Mauern bleiben im Flug echte Hindernisse.
 const e=q.folge87
 if(e){
  const p=e.box?{x:e.x,y:e.box.y,z:e.z}:eyes(e),d=len(p,q.pos)
  if(!e.hp||e.abgerechnet||h.stoerung>h.zeit||h.radarDefekt84||kamerarauch(s,q.pos,p)||d<.001)delete q.folge87
  else q.v={x:(p.x-q.pos.x)/d,y:(p.y-q.pos.y)/d,z:(p.z-q.pos.z)/d}
 }
 const hit=aimHit(s,q.pos,q.v,dauer*q.speed,spuren.get(q))
 const verloren=q.predator&&kamerarauch(s,q.pos,hit.at)
 q.pos=hit.at
 if(q.predator)q.ort=q.pos
 if(q.id==='rocket'&&!q.bombe88)flugspur83(h,q)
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
 const h=s.hof
 if(h.luft&&(i.cancel||i.use))endeLuft(s,emit)
 if(h.luft&&!i.inputLocked&&i.flug88&&wechselLuft88(s,flugliste88[i.flug88-1],emit))i={}
 const a=h.luft,ac=h.systeme.ac
 hintergrund88(s,dt,emit)
 const pred=h.systeme.predator
 if(pred)pred.optik=sensor(pred.wahl,h.zeit)
 if(a&&!i.inputLocked){
  zielhilfe88(s,a,i,emit)
  if(a.aussen88)i={...i,fire:false,pressed:false,aim:false,dx:0,dy:0}
  if(!a.fach&&a.zelle88<100){
   const k=.6+.004*a.zelle88
   i={...i,dx:(i.dx||0)*k,dy:(i.dy||0)*k}
  }
 }
 zielalarm86(h,i,emit)
 if(h.luft&&i.reload&&!i.inputLocked){
  a.waerme=!a.waerme;sound(emit,'camera')
 }
 if(ac){
  ac.pull=Math.max(0,ac.pull-3.75*dt)
  const g=ac.bord.minigun
  // Den Rest des Schusstakts mitnehmen. Sonst würde 30 ms bei 120 Hz
  // auf 33,3 ms, bei 144 Hz sogar auf 34,7 ms aufgerundet.
  const rest=g.takt&&ac.abzug?Math.min(0,g.takt-dt):0
  bordUhren(ac,dt)
  bordSchwenk(s,ac,h.luft===ac?i:{})
  schutzSchritt(h,ac,i,dt,emit)
  if(h.luft===ac&&bordAbzug(ac,{...i,zoomCycle:i.optik||i.zoomCycle},dt,emit)){
   abschuss(s,ac,i,emit)
   const tempo=feuerrate(h,'ac')
   if(ac.waffe==='minigun'){
    const intervall=hofLadung.minigun.takt/tempo
    let takt=intervall+rest
    // Auch ein langsamer Bildtakt darf zwei reguläre Geschosse enthalten.
    while(takt<=1e-8&&i.fire&&!g.hot){
     g.takt=0
     if(!bordAbzug(ac,{fire:true,aim:i.aim},0,emit))break
     abschuss(s,ac,i,emit)
     takt+=intervall
    }
    g.takt=Math.max(0,takt)
   }else{
    const fach=ac.bord[ac.waffe]
    fach.takt/=tempo
    fach.reload/=tempo
   }
  }
 }
 if(h.luft?.art==='predator')predator(s,a,i,emit)
 if(h.luft?.fach)flugSchritt87(s,a,i,dt,emit,abschuss)
 if(h.luft?.aussen88)kameraabstand88(s,dt)
 for(let j=h.ladungen.length-1;j>=0;j--){
  const q=h.ladungen[j]
  // Im Abschusstakt steht die Flugkamera noch auf der Sensorposition.
  if(q.predator&&q.ab===h.zeit)continue
  if(weiter(s,q,dt,emit))h.ladungen.splice(j,1)
 }
}
