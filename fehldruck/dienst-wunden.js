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
