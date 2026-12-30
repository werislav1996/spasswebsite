import {flugzeit as wurfdauer} from './wurfbogen.js'
import {helmschutz} from './werkhof-schutz.js'
import {impuls53} from './impuls53.js'
import {installation142,anlagentreffer142,wasserlauf142,lichtverlust142} from './installation142.js'
import {wurfwind142,wetterSicht142} from './wetter142.js'
import {karte} from './swiss-karte.js'
import {bruch142,trennwaende142} from './trennwand142.js'
import {loeschen142,feldschritt142,start142,durchblick142,ausloeser142,schaum142,schaden142,reagiere142} from './feld142.js'
import {treffer142,druck142 as druckBahn142,tickSchwer142} from './schwer142.js'
import {bolzentreffer,verbinde138,schritt138,trennen138} from './technik138.js'
import {startBoden138,fahrt138} from './bodendrohne138.js'
import {blutbeginn,spurTakt} from './faehrte51.js'
import {kabelSchritt53,verbindung53} from './kampf53.js'
import {kampf136,pariere136,schutz136,deckungsfeuer136} from './mechanik136.js'
import {startDrohne,flugDrohne,kurs136,abprall136} from './spezial136.js'
import {wunde} from './impact-wunden.js'
import {druckfeld56} from './impact-druck.js'
import {knallFaktor,shotNoise} from './schussknall.js'
import {werfer120,schnitt120} from './arsenal120.js'
import {maxReserve as bergLimit} from './weapons.js'
import {addReserve as bergen} from './munition.js'
import {gyroWeg,gyroTempo,gyroFaktor} from './arsenal112-mechanik.js'
import {gefahr,geschuetzt,gefahrBlick} from './dienst-schutz.js'
import {belastung55,hoerfaktor55} from './nachwirkung55.js'
import {schonung,beweglichkeit52} from './dienst-wunden.js'
import {arsenal63} from './arsenal63-profile.js'
import {glasbruch} from './swiss-glas.js'
import {gangStart,gangSchritt,haltepunkt,chefSchritt} from './gang.js'
import {brandPanik} from './brand.js'
import {verletzt} from './impact-dienst.js'
import {zustand,lage,reaktion,treffer,exponiert,unterbrechen,profile} from './impact.js'
import {koerper,schnitt,ort,grob,seite,haende,gehfaehig,angeschlagen,unten,regulaer} from './impact-pose.js'
import {markiereImpuls,trefferKlang,salvoKlang} from './trefferklang.js'
import {wachbetrieb,verwundbar,trainingsplatz} from './trainingsart.js'
import {postenDienst} from './dienstplan.js'
import {patrouille,schweizerWeg,anKlinke,keinFussdienst,laerm,haendeHoch} from './swiss-dienst.js'
import {fernwache} from './swiss-adlerauge-schuss.js'
import {einschlagWagen,druckAufPanzer} from './swiss-konvoi.js'
import {pruefeKabine} from './swiss-fuhrpark.js'
import {verlust51,nachstoss,bodyStep,dropGun,fallAuswahl,weaponStep,fallUebergabe,druckstoss} from './dienst-sturz.js'
import {sperrweg} from './kran-szene.js'
import {creditKill,focusTick,FOKUS} from './fokus.js'
import {richtungen} from './streuung.js'
import {LIFT} from './assignments.js'
import {ausblick} from './swiss-deckung.js'
import {reserved,shelter,split,coordinate,detach,deployReserve,passage,prepareVilla,kontrollgang} from './dienst-wege.js'
import {observe,announceRoute,clearLane,suppress,manoeuvre,cancelTactic,retreatSmoke,startDuty,staffeln} from './dienst-trupp.js'
import {freieSicht,freieRichtung} from './dienst-sicht.js'
import {ausweichen53,vorbeiflug53,ladestopp53} from './dienst-reflex53.js'
import {notruf52,schreck,versorgung,releasePair,startAid,rescue,morale,escape,screen,divert,examine,checkRoom} from './dienst-hilfe.js'
import {callGuard,runCommand,hitPanel} from './dienst-einsatz.js'
import {spezialKontakt,harpunenFund,wirkungOhneSchaden} from './arsenal-wirkung.js'
import {brandFlucht,brandtod,flameWave,fireZone,flashRound,igniteTarget,advanceEffects,avoidHazard,sightFactor,gasClear} from './wirkung.js'
import {schrot,modul} from './munition.js'
import {laufStart,profilImFlug,flightItem,launchBolt,inMap,instant,launchSalvo,salve,bulletSpeed} from './flugbahn.js'
import {flash,intercept,tase,guardPlane,shieldImpact} from './dienst-technik.js'
import {duty,posts,feldposten,serviceGun,sweep,rank,emptyHanded,heldDuty,veteran} from './dienst.js'
import {recover,reloadRecovered,retreat,cover,deckungswechsel,guarding,plate,rally,challenge,investigateTrace,checkFixture} from './dienst-taktik.js'
import {emergency} from './nebenwege.js'
export {serviceGun}
import {darkAt} from './revier.js'
import {spur,erreicht,verfolgen} from './swiss-verfolgung.js'
import {hoeren,schussweite} from './swiss-schall.js'
import {noiseAt} from './soundscape.js'
import {anschluss,kontakt} from './nachtleitung.js'
import {takesLoad,loadedSpec} from './weapons.js'
import {erstfund} from './beute.js'
import {spielorte as editions} from './extras.js'
import {aktiv as active,lenken} from './schwer.js'
import {sprengprofil} from './ladungsprofile.js'
import {impact,blastDamage,folgebrand,normalAt} from './environment.js'
import {patrols,spots,floorAt,lamps,solids,gateLift} from './layout.js'
import {point,dist,len,face,angle,vec,eyes,clear,wall,add,move,clamp,path,ground,flightObstacles,sound,stand,yardLight} from './space.js'

const copy=({x,y,z})=>({x,y,z})
import {wagenTreffer} from './werkhof-fahrzeuge.js'
export function enemies(groups=patrols){
 let n=0
 return groups.flatMap((group,k)=>group.map(([x,y,z,kind,trigger])=>{
  const id=n++,boss=kind==='boss',shield=boss||kind==='shield'
  return {id,x,y,z,kind,...(trigger?{trigger}:{}),group:k+1,home:{x,y,z},yaw:k===0?Math.PI:k===1&&y?-1.57:Math.PI*.65,
   hp:boss?300:shield?118:85,shield:shield?[1,1]:null,state:'patrol',route:[],suspicion:0,
   check:0,checkBody:1,think:0,shot:0,reload:0,stun:0,lastSeen:-10,attacks:0,step:0,phase:id,hit:-8,
   dead:-1,walk:0,raise:0,wind:0,aim:null,direction:1}
 }))
}
export {active}
const liftSafeUntil=s=>(s.liftExitAt??s.openAt+LIFT.clear)+LIFT.grace
const reaction=s=>(s.difficulty==='easy'?1.34:s.difficulty==='hard'?.81:1)*(veteran(s)?.86:1)

// Jeder Abwurf behält Besitzer und Platz. Die gezogene Reserve bekommt einen
// eigenen Platz, die weiterverwendete Dienstpistole ihren ursprünglichen.
function disarm(s,e,emit,pose){
 const w=e.impact
 if(w?.pistol){
  const slot=w.own?'drop':'sideDrop',gun=erstfund(s,e,w.own?duty(e,s).id:'pistol',slot,w.mag,w.reserve)
  dropGun(s,e,e,gun,slot,pose,w.hand)
  w.pistol=false;w.mag=w.reserve=e.ammo=0;w.spent=true;e.disarmed=true
  delete w.drawUntil;unterbrechen(e);detach(s,e)
  sound(emit,'gunDrop',copy(e[slot]||e))
  return
 }
 if(emptyHanded(e)||e.kind==='melee'||e.kind==='boss'||!wachbetrieb(s))return
 const owner=e.rearm?s.enemies[e.rearm.from]:e
 const post=heldDuty(e,s)
 let gun=e.rearm?.gun
 if(!gun){
  const id=serviceGun(e,s),supply=id==='mp'?12:id==='carbine'?7:8
  const mag=e.reload>s.t?0:Math.max(0,post?(e.ammo??post.ammo-(e.volley??0)*post.burst):supply-(e.volley??e.attacks%4))
  gun=erstfund(s,e,id,'drop',mag,post?.reserve??4)
 }
 dropGun(s,e,owner,gun,'drop',pose)
 if(e.rearm){delete e.rearm;e.retryAt=s.t+1.39}
 detach(s,e);e.disarmed=true;e.wind=e.reload=e.volley=0;e.aim=e.cover=e.flank=null
 if(post){e.burstLeft=0;sound(emit,'gunDrop',copy(owner.drop))}
 if(e.hp>0){
  e.shot=Math.max(e.shot,s.t+.91);e.stun=Math.max(e.stun,s.t+.5)
  emit({type:'word',word:'KLIRR',pos:eyes(e)})
  if(!post)sound(emit,'metal',owner.drop)
 }
}

// Am Boden entlang ziehen. Eine verdeckte Stelle ist wertvoller als
// irgendein Wandstück, das für die nächsten Wachen offen einsehbar ist.
export function pullToCover(s,e){
 if(!e.ko)return
 e.push=0
 const start=copy(e),threats=s.enemies.filter(o=>active(s,o)&&len(o,e)<13).map(eyes)
 let best=-Infinity,target=null
 for(let j=0;j<16;j++){
  const v=vec(s.p.yaw+j*Math.PI/8)
  for(let i=1;i<=12;i++){
   const q=add(start,v,i*.15),floor=floorAt(q.x,q.z,start.y,s)
   if(Math.abs(floor-start.y)>.22||!stand(s,q.x,floor,q.z,.36,.62))break
   if(i<4||dist(q,s.p)<.53||dist(q,s.p)>2.46)continue
   if(s.enemies.some(o=>o!==e&&len(o,q)<.73))continue
   const low={...q,y:floor+.29}
   if(!clear(s,{...start,y:start.y+.29},low,0))break
   const hidden=threats.reduce((n,a)=>n+Number(!clear(s,a,low)),0)
   const shelter=wall(s,low,v,.86).d
   const score=hidden*5+(.86-shelter)*2-.38*Math.abs(dist(q,s.p)-.87)-.14*Math.abs(i-8)
   if(score>best){best=score;target={...q,y:floor}}
  }
 }
 if(target){
  // Die Fallphysik schreibt den Standort beim nächsten Takt aus den
  // Fusskontakten zurück. Die gespeicherte Ruhepose ist schon relativ.
  for(const n of e.bodyFall?.nodes??e.bodyFall?.simple??[]){
   n.x+=target.x-start.x;n.y+=target.y-start.y;n.z+=target.z-start.z
  }
  e.dragFrom=start;Object.assign(e,target)
 }
}
import {hoeren53} from './umwelt53.js'
import {hofGeraeusch} from './werkhof-sicht.js'
export function notice(s,where,radius,quiet=false,art='sound',schuetze=-2){
 if(s.sensoren53?.length&&where!==s.p)hoeren53(s,where,radius)
 if(s.hof)return hofGeraeusch(s,where,radius,quiet,art,schuetze,active)
 if(s.sw){
  laerm(s,where,radius,quiet,art)
  return hoeren(s,where,radius,quiet,art,schuetze,active)
 }
 for(const e of s.enemies){
  if(!active(s,e)||e.state==='combat'||e.state==='report')continue
  const d=dist(e,where)
  const weit=radius*hoerfaktor55(e,s.t,quiet)
  if(!weit||d>weit||Math.abs(e.y-where.y)>5.6)continue
  const ear=eyes(e),source={...where,y:where.y+1}
  const open=clear(s,ear,source,.3)
  if(!open&&(d>weit*.48||Math.abs(e.y-where.y)>2.1))continue
  // Gedämpfte Geräusche führen nur an die hörbare Seite des Hindernisses.
  if(open)e.goal=copy(where)
  else{
   const v=vec(face(e,where)),stop=wall(s,ear,v,d)
   e.goal=add(copy(e),v,Math.max(0,stop.d-.64))
  }
  e.evidence='sound';e.state='inspect';e.until=s.t+(quiet?3.5:6);e.think=0
  e.suspicion=Math.max(e.suspicion,quiet?.2:.69)
  if(!quiet)e.heardUntil=s.t+2.5
 }
}
export function hurt(s,amount,src,emit){
 if(s.hof?.luft||s.hof?.fernblick86)return
 const p=s.p
 if(!wachbetrieb(s)||p.hp<=0||s.flags.bossDead||s.mode!=='play')return
 // Die Warnsalve am Rahmen und das Öffnen selbst dürfen auch mit einem
 // bereits laufenden Feuerstoss beim Laden keinen Körpertreffer verursachen.
 if(s.op==='tower'&&!s.duel&&s.flags.lift&&s.t<liftSafeUntil(s)&&src?.kind)return
 if(s.sw?.seat&&pruefeKabine(s,amount,src,emit))return
 if(intercept(s,src,emit))return
 amount=schutz136(s,src,amount)
 if(s.held==='chair'&&Math.abs(angle(face(p,src)-p.yaw))<1.18){
  if(--s.durability<=0){s.held=null;sound(emit,'wood',p)}
  else sound(emit,'punch',p)
  return
 }
 amount=Math.round(amount*(s.difficulty==='easy'?.65:s.difficulty==='hard'?1.28:1))
 if(!verwundbar(s))amount=0
 if(s.hof&&amount>0){
  amount=helmschutz(s,amount,src)
  const a=s.hof.aufgabe
  if(amount>0&&a?.art==='serie'&&!a.fertig)a.wert=0
 }
 const armor=Math.min(amount,p.armor)
 p.armor-=armor;p.hp=Math.max(0,p.hp-amount+armor);p.hurt=s.t;p.from=face(p,src)
 sound(emit,'hurt')
 if(!p.hp){s.mode='dead';s.died=s.t;sound(emit,'death');emit({type:'dead'})}
}
function breakShield(s,e,emit){
 e.shield=null;e.breakAt=s.t;e.stun=Math.max(e.stun,s.t+(e.kind==='boss'?.18:.59));e.wind=0;e.aim=null
 sound(emit,'shield',e);emit({type:'impact',pos:eyes(e),mat:'metal',force:9})
 if(e.kind==='boss'){
  emit({type:'say',key:'shield'});s.flags.broken=true;e.think=0
  e.state='combat';e.goal=copy(s.p);e.lastSeen=s.t;e.route=[]
 }
}
// Ausschliesslich ein direkter Schuss bzw. ein Bolzen kann den Kopfbonus
// auslösen. Ein hoher Aufschlag der Presse oder einer Flasche zählt regulär.
const ballistic=id=>instant.has(id)||['harpoon','dual','bow','luchs','nail','rivet','gyrojet'].includes(id)
function flushHit(emit,info){
 emit({type:'blood',...info})
}
export function injure(s,e,amount,at,id,emit,options={}){
 if(!active(s,e))return
 const vorher51={wind:e.wind,reload:e.reload,duck:e.duck,walk:e.walk,posture:e.impact?.posture}
 if(s.sw&&e.schlaf)laerm(s,e,20,false)
 const p=s.p,front=Math.abs(angle(face(e,options.source||p)-e.yaw))<1.23
 const pose=regulaer(s,e)?koerper(e,s.t):undefined
 const feld=pose&&druckfeld56(e,options)
 // Zielmitte dient nur zur Schadensberechnung. Kontakt, Ton, Haltung
 // und Blut folgen der stärksten tatsächlich erreichten Stelle.
 const druckzone=!options.direct&&feld?.[0]
 if(druckzone)at=pose[druckzone]
 const height=at.y-e.y+(e.duck||0)
 const zone=druckzone||(options.contact?.zone&&options.contact.zone!=='shield'?options.contact.zone:ort(e,at))
 const head=!druckzone&&!options.thermal&&options.contact?.zone!=='shield'&&!(options.environment&&options.explosive)&&zone==='head'&&!['bar','taser','gl','xm25','gm94','piat','sechser','rocket','werfer'].includes(id)
 const peace=s.rules?.includes('friedlich')
 const heavy=(options.druck??0)>=35||id==='rivet'&&options.alt||profile[id]?.schwer===true||['werfer','grenade','gl','xm25','gm94','piat','sechser','rocket','chair','roll','bundle'].includes(id)||id==='bar'&&options.alt
 const boss=e.kind==='boss',player=options.owner==='player'
 const direct=options.direct===true&&ballistic(id)&&!options.environment
 const distance=options.distance??len(eyes(p),at)
 if(direct&&id==='ash12'){
  const {bis,abfall}=profile[id]
  amount*=clamp(1-(distance-bis)/abfall,.46,1)
 }
 const sanft=direct&&options.load==='soft'
 const wasProtected=e.visor>0,raw=amount
 let material,broken=false
 if(e.shield){
  const offset=(at.x-e.x)*Math.cos(e.yaw)+(at.z-e.z)*Math.sin(e.yaw)
  const hinge=Math.abs(Math.abs(offset)-(boss?.527:.46))<.175&&Math.abs(at.y-e.y-(boss?1.472:1.275))<.225
  if(!front||id==='bundle'||id==='roll'||id==='fall'||heavy&&!boss&&!sanft)breakShield(s,e,emit)
  else{
   if(hinge&&!sanft)e.shield[offset<0?0:1]=0
   if(['grenade','gl','xm25','gm94','piat','sechser','rocket','werfer'].includes(id))e.shield=[0,0]
   if(!e.shield.some(Boolean))breakShield(s,e,emit)
   else{emit({type:'impact',mat:'metal',pos:at,force:4})
    trefferKlang(emit,e,options,{at:copy(at),distance,
     weight:clamp(amount/94,.11,1)},raw,0,'shield')
    if(boss&&s.t>(e.helpAt??0)){emit({type:'hint',text:hinge?'Noch ein helles Scharnier.':'Helle Scharniere treffen oder flankieren.'});e.helpAt=s.t+2.4}}
   return
  }
 }
 // Der massive Stempel deckt beim Anlaufen Kopf und Brust. Die Flanke,
 // Beine und das ganze Ausholen bleiben offen. Auch ein Streifer schadet.
 if(boss&&e.braced&&!e.wind&&front&&at.y-e.y>.9&&at.y-e.y<2.16&&!options.environment){
  amount*=head?.19:.42;material='shield';emit({type:'impact',pos:at,mat:'metal',force:3})
 }
 const side=(at.x-e.x)*Math.cos(e.yaw)+(at.z-e.z)*Math.sin(e.yaw)

 // Der erste Impuls bestimmt Ausweichschritt und Drehrichtung. Er
 // ist kürzer als ein gezielter Stoss und bewegt nie durch eine Wand.
 const previous=options.group?.get(e.id),pellets=1+(previous?.pellets??0)
 const close=(schrot(id)&&(id!=='judge'||['buck','bird','dragon','explosive'].includes(options.load))||id==='lemat'&&options.alt)&&distance<=6
 e.impactWeight=clamp((amount/94+(heavy?.21:.03)+(close?.18:.08)*(pellets-1))*(boss?.44:1),.11,1)
 e.impactYaw=options.velocity&&!options.explosive?Math.atan2(options.velocity.x,-options.velocity.z):face(options.source||p,druckzone?at:e)
 const kopf=head||druckzone==='head'||options.kopfkontakt
 const speziell=kopf&&!boss&&!peace&&!e.shield&&!sanft&&!options.ko&&!options.thermal&&
   (options.explosive||options.brand||heavy)&&!(e.visor>0)
 if(speziell&&s.t>=(e.kopfBis??0)){
  e.kopfBis=s.t+.32
  const löst=!e.helmetOff&&!(e.visor>0)&&amount>=40&&(heavy||options.explosive)
  e.kopfArt=options.explosive?'explosiv':options.brand?'brand':'schwer'
  if(löst){e.helmetOff=true;e.helmAb=s.t}
  emit({type:'kopf',at:copy(at),target:e.id,helm:löst,brand:!!options.brand,
    explosiv:!!options.explosive,dir:e.impactYaw})
 }
 if(s.hof){
  e.sabotage=0;delete e.ruft
  if(options.hofWaffe)e.hofWaffe=options.hofWaffe
  else if(player&&!options.thermal&&id!=='fall')e.hofWaffe=id
 }
 e.hit=s.t;markiereImpuls(e,{...options,kopf:speziell});e.zone=kopf?'head':grob(zone,at,e,pose)
 e.direction=seite(zone)||Math.sign(Math.abs(side)>.11?side:Math.sin(face(e,options.source||p)-e.yaw))||1
 if(e.assisting!=null||e.rescuedBy!=null)releasePair(s,e)
 if(s.armory===5&&(!s.practice||s.probe53)&&!boss){
  delete e.fetch;delete e.support
  if(head&&(s.duel||s.hof||s.probe53)&&e.visor>0&&!options.environment){
   e.visor--
   amount*=options.hard?.32:.165
   material='visor';emit({type:'impact',mat:'metal',pos:copy(at),force:e.visor?4:9})
   if(!e.visor)emit({type:'hint',text:'Visier gebrochen'})
  }
  if(front&&e.zone==='torso'&&!options.ko&&!options.environment&&!['punch','bar','chair','grenade'].includes(id)){
   amount=plate(s,e,amount,at,emit,options.hard)
   if(amount<raw){material='plate';broken=e.vest===0}
  }
  if(amount>0&&!options.ko){
   if(head)e.helmetHit=s.t
   else if(e.zone==='torso')e.vestHit=s.t
  }
  if(!peace&&!options.ko&&!options.thermal&&!sanft&&!material&&amount>0&&id!=='punch'&&e.hp>amount*(head?2.6:1))
   e.stain={x:e.x,y:e.y+.023,z:e.z,at:s.t}
 }
 // Nur der direkte Kontakt erhält den Zonenbonus, niemals die Druckwelle.
 const zusatz=wasProtected||e.shield?0:1.6*(options.kopfSchaden??0)
 // Im Labor bleibt der LP-Stand vor der Betäubung erhalten. Die KI
 // nutzt weiterhin 0 als Kennzeichen für ausser Gefecht.
 if(s.probe53&&options.ko)e.vorKo55=e.hp
 e.hp=options.ko?0:Math.max(0,e.hp-amount*(head?2.6:1)-zusatz)
 // Der Treffer bleibt spürbar. Ein einzelner Streifer oder ein an der
 // Platte abgefangener Schuss reisst keine schon laufende Salve ab.
 const belt=direct&&!sanft&&!e.rearm&&!e.impact?.pistol&&duty(e,s)===posts.heavy&&!e.beltBroken&&height>=.85&&height<1.22&&side>.145&&amount>=11
 const graze=options.thermal&&e.hp>0||e.hp>0&&!boss&&!head&&!heavy&&!belt&&!options.environment&&!options.ko&&
  !['grip','punch','bar','chair','nail'].includes(id)&&amount<9&&pellets<2
 if(!graze&&!options.still)e.stun=Math.max(e.stun,s.t+(boss?.08:heavy?.47:.19))
 if(belt&&e.hp>0){
  e.beltBroken=true;e.ammo=0;e.stun=Math.max(e.stun,s.t+.67)
  callGuard(e,'Gurtkasten getroffen!',emit);material='belt'
 }
 const result=treffer(s,e,zone,at,id,options,raw,amount,material,distance,pose)
 if(result?.aktion==='reload')ladestopp53(s,e,result,pose,emit,notruf52)
 wunde(s,e,result,options,pose,feld)
 if(!graze||e.state!=='report')e.state='combat'
 const sensed=!options.environment&&!options.thermal&&sightFactor(s,e)>.5&&
  (e.visible||Math.abs(angle(face(e,p)-e.yaw))<1.56)&&(!options.source||dist(options.source,p)<.47||e.visible)&&
  (dist(e,p)<10||!darkAt(s,p)&&!emergency(s,p))&&freieSicht(s,eyes(e),eyes(p))
 if(sensed){e.goal=copy(p);e.evidence='sight'}
 else{
  // Ein Durchschuss oder ein Knall hinter der Wand verrät keinen
  // Spielerstandort. Nur die letzte Sichtung oder die Aufschlagseite zählt.
  const direction=vec(e.impactYaw+Math.PI),edge=wall(s,eyes(e),direction,3.7)
  e.goal=id==='fall'?copy(e):add(copy(e),direction,Math.max(0,edge.d-.43));e.visible=false;e.evidence='impact'
 }
 if(!s.sw||sensed)e.lastSeen=s.t
 if(s.sw&&e.hp>0)spur(s,e,e.goal,sensed?'sight':'sound')
 e.suspicion=1
 if(!boss&&!graze&&(!options.still||!e.hp)){
  cancelTactic(s,e);detach(s,e);e.wind=0;e.aim=null;e.seekAt=0;e.think=0
  if(e.burstLeft)e.burstLeft=0
  if(e.hp>0){
   // Druckschaden, etwa durch Nachbrand, kann ohne Stoss auftreten.
   // Ein Treffer im freien Fall setzt dessen Ausgangshöhe nicht zurück.
   if(options.druck>0&&options.impuls>0){
    e.push=Math.max(e.push||0,options.impuls*3.1);e.fall=e.impactYaw;e.pushOwner=player?'player':null
    if(!e.vy)e.fallFrom=e.y
   }
   if(!options.environment&&!['punch','chair','grip'].includes(id)){
    e.push=Math.max(e.push||0,.22+1.38*e.impactWeight)
    e.fall=e.impactYaw;e.pushOwner=player?'player':null
    if(!e.vy)e.fallFrom=e.y
   }
   if(e.zone==='leg'){e.limpUntil=s.t+2.75;e.limpSide=e.direction}
   if(e.zone==='shoulder'){
    e.shoulderUntil=s.t+1.65;e.shoulderSide=e.direction
    e.shot=Math.max(e.shot,s.t+.79);e.stun=Math.max(e.stun,s.t+.39)
   }
   if(e.zone==='arm'){e.armUntil=s.t+.91;e.shot=Math.max(e.shot,s.t+.53)}
  }
  // Das Gewehr liegt rechts in der Hand. Ein Streifer am anderen Arm
  // unterbricht das Zielen, lässt den Griff an der Waffe aber intakt.
  const entwaffnen=options.druck>=35&&e.hp>0&&!e.shield&&!s.practice&&e.kind!=='melee'&&!emptyHanded(e)&&s.t>=(e.entwaffnetBis??0)
  if(entwaffnen)e.entwaffnetBis=s.t+1.5
  if(!e.hp||!e.shield&&['punch','chair','bar'].includes(id))disarm(s,e,emit,pose)
  else if(!result&&(entwaffnen||!e.shield&&e.zone==='arm'&&side>0&&amount>=15))disarm(s,e,emit,pose)
  if(e.hp>0&&gehfaehig(e)&&haende(e)===2&&e.hp<=42&&!e.shield&&!emptyHanded(e)&&e.kind!=='melee'&&id!=='fall'&&!s.practice){
   // Erst echte Deckung, sonst ein freier Schritt rückwärts. Der
   // Blick bleibt beim Angreifer, der Partner sichert den Rückzug.
   const escape=retreat(s,e,position)
   delete e.deckCheck
   e.cover=escape.goal
   if(e.cover){
    e.withdrawUntil=e.stun+(s.difficulty==='hard'?.89:1.16)
    e.flank=null;e.route=escape.route;e.think=e.route.length?e.withdrawUntil:0;e.seekAt=e.withdrawUntil+.18
    cover(s,e,emit);retreatSmoke(s,e,emit)
   }
  }
 }
 if(result&&e.hp){
  if(result.impulse>0){
   e.push=Math.max(e.push||0,result.impulse);e.fall=e.impactYaw;e.pushOwner=player?'player':null
   if(!e.vy)e.fallFrom=e.y
  }
  if(!gehfaehig(e)||haende(e)<2||options.druck>=35){
   cancelTactic(s,e);detach(s,e)
   reaktion(s,e,disarm,emit,pose,options.druck>=35&&!e.shield&&haende(e)===2)
  }
 }
 if(e.hp&&s.armory===5&&!graze&&gehfaehig(e)&&haende(e)===2){
  rally(s,e,emit,position)
  if(e.hp<=28)startAid(s,e,emit)
 }
 if(sanft&&!boss&&e.hp>0&&!e.shield&&amount>0){
  // Ein Treffer erneuert die Frist. Keine spätere Rücksetzung eines
  // Zustands, der in der Zwischenzeit durch Tod oder Aufgabe enden kann.
  e.stun=Math.max(e.stun,s.t+2)
  cancelTactic(s,e);detach(s,e);unterbrechen(e)
  e.walk=e.leadX=e.leadZ=0;e.visible=false;e.check=e.think=0
  if(e.state==='report')e.state='combat'
  e.shot=Math.max(e.shot,e.stun)
 }
 if(!(options.thermal&&options.environment)){if(!options.folge)s.stats.hits++;s.hit=s.t}
 const ko=!!(options.ko||peace)
 const neutral=ko
 const sever=!e.hp&&!ko?result?.sever||null:null
 const info={id,...(options.carrier?{carrier:options.carrier}:{}),...(options.folge?{folge:true}:{}),head:!!kopf,heavy,ko,boss,ruhig:!!options.ruhig,hand:options.hand,akimbo:!!options.akimbo,at:copy(at),dir:e.impactYaw,target:e.id,press:id==='press'&&!peace,
  bodyZone:zone,detail:result?.detail,kopf52:result?.kopf52,segment52:e.impact?.schnitt52?.[zone],headBreak:!!result?.headBreak,kopfStufe:result?.kopfStufe||0,load:options.load,generation:e.generation||0,
  explosive:!!options.explosive,thermal:!!options.thermal,brand:!!options.brand,
  abgefangen:sanft||material==='visor'||material==='shield'||material==='plate'&&!broken||options.contact?.zone==='shield',
  weight:e.impactWeight,zone:e.zone,side:e.direction,velocity:druckzone&&result?result.dir:options.velocity||vec(e.impactYaw),
  distance,lethal:!e.hp&&!ko,neutral,pellets,sever,visorBroken:wasProtected&&e.visor===0}
 // Ein zusätzlich betroffener Kopf bekommt einen eigenen Effektort.
 if(result?.headBreak&&zone!=='head')info.kopfOrt56=copy(pose.head)
 if(e.hp&&pose&&(info.explosive||info.thermal||info.brand||info.visorBroken))verlust51(s,e,pose,info,options.druck||0)
 blutbeginn(s,e,info,amount,pose)
 schreck(s,e,info,options,emit,active)
 trefferKlang(emit,e,options,info,raw,amount,material,broken)
 // Nur die Grafik und der Trefferton werden gebündelt. Die Simulation
 // wertet alle Strahlen in ihrer Reihenfolge bis zum tödlichen Treffer.
 if(options.group&&e.hp)options.group.set(e.id,info)
 else{options.group?.delete(e.id);if(!options.thermal||!e.hp)flushHit(emit,info)}
 if(e.hp)return
 brandtod(s,e,id,options,zone,at,emit)
 delete e.burn
 if(e.impact){
  unterbrechen(e);delete e.impact.drawUntil;delete e.impact.rollUntil
  delete e.impact.crawlUntil;delete e.impact.rollYaw;delete e.impact.crawlYaw
  if(['roll','crawl'].includes(e.impact.posture))e.impact.posture='ground'
 }
 if(s.sw){delete e.schlaf;delete e.wecken;delete e.klinke}
 e.dead=s.t;e.ko=info.ko;e.state=e.ko?'ko':'dead';e.wind=0;e.fall=info.dir
 e.visible=false;e.aim=null;e.reload=0;e.burstLeft=0
 if(s.armory===5&&!boss)e.fallStyle=e.ko?'grip':['roll','bundle','fall','chair','bar'].includes(id)?'slide':
   e.zone==='leg'?'knees':heavy||e.zone==='head'?'back':'side'
 e.sever=sever;e.push=id==='fall'?0:result?.impulse|| (heavy?4.8:1.5);e.fallFrom=Math.max(e.fallFrom??0,e.y);e.braced=false
 if(pose&&!boss)fallUebergabe(s,e,pose,{...info,...vorher51,pressure:options.druck||0,exposure:options.exposure})
 if(e.ko)s.stats.ko++
 else{
  s.stats.kills++
  if(player)creditKill(s,head&&direct)
 }
 if(head)s.stats.heads++
 emit({type:'kill',...info,fall:id==='fall',special:boss||head||id==='bow'||options.environment})
 if(boss&&!s.hof){
  s.flags.bossDead=true;s.flags.crushed=info.press;s.victoryAt=s.t
  for(const m of s.enemies)if(m.hp>0){m.state='flee';m.wind=0}
  emit({type:'say',key:'win'});s.checkpoint=6;emit({type:'save'})
 }
}
// Schnittintervall eines Abschnitts mit einem aufrechten Körper. Bei
// steilen Schüssen kann zuerst die Ober- oder Unterseite getroffen werden.
function cylinder(x,y,z,v,flat,r,lo,hi,limit){
 let near=0,far=limit
 if(Math.abs(v.y)<1e-9){
  if(y<lo||y>hi)return limit
 }else{
  const a=(lo-y)/v.y,b=(hi-y)/v.y
  near=Math.max(0,Math.min(a,b));far=Math.min(far,Math.max(a,b))
  if(near>far)return limit
 }
 const outside=x*x+z*z-r*r
 if(flat<1e-12)return outside<=0?near:limit
 const dot=x*v.x+z*v.z,disc=dot*dot-flat*outside
 if(disc<0)return limit
 const span=Math.sqrt(disc)
 near=Math.max(near,(-dot-span)/flat)
 return near<=Math.min(far,(-dot+span)/flat)?near:limit
}
// Bewegte Figuren werden im mitbewegten Koordinatensystem geschnitten.
// Die KI läuft nach fly. Der gerade beendete Schritt liefert für den
// nächsten Schnitt den Startpunkt der Wachen, auch zwischen Welttakten.
const paths=new WeakMap()
export function rememberGuards(s,state){
 for(let k=0;k<s.enemies.length;k++){
  const e=s.enemies[k],p=state.foes[k]??={}
  p.x=e.x;p.y=e.y;p.z=e.z;p.duck=e.duck||0;p.yaw=e.yaw;p.phase=e.phase;p.t=s.t;p.generation=e.generation||0
  // Der nächste Projektilschnitt braucht die Haltung am Segmentanfang.
  // Dieselben zwei Puffer wiederverwenden, ohne lebende Füsse zu teilen.
  const g=e.gang
  if(g){
   const alt=p.gang??={fuesse:[{},{}]},fuesse=alt.fuesse
   Object.assign(alt,g);alt.fuesse=fuesse
   for(let j=0;j<2;j++){
    const f=g.fuesse[j],q=fuesse[j]
    q.x=f.x;q.y=f.y;q.z=f.z;q.yaw=f.yaw;q.roll=f.roll;q.side=f.side
   }
  }else p.gang=undefined
 }
}
export function beginFlight(s){
 if(!s.projectiles.length){paths.delete(s);return}
 let state=paths.get(s)
 if(!state){
  state={foes:[]};paths.set(s,state)
  rememberGuards(s,state)
 }
 state.p=eyes(s.p);state.p.floor=s.p.y
 state.count=s.projectiles.length
 flightObstacles(s,state)
}
function relative(v,a,b,d){
 if(a===b||!d)return v
 return {x:v.x-(b.x-a.x)/d,y:v.y-(b.y-a.y)/d,z:v.z-(b.z-a.z)/d}
}
// Nur reale kinetische Schüsse ändern Glas. Die reine Visierprobe bleibt
// ohne Seiteneffekt. Der ganze Zeitschritt wird ab derselben Mündung noch
// einmal geschnitten. Zerbrochene Felder fehlen sofort im Strahlindex.
// So bleiben Zeitanteil bewegter Ziele, Restreichweite und sogar ein
// bündig hinter der Scheibe sitzender Rahmen auf derselben Flugbahn.
function durchtritt(s,hit,q,emit){
 if(!glasbruch(s,hit,emit))return false
 q.glasFaktor=Math.max(.01,(q.glasFaktor??1)*.88)
 return true
}
const nachGlas=(wert,q)=>q.glasFaktor?Math.max(1,Math.round(wert*q.glasFaktor)):wert
export function schussbahn(s,start,v,range,emit,q,previous){
 let hit=aimHit(s,start,v,range,previous)
 while(durchtritt(s,hit,q,emit))hit=aimHit(s,start,v,range,previous)
 return hit
}
export function aimHit(s,start,v,range,previous){
 const stop=wall(s,start,v,range,previous)
 let d=stop.d,victim=null,contact=null
 for(const e of s.enemies){
  if(!active(s,e))continue
  const at=previous?.foes[e.id]||e,ray=relative(v,at,e,range)
  if(e.shield){
   const normal=vec(e.yaw),dot=ray.x*normal.x+ray.z*normal.z,arm=e.kind==='boss'?.70:.613
   const plane=((at.x-start.x)*normal.x+(at.z-start.z)*normal.z+arm)/dot
   if(dot<-.28&&plane>=0&&plane<d){
    const q=add(start,ray,plane),offset=(q.x-at.x)*Math.cos(e.yaw)+(q.z-at.z)*Math.sin(e.yaw)
    if(Math.abs(offset)<arm+.09&&q.y-at.y>.27&&q.y-at.y<(e.kind==='boss'?2.14:1.89)){d=plane;victim=e;contact={zone:'shield',grade:1};continue}
   }
  }
  if(e.kind!=='boss'&&!s.duel&&wachbetrieb(s)){
   if(at!==e&&at.generation!==(e.generation||0))continue
   const hit=schnitt(e,s.t,start,ray,d,at===e?null:at)
   if(hit){victim=e;d=hit.d;contact=hit}
   continue
  }
  const x=start.x-at.x,y=start.y-at.y,z=start.z-at.z,duck=at.duck||0,flat=ray.x*ray.x+ray.z*ray.z
  const near=e.kind==='boss'?cylinder(x,y,z,ray,flat,.47,-.025,2.12,d):
   Math.min(cylinder(x,y,z,ray,flat,.36,-.025,1.5-duck,d),cylinder(x,y,z,ray,flat,.245,1.5-duck,1.92-duck,d))
  if(near<d){victim=e;d=near;contact=null}
 }
 return {at:add(start,v,d),d,victim,contact,body:victim?null:stop.body}
}
// Der Körperkontakt beendet die Angriffsvorbereitung. Er verteilt weder
// Trefferpunkte noch Beute und ist gegen ein vorgehaltenes Schild wirkungslos.
export function sprintContact(s,e,emit){
 if(!e||!active(s,e)||e.kind==='boss'||e.shield||e.bumpAt>s.t-1.2||
    Math.abs(s.p.y-e.y)>.87||dist(s.p,e)>1.27||!clear(s,eyes(s.p),eyes(e)))return false
 cancelTactic(s,e);detach(s,e);releasePair(s,e)
 e.bumpAt=s.t;e.stun=Math.max(e.stun,s.t+.51);e.wind=e.burstLeft=0;e.aim=null
 e.hit=s.t;e.impactWeight=.46;e.zone='torso';e.push=3.7;e.fall=e.impactYaw=face(s.p,e)
 e.fallFrom=e.y;e.pushOwner='player';e.route=[];e.think=0;e.walk=0
 e.state='inspect';e.goal=copy(s.p);e.evidence='impact';e.until=s.t+4;e.heardUntil=s.t+2.1
 sound(emit,'punch',copy(e));notice(s,e,10)
 return true
}
export function push(s,emit,force=1){
 const p=s.p
 sound(emit,'punch')
 const zug=s.w.nahzug,z=zug&&s.enemies[zug.id]
 const wurf=z&&zug.bis>=s.t&&(z.generation??0)===zug.generation&&!s.held&&
  Math.abs(angle(face(p,z)-p.yaw))<.48
 for(const e of wurf?[z,...s.enemies.filter(q=>q!==z)]:s.enemies)if(active(s,e)&&len(p,e)<2.65&&Math.abs(angle(face(p,e)-p.yaw))<1.02&&clear(s,eyes(p),eyes(e))){
  if(e.kind==='boss'&&e.hp<=115&&dist(e,point(spots.press))<4.6){
   injure(s,e,999,eyes(e),'press',emit,{owner:'player',environment:true});sound(emit,'press',e);return
  }
  const dir=face(p,e)
  injure(s,e,33*force,{...e,y:e.y+1},s.held==='chair'?'chair':'punch',emit,{owner:'player'})
  if(e.kind!=='boss'||!e.shield){e.fall=dir;e.pushOwner='player';e.push=6.12*force*(e.kind==='boss'?.42:1);e.fallFrom=e.y;e.route=[];e.think=0}
  e.stun=s.t+(e.kind==='boss'?.21:.6)
  if(wurf&&e===z&&e.hp>0){
   delete s.w.nahzug
   const w=zustand(s,e)
   if(w.posture==='stand'){
    unterbrechen(e);e.stun=s.t+.93;e.push=2.6
    w.posture='roll';w.rollYaw=dir;w.rollUntil=s.t+.85;w.space=lage(s,e);w.wurf=true
    cancelTactic(s,e);detach(s,e);releasePair(s,e);delete e.rearm
   }
  }
  if(s.held==='chair'&&--s.durability<=0){s.held=null;sound(emit,'wood',e)}
  break
 }
}
// Auch Panels haben eine reale Kontaktseite. Ein dort verbrauchtes Geschoss
// behält die Ladung und erreicht das nächste Hindernis nicht mehr.
function panelHit(s,start,v,d,a,emit,flight,group){
 if(a.id==='taser'||wirkungOhneSchaden(a.load))return false
 const at=hitPanel(s,start,v,d,emit)
 if(!at)return false
 const side=add(start,v,Math.max(0,Math.min(d,len(start,at))-.035))
 contactHit(s,{at,side,body:{mat:'metal'},panel:true},a,emit,false,v,group,flight)
 return true
}
// Die gespeicherte Energie bleibt für Oberflächen und alte Flugstände
// erhalten. Bei der Wache zählt die Variante des Schusses, auch im Fokus.
function körpertreffer(a){
 if(a.through||a.legacy4||a.altkorn||!['soft','fire','dragon','explosive'].includes(a.load))return a.damage
 const spec=loadedSpec(a.id,a.variant,a.load)
 const wert=a.id==='gyrojet'&&a.load==='explosive'?Math.round(spec.bodyDamage*a.damage/spec.damage):spec.bodyDamage
 return wert==null?a.damage:nachGlas(wert,a)
}
function contactHit(s,hit,a,emit,cosmetic=true,velocity,group,flight){
 const {at,victim:e}=hit
 if(hit.body?.kind==='installation142')anlagentreffer142(s,hit.body,a,emit,loeschen142)
 if(e&&e.antritt>flight?.born)return
 if(hit.body?.kind==='schaum142'||hit.body?.kind==='deckschirm')schaden142(s,hit,a,emit)
 if(s.schwer142&&hit.body?.bahn142&&treffer142(s,hit,a,emit))return
 if(a.id==='gotthard'&&a.origin)s.lichtbogen142={von:copy(a.origin),nach:copy(at),bis:s.t+.18}
 if(a.id==='saw'&&trennen138(s,hit,a,emit,impact))return
 if(a.id==='luchs'&&bolzentreffer(s,flight,hit,velocity,emit))return
 if(a.id==='harpoon'&&verbinde138(s,flight,hit,emit))return
 if(a.id==='sticky'&&!a.fern){
  const ort=hit.side??at
  if(!inMap(s,ort))return
  const f=s.haft120??=[]
  if(f.length>=6)return
  const ladung={...copy(ort),load:a.load??'normal',serial:a.serial??0}
  if(flight?.gruppe53)ladung.gruppe53=flight.gruppe53
  if(flight?.nah138)ladung.scharf138=s.t+.8
  const wagen=s.sw?.konvoi?.find(v=>v.id===hit.body?.fahrzeug)
  if(wagen&&Number.isFinite(wagen.y)){
   ladung.wagen=wagen.id
   ladung.delta={x:ort.x-wagen.x,y:ort.y-wagen.y,z:ort.z-wagen.z}
  }
  f.push(ladung)
  sound(emit,'latch',ort)
  return
 }
 if((a.id==='compound'||a.id==='luchs')&&a.load==='decoy'){
  const ort=hit.side??at
  notice(s,ort,21,false,'impact')
  sound(emit,'metal',ort)
  return
 }
 if(flight&&!e&&hit.body&&!hit.body.fahrzeug&&['compound','throwing','luchs'].includes(a.id)&&a.load==='normal'&&inMap(s,hit.side||at)){
  const f=s.bergung120??=[]
  if(f.length>=18)f.shift()
  f.push({...copy(hit.side||at),id:a.id,bis:s.t+45})
 }
 if(spezialKontakt(s,hit,a,emit)){
  notice(s,hit.side||at,a.load==='emp'?14:7,true)
  return
 }
 if(a.id==='harpoon'&&inMap(s,hit.side||at))harpunenFund(s,hit,a)
 if(a.id==='flare'){
  flash(s,a,hit,emit,active)
  notice(s,at,a.alt?7:14,true)
  return
 }
 if(a.id==='luchs'&&a.load==='soft'&&e&&!e.shield&&e.kind!=='boss'){
  // Die Verzögerung hängt an der Generation der Figur. Ein am Schiessstand
  // nachbesetzter Platz übernimmt nie den Treffer seines Vorgängers.
  if(!e.hp||e.ko||e.board||e.verschüttet)return
  const ziele=s.betaubt128??=[],index=s.enemies.indexOf(e),generation=e.generation??0
  if(index>=0&&!ziele.some(q=>q.index===index&&q.generation===generation))
   ziele.push({index,generation,bis:s.t+.68,serial:a.serial??0})
  s.hit=s.t
  sound(emit,'latch',at)
  return
 }
 if(a.id==='taser'){tase(s,e,at,flight?.origin||a.origin,emit,injure,(...args)=>verbindung53(...args,flight?.fach53||1));return}
 const src=hit.side||add(at,velocity||vec(a.yaw,a.pitch),-Math.min(.035,hit.d??0))
 if(flight?.garbe){
  group.kontakte.push({at,src,velocity,hit,index:a.index})
  return
 }
 if(a.id==='werfer'&&a.load==='fire'){
  notice(s,src,s.sw?100:23,false,'explosion')
  fireZone(s,a,src,emit)
  if(e)igniteTarget(s,e,a,src,emit,at)
  else if(hit.body?.brand)impact(s,hit,a,emit,false)
  return
 }
 if(a.load==='gas'||a.load==='flash'){
  notice(s,src,a.load==='gas'?12:s.sw?100:29,false,a.load==='gas'?'impact':'explosion')
  if(a.load==='gas')fireZone(s,a,src,emit)
  else flashRound(s,a,at,src,emit,active)
  return
 }
 if(a.id==='javelin'||a.id==='hornisse'||werfer120(a.id)||a.load==='explosive'||a.id==='gm94'||a.id==='piat'||a.id==='rocket'||a.id==='quad'||a.id==='gl'||a.id==='xm25'||a.id==='werfer'||a.id==='sechser'){
  explode(s,a,at,src,emit,e,velocity,flight,hit.body,hit.contact)
  return
 }
 const fire=a.load==='fire'||a.load==='dragon'
 if(fire&&!e&&(hit.body?.floor||['paper','wood','concrete'].includes(hit.body?.mat)))fireZone(s,a,src,emit)
 if(hit.panel||hit.body?.kind==='installation142')return
 if(a.id==='nail'||a.id==='bar')sound(emit,a.id+'Hit',at)
 if(!e){
  if(hit.body?.fahrzeug&&s.hof)wagenTreffer(s,hit.body.fahrzeug,a.damage,a.id,at,emit,a.load)
  if(hit.body?.fahrzeug&&s.sw)einschlagWagen(s,hit.body.fahrzeug,a.damage,emit,a.id,!!hit.body.station,{at,load:a.load})
  impact(s,hit,a,emit,cosmetic)
  // Eine nahe Scheibe oder ein harter Abprall bleibt selbst neben
  // einem leisen Lauf hörbar. Der Suchpunkt ist der Einschlag.
  if(a.silent&&ballistic(a.id)&&a.id!=='bow'&&a.id!=='luchs'&&a.id!=='nail')
   notice(s,at,hit.body.mat==='glass'?12:hit.body.mat==='metal'?5:2.6,true,hit.body.mat==='glass'?'glass':'impact')
  return
 }
 if(a.load==='soft'&&(e.ko||e.board||e.schlaf||e.schaltet||e.amKabel||e.verschüttet||s.flags.bossDead))return
 // Im Fokus trägt der Strahl die Energie für Oberflächen. Für die Weste
 // zählt bei Brandmunition der ungedämpfte Körperwert derselben Ladung.
 const through=a.through||flight?.through
 let initial=a.initial??flight?.initial??(flight?.flight===2?flight.damage:undefined)
 if(fire)initial=through||a.glasFaktor<1?
  körpertreffer({...a,through:false,glasFaktor:undefined,damage:initial??a.damage}):undefined
 injure(s,e,körpertreffer(a),at,a.id,emit,{serial:a.serial,still:a.load==='soft',salvo:flight?.flight===2?flight:null,
  owner:flight?flight.owner:'player',source:flight?.origin,distance:flight?len(flight.origin||s.p,at):undefined,
  direct:true,contact:hit.contact,load:a.load,carrier:a.carrier,through,initial,brand:fire,hand:a.hand,akimbo:a.akimbo,ruhig:a.ruhig,velocity,group,alt:a.alt,hard:a.load==='hard'||a.id==='rivet'&&a.alt})
 if(fire&&e.hp)igniteTarget(s,e,a,flight?.origin||a.origin||s.p,emit,at,hit.contact?.zone)
 if(a.id==='billard'&&a.load==='normal'&&e.hp&&!e.shield&&e.kind!=='boss'){
  e.fall=face(s.p,e);e.pushOwner='player';e.push=6.7;e.fallFrom=e.y;e.stun=Math.max(e.stun||0,s.t+.56)
 }
 if(a.load==='marker'&&e.hp&&!e.shield)e.markUntil=Math.max(e.markUntil||0,s.t+(a.id==='bow'||a.id==='luchs'?6:3))
 if((a.id==='harpoon'||a.id==='luchs'&&a.load==='heavy'||a.load==='slug'&&!regulaer(s,e))&&!e.shield){
  e.fall=face(flight?.origin||a.origin||s.p,e);e.pushOwner='player'
  const kraeftig=a.id==='harpoon'&&flight?.harpunenflug===2
  e.push=Math.max(e.push||0,e.kind==='boss'?1.1:kraeftig?6.6:4.35);e.fallFrom=e.y
 }
 if(!e.shield&&['bar','nail','rivet'].includes(a.id)){
  const force=a.id==='rivet'?(a.alt?10.6:3.7)*(a.load==='heavy'?1.45:1):a.id==='bar'?a.alt?6.3:3.9:a.alt?4.81:1.1
  e.fall=face(flight?.origin||s.p,e);e.pushOwner=flight?flight.owner:'player';e.push=force*(e.kind==='boss'?.34:1);e.fallFrom=e.y
  if(a.id==='nail'&&e.hp&&e.kind!=='boss'){
   e.pinUntil=s.t+(a.load==='impulse'?(a.alt?1.08:.72):a.alt?.74:.34);e.stun=Math.max(e.stun,e.pinUntil)
  }
 }
}
// Tatsächliche Weglänge im Material, einschliesslich schräger Einschläge.
// Nach einer Lage ist die Energie für einen zweiten Durchschuss verbraucht.
export function passageThrough(s,hit,v,a){
 const spule=a.id==='gotthard'&&(a.energie138??0)>=.42
 const b=hit.body,p=hit.at,bolt=a.id==='rivet',hard=a.load==='hard'||bolt&&a.alt
 if(a.id==='gotthard'&&!spule||!spule&&!['normal','hard',undefined].includes(a.load)&&!(a.id==='nitro'&&a.load==='heavy')||!b?.penetrable||s.armory!==5||b.gate||b.dynamic||b.floor||b.requires||!bolt&&!takesLoad(a.id)||
   !spule&&!hard&&!bolt&&!['rifle','fern','m82','lever','nitro'].includes(a.id))return
 const strong=a.id==='m82'||a.id==='nitro'
 const limit=spule?(({wood:1.42,paper:1.86,metal:.19}[b.mat]||0)*a.energie138*(hard?1.15:1)):b.mat==='wood'?(bolt&&hard?1.24:hard?.84:strong?.55:.29):b.mat==='paper'?(bolt&&hard?1.65:hard?1.12:strong?.93:.54):0
 if(!limit)return
 const edge=(k,lo,hi)=>Math.abs(v[k])<1e-8?Infinity:((v[k]<0?lo:hi)-p[k])/v[k]
 const x=edge('x',b.left,b.right),y=edge('y',b.low,b.high),z=edge('z',b.back,b.front)
 const d=Math.min(x,y,z),range=a.range-hit.d-d-.004
 if(!(d>.001&&d<=limit&&range>0))return
 const exit=add(p,v,d),normal={x:0,y:0,z:0},axis=x===d?'x':y===d?'y':'z'
 normal[axis]=Math.sign(v[axis])
 // Die blickdichte Marktplane schluckt weniger Energie als eine feste
 // Papierrolle. Ein Ausstieg löst die leichte Papierwirkung aus.
 const faktor=b.blache?.91-d/limit*.09:(hard?.83:.62)-d/limit*.25
 return {exit,normal,mark:!b.damageId,mat:b.mat,left:d+.004,range,damage:Math.max(1,Math.round(a.damage*faktor))}
}
function exitImpact(s,sheet,id,emit){
 const {exit,normal,mat}=sheet
 if(sheet.mark){
  if(s.marks.length>=32)s.marks.shift()
  s.marks.push({...exit,nx:normal.x,ny:normal.y,nz:normal.z,mat})
 }
 emit({type:'watch',action:'through',mat,id,pos:exit})
 emit({type:'impact',pos:exit,mat,force:7,normal,id,exit:true})
 sound(emit,mat==='wood'?'throughWood':'throughPaper',exit)
}
function perforate(s,hit,v,a,emit,group){
 const sheet=passageThrough(s,hit,v,a)
 if(!sheet)return
 exitImpact(s,sheet,a.id,emit)
 const rest={},out=schussbahn(s,add(sheet.exit,v,.004),v,sheet.range,emit,rest)
 emit({type:'trace',id:a.id,start:sheet.exit,end:out.at})
 if(out.victim||out.body)contactHit(s,out,{...a,initial:a.initial??a.damage,damage:nachGlas(sheet.damage,rest),through:true},emit,true,v,group)
}

// Kontaktwerfer lösen genau eine Wirkung aus. Die Sichtprüfung für
// Menschen erfolgt vor dem Glasbruch und vor dem Umkippen von Möbeln.
// Überlappende Mini-Explosionen teilen sich pro Opfer das Budget des Spielers.
// Nur der wirklich wirksame Flächenanteil wird gebucht, nie der direkte Treffer.
function wellenSchaden(e,t,n,max){
 const letzte=(e.wellen||[]).filter(q=>q[0]>t-1+1e-7)
 const grenze=3*letzte.reduce((wert,q)=>Math.max(wert,q[2]),max)
 n=Math.max(0,Math.min(n,grenze-letzte.reduce((sum,q)=>sum+q[1],0)))
 if(n)letzte.push([t,n,max])
 e.wellen=letzte
 return n
}
// Ein gemeinsames Budget pro Patrone. Erst alle Sichtproben des Taktes,
// danach Schäden und Glasbruch. Im Flug bleiben nur Bruchteile, bereits
// getroffene Objekte und die Bitmaske verbrauchter Kornnummern erhalten.
function kornTreffer(s,q,kontakte,emit){
 if(!kontakte.length)return
 const id=q.item,profil=sprengprofil({id,load:q.load}),k=q.garbe
 const {radius,fläche,impuls,laut,ball}=profil,{pellets:n,bodyDamage}=loadedSpec(id,q.variant,q.load)
 const p=s.p,ziele=new Map(),flanke=point=>Math.max(0,1-point/radius)
 function anteil(e,stelle,wert,direkt,exposure){
  if(!direkt&&wert<=0)return
  const id=e===p?-1:e.id,generation=e===p?0:e.generation??0
  let post=ziele.get(e)
  if(!post){
   let z=k.ziele.find(x=>x.id===id)
   if(!z||z.generation!==generation){
    if(z)k.ziele.splice(k.ziele.indexOf(z),1)
    k.ziele.push(z={id,generation,n:0,druck:0})
   }
   post={z,vorher:z.n,bisher:z.druck,stelle,kopf:0}
   ziele.set(e,post)
  }
  // Nur für den Ort der gemeinsamen Reaktion. Das Druckbudget bleibt
  // beim Patronenzähler, es gibt keinen zweiten Gliedmassenschaden.
  if(exposure){
   const feld=post.kornfeld56??={}
   for(const zone in exposure)feld[zone]=(feld[zone]||0)+exposure[zone]*fläche/n
   if(post.z.n===post.vorher&&wert>(post.sicht||0)){
    post.stelle=stelle;post.sicht=wert
   }
  }
  if(direkt){
   if(post.z.n===post.vorher)post.stelle=stelle
   post.z.n++
   // Bei gleichzeitigen Körper- und Kopftreffern den echten Kopfkontakt
   // für die gemeinsame Reaktion behalten, unabhängig von der Kornfolge.
   if((stelle.hit.contact?.zone??ort(e,stelle.at))==='head'){
    if(!post.kopf||stelle.hit.contact?.grade>post.stelle.hit.contact?.grade)post.stelle=stelle
    post.kopf++
   }
  }
  post.z.druck+=wert*fläche/n
 }
 for(const stelle of kontakte){
  const {at,src,hit,velocity,index}=stelle,b=hit.body
  const zuvor=k.kontakte.toString(2).split('1').length-1
  k.kontakte|=1<<index
  if(id!=='ksg'||!zuvor)emit({type:'boom',pos:copy(at),id,ball,radius,klasse:1,small:true,mat:b?.mat,
    normal:b?.w?normalAt(b,at):null,damageId:b?.damageId,mobil:!!b?.fahrzeug,
    serial:q.serial,index,velocity,load:q.load,hand:q.hand})
  // Maximal drei räumlich getrennte Anschläge, auch bei zeitversetztem Flug.
  if(zuvor===0||id!=='ksg'&&(zuvor===3||zuvor===6)){
   sound(emit,'korn',src,{folge:zuvor/3,mat:b?.mat})
   notice(s,src,s.sw?100:laut,false,'explosion')
  }
  for(const e of s.enemies){
   if(!active(s,e)||e.antritt>q.born||e!==hit.victim&&dist(e,src)>radius+1)continue
   // Bei 42 cm Radius kann eine Hand im Druckfeld sein, obwohl der
   // Rumpf bereits ausserhalb liegt. Jede sichtbare Zone zählt anteilig.
   const {anteilig,exposure}=exponiert(s,e,src,radius,1)
   anteil(e,stelle,anteilig,e===hit.victim,exposure)
  }
  const body={x:p.x,y:p.y+p.eye*.65,z:p.z},d=len(src,body)
  if(d<radius&&!(s.transit?.kind==='lift'&&(src.y<p.y-.02||src.y>p.y+3))&&clear(s,src,body,.001))
   anteil(p,stelle,.62*flanke(d),false)
 }
 for(const [e,{z,stelle,vorher,bisher,kopf,kornfeld56}] of ziele){
  const {src,at,hit,velocity}=stelle,direkt=z.n>vorher
  const druck=wellenSchaden(e,s.t,Math.round(z.druck)-Math.round(bisher),fläche)
  const summe=druck+(z.n-vorher)*bodyDamage
  if(!summe)continue
  if(e===p){hurt(s,druck,src,emit);continue}
  const still=s.t<(e.druckBis??0)
  if(!still)e.druckBis=s.t+.18
  const contact=direkt?hit.contact:null,wo=direkt?at:koerper(e,s.t).abdomen
  injure(s,e,summe,wo,id,emit,{
   owner:'player',environment:true,explosive:true,source:src,serial:q.serial,carrier:q.carrier,hand:q.hand,
   velocity:direkt?velocity:vec(face(src,e)),still,druck,impuls:impuls*(z.druck-bisher)/fläche,
   direct:direkt,contact,load:q.load,distance:len(q.origin,at),salvo:q,kornAnteil:(z.n-vorher)/n,kornfeld56,
   folge:vorher>0||Math.round(bisher)>0,kopfkontakt:kopf>0,kopfSchaden:kopf*bodyDamage
  })
 }
 for(const {src,hit} of kontakte){
  druckstoss(s,src,radius,impuls*9/n)
  if(s.hof&&hit.body?.fahrzeug)wagenTreffer(s,hit.body.fahrzeug,q.damage+fläche/n,id,hit.at,emit,q.load)
  if(s.sw){
   const wagen=hit.body?.fahrzeug
   if(wagen)einschlagWagen(s,wagen,q.damage+fläche/n,emit,id,!!hit.body.station,{at:hit.at,load:q.load})
   druckAufPanzer(s,src,radius,fläche/n,wagen,emit,id,q.load)
  }
  blastDamage(s,src,emit,radius,1,k.teile)
 }
}
// Ein vom Pult ausgelöster Flächentreffer bleibt auf freigegebene Figuren
// begrenzt. Die Fahrzeugwertung läuft ausschliesslich über talAbfangen.
export function personenTreffer(s,hit,velocity,origin,erlaubt,emit){
 const src=add(hit.at,velocity,-Math.min(.035,hit.d))
 explode(s,{id:'rocket',origin},hit.at,src,emit,hit.victim,velocity,null,hit.body,hit.contact,erlaubt)
}
function explode(s,a,at,source,emit,direct,velocity,flug,fläche,contact,erlaubt){
 const small=a.load==='explosive',kugel=small&&!['bow','luchs'].includes(a.id),profil=sprengprofil(a)
 const pos=copy(at),src=copy(source),{radius:reach,fläche:power,impuls,ball,laut}=profil
 const klasse=a.id==='gm94'?2:!small?3:reach<1?1:2
 const effect=d=>Math.max(0,1-d/reach)
 sound(emit,'explode',pos,{klasse,ball});notice(s,src,s.sw?Math.min(220,100+reach*14):laut,false,'explosion')
 if(s.sw)for(const b of installation142(karte(s.op))){
  if(len(b,src)<reach&&clear(s,src,b,.23))anlagentreffer142(s,b,{damage:power},emit,loeschen142)
 }
 if(s.sw)for(const b of trennwaende142(karte(s.op))){
  if(len(b,src)<reach&&clear(s,src,b,.22))bruch142(s,b,b,{staerke:3},emit)
 }
 if(s.schwer142)druckBahn142(s,src,reach,power,emit,fläche)
 druckstoss(s,src,reach,impuls*9)
 emit({type:'boom',pos,id:a.id,ball,klasse,small,mat:fläche?.mat,normal:fläche?.w?normalAt(fläche,at):null,serial:a.serial,load:a.load,tube:a.tube,hand:a.hand})
 for(const e of s.enemies){
  if(!active(s,e))continue
  if(erlaubt&&!erlaubt(s,e)||e.antritt>flug?.born||e!==direct&&dist(e,src)>reach+1)continue
  const {body,visible,exposure}=exponiert(s,e,src,reach,power),d=len(src,body),kontakt=e===direct
  if(!visible&&!kontakt)continue
  let druck=visible?Math.round(power*effect(d)*visible):0
  if(kugel&&druck)druck=wellenSchaden(e,s.t,druck,power)
  const anteil=small&&kontakt?körpertreffer(a):0
  const summe=erlaubt&&kontakt&&!e.shield?Math.max(druck,power):druck+anteil
  const kopfkontakt=kontakt&&(contact?.zone??ort(e,at))==='head'
  if(!summe)continue
  const still=s.t<(e.druckBis??0)
  if(!still)e.druckBis=s.t+.18
  injure(s,e,summe,kontakt?at:body,a.id,emit,
   {owner:a.id==='wrack'?'environment':'player',environment:true,explosive:true,source:src,
    serial:a.serial,carrier:a.carrier,hand:a.hand,tube:a.tube,velocity:kontakt?velocity:vec(face(src,e)),still,druck,impuls:impuls*effect(d)*visible,
    direct:kontakt,contact:kontakt?contact:null,load:a.load,exposure,distance:flug?.origin?len(flug.origin,at):len(a.origin||s.p,at),
    salvo:flug?.flight===2?flug:null,kopfkontakt,kopfSchaden:kopfkontakt&&!a.altkorn&&!a.legacy4?anteil:0})
 }
 if(erlaubt)return
 const p=s.p,screened=s.transit?.kind==='lift'&&(src.y<p.y-.02||src.y>p.y+3)
 const body={x:p.x,y:p.y+p.eye*.65,z:p.z},d=len(src,body)
 if(!screened&&d<reach&&clear(s,src,body,.001)){
  const n=Math.round(power*.62*effect(d)),wirkung=kugel?wellenSchaden(p,s.t,n,power):n
  if(wirkung)hurt(s,wirkung,src,emit)
 }
 if(s.hof&&fläche?.fahrzeug)wagenTreffer(s,fläche.fahrzeug,power+(small?a.damage:0),a.id,at,emit,a.load)
 if(s.sw){
  const wagen=fläche?.fahrzeug
  if(wagen)einschlagWagen(s,wagen,power+(small?a.damage:0),emit,a.id,!!fläche.station,{at,load:a.load})
  druckAufPanzer(s,src,reach,power,wagen,emit,a.id,a.load)
 }
 // Am PIAT-Trefferpunkt bricht die direkt getroffene Deckung
 // zusätzlich zur Druckwelle um eine weitere Stufe ein.
 if(a.id==='piat'&&fläche?.damageId&&!fläche.requires&&!fläche.gate)
  impact(s,{at,body:fläche},{id:'grenade',staerke:3,src},emit,false)
 blastDamage(s,src,emit,reach,klasse)
}
function flightContact(s,q,v,remaining,previous){
 const hit=aimHit(s,q,v,remaining,previous)
 if(q.item!=='taser')return hit
 // Auch am Türrahmen müssen beide Kontakte frei sein. Die beiden
 // Drähte enden zusammen, sobald ein Stift vor dem Körper hängenbleibt.
 const side=vec(Math.atan2(v.x,-v.z)+Math.PI/2)
 const gap=.014+.039*clamp(len(q,q.origin)/5)
 for(const k of [-1,1]){
  const edge=add(q,side,k*gap),stop=wall(s,edge,v,hit.d,previous)
  if(stop.body)return stop
 }
 if(!clear(s,q.origin,q,0))return {at:copy(q),d:0,body:{mat:'metal'}}
 return hit
}
function flyBolt(s,q,dt,emit,previous){
 if(q.item==='javelin'||q.item==='intervention')kurs136(s,q,dt,emit)
 if(q.item==='quad')lenken(s,q,dt)
 q.age=(q.age??Math.max(0,s.t-q.born-dt))+dt
 // Im Material bleibt ein Teil des Weges gebunden. Bei 120 Hz kann
 // ein Bolzen mehrere Schritte brauchen, bis er auf der Rückseite austritt.
 const zeitgrenze=q.item==='mortar'?wurfdauer:4
 const gravity=profilImFlug(q).gravity,vy=q.vy-gravity*dt*.5
 const schub=q.item==='gyrojet'
 const vx=q.item==='intervention'?q.vx-q.wind136*dt*.5:q.vx
 const speed=Math.hypot(vx,vy,q.vz)||1,v=schub?q.direction:{x:vx/speed,y:vy/speed,z:q.vz/speed}
 if(schub){
  const tempo=gyroTempo(q.age)
  q.vx=v.x*tempo;q.vy=v.y*tempo;q.vz=v.z*tempo
 }
 q.vy-=gravity*dt
 q.range??=76
 // Am programmierten Weg endet das aktuelle Suchsegment. Ein Kontakt
 // im Segment hat stets Vorrang, auch wenn ein Bild beide Marken kreuzt.
 const rest=q.zuendweg==null?Infinity:q.zuendweg-(arsenal63.xm25.gun.range-q.range)
 let remaining=Math.min(q.range,schub?gyroWeg(q.age)-gyroWeg(q.age-dt):speed*dt,rest)
 for(let i=0;i<6&&remaining>.000001;i++){
  if(q.sheet){
   const sheet=q.sheet,d=Math.min(remaining,sheet.left)
   Object.assign(q,add(q,v,d));sheet.left-=d;remaining-=d;q.range-=d
   if(sheet.left>.000001)break
   Object.assign(q,add(sheet.exit,v,.004));exitImpact(s,sheet,q.item,emit)
   q.initial??=q.damage;q.damage=sheet.damage;q.through=true;delete q.sheet
   continue
  }
  const zielDistanz=q.item==='javelin'?len(q,q.ende136):Infinity
  const hit=flightContact(s,q,v,Math.min(remaining,zielDistanz),previous),b=hit.body
  const a={id:q.item,carrier:q.carrier,tube:q.tube,damage:q.damage,alt:q.alt,hand:q.hand,range:q.range,load:q.load,variant:q.variant,serial:q.serial}
  if(q.item==='compound'&&a.load==='normal')a.damage=Math.max(1,Math.round(a.damage*(.37+.63*q.zug)))
  if(schub)a.damage=Math.max(1,Math.round(a.damage*gyroFaktor(len(q.origin,hit.at))))
  if(panelHit(s,q,v,hit.d,a,emit,q))return false
  vorbeiflug53(s,q,v,hit,a,active)
  if(!hit.victim)nachstoss(s,q,v,hit.d,a,emit,q.born)
  Object.assign(q,hit.at);q.range-=hit.d;remaining-=hit.d
  if(!hit.victim&&!b){
   const amEnde=(q.item==='tvrocket'||q.item==='mortar')&&(q.range<=.000001||q.age>=zeitgrenze)&&inMap(s,q)
   if(q.item==='javelin'&&(len(q,q.ende136)<.09||q.range<.001)||q.item==='billard'&&q.range<.001&&q.load!=='normal'||amEnde||q.zuendweg!=null&&arsenal63.xm25.gun.range-q.range>=q.zuendweg-1e-7){
    contactHit(s,hit,a,emit,true,v,null,q)
    return false
   }
   break
  }
  // Vom letzten freien Punkt aus die Sicht prüfen. Eine geschlossene
  // Trennwand oder Glasscheibe schirmt bei diesem Kontakt noch ab.
  if(q.item==='billard'&&b&&abprall136(q,hit,v,normalAt(b,hit.at))){
   emit({type:'impact',mat:b.mat,pos:hit.at,force:5})
   emit({type:'mechanic',id:'billard',action:'prall',time:s.t,hand:'R'})
   return q.range>.001&&inMap(s,q)
  }
  if(q.item==='intervention')s.w.einschlag136={...copy(hit.at),bis:s.t+2.25}
  hit.side=add(hit.at,v,-Math.min(.035,hit.d))
  contactHit(s,hit,a,emit,true,v,null,q)
  if(hit.victim||q.load&&q.load!=='normal'||!['bow','nail','rivet'].includes(q.item))return false
  // Erst die wirkliche Zerstörung entfernt die Scheibe. Der Restweg
  // desselben Segments schliesst unmittelbar hinter dem Kontakt an.
  if(b.mat==='glass'&&b.damageId&&s.damage[b.damageId]?.level&&(!q.glass||b.kind==='sglass')){
   q.glass=true;q.damage=Math.max(1,Math.round(q.damage*.84));continue
  }
  if(q.through||q.item!=='rivet')return false
  const sheet=passageThrough(s,hit,v,a)
  if(!sheet)return false
  q.sheet=sheet
 }
 // Ein Bolzen jenseits der äusseren Kartenhülle kann nichts mehr
 // erreichen und darf einen gleichzeitig ausgelösten Spielstand nicht sperren.
 return q.range>.000001&&q.age<zeitgrenze&&inMap(s,q)
}
// Eine schmale Wandkante oder eine Scheibe kann nur einen der beiden
// Läufe treffen. Die Dämpfung durch Glas bleibt bei dessen eigener Garbe.
function freierLauf(s,start,a,kinetisch,streuladung,emit){
 const origin=a.origin
 let muendung=1
 if(!clear(s,start,origin,0)){
  const d=len(start,origin),dir={x:(origin.x-start.x)/d,y:(origin.y-start.y)/d,z:(origin.z-start.z)/d}
  let q=wall(s,start,dir,d)
  if(kinetisch){
   const r={}
   while(durchtritt(s,q,r,emit))q=wall(s,start,dir,d)
   muendung=r.glasFaktor??1
  }
  if(q.body&&a.id!=='flamer'&&a.id!=='flamme'){
   q.side=add(q.at,dir,-Math.min(.035,q.d))
   if(streuladung){
    const f=salve(s,a,richtungen(a)),gruppe=new Map()
    gruppe.kontakte=[]
    for(const r of f.rays)contactHit(s,q,{...a,index:r.index},emit,true,dir,gruppe,f)
    kornTreffer(s,f,gruppe.kontakte,emit)
    salvoKlang(emit,f)
   }else contactHit(s,q,a,emit,true,dir)
  }
  if(q.body||!kinetisch)return 0
 }
 return muendung
}
export {shotNoise}
export function shot(s,a,emit){
 const p=s.p,start=a.winkel?a.origin:eyes(p),origin=a.origin
 const streuladung=schrot(a.id)&&a.load==='explosive'
 emit(a);s.stats.shots++
 if(s.practice&&s.papier)return
 const mask=noiseAt(s,p),noise=shotNoise(a)
 notice(s,p,noise.mechanism*(1-.81*mask),true,'mechanism',-1)
 // Mündung für die Ausbreitung, begehbarer Boden für den anschliessenden Anmarsch.
 if(noise.report){
  const leise=!modul(a.id)&&!!(a.silencer||a.variant==='kurier'||a.silent)
  if(s.sw)notice(s,origin,schussweite(a.id,leise)*knallFaktor(a),leise,'shot',-1)
  else notice(s,p,noise.report*(1-.72*mask),noise.report<9)
 }
 // Bei Mischladung bleibt der hellere der zeitgleichen Blitze sichtbar.
 if(noise.flash&&!(a.serialPair!=null&&a.lauf===1&&s.muzzleFlash?.radius>noise.flash))
  s.muzzleFlash={...copy(origin),until:s.t+.109,radius:noise.flash}
 if(s.sw?.n===13&&a.id==='m82'){
  const ziel=aimHit(s,start,vec(a.yaw,a.pitch),a.range)
  if(!clear(s,start,origin,0)||ziel.d>8&&!clear(s,origin,ziel.at,.06))
   emit({type:'hint',text:'Mündung verdeckt · näher ans Fenster',duration:1.45})
 }
 if(a.id==='gotthard'&&a.magnet53){
  if(clear(s,start,origin,0))impuls53(s,a,emit,aimHit,disarm)
  else emit({type:'hint',text:'Mündung verdeckt',duration:.88})
  return
 }
 const kinetisch=(s.sw||s.platten55)&&a.id!=='saw'&&instant.has(a.id)&&a.load!=='explosive'
 const muendung=freierLauf(s,start,a,kinetisch,streuladung,emit)
 const links=a.zweiterUrsprung
 const zweite=links?freierLauf(s,start,{...a,origin:links},kinetisch,false,emit):muendung
 if(!muendung&&!zweite)return
 if(a.id==='gletscher'){schaum142(s,a,emit,aimHit);return}
 if(a.id==='alpenblick'){start142(s,a,emit);return}
 if(a.id==='gaemse')return
 if(a.id==='murmeltier'){startBoden138(s,a,emit);return}
 if(a.id==='hornisse'){startDrohne(s,a,emit);return}
 if(a.id==='flamer'||a.id==='flamme'){flameWave(s,a);return}
 const directions=richtungen(a)
 const reihe=a.id==='tkb059'?{x:Math.cos(a.yaw),z:Math.sin(a.yaw)}:null
 if(streuladung||focusTick(s)&&a.id!=='saw'&&instant.has(a.id)){
  // Genau eine Peilung von der tatsächlichen Mündung. Ziel und Hindernis
  // können sich im Flug bewegen, die gespeicherte Richtung bleibt gleich.
  const vektoren=directions.map((dir,i)=>{
   const von=laufStart(origin,reihe,i,links,a.pellets)
   const end=aimHit(s,a.laufblick?von:start,dir,a.range).at,d=len(von,end)
   return d<.00001?dir:{x:(end.x-von.x)/d,y:(end.y-von.y)/d,z:(end.z-von.z)/d}
  })
  // Garben nutzen bei Normalzeit und Fokus exakt dieselbe Abtastung ab der
  // Mündung. Nur die Länge des tatsächlich bearbeiteten Zeitschritts wechselt.
  if(focusTick(s)){
   const salve=launchSalvo(s,a,vektoren)
   if(salve&&(muendung<1||zweite<1))salve.rays=salve.rays.filter(r=>{
    const faktor=r.index<a.pellets/2?muendung:zweite
    if(faktor&&faktor<1)r.glasFaktor=faktor
    return faktor>0
   })
  }
  else flySalvo(s,salve(s,a,vektoren),a.range/bulletSpeed,null,emit)
  return
 }
 const group=a.pellets>1?new Map():null
 for(const [i,dir] of directions.entries()){
  const origin=laufStart(a.origin,reihe,i,links,a.pellets)
  const faktor=origin===links?zweite:muendung
  if(!faktor)continue
  const lauf=a.id==='double'?(origin===links?1:a.lauf):(a.lauf??i)
  const basis=a.laufblick?origin:start
  let hit=aimHit(s,basis,dir,a.range),target=hit.at
  if(flightItem(a.id)){
   if(a.id==='mortar')target=add(origin,vec(a.yaw,a.pitch),a.range)
   if(!launchBolt(s,a,origin,a.id==='quad'&&a.target&&s.w.lockOn?.p||target)&&(hit.body||hit.victim))contactHit(s,hit,a,emit,true,dir)
   continue
  }
  if(!clear(s,origin,target,.05)){const delta=len(origin,target),q=wall(s,origin,{x:(target.x-origin.x)/delta,y:(target.y-origin.y)/delta,z:(target.z-origin.z)/delta},delta)
   if(q.body){
    contactHit(s,q,a,emit,i<4,dir,group)
    if(q.body.penetrable)perforate(s,q,{x:(target.x-origin.x)/delta,y:(target.y-origin.y)/delta,z:(target.z-origin.z)/delta},a,emit,group)
    continue
   }}
  const korn={glasFaktor:faktor}
  if(kinetisch&&hit.body?.damageId&&hit.body.kind==='sglass'){
   hit=schussbahn(s,basis,dir,a.range,emit,korn)
   target=hit.at
  }
  deckungsfeuer136(s,basis,dir,hit,position,a.id,a.serial)
  const ladung=korn.glasFaktor<1?{...a,initial:a.initial??a.damage,glasFaktor:korn.glasFaktor,damage:nachGlas(a.damage,korn)}:a
  if(panelHit(s,basis,dir,hit.d,ladung,emit))continue
  vorbeiflug53(s,basis,dir,hit,ladung,active)
  if(!hit.victim)nachstoss(s,basis,dir,hit.d,ladung,emit)
  if(a.id==='gotthard'||a.load==='dragon'||a.load==='tracer')emit({type:'trace',id:a.id,hand:a.hand,carrier:a.carrier,start:origin,end:target,load:a.load,lauf,fromChamber:a.fromChamber,alt:a.alt})
  if(hit.victim||hit.body){
   if((!i||reihe||links&&i===a.pellets/2)&&a.id!=='bar'&&a.id!=='saw'&&a.id!=='gotthard'&&hit.victim&&a.load!=='dragon'&&a.load!=='tracer')emit({type:'trace',id:a.id,hand:a.hand,carrier:a.carrier,start:origin,end:target,lauf,fromChamber:a.fromChamber,alt:a.alt,...(a.load&&a.load!=='normal'?{load:a.load}:{})})
   contactHit(s,hit,ladung,emit,i<4,dir,group)
   if(hit.body?.penetrable)perforate(s,hit,dir,ladung,emit,group)
  }
 }
 if(group)for(const info of group.values())flushHit(emit,info)
 if(group)salvoKlang(emit,group)
}
export function toss(s,item,high,emit){
 const p=s.p,v=vec(p.yaw,p.pitch+(high?.39:.14)),speed=high?15:7
 const eye=eyes(p),hand=add(add(eye,vec(p.yaw,p.pitch),.52),vec(p.yaw+Math.PI/2),.035)
 hand.y-=.055
 const from=clear(s,eye,hand,0)?hand:eye
 s.projectiles.push({...from,vx:v.x*speed,vy:v.y*speed+1,vz:v.z*speed,born:s.t,bounces:0,item,owner:'player'})
 sound(emit,'throw')
}
// Beim Vorbeiflug zählt der tatsächlich passierte Punkt. Befindet sich die
// Mündung hinter einem Hindernis, bleibt selbst ein späterer Nahschuss stumm.
function passing(s,q,r,v,eye,limit,emit){
 if(q.passed||r.index||s.armory!==5)return
 const t=(eye.x-r.x)*v.x+(eye.y-r.y)*v.y+(eye.z-r.z)*v.z
 if(t<0||t>limit)return
 q.passed=true
 const at=add(r,v,t),miss=len(eye,at)
 if(miss>=2.2)return
 const side=(at.x-eye.x)*Math.cos(s.p.yaw)+(at.z-eye.z)*Math.sin(s.p.yaw)<0?-1:1
 sound(emit,'whiz',at,{id:q.item,miss,side})
}
function incoming(s,q,r,span,previous,emit){
 const v=r.direction,stop=wall(s,r,v,span+1e-8,previous)
 const eye=eyes(s.p),p=previous?.p||eye,ray=relative(v,p,eye,span)
 const plate=guardPlane(s,r,ray,stop.d,p)
 if(plate!=null){
  shieldImpact(s,add(r,v,plate),emit)
  return 'stop'
 }
 const x=r.x-p.x,y=r.y-p.y,z=r.z-p.z,flat=ray.x**2+ray.z**2
 const low=(p.floor??s.p.y)-p.y
 const d=Math.min(cylinder(x,y,z,ray,flat,q.boss?.48:.34,low,-.14,stop.d),
   cylinder(x,y,z,ray,flat,q.boss?.48:.245,-.14,.24,stop.d))
 if(d<stop.d)return 'hit'
 if(durchtritt(s,stop,r,emit))return incoming(s,q,r,span,previous,emit)
 passing(s,q,r,v,eye,stop.d,emit)
 if(stop.body){
  if(stop.body.kind==='installation142')anlagentreffer142(s,stop.body,q,emit,loeschen142)
  else impact(s,stop,{id:q.item},emit,r.index<2)
  return 'stop'
 }
 Object.assign(r,add(r,v,span))
 return inMap(s,r)?'continue':'stop'
}
function outgoing(s,q,r,span,previous,group,emit){
 const v=r.direction
 let left=span
 for(let n=0;left>1e-7&&n<3;n++){
  if(r.sheet){
   const sheet=r.sheet,d=Math.min(left,sheet.left)
   Object.assign(r,add(r,v,d));left-=d;sheet.left-=d
   if(sheet.left>1e-7)break
   exitImpact(s,sheet,q.item,emit);r.damage=sheet.damage;r.through=true;delete r.sheet;delete r.glasFaktor
   continue
  }
  const hit=q.load==='explosive'?aimHit(s,r,v,left+1e-8,previous):schussbahn(s,r,v,left+1e-8,emit,r,previous)
  deckungsfeuer136(s,r,v,hit,position,q.item,q.serial)
  const a={id:q.item,energie138:q.energie138,carrier:q.carrier,index:r.index,through:r.through,altkorn:q.altkorn,legacy4:q.legacy4,glasFaktor:r.glasFaktor,damage:nachGlas(r.damage,r),hand:q.hand,alt:q.alt,load:q.load,silent:q.silent,serial:q.serial,variant:q.variant,
   ruhig:q.ruhig,akimbo:q.setup.akimbo,range:q.range-q.age*bulletSpeed+left}
  if(panelHit(s,r,v,hit.d,a,emit,q,group))return false
  vorbeiflug53(s,r,v,hit,a,active)
  if(!hit.victim)nachstoss(s,r,v,hit.d,a,emit,q.born)
  if(!hit.victim&&!hit.body){Object.assign(r,add(r,v,left));break}
  contactHit(s,hit,a,emit,r.index<4,v,group,q)
  if(hit.victim||r.through||!hit.body.penetrable)return false
  const sheet=passageThrough(s,hit,v,a)
  if(!sheet)return false
  if(q.item==='gotthard')s.lichtbogen142={von:copy(q.origin),nach:copy(hit.at),bis:s.t+.23}
  durchblick142(s,q,hit.at,v,sheet)
  Object.assign(r,hit.at);r.sheet=sheet;left-=hit.d
 }
 return inMap(s,r)
}
function flySalvo(s,q,dt,previous,emit){
 const length=Math.min(q.range-q.age*bulletSpeed,dt*bulletSpeed)
 if(!(length>0))return false
 q.age+=length/bulletSpeed
 const hostile=q.owner==='guard'
 let strikes=0
 const group=!hostile&&(q.garbe||q.rays.length>1)?new Map():null
 if(q.garbe)group.kontakte=[]
 q.rays=q.rays.filter(r=>{
  if(!hostile)return outgoing(s,q,r,length,previous,group,emit)
  const result=incoming(s,q,r,length,previous,emit)
  if(result==='hit')strikes+=nachGlas(q.damage,r)
  return result==='continue'
 })
 if(q.garbe)kornTreffer(s,q,group.kontakte,emit)
 if(strikes)hurt(s,strikes,{...q.origin,kind:'round',shooter:q.shooter},emit)
 if(group)for(const info of group.values())flushHit(emit,info)
 if(!hostile)salvoKlang(emit,q)
 return !!q.rays.length&&q.age*bulletSpeed<q.range-1e-7
}
const warnedAfterLoad=new WeakSet()
function spezialSchritt(s,emit){
 kabelSchritt53(s,emit,injure)
 const w=s.w,g=w.slots[w.slot]
 if(w.hieb120!=null){
  const alter=s.t-w.hieb120
  if(!g||!schnitt120(g.id)||w.outgoing||s.p.hp<=0)delete w.hieb120
  else if(alter>=.44)delete w.hieb120
  else if(alter>=.14&&w.kontakt120!==w.hieb120){
   w.kontakt120=w.hieb120
   const v=vec(s.p.yaw,s.p.pitch),origin=eyes(s.p),hit=aimHit(s,origin,v,1.94)
   if(hit.victim||hit.body)contactHit(s,hit,{id:g.id,origin,damage:74,range:1.94,load:'normal',hand:'R',silent:true},emit,true,v)
  }
 }
 if(s.betaubt128?.length)s.betaubt128=s.betaubt128.filter(q=>{
  const e=s.enemies[q.index]
  if(!e||e.hp<=0||e.ko||e.board||e.verschüttet||(e.generation??0)!==q.generation)return false
  if(s.t<q.bis)return true
  if(active(s,e))injure(s,e,1,add(e,{x:0,y:.85,z:0}),'luchs',emit,
    {owner:'player',serial:q.serial,load:'soft',still:true,ko:true,hand:'R'})
  return false
 })
 if(s.bergung120?.length)s.bergung120=s.bergung120.filter(q=>{
  if(q.bis<=s.t)return false
  const fach=w.slots.find(b=>b?.id===q.id)
  if(!fach||fach.reserve>=bergLimit(q.id)||w.reload||w.install||len(eyes(s.p),q)>2.14||!clear(s,eyes(s.p),q,.04))return true
  bergen(fach,'normal',1)
  emit({type:'hint',text:q.id==='compound'?'Pfeil geborgen':q.id==='luchs'?'Bolzen geborgen':'Wurfmesser geborgen',duration:.85})
  return false
 })
 const ausloesen=w.zuenden120&&g?.id==='sticky'
 delete w.zuenden120
 if(s.haft120?.length){
  const paar=ausloeser142(s)
  const alt=s.haft120,wahl=alt[(w.wahl138||0)-1]
  s.haft120=alt.filter(q=>{
   const wagen=q.wagen&&s.sw?.konvoi?.find(v=>v.id===q.wagen)
   if(wagen){
    const p=add(wagen,q.delta)
    if(inMap(s,p))Object.assign(q,copy(p))
   }
   const nah=q.scharf138<=s.t&&s.enemies.some(e=>active(s,e)&&!e.board&&!e.resigned&&len(q,e)<2.75&&clear(s,q,{x:e.x,y:e.y+.94,z:e.z},.05,false,q.wagen))
   if(!(q.zuendzeit53<=s.t)&&!(paar&&(paar.a===q.serial||paar.b===q.serial))&&!nah&&(!ausloesen||wahl&&q!==wahl))return true
   const at=copy(q),body=wagen?{fahrzeug:wagen.id}:null
   contactHit(s,{at,side:at,body},{id:'sticky',origin:at,fern:true,damage:116,serial:q.serial,load:q.load,hand:'R'},emit,true,{x:0,y:1,z:0})
   return false
  })
  if(paar||s.laserpaar142&&s.haft120.length!==alt.length)delete s.laserpaar142
  if(w.wahl138>0&&s.haft120.length!==alt.length)w.wahl138=0
 }
}
export function fly(s,dt,emit,own=dt){
 if(s.w?.slots){
  spezialSchritt(s,emit)
  if(s.schwer142)tickSchwer142(s,dt,emit)
  if(s.installation142&&dt>0)wasserlauf142(s,loeschen142)
  feldschritt142(s,dt,emit,{aimHit,contactHit,injure,notice})
  schritt138(s,dt,emit)
  kampf136(s,dt,emit,{injure,breakShield,active,aimHit})
  if(s.boden138)fahrt138(s,own,emit,{aimHit,contactHit,injure,inMap,hurt,notice})
  if(s.drohne136)flugDrohne(s,own,emit,aimHit,contactHit,inMap)
 }
 if(!(own>0||dt>0))return
 if(dt>0)folgebrand(s,emit,(pos,src)=>explode(s,{id:'wrack',damage:74},pos,src,emit))
 // zeitanteile liefert Martins Flugschritt bereits fertig skaliert.
 const frame=paths.get(s),enemy=own*(focusTick(s)?FOKUS.enemy/FOKUS.flight:1)
 s.projectiles=s.projectiles.filter((q,index)=>{
  const previous=frame&&index<frame.count?frame:null
  if(q.flight===2)return flySalvo(s,q,q.owner==='guard'?enemy:own,previous,emit)
  if(flightItem(q.item))return flyBolt(s,q,own,emit,previous)
  if(!dt)return true
  const age=s.t-q.born,guard=q.item==='guardGrenade',bomb=q.item==='grenade'||guard
  if(age<=0)return true
  wurfwind142(s,q,dt)
  q.vy-=15*dt
  const speed=Math.hypot(q.vx,q.vy,q.vz),v={x:q.vx/(speed||1),y:q.vy/(speed||1),z:q.vz/(speed||1)}
  const hit=guard?wall(s,q,v,speed*dt):aimHit(s,q,v,speed*dt),at=hit.at
  if(hit.body||hit.victim||at.y<=floorAt(at.x,at.z,q.y,s)+.06){
   if(!bomb){
    if(hit.victim)injure(s,hit.victim,21,at,q.item,emit,{owner:q.owner,velocity:v})
    else if(hit.body?.damageId)impact(s,hit,{id:q.item},emit,false)
    sound(emit,q.item==='ashtray'?'metal':'glass',at);notice(s,at,15,true)
    emit({type:'impact',pos:at,mat:'glass',force:11});return false
   }
   if(guard&&(!hit.body||hit.body.floor||hit.body.high<=q.y+.1)){
    if(!q.bounces)sound(emit,'bounce',q)
    q.vx=q.vz=q.vy=0;q.bounces=2
   }else{
    if(q.bounces<2){sound(emit,'bounce',q);q.bounces++}
    if(hit.body&&hit.body.high>q.y+.1||hit.victim){q.vx*=-.32;q.vz*=-.32}
    else{q.vy=q.bounces>=2?0:Math.abs(q.vy)*.43;q.vx*=.62;q.vz*=.62}
   }
  }else Object.assign(q,at)
  if(guard&&age>2.12){
   // Ein bereits geworfener Sprengkörper bleibt nach dem Laden sichtbar
   // und hörbar. Auch dann gilt eine vollständige Ausweichfrist.
   if(s.t-startDuty(s)<1.48){
    if(!warnedAfterLoad.has(q)){
     const guard=s.enemies[q.shooter]
     if(guard?.hp)callGuard(guard,'Granate, weg von der Deckung!',emit)
     else emit({type:'word',word:'GRANATE!',pos:copy(q)})
     sound(emit,'bounce',copy(q));warnedAfterLoad.add(q)
    }
    return true
   }
   const src={...copy(q),kind:'guardGrenade',y:q.y+.17},d=len(q,s.p)
   sound(emit,'explode',q);notice(s,q,s.sw?125:23,false,'explosion');emit({type:'boom',pos:src})
   druckstoss(s,src,3.65,4.2)
   if(!s.transit&&d<3.65&&clear(s,src,eyes(s.p)))hurt(s,Math.round(27*(1-d/3.65)),src,emit)
   blastDamage(s,src,emit,3.65,2)
   return false
  }
  if(bomb&&age>2.12){
   const src={...q,y:q.y+.23}
   sound(emit,'explode',q);notice(s,q,s.sw?152:35,false,'explosion');emit({type:'boom',pos:src})
   druckstoss(s,src,6,9)
   for(const e of s.enemies)if(active(s,e)&&!(e.antritt>q.born)&&len(q,e)<6){
    const {body,visible,exposure}=exponiert(s,e,src,6,220,d=>220-25*d)
    const druck=(220-25*len(q,e))*visible
    if(druck>0)injure(s,e,druck,body,'grenade',emit,{owner:q.owner,environment:true,explosive:true,source:src,druck,exposure,impuls:druck/220})
   }
   // Der Kabinenboden und das Dach fahren zwischen zwei statischen
   // Etagen. In dieser Zeit liegt unter der Kabine kein fester Deckstrahl.
   const floor=s.p.y,screened=s.transit?.kind==='lift'&&(q.y<floor-.02||q.y>floor+3)
   if(!screened&&len(q,s.p)<5&&clear(s,src,eyes(s.p)))hurt(s,Math.round(75-13*len(q,s.p)),q,emit)
   if(s.sw)druckAufPanzer(s,src,6,220,null,emit,'grenade')
   blastDamage(s,src,emit)
   return false
  }
  return age<4
 })
 if(s.kamera136!=null&&!s.projectiles.some(q=>q.item==='javelin'&&q.serial===s.kamera136))delete s.kamera136
 if(s.schrotBis&&!s.projectiles.some(q=>q.altkorn))delete s.schrotBis
 if(frame){
  if(s.projectiles.length){rememberGuards(s,frame);frame.count=0}
  else paths.delete(s)
 }
 if(dt){
  if(s.muzzleFlash?.until<=s.t)delete s.muzzleFlash
  s.clouds=s.clouds.filter(q=>q.until>s.t)
  if(s.harpunen){
   s.harpunen=s.harpunen.filter(q=>q.bis>s.t)
   if(!s.harpunen.length)delete s.harpunen
  }
  advanceEffects(s,dt,emit,active,injure,hurt)
 }
}

export function order(s,e,dest,speed,dt,emit){
 if(!gehfaehig(e)||unten(e)){e.walk=0;return}
 if(s.sw?erreicht(s,e,dest,.32):dist(e,dest)<.32&&Math.abs(e.y-dest.y)<.5){e.walk=0;e.stall=0;return}
 if(s.t>=e.think||s.sw&&e.zielpunkt&&len(e.zielpunkt,dest)>1.35&&(s.t>=e.think-.55||!e.route.length)){
  e.think=s.t+.8+e.id%4*.09
  e.route=s.sw?schweizerWeg(s,e,dest,path):!(e.stall>.21)&&clear(s,{...e,y:e.y+.44},{...dest,y:dest.y+.44})&&Math.abs(e.y-dest.y)<.35?[]:path(s,e,dest,320)
 }
 while(e.route.length&&(s.sw?erreicht(s,e,e.route[0],.28):dist(e,e.route[0])<.28)){
  if(s.sw&&anKlinke(s,e,e.route[0],emit,dt))return
  e.route.shift()
 }
 if(s.sw&&e.route.length&&anKlinke(s,e,e.route[0],emit,dt))return
 if(e.klinke)delete e.klinke
 if(s.sw&&!e.route.length&&e.wegGesperrt){e.walk=0;return}
 const toward=e.route[0]||dest,a=face(e,toward),dx=Math.sin(a),dz=-Math.cos(a)
 if(passage(s,e,toward))return
 const old=copy(e)
 if(e.limpUntil>s.t||angeschlagen(e,'leg'))speed=Math.min(1.67,speed*.46)
 else speed*=1-.18*schonung(e,s.t)
 speed*=beweglichkeit52(e,s.t)
 move(s,e,dx*dt*speed,dz*dt*speed,.3)
 const delta=dist(e,old)
 e.walk=delta/dt
 if(delta>.00001){
  e.travelYaw=face(old,e)
  if(e.kind==='boss')chefSchritt(s,e,delta,emit)
  else haltepunkt(s,e,dest)
 }
 e.stall=delta<dt*speed*.09?(e.stall||0)+dt:0
 if(e.stall>.21&&e.stall<=.21+dt)e.think=0
 if(e.stall>.46&&e.cover===dest){
  e.cover=position(s,e,true)||(e.reload>s.t?null:position(s,e,false,true))
  e.route=[];e.think=0;e.stall=0
 }
 if(e.state!=='combat'||s.t-e.lastSeen>.4)e.yaw+=clamp(angle(a-e.yaw),-dt*4,dt*4)
}
const shout=(s,key,e,emit)=>{if(s.t>s.nextBark){s.nextBark=s.t+4;emit({type:'say',key,actor:e.id,pos:copy(e),ambient:true})}}
// Ein Zuruf teilt einen konkreten Sichtpunkt mit. Der Empfänger kennt
// Martins weitere Bewegungen erst, wenn er ihn selbst sehen oder hören kann.
function handoff(s,e,radio=false,team=0){
 const hard=s.difficulty==='hard',easy=s.difficulty==='easy'
 const radius=s.sw?(radio?26:11*(1-.45*noiseAt(s,e))):radio?(hard?31:easy?18:26):(hard?14:easy?7:11)*(1-.45*noiseAt(s,e))
 const max=radio?(hard?5:easy?2:3):Math.max(team,hard?2:1)
 const candidates=[]
 for(const q of s.enemies){
  if(q===e||!active(s,q)||q.board||q.schlaf||q.sw?.reserve&&s.sw.reserve[q.group-7].status==='bereit'||q.kind==='boss'||q.stun>s.t||q.state==='combat'||q.state==='report'||q.state==='suspect')continue
  if(Math.abs(q.y-e.y)>(radio?5.3:2.3)||q.relayAt>s.t-2.2)continue
  const d=dist(q,e)
  if(d>radius||!radio&&!clear(s,eyes(e),eyes(q))||s.sw&&q.spur?.sicht?.t>s.t-1.25)continue
  candidates.push({q,d})
 }
 candidates.sort((a,b)=>a.d-b.d)
 for(const {q} of candidates.slice(0,max)){
  q.state='inspect';q.goal=copy(e.goal||e);q.think=0;q.route=[]
  q.evidence=radio?'radio':'call';q.relayAt=s.t;q.until=s.t+(hard?7.6:easy?3.1:5.2)
  q.heardUntil=s.t+(radio?2.5:1.48)
  if(s.sw)spur(s,q,q.goal,q.evidence)
  q.suspicion=Math.max(q.suspicion,radio?.69:.43)
 }
 if(candidates.length&&!radio)e.signalAt=s.t
}
function broadcast(s,e,emit){
 // Nach dem Ausfall bleibt nur der Zuruf zu Kollegen in Hörweite.
 if(s.flags.funkGetrennt){
  e.state='combat';handoff(s,e)
  sound(emit,'squelch',e)
  return
 }
 e.state='combat';if(!s.sw)s.stats.alarms++;announceRoute(s,e,emit);handoff(s,e,true);deployReserve(s,e,emit);sound(emit,'alarm',e)
}
function investigate(s,e,at){
 e.state='inspect';e.goal=copy(at);if(s.sw)spur(s,e,e.goal,'sound')
 e.until=s.t+(s.difficulty==='hard'?7.6:s.difficulty==='easy'?3.7:5.5)
 e.suspicion=Math.max(.19,e.suspicion);e.think=0;e.route=[]
}
const gates=new Map([[null,solids],...Object.entries(editions).map(([id,m])=>[id,m.solids])].map(([id,list])=>
 [id,list.filter(b=>b.kind==='gate'&&b.gate&&!['started','dispatch','service'].includes(b.gate))]))
// Etwa einmal pro Sekunde. Verdacht bleibt lokal und die sichere
// Wartungstür von Lara löst keine Nachforschungen aus.
function rounds(s,e,a,emit){
 const {t,flags:f}=s
 e.checkBody=t+.85+(e.id%5)*.093
 // Nach Sichtkontakt mit der leeren Fassung kontrolliert eine Streife
 // den Schalter. Die Wache bekommt keine Information über Martins Ort.
 if(f.funkGetrennt&&!f.funkGeprueft&&anschluss(s)){
  const q=anschluss(s),pos=kontakt(q),anfahrt=kontakt(q,1.25)
  anfahrt.y=0
  if(e.y<.3&&dist(e,pos)<10&&Math.abs(angle(face(e,pos)-e.yaw))<1.28&&
     freieSicht(s,a,pos)&&stand(s,anfahrt.x,0,anfahrt.z,.34)){
   f.funkGeprueft=true
   investigate(s,e,anfahrt)
   checkFixture(s,e,emit,'relais')
   return
  }
 }
 if(f.funkGetrennt&&!f.torGeprueft){
  const ziel=kontrollgang(s,e)
  if(ziel){
   f.torGeprueft=true
   investigate(s,e,ziel)
   checkFixture(s,e,emit,'gate')
   return
  }
 }
 const body=s.enemies.find(q=>q.dead>=0&&!q.found&&Math.abs(q.y-e.y)<1.4&&dist(e,q)<8&&
  freieSicht(s,a,{x:q.x,y:q.y+.3,z:q.z}))
 if(body){
  body.found=true;shout(s,'down',e,emit);notice(s,body,13);examine(s,e,body,investigate,emit)
  return
 }
 // Eine Drohne verrät ihren eigenen Standort, nie den des Spielers.
 // Die Wache untersucht den Boden darunter, sofern er erreichbar ist.
 if(s.sw&&!e.einsatz&&!e.sw.reserve&&s.sw.n!==13){
  const geraet=s.drohne136||s.boden138
  if(geraet){
   const flug=!!s.drohne136,ohr=flug?geraet:{...geraet,y:geraet.y+.24}
   if(len(ohr,a)<(flug?9:5.4)&&freieSicht(s,a,ohr,false,null,.05)){
    const y=floorAt(ohr.x,ohr.z,ohr.y,s)
    if(Math.abs(y-e.y)<1.15&&stand(s,ohr.x,y,ohr.z,.32)){
     investigate(s,e,{x:ohr.x,y,z:ohr.z})
     sound(emit,'radio',e)
     return
    }
   }
  }
 }
 // Der Rundgang merkt sich einen Kollegen am zuletzt bestätigten Posten.
 // Fehlt die Rückmeldung, wird genau dort nachgesehen, selbst wenn der
 // Bewusstlose inzwischen hinter ein Regal gezogen wurde.
 const paired=e.watch&&s.enemies[e.watch.id]
 if(paired&&paired.hp<=0){
  if(paired.found){delete e.watch}
  else if(t-e.watch.at>=(s.difficulty==='hard'?3.4:s.difficulty==='easy'?7.4:5.2)){
   investigate(s,e,e.watch);delete e.watch;return
  }
 }else{
  const partner=paired||s.enemies.find(q=>q!==e&&q.group===e.group&&q.hp>0&&q.kind!=='boss'&&
   Math.abs(q.y-e.y)<1.3&&dist(q,e)<11&&freieSicht(s,a,eyes(q)))
  if(partner&&partner.hp>0&&(!paired||dist(partner,e)<13&&freieSicht(s,a,eyes(partner)))){
   e.watch={...copy(partner),id:partner.id,at:t}
  }else if(paired&&t-e.watch.at>8)delete e.watch
 }
 for(const b of s.op?editions[s.op]?.lamps||[]:lamps){
  const damage=s.damage?.[b.damageId],label='checked_'+b.damageId
  if(!damage||f[label]||t-damage.at>18||dist(e,b)>11)continue
  const base=b.base??floorAt(b.x,b.z,b.y,s)
  if(Math.abs(base-e.y)>1.4)continue
  const light={x:b.x,y:b.y-.14,z:b.z}
  if(!freieSicht(s,a,light,false,null,.18))continue
  f[label]=true;investigate(s,e,{x:b.x,y:base,z:b.z})
  if(s.armory===5)checkFixture(s,e,emit,'lamp')
  return
 }
 if(s.armory===5&&investigateTrace(s,e,a,emit,investigate))return
 for(const b of gates.get(s.op??null)||[]){
  const label='checked_'+b.gate
  if(!f[b.gate]||f[label]||dist(e,b)>12||gateLift(s,b.gate)<.93)continue
  const at={x:b.x,y:b.y-b.h*.5,z:b.z},center=eyes(at)
  if(Math.abs(at.y-e.y)>1.6||Math.abs(angle(face(e,at)-e.yaw))>1.49||
     !freieSicht(s,a,center,false,null,.24))continue
  f[label]=true;investigate(s,e,at)
  if(s.armory===5)checkFixture(s,e,emit,'gate')
  return
 }
}
function confirm(s,e){
 if(e.spotted||e.kind==='boss')return
 // Die drei Liftwachen wurden vorab an die Tür beordert.
 if(s.op==='tower'&&s.flags.lift&&e.group===3&&e.home.z<16&&e.home.y===10)return
 e.spotted=true;s.stats.detections=(s.stats.detections||0)+1
}
// Freie Sicht über die Schlucht. Sämtliche Sicht-, Deckungs- und
// Geschossproben behalten denselben Grenzwert für den jeweiligen Posten.
function passweite(s,e){
 if(s.sw?.n!==7)return 0
 if(e.kind==='sniper')return 102
 return e.sw?.rolle==='heavy'&&['Strassengalerie','Steinbrücke'].includes(e.sw.herkunft)?62:0
}
function sense(s,e,dt,emit){
 const p=s.p,f=s.flags,t=s.t,d=dist(e,p),boss=e.kind==='boss'
 const unlit=!boss&&(s.op?editions[s.op]?.lamps||[]:lamps).some(b=>s.damage?.[b.damageId]&&dist(b,p)<b.radius&&b.y>p.y&&b.y-p.y<9)
 const beam=!s.op&&!trainingsplatz(s)&&e.group===1&&p.y<1&&p.z<61&&p.z>41?yardLight(s):null
 const torch=!e.helmetOff&&!emptyHanded(e)&&duty(e,s)===posts.watch&&d<9.35&&Math.abs(angle(face(e,p)-e.yaw-sweep(e,t)))<.183
 const muzzle=s.muzzleFlash
 const glint=muzzle?.until>t&&dist(muzzle,p)<1.65&&d<muzzle.radius&&clear(s,eyes(e),muzzle,.001)
 const lit=glint||torch||s.beacon?.until>t&&len(p,s.beacon)<9.4&&clear(s,eyes(p),s.beacon,.11)||beam&&!beam.blocked&&((p.x-beam.x)/3.6)**2+((p.z-beam.z)/2.65)**2<1
 const dark=!boss&&!lit&&(f.power&&e.group===3||unlit&&p.speed<3.8||darkAt(s,p)||s.armory===5&&emergency(s,p)),alerted=e.state==='combat'||t<e.heardUntil
 const villa=s.op==='swiss04'&&!alerted
 const limit=(dark?10:passweite(s,e)||(e.kind==='sniper'?46:e.sw?.rolle==='ausguck'?44:alerted?39:33))*(p.crouch&&!alerted?.60:1)*(villa?.49:1)
 // Die Träger schauen ihren Gehweg entlang. Beim Lesen bleibt der Blick
 // auf den Händen. Ein Reiz oder der Nahbereich hebt die Einschränkung auf.
 const schicht=e.sw?.dienst
 const arbeitet=schicht&&e.state==='patrol'&&!e.dispatch&&!e.klinke&&!lit&&
  (schicht.pose==='tragen'||e.wartet!=null&&['lesen','schrauben','fenster'].includes(schicht.pose))
 const looking=Math.abs(angle(face(e,p)-e.yaw))<(alerted?1.75:arbeitet?.68:1.14)
 const a=eyes(e),b=eyes(p)
 const sight=sightFactor(s,e)*wetterSicht142(s,e)*(lit?1:1-.48*lichtverlust142(s,b))
 e.visible=!!f.shot&&sight>.08&&(d<(villa&&p.crouch?.64:1.7)||looking&&d<limit*sight)&&freieSicht(s,a,b,!!s.sw)
 if(!boss&&!e.visible&&e.state==='patrol'&&t>e.checkBody)rounds(s,e,a,emit)
 if(e.visible){
  if(e.examining!=null){delete e.examining;delete e.examKneel}
  // Nur aus zwei Sichtproben vorhalten. Rauch, Wände und Sichtverlust
  // löschen die Beobachtung. Ein Richtungswechsel schlägt den Vorhalt.
  const elapsed=t-e.lastSeen
  if(e.goal&&elapsed>.02&&elapsed<.19){
   e.leadX=clamp((p.x-e.goal.x)/elapsed,-5.8,5.8)
   e.leadZ=clamp((p.z-e.goal.z)/elapsed,-5.8,5.8)
  }else e.leadX=e.leadZ=0
  observe(s,e);e.goal=copy(p);e.lastSeen=t;e.evidence='sight'
  if(s.sw)spur(s,e,e.goal,'sight')
  e.suspicion=clamp(e.suspicion+dt/reaction(s)*(boss?10:alerted?5.4:p.speed>4?3.5:2.45)*(p.crouch?.43:1)*(d<6?2:1)*(lit?1.5:dark?.63:1))
  if(e.suspicion>=.995)confirm(s,e)
  if(e.state==='report'){
   if(t>=e.until)broadcast(s,e,emit)
  }else if(e.suspicion>=.995&&e.state!=='combat'){
   e.state=e.kind==='radio'&&!dark&&!f.funkGetrennt&&!(s.sw&&e.gemeldet)?'report':'combat'
   if(e.state==='report'){
    // Der Funker sucht während des Anrufs Deckung. Der Ruf bleibt bis
    // zum Ende unterbrechbar, auch wenn der direkte Sichtkontakt abreisst.
    e.cover=position(s,e,true);e.think=0;e.until=t+1.3*reaction(s);sound(emit,'radio',e);shout(s,'radio',e,emit)}
   else if(!boss&&!rank(e,s)){shout(s,'found',e,emit);handoff(s,e)}
   // Wer gerade mit Werkzeug und Papieren beschäftigt war, braucht
   // zusätzlich Zeit, um die Waffe hochzunehmen. Erst ab echter Sichtung.
   const greifen=s.sw?((e.id*7+s.sw.n*3)%6)*.024+(arbeitet?.16:0):0
   e.shot=Math.max(e.shot,t+((alerted?.025:.11)+greifen)*reaction(s))
  }else if(e.state!=='combat')e.state='suspect'
  if(e.state==='combat'&&rank(e,s))challenge(s,e,emit,handoff)
 }else{
  e.leadX=e.leadZ=0
  if(e.state==='report'&&t>=e.until)broadcast(s,e,emit)
  if(e.state==='suspect'){e.state='inspect';e.until=t+3.6}
  if(!s.sw&&e.state==='combat'&&t-e.lastSeen>3.5){
   e.state='search';e.until=t+(s.difficulty==='easy'?3:s.difficulty==='hard'?7.4:5)
   detach(s,e);e.think=0;e.flank=null;e.cover=null;e.searchAt=t+1.47;shout(s,'lost',e,emit)
  }
  if(!s.sw&&['inspect','search'].includes(e.state)&&t>e.until){
   if(e.state==='search'&&d<17&&s.t>s.nextBark){callGuard(e,'Zurück an den Posten!',emit);s.nextBark=t+3.5}
   e.state='return';e.think=0;e.route=[];e.cover=e.flank=null;e.suspicion=0;delete e.evidence
  }
  e.suspicion=clamp(e.suspicion-dt*.21)
 }
}
// Impuls und Schwerkraft gelten auch vor dem K.o. Die Fallhöhe bleibt
// für die nachlaufende Bilderfolge erhalten, der Aufprall wird nur einmal gewertet.
function displacement(s,e,dt,emit){
 // Seil und Fallschirm steuern die Höhe bis zum Aufsetzen. Erst nach
 // dem Abreissen des Seils beginnt ein freier Fall aus der Resthöhe.
 if(e.hang83)return true
 if(e.push>.01){
  const v=vec(e.fall),dx=v.x*dt*e.push,dz=v.z*dt*e.push
  move(s,e,dx,dz,.26,true)
  e.push*=Math.exp(-dt*3.5)
 }
 const floor=floorAt(e.x,e.z,e.y,s)
 if(e.y<=floor+.002&&!e.vy){e.y=floor;if(!(e.push>.01))delete e.pushOwner;return false}
 if(!e.vy){e.fallOwner=e.pushOwner;e.fallFrom=e.y;e.wind=0;e.aim=null;e.walk=0;e.braced=false}
 e.vy=(e.vy||0)-16.8*dt
 e.y+=e.vy*dt
 if(e.y>floor)return true
 const height=e.fallFrom-floor
 e.y=floor;e.vy=0;e.route=[];e.think=0
 if(height>1.3){
  sound(emit,'punch',e);emit({type:'impact',mat:ground(e,s),pos:copy(e),force:6})
  if(e.hp>0){
   injure(s,e,Math.round((height-1.25)*16),{...e,y:floor+.45},'fall',emit,{owner:e.fallOwner,environment:true})
   e.stun=s.t+.72
  }
 }
 delete e.fallOwner;delete e.pushOwner
 return false
}
// Seitliche Position mit freiem Anmarsch, Sichtschutz und Abstand zum Partner.
function position(s,e,cover,retreat=false){
 const side=e.id%2?1:-1,a=gefahrBlick(s,e)||eyes(e),b=copy(e)
 if(cover){
  const target=shelter(s,e,a,retreat)
  if(target&&!gefahr(s,target)&&geschuetzt(s,a,target))return target
 }
 for(const n of [side,-side])for(const r of (retreat?[3.6,2.35,1.35]:[1.35,2.35,3.6,4.75])){
  const q=add(b,vec(e.yaw+n*(retreat?2.61:cover?1.65:1.08)),r)
  if(!stand(s,q.x,q.y,q.z,.34)||Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)>.39||
     !clear(s,{...b,y:b.y+.38},{...q,y:q.y+.38})||
     reserved(s,e,q)||gefahr(s,q))continue
  if(cover?geschuetzt(s,a,q):clear(s,a,{...q,y:q.y+1.52}))return q
 }
 return null
}
function track(e,p,delay){
 const goal=eyes(p),time=delay*(e.kind==='sniper'?.95:e.kind==='boss'?.69:.86)
 goal.x+=time*(e.leadX||0);goal.z+=time*(e.leadZ||0)
 return goal
}
export function fireBack(s,e,src,aim,boss,emit,job){
 if(!e.hp||e.stun>s.t||e.resigned||e.escaped||!haende(e)||emptyHanded(e)||e.assisting!=null||e.rescuedBy!=null||brandPanik(e,s.t)||
   e.impact&&(e.impact.posture==='roll'||e.impact.drawUntil>s.t||e.impact.reloadUntil>s.t||unten(e)&&!e.impact.pistol))return false
 const p=eyes(s.p),d=len(src,aim),id=job?.id||serviceGun(e,s)
 const first={x:(aim.x-src.x)/(d||1),y:(aim.y-src.y)/(d||1),z:(aim.z-src.z)/(d||1)}
 const pellet=id==='double'||id==='pump',rays=pellet?(id==='double'?7:5):1
 const last=belastung55(e,s.t)
 const scatter=(job?.spread||0)*(angeschlagen(e,'arm')?1.86:1)*(1+.37*last),side=vec(e.yaw+Math.PI/2)
 // Auch der erste Schuss kann nach einem Handtreffer abweichen. Gleiche
 // Salven und Spielstände erhalten denselben Versatz ohne Zufallszahl.
 if(last){
  const winkel=e.id*1.8+(e.attacks||0)*2.41,versatz=.026*last
  first.x+=side.x*Math.sin(winkel)*versatz
  first.z+=side.z*Math.sin(winkel)*versatz
  first.y-=Math.cos(winkel)*versatz
  const laenge=Math.hypot(first.x,first.y,first.z)||1
  first.x/=laenge;first.y/=laenge;first.z/=laenge
 }
 const visible=freieSicht(s,src,p,!!(s.sw||s.hof))
 const limit=job?Math.min(passweite(s,e)||job.range,Math.max(d+6,12)):Math.max(d+6,12)
 const bahnen=[],ends=[],raysInFlight=focusTick(s),damage=job?.damage??(boss?22:e.kind==='sniper'?13:7)
 let strikes=0,whiz
 for(let i=0;i<rays;i++){
  // Fester Schrotfächer und steigende Salve. Folgegeschosse fliegen zur
  // vorgemerkten Stelle. Ein Seitenschritt rettet auch nach dem Warnsignal.
  const round=pellet?i:e.burstLeft?job.burst-e.burstLeft:0
  let v=first
  if(round&&scatter){
   const turn=2.4*round+e.id,dx=Math.cos(turn)*scatter,dz=(pellet?Math.sin(turn):.42*round)*scatter
   const q=add(first,side,dx);q.y+=dz
   const m=Math.hypot(q.x,q.y,q.z)||1
   v={x:q.x/m,y:q.y/m,z:q.z/m}
  }
  // Auch nach der Warnung kann jemand ins Bild treten. Vor dem ersten
  // Effekt den gesamten Schrotfächer bzw. das aktuelle Folgeschoss prüfen.
  if(!freieRichtung(s,e,src,v,d))return false
  bahnen.push(v)
 }
 if(s.sw)notice(s,src,schussweite(id),false,'shot',e.id)
 if(raysInFlight){
  launchSalvo(s,{id,damage,range:limit,origin:src},bahnen,e)
  emit({type:'hostile',pos:src,flight:true,id,time:s.t,attacker:e.id,...(e.suppressing?{suppressing:true}:{})})
  return true
 }
 for(const [i,v] of bahnen.entries()){
  const runde={},projektion=(p.x-src.x)*v.x+(p.y-src.y)*v.y+(p.z-src.z)*v.z
  let hit=wall(s,src,v,limit)
  while(hit.body?.kind==='sglass'&&guardPlane(s,src,v,hit.d,p)==null&&
    (!visible||projektion>hit.d||dist(add(src,v,projektion),p)>=(boss?.48:.34))&&durchtritt(s,hit,runde,emit))hit=wall(s,src,v,limit)
  const delta=clamp(projektion,0,hit.d)
  const at=add(src,v,delta),caught=visible&&dist(at,p)<(boss?.48:.34)&&at.y>p.y-s.p.eye&&at.y<p.y+.24
  const plate=guardPlane(s,src,v,hit.d,p)
  if(plate!=null){
   const blocked=add(src,v,plate)
   ends.push(blocked);shieldImpact(s,blocked,emit);continue
  }
  ends.push(caught?at:hit.at)
  if(caught)strikes+=nachGlas(damage,runde)
  else{
   if(!i&&delta>0&&delta<hit.d&&s.armory===5){
    const miss=len(p,at)
    if(miss<2.2){
     const side=(at.x-p.x)*Math.cos(s.p.yaw)+(at.z-p.z)*Math.sin(s.p.yaw)<0?-1:1
     whiz={at,detail:{id,miss,side}}
    }
   }
   if(hit.body){schaden142(s,hit,{id,damage},emit);impact(s,hit,{id,damage},emit,i<2)}
  }
 }
 emit({type:'hostile',pos:src,end:ends[0],...(pellet?{pellets:ends}:{}),id,time:s.t,attacker:e.id,...(e.suppressing?{suppressing:true}:{})})
 if(whiz&&!strikes)sound(emit,'whiz',whiz.at,whiz.detail)
 if(strikes)hurt(s,strikes,{...src,kind:'round',shooter:e.id},emit)
 return true
}
function partnerOf(s,e){
 let nearest=null,best=15
 for(const q of s.enemies){
  if(q===e||emptyHanded(q)||q.group!==e.group||q.hp<=0||q.state!=='combat'||Math.abs(q.y-e.y)>.85||
     ['melee','boss','sniper'].includes(q.kind)||s.t-q.lastSeen>3.5)continue
  const d=dist(e,q)
  if(d<best){best=d;nearest=q}
 }
 return nearest
}
function reloadBehindCover(s,e,emit){
 const job=heldDuty(e,s)
 if(e.rearm&&!(e.rearm.gun.dienst??e.rearm.gun).reserve){
  if(!e.ammo)disarm(s,e,emit)
  else e.volley=0
  return
 }
 detach(s,e);e.reload=s.t+(job?.reload||2.2)+.48*belastung55(e,s.t);e.volley=0;e.flank=null;e.think=0
 delete e.deckCheck
 deckungswechsel(s,e,position,emit)
 if(job&&dist(s.p,e)<18&&(s.reloadCall??-10)<s.t-1.45){
  callGuard(e,'Ich lade nach!',emit);s.reloadCall=s.t
 }
 if(job){if(!e.rearm)e.ammo=job.ammo;e.burstLeft=0;sound(emit,'enemyReload',copy(e),job.id)}
 else sound(emit,'magOut',e)
}
// Der Schlag bleibt an die beim Ausholen vorgemerkte Stelle gebunden.
// Nur eine echte Tischkante innerhalb der Reichweite fängt den Stempel.
function tableUnderStamp(s,e,aim){
 const d=dist(e,aim)
 if(d<.05)return null
 const v={x:(aim.x-e.x)/d,y:0,z:(aim.z-e.z)/d}
 const hit=wall(s,{x:e.x,y:e.y+.78,z:e.z},v,Math.min(1.71,d+.83))
 if(hit.body?.kind!=='cart'||hit.body.high-e.y>1.1)return null
 const b=hit.body
 const contact={x:clamp(hit.at.x+v.x*.22,b.left+.1,b.right-.1),y:b.high,z:clamp(hit.at.z+v.z*.22,b.back+.1,b.front-.1)}
 return dist(e,contact)<=1.94?contact:null
}
// Direkte KI-Läufe (auch ohne mission.step) durchlaufen dieselbe Gangphase.
export function ai(s,dt,emit,imWelttakt=false,auftrag=null){
 if(!imWelttakt)gangStart(s,s.t-dt)
 entscheidungen(s,dt,emit,auftrag)
 if(dt>0)spurTakt(s)
 if(!imWelttakt)gangSchritt(s,dt,emit)
}
function entscheidungen(s,dt,emit,auftrag){
 const {p,t}=s
 // Die Reihenfolge im Spielstand bestimmt nicht, wer vorläuft.
 // Flucht, Deckung und der planmässige Marsch bleiben unabhängig.
 const befehle=[]
 function vorstoss(s,e,ziel,tempo,dt,emit,danach){
  // Ein fest zugeteilter Wachposten (z.B. eigener Villeneingang)
  // ist kein Verfolgungsziel. Bei echter Sichtung gilt die Staffelung.
  const zumPosten=!s.sw&&e.state==='inspect'&&e.dispatch&&len(e.dispatch,ziel)<.01
  if(tempo<=1.65||e.kind==='boss'||s.duel||s.probe53||zumPosten){
   order(s,e,ziel,tempo,dt,emit)
   danach?.(s,e,ziel)
  }else befehle.push({e,ziel,tempo,danach})
 }
 startDuty(s)
 prepareVilla(s,emit)
 if(s.op==='tower'&&s.flags.lift&&!s.duel&&s.stats.alarms>0&&!s.flags.roofCall&&t>=liftSafeUntil(s)){
  const reserve=s.enemies.find(e=>e.posten==='tower/Studioreserve')
  if(reserve?.hp)deployReserve(s,reserve,emit)
 }
 if(!s.hof)runCommand(s,dt,emit,hurt,handoff)
 if(s.beacon&&s.beacon.until<t)delete s.beacon
 const bevorzugt=fallAuswahl(s)
 if(s.sw?.n===13)fernwache(s,dt,emit,fireBack,impact,gasClear)
 let count=s.enemies.reduce((n,e)=>n+Number(active(s,e)&&e.wind>0),0);s.alert=0;s.reporting=null
 for(const e of s.enemies){
  if(e.wing&&(e.wing.until<=t||e.state!=='combat'||e.stun>t||!e.hp)||
     e.edge&&(e.edge.until<=t||e.state!=='combat'||e.stun>t||!e.hp))detach(s,e)
  if(s.sw&&e.board)continue
  if(e.drop||e.sideDrop||e.parts||e.zeug51||e.burn)weaponStep(s,e,dt,emit)
  // Talwege und Sitze gehören dem Fahrplan. Kein normales Verfolgen
  // über die Schlucht und kein zusätzlicher Unterdrückungsschuss.
  if(s.sw?.n===13&&e.hp>0&&(e.id>=10||s.sw.adlerauge.zug.gesichert)){
   if(e.id<10){
    e.wind=0;e.aim=null;e.visible=false
    if(e.state!=='patrol'){e.state='patrol';e.goal=null;e.think=0}
    order(s,e,e.home,1.72,dt,emit)
   }
   continue
  }
  if(s.sw&&e.hp>0&&keinFussdienst(s,e,dt))continue
  if(e.hp<=0){
   if(e.verschüttet)continue
   if(!bodyStep(s,e,dt,emit,bevorzugt.has(e)))displacement(s,e,dt,emit)
   continue
  }
  if(e.state!=='patrol'&&e.wartet!=null)delete e.wartet
  if(e.onCall&&s.duel&&dist(e,p)<14&&freieSicht(s,eyes(e),eyes(p)))delete e.onCall
  if(!active(s,e)||displacement(s,e,dt,emit)||e.hp<=0)continue
  if(!wachbetrieb(s)){if(e.id===1)e.x=22+3*Math.sin(t);if(e.id===2)e.x=20+2.8*Math.sin(t*.6);continue}
  if(!s.hof&&e.kind==='boss'&&!s.flags.swap&&!s.duel)continue
  if(s.flags.bossDead){if(t-s.victoryAt<5)order(s,e,e.home,3,dt,emit);else e.walk=0;continue}
  if(reagiere142(s,e,dt,emit))continue
  // Auch die fest aufgestellten Wachen im Trefferlabor ducken sich.
  if(e.nachlauf53&&t>=e.nachlauf53.at+.169)delete e.nachlauf53
  if(e.vorbei53){
   if(t-e.vorbei53.at>2.28)delete e.vorbei53
   else ausweichen53(s,e,emit,notruf52)
   if(e.vorbei53?.aktiv&&e.impact)e.impact.clock=t
  }
  if(auftrag&&auftrag(s,e,dt,emit))continue
  if(e.stun>t&&e.impact?.last?.load==='soft'){e.walk=0;continue}
  if(versorgung(s,e,dt,emit,order))continue
  if(e.hazardGoal&&!unten(e)&&!e.vy&&brandFlucht(s,e)&&avoidHazard(s,e,dt,emit,order))continue
  if(e.impact&&verletzt(s,e,dt,emit,fireBack,()=>s.sw&&haendeHoch(s,e,emit,disarm)))continue
  // Der Türtrupp hält den Zugang. In der Fahrt führt towerEvents die
  // beiden Schützen von hier bis zu den echten Rahmenpositionen.
  if(s.op==='tower'&&!s.duel&&!s.flags.lift&&e.group===3&&e.home.z<16&&e.state==='patrol'){
   e.walk=0;e.yaw+=clamp(angle(face(e,{x:29,z:5})-e.yaw),-dt*2.2,dt*2.2);continue
  }
  // Auch hinter der Reichweite der längsten Waffe läuft der reale Weg.
  // Eine Sichtprobe kann dort noch keinen Kontakt liefern.
  if(dist(e,p)>(passweite(s,e)||46)&&e.state==='patrol'&&e.stun<=t&&!e.dispatch&&!s.duel){
   if(s.sw)patrouille(s,e,dt,emit,order);else postenDienst(s,e,dt,emit,order)
   continue
  }
  const job=heldDuty(e,s),boss=e.kind==='boss',unarmed=emptyHanded(e),melee=unarmed||e.kind==='melee'||boss&&!e.shield,d=dist(e,p)
  if(boss)e.braced=!e.shield&&!e.wind&&t>=e.stun&&d>2.95
  // Knie, Augen und der obere Rand der Trefferfläche sinken gemeinsam.
  if(!boss&&(e.reload>t||e.duck)){
   const sheltered=e.reload>t&&e.cover&&dist(e,e.cover)<.72
   const target=e.druck53?.bis>t?Math.min(.225,.06+e.druck53.wert*.116):sheltered?.23*Math.sin(Math.PI*clamp((e.reload-t)/(job?.reload||2.2))):0
   e.duck=(e.duck||0)+clamp(target-(e.duck||0),-1.6*dt,1.6*dt)
   e.eye=1.56-e.duck
  }
  if(e.stun>t){if(e.tactic)cancelTactic(s,e);e.walk=0;continue}
  if(avoidHazard(s,e,dt,emit,order)||escape(s,e,dt,emit,order))continue
  if((e.assisting!=null||e.rescuedBy!=null)&&rescue(s,e,dt,emit,order))continue
  if(e.rearm&&e.reload&&e.reload<=t)reloadRecovered(e,job)
  if(e.fetch&&e.state!=='combat')delete e.fetch
  // Zwischen Wahrnehmungsproben darf eine gerade geschlossene Tür weder
  // eine neue Zielaufnahme noch einen Schwenk auf den verdeckten Spieler zulassen.
  if(!s.hof&&e.visible&&t<e.check){
   const a=eyes(e),b=eyes(p)
   if(!freieSicht(s,a,b,!!s.sw)){
    e.visible=false;e.leadX=e.leadZ=0
   }
  }
  if(!s.hof&&t>=e.check){
   sense(s,e,Math.min(.16,t-(e.sensed??t-.08)),emit)
   if(s.crew)divert(s,e,investigate)
   e.check=t+.075+.007*(e.id%5);e.sensed=t
  }
  if(s.sw&&haendeHoch(s,e,emit,disarm))continue
  if(s.sw&&e.rueckzug&&e.einsatz&&e.dispatch){
   order(s,e,e.dispatch,2.52,dt,emit)
   continue
  }
  if(s.op==='port'&&!s.duel&&!s.flags.crane&&(e.slot===2||e.slot===23)){
   // Am Zugang zur verglasten Kanzel schneidet die vorhandene Kaistreife
   // den westlichen Weg ab. Verletzte oder abgelenkte Kollegen fehlen.
   if(!e.kaiRuf&&p.y>4.75&&p.z>53.4&&Math.abs(p.x-48)<3.3){
    e.kaiRuf=true
    if(dist(e,e.home)<2.6&&e.hp>35&&!e.disarmed&&!e.wind&&e.reload<=t){
     e.kaiZiel={x:45,y:0,z:e.slot===2?72.1:75.3}
     detach(s,e);e.think=0;e.route=[]
     if(!s.flags.sperrfunk){
      s.flags.sperrfunk=true;sound(emit,'radio',e);emit({type:'say',key:'portSperre',interrupt:true})
     }
    }
   }
   if(sperrweg(s,e,dt,emit))continue
  }
  if(boss&&e.shield&&!e.visible&&!e.wind&&e.y>=4.95){
   const watch=e.z<36.67?{x:54.24,y:5,z:37.14}:{x:51.89,y:5,z:39.53}
   if(dist(e,watch)>.33)order(s,e,watch,2.5,dt,emit)
   else{e.walk=0;e.yaw+=clamp(angle(Math.PI+.19*Math.sin(t*1.3)-e.yaw),-dt*2.4,dt*2.4)}
   continue
  }
  if(!s.hof&&boss&&!e.shield&&e.y>.01&&(e.goal?.y??0)<2&&!e.wind){
   // Durchgehender Abstieg über den realen Westlauf. Die letzte
   // Sichtung bleibt gespeichert, auch wenn die Brüstung sie verdeckt.
   e.state='combat';e.until=t+4
   const next=e.x>47.55?{x:47.12,y:5,z:38.24}:{x:36.45,y:0,z:38.24}
   order(s,e,next,4.36,dt,emit)
   if(e.visible||e.goal)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*7,dt*7)
   if(e.y<.02){e.lastSeen=t;e.think=0;e.route=[]}
   continue
  }
  if(e.state==='report'){
   if(e.cover)order(s,e,e.cover,2.08,dt,emit)
   else e.walk=0
   s.reporting=e;s.alert=Math.max(1,s.alert);continue
  }
  e.walk=0
  if(s.sw&&verfolgen(s,e,dt,emit,vorstoss)){
   s.alert=Math.max(s.alert,e.state==='combat'?2:1);continue
  }
  if((e.tactic||['combat','inspect','search'].includes(e.state))&&manoeuvre(s,e,dt,emit,order,position)){
   s.alert=Math.max(s.alert,e.state==='combat'?2:1);continue
  }
  if(e.state==='combat'||e.state==='suspect'){
   s.alert=Math.max(s.alert,e.state==='combat'?2:1)
   if(e.visible&&!e.wind)e.yaw+=clamp(angle(face(e,p)-e.yaw),-dt*(boss?2.32:5),dt*(boss?2.32:5))
   if(e.state==='suspect')continue
   // Auf einer Treppenwende kann der Blick schon den unteren Absatz
   // erreichen. Die mobile Streife schliesst den Höhenwechsel ab.
   if(s.sw&&e.visible&&!e.wind&&e.goal&&Math.abs(e.y-e.goal.y)>.03&&e.kind!=='sniper'&&!e.sw.rang&&
      !e.einsatz&&e.reload<=t&&t-e.spur?.aufholen<5){
    order(s,e,e.goal,e.shield?1.82:2.91,dt,emit)
    if(!e.wegGesperrt&&!e.zugang)continue
   }
   if(unarmed&&s.armory===5&&recover(s,e,dt,emit,order))continue
   if(!s.sw&&!boss&&e.hp<=36&&morale(s,e,emit,disarm))continue
   const holding=guarding(s,e)
   if(!holding&&coordinate(s,e,dt,emit,order))continue
   const entrance=s.op==='tower'&&s.flags.lift&&e.group===3&&e.home.z<16&&t<(s.liftExitAt||0)+2.57
   if(!entrance&&!holding&&e.shield&&screen(s,e,dt,emit,order))continue
   if(!holding&&!melee&&(e.reload>t||e.cover&&(e.withdrawUntil>t||e.peekAt>t&&!e.flank)))
    deckungswechsel(s,e,position,emit)
   const druck=e.druck53
   if(druck&&t-druck.am>3.4)delete e.druck53
   if(druck?.richtung&&!holding&&!boss&&!melee&&!e.wind&&e.cover&&dist(e,e.cover)<.9&&e.reload<=t&&e.ammo>0&&job?.id){
    const z=druck.richtung
    delete druck.richtung
    if(e.id%2&&e.kind!=='sniper'){
     const flank=position(s,e,false)
     if(flank){e.flank=flank;e.peekAt=t+1.38;e.seekAt=e.peekAt;e.think=0;e.withdrawUntil=t}
    }else if(e.shot<=t+.26&&t-druck.am<1.8&&dist(e,z)<job.range&&clearLane(s,e)){
     // Ungerichteter Schuss aus der Deckung. Kein Blick durch Wände,
     // keine nachträgliche Korrektur bei Bewegung der Spielfigur.
     const v=vec(e.yaw+Math.PI/2)
     e.aim=add(z,v,((e.id+e.attacks)%3-1)*1.52);e.aim.y+=.48
     e.wind=Math.max(t+.26,s.nextAttack||0);s.nextAttack=e.wind+.21
     e.raise=t;e.suppressing=true;e.burstLeft=0
    }
   }
   if(e.withdrawUntil>t&&e.cover&&!e.wind){
    order(s,e,e.cover,3.37,dt,emit);continue
   }
   if(e.reload>t){if(e.cover)order(s,e,e.cover,2.81,dt,emit);continue}
   if(!melee&&!boss&&!e.wind&&(e.volley>=4||e.ammo===0)){
    const partner=partnerOf(s,e)
    if(!partner||partner.reload<=t)reloadBehindCover(s,e,emit)
    else if(e.cover)order(s,e,e.cover,2.81,dt,emit)
    continue
   }
   if((!entrance||e.id===13&&e.goal?.x<26)&&!e.edge&&!e.wing&&!holding&&!melee&&!boss&&e.kind!=='sniper'&&!e.wind&&e.visible&&t>=(e.seekAt??0)){
    // Nahschutz rückt bis zum Türrahmen vor. Der Sperrtrupp bindet
    // sich länger an Deckung. Ein Beobachter räumt seine Linie, wenn
    // Martin aufschliesst, statt ihm mit dem langen Gewehr zu folgen.
    const nah=job===feldposten.nahschutz,halten=job===feldposten.riegel,fern=job===feldposten.ausguck
    e.seekAt=t+(halten?1.46:nah?1.72:2.1)+(e.id%3)*.37
    e.cover=nah&&d>6?null:position(s,e,true,fern&&d<11)
    const partner=partnerOf(s,e)
    const leader=rank(e,s)
    const flank=halten||fern?false:leader?e.rallyAt!=null||!leader.leader&&s.difficulty!=='easy':
     s.difficulty!=='easy'&&partner&&partner.visible&&partner.reload<=t&&!e.shield&&job!==posts.heavy&&
      (partner.shield||e.id<partner.id)
    e.think=0
    if(!flank||!split(s,e,partner,()=>position(s,e,false),emit)){
     e.flank=null;e.peekAt=t+(s.sw&&e.cover?Math.min(1.72,(halten?.72:.32)+dist(e,e.cover)/2.72):.78)
    }
   }
   if(s.sw&&e.cover&&!e.flank&&!e.wind&&!e.visible&&!e.shield&&!e.wing&&!e.edge&&!holding&&
     e.peekAt<=t&&t-e.lastSeen<2.4&&e.blickNach!==e.lastSeen){
    e.blickNach=e.lastSeen
    const q=ausblick(s,e,reserved)
    if(q){e.flank=q;e.peekAt=t+.81;e.think=0;e.route=[]}
   }
   if(!melee&&!boss&&count<(s.difficulty==='easy'?2:4)&&suppress(s,e,job,emit)){count++;continue}
   const inRange=melee?d<(boss?2.95:unarmed?1.51:1.84)&&Math.abs(e.y-p.y)<1.3:d<(passweite(s,e)||job?.range||42)
   if(e.wind){
    if(t>=e.wind){
     const aim=e.aim,src=eyes(e)
     e.wind=0;e.shot=t+(boss?1.02:melee?1.2:job?job.delay:e.kind==='sniper'?1.95:1.13)
     const line=freieSicht(s,src,eyes(p),!!(s.sw||s.hof)&&!melee)&&Math.abs(angle(face(e,p)-e.yaw))<(melee?.94:.43)
     if(melee){
      e.slam=t
      if(unarmed){
       if(line&&inRange&&dist(aim,p)<.97){if(!pariere136(s,e,emit)){sound(emit,'punch',e);hurt(s,8,e,emit)}}
       else e.stun=t+.43
      }else if(line&&inRange&&dist(aim,p)<1.35){if(boss||!pariere136(s,e,emit)){sound(emit,'stamp',e);hurt(s,boss?28:15,e,emit)}}
      else {
       e.stun=t+1.23;e.missedAt=t;e.tableHit=boss?tableUnderStamp(s,e,aim):null
       const contact=e.tableHit||{x:aim.x,y:floorAt(aim.x,aim.z,e.y,s),z:aim.z}
       sound(emit,e.tableHit?'stampTable':'stampMiss',contact);emit({type:'word',word:'KLONK',pos:contact})
      }
     }else{
      // Nur der erste Abzug darf die bereits anvisierte Deckung treffen.
      // Ein Partnerwechsel, Betäubung oder Sichtverlust stoppt die Salve.
      if(e.burstLeft&&!line){e.burstLeft=0;continue}
      const held=e.suppressing
      const geschossen=fireBack(s,e,src,aim,boss,emit,job)
      delete e.suppressing
      if(!geschossen){e.shot=t+.22;e.aim=null;e.burstLeft=0;continue}
      if(job){
       e.shotAt=t;e.ammo=Math.max(0,(e.ammo??job.ammo)-1)
       if(e.rearm){
        const g=e.rearm.gun
        if(g.dienst){g.dienst.mag=e.ammo;g.mag--;g.rounds?.shift()}
        else g.mag=e.ammo
       }
       if(e.rallyAt!=null)e.shot=t+job.delay*.83
       e.burstLeft=held?0:Math.min(e.ammo,(e.burstLeft||job.burst)-1)
       if(e.burstLeft){
        e.raise=t;e.wind=t+job.cadence
        continue
       }
      }
      e.attacks++
      if((e.kind==='sniper'||job===feldposten.ausguck)&&(d<10||s.sw&&e.attacks%3===0&&!e.einsatz&&s.sw.n!==13)){
       // Beim Nachsetzen weicht der Schütze rückwärts zur Seite aus,
       // solange er dabei nicht die Feuerlinie verliert.
       e.flank=position(s,e,false,true);e.peekAt=t+1.2;e.think=0
      }
      if(!boss){
       const partner=partnerOf(s,e)
       e.volley=(e.volley??((e.attacks-1)%4))+1
       // Das erste Magazin wird versetzt gewechselt. Ist die andere Wache
       // noch beschäftigt, bleibt die leere Waffe unten, bis sie bereit ist.
       if((!partner||partner.reload<=t)&&(e.volley>=4||e.ammo===0||
          e.volley===3&&partner?.visible&&e.id<partner.id))reloadBehindCover(s,e,emit)
      }
     }
    }
   }else if(e.visible&&inRange&&t>=e.shot&&count<(s.difficulty==='easy'?2:4)&&Math.abs(angle(face(e,p)-e.yaw))<.21){
    if(!melee&&!boss&&!clearLane(s,e))continue
    const brace=.32*belastung55(e,t)+(e.shoulderUntil>t?.24:angeschlagen(e,'arm')?.21:e.armUntil>t?.13:0)
    e.raise=t;e.wind=t+(passweite(s,e)&&d>45?.47:0)+((boss?melee?.78:.89:melee?.52:job?job.ready:e.kind==='sniper'?.66:.35)+brace)*reaction(s)
    // Nur der erste Abzug einer Salve belegt ein Fenster. Die Kadenz der
    // Waffe selbst und der Zeitpunkt des bereits angekündigten Ziels bleiben fest.
    if(!melee&&!boss){
     const gap=s.difficulty==='hard'?.105:s.difficulty==='easy'?.31:.185
     e.wind=Math.max(e.wind,s.nextAttack??0)
     if(s.op==='tower'&&s.flags.lift&&!s.duel)e.wind=Math.max(e.wind,liftSafeUntil(s))
     s.nextAttack=e.wind+gap
    }
    if(!melee&&job){
     e.burstLeft=0
     if(job===posts.heavy||job===posts.breach)sound(emit,'heavyWarn',copy(e),job.id)
     if(job===posts.sniper||job===feldposten.ausguck)sound(emit,'scopeWarn',copy(e))
    }
    e.aim=melee?eyes(p):track(e,p,e.wind-t);e.braced=false
    if(melee)e.tableHit=null
    if(melee&&!unarmed||boss)sound(emit,'windup',e)
    count++
   }else if(e.edge){
    // Den zuletzt beobachteten Ausgang im Blick behalten. Die zweite
    // Wache bewegt sich unabhängig vom verborgenen Spieler.
    if(e.goal)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*4,dt*4)
   }else if(holding){
    if(s.sw?!erreicht(s,e,e.support,.36):dist(e,e.support)>.36)order(s,e,e.support,2.49,dt,emit)
   }else if(!boss&&e.shield&&e.visible&&d>4.8&&e.shot>t){
    // Schild voraus. Die zweite Wache nutzt die freie Flanke.
    order(s,e,entrance?{x:29,y:10,z:10.75}:e.goal||e.home,1.82,dt,emit)
   }else if(e.peekAt>t&&(e.flank||e.cover)&&(e.shot>t||s.sw&&!e.visible)){
    order(s,e,e.flank||e.cover,2.72,dt,emit)
   }else if(!e.visible||melee&&!inRange||!boss&&d>(job===posts.heavy?28:job===posts.hunter?23:job===posts.breach?5.2:job===posts.pump?7.5:job===feldposten.nahschutz?4.6:job===feldposten.riegel?18:job===feldposten.ausguck?33:13)&&e.kind!=='sniper'){
    vorstoss(s,e,e.goal||e.home,melee?boss?4.47:3.59:job===posts.breach?3.26:job===feldposten.nahschutz?3.02:job===posts.heavy||job===feldposten.riegel?1.52:2.16,dt,emit)
   }
  }else if(e.state==='inspect'||e.state==='search'){
   s.alert=Math.max(s.alert,1)
   if(checkRoom(s,e,dt,emit))continue
   // Auf Schwer sichert die Wache einmal zusätzlich eine einsehbare
   // Flanke der letzten Sichtung, ohne Martin durch Wände zu verfolgen.
   if(!s.sw&&s.difficulty==='hard'&&e.state==='search'&&e.searchAt<=t&&e.goal&&dist(e,e.goal)<1.2){
    delete e.searchAt
    const v=vec(e.yaw+(e.id%2?1:-1)*1.31),q=add(e,v,2.63)
    if(stand(s,q.x,q.y,q.z)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.3&&clear(s,eyes(e),eyes(q))){
     e.goal=q;e.think=0;e.route=[]
    }
   }
   if(e.goal&&(s.sw?!erreicht(s,e,e.goal,.8):dist(e,e.goal)>.8)){
    if(e.heardUntil>t)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*5.2,dt*5.2)
    vorstoss(s,e,e.goal,e.heardUntil>t?2.72:1.63,dt,emit)
   }
   else e.yaw+=Math.sin(t*2.4)*dt*1.55
  }else if(e.state==='return'){
   const post=e.dispatch||e.home
   if(s.sw?erreicht(s,e,post,.53):dist(e,post)<.67&&Math.abs(e.y-post.y)<.5)e.state='patrol'
   else order(s,e,post,1.15,dt,emit)
  }else if(!boss){
   if(e.dispatch){
    if(s.sw?!erreicht(s,e,e.dispatch,.5):dist(e,e.dispatch)>.5){
     const marsch=s.sw?.n===10&&e.einsatz&&!e.rueckzug?vorstoss:order
     marsch(s,e,e.dispatch,s.sw?2.77:1.93,dt,emit)
    }
    else e.yaw+=clamp(angle(Math.PI-e.yaw),-dt*3,dt*3)
    continue
   }
   if(s.sw)patrouille(s,e,dt,emit,order)
   else if(!s.duel)postenDienst(s,e,dt,emit,order)
   else e.yaw+=Math.cos(t*.91+e.id)*dt*.6
  }
 }
 staffeln(s,befehle,dt,emit,order)
}
