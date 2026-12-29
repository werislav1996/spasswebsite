import {koerper,seite,glieder,regulaer,hatReserve,gehfaehig,haende,intakt} from './impact-pose.js'
import {duty} from './dienst.js'
import {aktion,trefferdetail,gueltigesDetail,kopfkontakt52,trennen53} from './impact-zonen.js'
import {clear,vec,clamp,len,wall} from './space.js'
import * as sturz from './dienst-sturz.js'
import {vormerken55} from './nachwirkung55.js'
import {folge53} from './reaktion53.js'
import {profile} from './impact-profile.js'
import {russVerlust52} from './brand.js'
export {profile}

// Lokale Belastung und Bewegung des ganzen Körpers sind getrennt.
// Ein Beintreffer kann das Knie einknicken lassen, ohne die Wache
// so weit wie ein Brusttreffer zu verschieben.
const schubAnteil={leg:.62,arm:.74,shoulder:.88,head:.85,torso:1}
function serienSchub(w,t,id,owner,push,grenze){
 // Kurze Salven bauen Druck auf. Zwischen 200 und 350 ms klingt
 // auch ein hoher Restdruck vollständig ab, unabhängig vom Render-Takt.
 const pause=t-(w.pressureAt??0)
 const gleich=w.last?.id===id&&w.last.owner===owner&&w.last.at===w.pressureAt&&w.last.impulse>0
 const rest=gleich&&pause>=0?Math.max(0,(w.pressure??0)-5.5*pause)*clamp((.35-pause)/.15):0
 w.pressureAt=t
 w.pressure=Math.min(grenze,rest+push*.72)
 return w.pressure
}

export function zustand(s,e){
 return e.impact??={damage:{armL:0,armR:0,legL:0,legR:0},missing:{},hand:1,posture:'stand',
  sidearm:hatReserve(e,s),pistol:false,clock:s.t}
}
const kurz=(e,s)=>['pistol','compact','revolver'].includes(duty(e,s)?.id)
export function unterbrechen(e){
 e.aim=null;e.wind=e.burstLeft=e.reload=0
 delete e.fetch;delete e.support;delete e.suppressing
 if(e.impact)delete e.impact.reloadUntil
}
export function lage(s,e){
 // Die Füsse müssen auch vor einer Wand im freien Halbraum bleiben.
 const p={x:e.x,y:e.y+.23,z:e.z},v=vec(e.yaw)
 return clamp(Math.min(wall(s,p,v,1).d,wall(s,p,vec(e.yaw+Math.PI),1).d)-.10,.16,1)
}
export function reaktion(s,e,disarm,emit,pose,forceDrop){
 const w=e.impact
 if(!w||!e.hp)return
 const arm=!intakt(e,w.hand===1?'armR':'armL'),legs=!gehfaehig(e)
 if(!arm&&haende(e)===2&&!legs&&!forceDrop)return
 if(legs&&w.posture==='stand'){
  w.posture='fall';w.fallAt=s.t;w.space=lage(s,e)
  e.route=[];e.walk=0;e.cover=e.flank=null;e.duck=0;e.eye=1.56
 }
 if(w.pistol&&!arm&&!forceDrop){
  if(haende(e)<2||w.posture==='fall')unterbrechen(e)
  return
 }
 const own=!e.disarmed&&!e.rearm&&kurz(e,s)
 if(!arm&&!forceDrop&&own&&!legs&&haende(e)===2)return
 const behalten=own&&!arm&&!forceDrop
 const ziehen=w.sidearm&&!e.disarmed&&!e.rearm&&!forceDrop&&haende(e)>0
 if(!behalten)disarm(s,e,emit,pose)
 if(!ziehen&&!behalten){unterbrechen(e);return}
 const post=duty(e,s)
 w.mag=behalten?e.reload>s.t?0:e.ammo??post.ammo:6
 w.reserve=behalten?post.reserve:6
 w.own=behalten;w.sidearm=false;w.pistol=true;w.hand=intakt(e,'armR')?1:-1
 w.drawUntil=s.t+(behalten?.62:.8)
 e.ammo=w.mag;e.shot=Math.max(e.shot,w.drawUntil)
 unterbrechen(e)
}
// Ein abgefangener Schuss und leichte Streifer stören keine laufende Salve.
// Die Waffe wird ausschliesslich durch reaktion() einmalig abgelegt.
function aussetzen(e,w,h,t){
 const {detail,aktion}=h
 const pause=detail==='helmet'?.56:detail==='face'||detail==='head'?.38:detail==='foot'?.44:
  detail==='knee'?.37:detail==='thigh'?.32:detail==='shin'?.27:
  detail==='back'?.36:detail==='abdomen'?.35:detail==='chest'?.29:.21
 const zeit=pause+(aktion==='run'?.095:aktion==='cover'?.05:0)
 e.stun=Math.max(e.stun||0,t+zeit)
 e.shot=Math.max(e.shot||0,t+zeit+(aktion==='aim'?.22:.12))
 if(aktion==='reload'){
  // Nur die noch laufende Ladebewegung stockt. Keine neue Patrone,
  // kein zweiter Ladebeginn, auch bei der Ersatzpistole.
  const bis=Math.min(e.reload+.21,t+3.95)
  e.reload=Math.max(e.reload,bis)
  if(w.reloadUntil>t)w.reloadUntil=e.reload
 }
 if(detail==='foot'||detail==='knee'||aktion==='run')e.walk=0
}

export function treffer(s,e,zone,at,id,o,raw,amount,material,distance,pose){
 if(!regulaer(s,e)||o.ko||!(amount>0)||o.thermal||(!o.direct&&!o.druck&&!o.explosive))return
 const w=zustand(s,e),t=s.t,grade=o.contact?.grade??1
 const dir=o.explosive&&o.source?vec(e.impactYaw):o.velocity||vec(e.impactYaw)
 const load=o.load||'normal',shielded=o.contact?.zone==='shield'
 const profil=profile[load==='slug'?'slug':id==='lemat'&&o.alt||id==='judge'&&['buck','bird','dragon','explosive'].includes(load)?'neostead':id],korn=profil?.schrot
 const serie=[id,o.serial??t,o.hand||'R',o.tube||0].join('/')
 const direct=o.direct&&!shielded&&load!=='soft'
 const owner=o.owner||'world'
 let stress=0,push=0,faktor=0
 if(direct&&profil){
  // Die nach Glas, Durchschuss und Weste verbleibende Energie zählt
  // genau einmal. HP und Plattenvorrat wurden bereits in injure abgezogen.
  const rest=clamp(amount/Math.max(.01,o.initial??raw))*(o.through&&!o.initial ? .52 : 1)
  const reichweite=clamp(1-(distance-profil.bis)/profil.abfall,.46,1)
  const ladung=load==='bird'?.60:load==='subsonic'?.88:1
  faktor=(o.kornAnteil??1)*rest*(grade<.48?.26+grade:1)*reichweite*ladung
  stress=profil.stress*faktor
  const zoneSchub=zone==='abdomen'?.92:schubAnteil[e.zone]??1
  push=(.52+profil.arcade*3+profil.stress*.014)*(profil.schub??1)*faktor*zoneSchub
  if(profil.serie&&push>0&&!o.explosive)
   push=serienSchub(w,t,id,owner,push,profil.serie*faktor*zoneSchub)
 }
 if(o.druck)push=Math.max(push,o.still?0:Math.min(11,(o.impuls||0)*8.7))
 const folgekorn=korn&&direct&&w.shot?.id===serie&&w.last?.serie===serie
 if(korn&&direct){
  if(w.shot?.id!==serie)w.shot={id:serie,zones:{},force:0}
  const n=w.shot.zones[zone]||0
  stress=Math.min(stress,130-n);w.shot.zones[zone]=n+stress
  // Eine Patrone, auch wenn die Körner in verschiedenen Schritten ankommen.
  const anteil=clamp(.68-(distance-6)*.049,.29,.68)
  push=Math.min(load==='bird'?4.1:6.7,w.shot.force+push*anteil);w.shot.force=push
 }
 if(direct&&profil&&!o.explosive)e.impactWeight=clamp(.06+push*.13+Math.min(.24,amount/300),.06,1)
 w.clock=t
 // Späte Körner verstärken die laufende Bewegung, ohne ihre Uhr neu zu starten.
 if(!folgekorn||!(w.flinchUntil>t))w.flinchUntil=t+.35
 // Bei einem bewegten Ziel gehört der Kontakt zur Pose vor dem Schritt.
 const detail=o.contact?.detail&&o.contact.zone===zone&&gueltigesDetail(o.contact)&&!material?
  o.contact.detail:trefferdetail(e,pose||koerper(e,t),zone,at,dir,material,t)
 const zustandBeimTreffer=folgekorn?w.last.aktion:aktion(e,t)
 if(!folgekorn&&direct)folge53(e,t,pose,w.last)
 const last=w.last={at:t,detail,point:{x:at.x,y:at.y,z:at.z},zone,dir:{x:dir.x,y:dir.y,z:dir.z},
  target:e.id,generation:e.generation||0,owner,id,load,serie,posture:o.contact?.posture||w.posture,
  material:material||(shielded?'shield':'body'),damage:amount,stress,impulse:push,lethal:!e.hp}
 vormerken55(e,last,o.druck,folgekorn)
 if(zone==='head')last.kopf52=w.kopf52=kopfkontakt52(pose||koerper(e,t),at,dir,material)
 if(o.explosive)last.spreng53=true
 if(zustandBeimTreffer)last.aktion=zustandBeimTreffer
 const direkt=direct&&!material&&!o.still&&!o.explosive&&grade>=.48&&amount>=9&&stress>=17
 if(e.hp&&direkt&&!folgekorn)aussetzen(e,w,last,t)
 for(const k of glieder){
  if(w.missing[k]&&!w.schnitt52?.[k])continue
  const local=shielded?0:o.exposure?.[k]||0,value=(zone===k?stress:0)+local
  if(!value)continue
  w.damage[k]=Math.min(180,w.damage[k]+value)
  // Ein voller Treffer auf die aktive Schusshand löst den Griff. Am
  // Stützarm oder nach Durchschuss bleibt die reguläre Belastung gültig.
  if(zone===k&&detail==='hand'&&seite(k)===w.hand&&direkt&&!korn&&
     !o.through&&stress>=45&&faktor>=.72&&amount>=14)w.damage[k]=Math.max(100,w.damage[k])
  const cut=local>=118||zone===k&&direct&&faktor>=.78&&
   (stress>=100&&(profil.praezision||load==='slug')||
    korn&&distance<=6&&w.shot.zones[k]>=100)
  if(!cut||!trennen53(e,k,zone===k&&direct&&local<118?detail:undefined))continue
  // Ein abgelöster Ärmel trägt keine Flamme mehr. Ein noch wirksamer
  // Brand auf dem übrigen Stoff läuft mit demselben Takt weiter.
  if(e.burn?.tail?.anchor===k)delete e.burn.tail
  if(e.burn?.anchor===k){
   if(e.burn.tail)e.burn={...e.burn.tail,next:e.burn.next}
   else delete e.burn
  }
  russVerlust52(e,k)
  if(e.glow?.anchor===k)delete e.glow
  sturz.abtrennen(s,e,k,dir,Math.min(9,2+push),pose)
  if(k===zone)last.sever={limb:k.startsWith('arm')?'arm':'leg',side:seite(k)}
 }
 // Erst der tödliche Kontakt entscheidet. Bei Schrot zählt nur der
 // Kopfanteil derselben Patrone. Der Drucktest stammt von vor dem Bruch.
 const voll=zone==='head'&&direct&&grade>=.43
 const massiv=voll&&faktor>=.72&&(
   load==='slug'||profil?.grosskaliber||profil?.schwer&&stress>=102&&distance<=12||
   korn&&distance<=6&&load!=='bird'&&w.shot.zones.head>=36)
 const druck=o.exposure?.head>=155
 if(!e.hp&&!e.visor&&!shielded&&material!=='visor'&&material!=='shield'&&
    (druck||voll&&(o.explosive||profil?.praezision||massiv))){
  w.missing.head=true;last.headBreak=true;russVerlust52(e,'head')
  if(zone!=='head'&&pose)w.kopf52=kopfkontakt52(pose,pose.head,dir)
  last.kopfStufe=voll&&profil?.grosskaliber&&faktor>=.72||druck?3:
    profil?.praezision||massiv||o.druck>=35?2:1
  w.bruch53=druck||o.explosive?'druck':korn?'garbe':profil?.grosskaliber?'gross':'punkt'
  if(!e.helmetOff)e.helmAb=t
  e.helmetOff=true
 }
 if(e.helmAb===t&&!e.parts?.helmet)sturz.abtrennen(s,e,'helmet',dir,Math.min(6,push+1),pose)
 return last
}

// Sichtproben vor dem Bruch. Die volle Fläche erhält den bisherigen Schaden,
// eine einzelne sichtbare Hand nur deren Anteil am Körper.
export function exponiert(s,e,src,reach,power,kurve){
 const p=koerper(e,s.t),exposure={},body=p.abdomen
 let visible=0,anteilig=0
 for(const [zone,anteil] of [['head',.12],['chest',.34],['abdomen',.22],['legL',.09],['legR',.09],['armL',.07],['armR',.07]]){
  if(e.impact?.missing[zone]&&!e.impact.schnitt52?.[zone])continue
  const q=p[zone],d=len(q,src)
  if(d>=reach||!clear(s,src,q,.001))continue
  exposure[zone]=Math.max(0,kurve?kurve(d):power*(1-d/reach));visible+=anteil
  anteilig+=anteil*exposure[zone]
 }
 return {body,exposure,visible:Math.min(1,visible),anteilig}
}
