// Eine Last je tatsächlichem Eintritt. Diese Tabelle enthält weder die
// Waffen-HP noch Sprengradien. Der dritte Wert ist das Arcade-Gewicht.
import {koerper,seite,glieder,regulaer,hatReserve,gehfaehig,haende,intakt} from './impact-pose.js'
import {duty} from './dienst.js'
import {clear,vec,clamp,len,wall} from './space.js'
import * as sturz from './dienst-sturz.js'

export const profile=Object.freeze(Object.fromEntries([
 ['pistol compact dual shield',55,.10],['mp mp5 uzi',50,.20],['revolver eagle',105,.50],
 ['carbine sg550 akm',70,.30],['lever',100,.50],['lmg',75,.30],['pump double rotation repetier automatik',20,.60],
 ['slug',125,.60],['rifle fern',135,.50],['m82',180,.75],['gatling',60,.75],
 ['bow',64,.20],['nail',34,.10],['rivet',84,.35]
].flatMap(([ids,stress,arcade])=>ids.split(' ').map(id=>[id,{stress,arcade}]))))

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
export function treffer(s,e,zone,at,id,o,raw,amount,material,distance,pose){
 if(!regulaer(s,e)||o.ko||!(amount>0)||o.thermal||(!o.direct&&!o.druck&&!o.explosive))return
 const w=zustand(s,e),t=s.t,grade=o.contact?.grade??1
 const dir=o.explosive&&o.source?vec(e.impactYaw):o.velocity||vec(e.impactYaw)
 const load=o.load||'normal',shielded=o.contact?.zone==='shield'
 const faktor=(o.kornAnteil??1)*clamp(amount/Math.max(.01,o.initial??raw))*(o.through&&!o.initial ? .52 : 1)*(shielded?.32:1)*
  (grade<.48?.26+grade:1)*clamp(1-(distance-24)/95,.46,1)
 const profil=profile[load==='slug'?'slug':id],korn=profil?.stress===20
 const serie=[id,o.serial??t,o.hand||'R',o.tube||0].join('/')
 const direct=o.direct&&!shielded
 let stress=direct&&profil?profil.stress*faktor:0
 let push=direct&&profil?(.52+profil.arcade*3+profil.stress*.014)*faktor:0
 if(load==='soft'){stress=0;push=0}
 if(id==='m82')push*=1.55
 if(o.druck)push=Math.max(push,o.still?0:Math.min(11,(o.impuls||0)*8.7))
 if(korn&&direct){
  if(w.shot?.id!==serie)w.shot={id:serie,zones:{},force:0}
  const n=w.shot.zones[zone]||0
  stress=Math.min(stress,130-n);w.shot.zones[zone]=n+stress
  push=Math.min(6.7,w.shot.force+push*(distance<=6?.68:.29));w.shot.force=push
 }
 if(['gatling','lmg','uzi','mp','mp5'].includes(id)&&push){
  const base=Math.max(0,(w.pressure||0)-12*(t-(w.pressureAt??t)))
  w.pressure=push=Math.min(id==='gatling'?6.6:3.8,base+push*.61);w.pressureAt=t
 }
 w.clock=t;w.flinchUntil=t+.35
 const last=w.last={at:t,point:{x:at.x,y:at.y,z:at.z},zone,dir:{x:dir.x,y:dir.y,z:dir.z},
  target:e.id,generation:e.generation||0,owner:o.owner||'world',id,load,serie,posture:o.contact?.posture||w.posture,
  material:material||(shielded?'shield':'body'),damage:amount,stress,impulse:push,lethal:!e.hp}
 for(const k of glieder){
  if(w.missing[k])continue
  const local=shielded?0:o.exposure?.[k]||0,value=(zone===k?stress:0)+local
  if(!value)continue
  w.damage[k]=Math.min(180,w.damage[k]+value)
  const cut=local>=118||zone===k&&direct&&faktor>=.78&&
   (stress>=100&&['m82','rifle','fern'].includes(id)||load==='slug'&&stress>=100||
    korn&&distance<=6&&w.shot.zones[k]>=100)
  if(!cut)continue
  w.missing[k]=true;w.damage[k]=Math.max(100,w.damage[k])
  if(e.burn?.anchor===k)delete e.burn
  sturz.abtrennen(s,e,k,dir,Math.min(9,2+push),pose)
  if(k===zone)last.sever={limb:k.startsWith('arm')?'arm':'leg',side:seite(k)}
 }
 if(!e.hp&&!e.visor&&!shielded&&material!=='visor'&&
   (zone==='head'&&direct&&grade>=.43&&(o.explosive||['rifle','fern','m82'].includes(id))||
    o.exposure?.head>=155)){
  w.missing.head=true;last.headBreak=true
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
  if(e.impact?.missing[zone])continue
  const q=p[zone],d=len(q,src)
  if(d>=reach||!clear(s,src,q,.001))continue
  exposure[zone]=Math.max(0,kurve?kurve(d):power*(1-d/reach));visible+=anteil
  anteilig+=anteil*exposure[zone]
 }
 return {body,exposure,visible:Math.min(1,visible),anteilig}
}
