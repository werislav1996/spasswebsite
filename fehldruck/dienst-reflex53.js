import {regulaer,unten,haende} from './impact-pose.js'
import {releasePair,abbruchBrandhilfe} from './dienst-hilfe.js'
import {zustand} from './impact.js'
import {heldDuty,rank} from './dienst.js'
import {add,clear,sound} from './space.js'
import {verlust51} from './impact-teile.js'
import {profil53} from './reaktionsprofil53.js'
import {profile} from './impact-profile.js'

const ausgenommen=new Set(['bar','saw','taser','throwing','gletscher','alpenblick','gaemse','hornisse'])
// Nur das tatsächlich zurückgelegte freie Stück zählt. Beim Flug im Fokus
// liegt der Fuss der Projektion in genau einem Teilstück. Deckung zwischen
// der Bahn und dem Kopf schliesst auch seitliche Reaktionen aus.
export function vorbeiflug53(s,start,v,hit,a,active){
 if(s.armory!==5||s.duel||!profile[a.id]||ausgenommen.has(a.id)||!profil53(a.id,a.load).hub)return
 const xy=v.x*v.x+v.z*v.z
 if(xy<.1)return
 const radius=profile[a.id].grosskaliber?1.32:profile[a.id].schwer?1.08:.87
 for(const e of s.enemies){
  if(e===hit.victim||e.kind!=='guard'||e.hp<=0||e.vorbei53?.at>s.t-2.28||e.hit>s.t-.54)continue
  const x=e.x-start.x,z=e.z-start.z,u=(x*v.x+z*v.z)/xy
  if(u<0||u>=hit.d)continue
  const h=e.y+1.51-(e.duck||0)-Math.max(.479*(e.bodengriff||0),e.behandlung!=null?.194:0),dx=u*v.x-x,dz=u*v.z-z,dy=start.y+v.y*u-h
  if(dx*dx+dz*dz+dy*dy>radius*radius||!active(s,e)||!regulaer(s,e)||unten(e)||
    e.burn||e.schlaf||e.resigned||e.shield||e.hazardGoal||e.stun>s.t||e.schreckBis>s.t||
    !clear(s,add(start,v,u),{x:e.x,y:h,z:e.z},.001))continue
  e.vorbei53={at:s.t,seite:dx*Math.cos(e.yaw)+dz*Math.sin(e.yaw)>0?1:-1,aktiv:false}
 }
}

// Die 52 ms Vorlauf lassen spätere Körner einer Garbe zuerst ankommen.
// Kein neuer Treffer, kein Alarmpunkt und keine Kenntnis des Schützen.
export function ausweichen53(s,e,emit,ruf){
 const q=e.vorbei53,t=s.t
 if(!q||q.aktiv||t<q.at+.052)return
 if(t>q.at+.2||e.stun>t||e.hit>=q.at||e.schreckBis>t||e.burn||e.resigned||e.fetch||
   e.tactic||e.versorgungSeit!=null||e.hazardGoal||unten(e)||
   e.rescuedBy!=null||haende(e)<2||!regulaer(s,e)){
  delete e.vorbei53
  return
 }
 if(e.assisting!=null)releasePair(s,e,true)
 if(e.hilftBrand!=null)abbruchBrandhilfe(s,s.enemies[e.hilftBrand])
 q.aktiv=true
 const veteran=rank(e,s)
 zustand(s,e).clock=t
 e.aim=null;e.wind=e.burstLeft=0
 e.stun=Math.max(e.stun,t+(veteran?.126:.259))
 e.shot=Math.max(e.shot,t+(veteran?.28:.44))
 sound(emit,'hilfe51',{x:e.x,y:e.y+1.38,z:e.z},{action:'duck',target:e.id})
 if(e.state==='combat'&&!(s.duckRuf53>t-3.1)){
  ruf(s,e,veteran||e.id%2?'Köpfe runter!':'Knapp vorbei!',emit)
  s.duckRuf53=t
 }
}

const magazin=new Set(['pistol','compact','mp','uzi','akm','sg550','rifle','carbine','lmg'])
export function ladestopp53(s,e,h,pose,emit,ruf){
 if(!pose||!h||h.aktion!=='reload'||!e.hp||e.reload<=s.t||!e.impact?.flinchUntil||
   e.impact.flinchUntil<s.t+.349||h.load==='soft'||h.material!=='body'||h.stress<31||h.damage<14||
   e.zeug51?.some(q=>q.art==='magazin'))return
 const job=heldDuty(e,s)
 if(!magazin.has(job?.id))return
 // Nur während des Magazinwechsels. Das fallende Magazin enthält keine
 // Beute. Ein erneuter Griff nach der Reserve verlängert den Ladezyklus.
 const rest=e.reload-s.t
 if(rest<.38||rest>job.reload+.22)return
 const links=e.impact.hand===1
 verlust51(s,e,pose,{lader53:links?'handL':'handR'})
 if(!e.zeug51?.some(q=>q.art==='magazin'))return
 e.reload=Math.min(s.t+3.95,e.reload+.51)
 if(e.impact.reloadUntil>s.t)e.impact.reloadUntil=e.reload
 e.stun=Math.max(e.stun,s.t+.415)
 h.lader53=true
 sound(emit,'hilfe51',pose[links?'handL':'handR'],{action:'slip',target:e.id})
 ruf(s,e,'Magazin verloren!',emit)
}
