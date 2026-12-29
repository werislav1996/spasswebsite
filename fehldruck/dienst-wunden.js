import {gueltigesDetail} from './impact-zonen.js'
import {zonen} from './impact-pose.js'

// Frische schwere Verletzungen führen zu Schonhaltung. Bereits bestehende
// Einschränkungen einzelner Glieder bleiben unabhängig davon wirksam.
export function schonung(e,t){
 if(e.hit==null||e.hit<0||e.hit>t||e.hp<=0||e.hp>28||e.kind!=='guard'||
    e.verbandAt>=e.hit||e.board||e.escaped||e.resigned||e.ko)return 0
 return Math.min(1,(t-e.hit)*6)*Math.max(0,Math.min(1,(e.hit+8-t)/2))
}

// Ältere Speicherstände enthalten keine Behandlungszeit. Auch im Konvoi
// müssen beide Enden eines Griffs aufeinander zeigen.
export function wundstand(s){
 const zeit=t=>Number.isFinite(t)&&t>=0&&t<=s.t+.01
 return s.enemies.every(e=>{
  if(!e||e.verbandAt!=null&&!zeit(e.verbandAt)||
    e.deckCheck!=null&&(!Number.isFinite(e.deckCheck)||e.deckCheck<0||e.deckCheck>s.t+.6))return false
  if(e.verbandZone!=null&&(e.verbandAt==null||!zonen.includes(e.verbandZone))||
    e.verbandTeil!=null&&(!e.verbandZone||!gueltigesDetail({zone:e.verbandZone,detail:e.verbandTeil})))return false
  if(e.schreckBis!=null&&(!Number.isFinite(e.schreckBis)||e.schreckBis<0||e.schreckBis>s.t+1.22)||
    e.schreckZiel!=null&&(e.schreckBis==null||![e.schreckZiel.x,e.schreckZiel.y,e.schreckZiel.z].every(Number.isFinite)||
     Math.hypot(e.schreckZiel.x-e.x,e.schreckZiel.y-e.y,e.schreckZiel.z-e.z)>10))return false
  if(e.bergungAb!=null&&(!Number.isFinite(e.bergungAb)||e.bergungAb<0||e.bergungAb>s.t+.33))return false
  if(e.hilferuf!=null&&!zeit(e.hilferuf)||e.versorgungSeit!=null&&(!zeit(e.versorgungSeit)||e.hp<=0||
    e.assisting!=null||e.rescuedBy!=null||e.burn||e.hilftBrand!=null))return false
  if(e.loeschenSeit!=null&&(e.hilftBrand==null||!zeit(e.loeschenSeit)))return false
  if(e.hilftBrand!=null){
   const b=s.enemies[e.hilftBrand]
   if(!Number.isInteger(e.hilftBrand)||!b?.burn||b===e||e.hp<=0||b.hp<=0||b.group!==e.group||
    e.burn||e.assisting!=null||e.rescuedBy!=null||
    s.enemies.some(q=>q!==e&&q?.hilftBrand===b.id))return false
  }
  if(e.bodengriff!=null&&(!Number.isFinite(e.bodengriff)||e.bodengriff<0||e.bodengriff>1||e.assisting==null))return false
  if(e.assisting!=null){
   const b=s.enemies[e.assisting],p=e.aidGoal
   if(!Number.isInteger(e.assisting)||!b||b===e||b.rescuedBy!==e.id||e.rescuedBy!=null||
      !p||![p.x,p.y,p.z,e.aidUntil].every(Number.isFinite))return false
  }
  if(e.rescuedBy!=null&&(!Number.isInteger(e.rescuedBy)||s.enemies[e.rescuedBy]?.assisting!==e.id))return false
  if(e.behandlung==null)return true
  return e.assisting!=null&&zeit(e.behandlung)&&e.aidUntil>=e.behandlung&&e.aidUntil<=e.behandlung+1.5
 })
}
