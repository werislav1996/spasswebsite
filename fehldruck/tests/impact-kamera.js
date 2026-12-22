// Nur vom lokalen Bildtest in die echte Spielschleife eingefügt.
// Spieler und Ziel starten in reproduzierbarer Entfernung. Ohne Aufruf
// von injure, explode oder KI-Interna, mit normalem Waffen- und Flugweg.
let probeScene,probeVictim,probeStart,probeEvents=[],probeLast
const probeTick=(n,sample=false)=>{
 for(let i=0;i<n;i++){
  const input=sample&&!i?controls.sample(performance.now()+10):{}
  step(s,input,dt,e=>{
   if(['shot','blood','hostile','boom','damage','focusStart'].includes(e.type))
    probeEvents.push({t:s.t-probeStart,event:e.type,zone:e.bodyZone||e.zone,gun:e.id,who:e.target,from:e.attacker})
   emit(e)
  })
  controls.applied(s,input)
 }
}
function probeAim(x,y,z){
 const p=s.p,q=eyes(p)
 p.yaw=Math.atan2(x-q.x,q.z-z)
 p.pitch=Math.atan2(y-q.y,Math.hypot(x-q.x,z-q.z))
}
window.impactCamera={
 start(kind,mobile){
  const room=kind==='zimmer',desk=kind==='redaktion'
  begin(desk?fresh():room?fresh('tower'):fresh(null,'combat'))
  probeScene=kind;probeEvents=[];probeStart=probeLast=s.t=3
  Object.assign(options,{gore:'full',strip:'off',mobile,low:mobile,quality:mobile?'low':'high',assist:0,fov:55})
  const e=probeVictim=s.enemies[desk?12:room?13:1]
  for(const other of s.enemies)if(other!==e)other.stun=100
  // Der Spieler bleibt verwundbar im Hochhaus. Im freien Training ist die
  // vorhandene Option für schadensfreie Übungen aktiv.
  if(s.practice)s.trainingDamage=false
  const weapon=room||desk?'rocket':kind==='arm'||kind==='kopf'?'m82':'pistol'
  const g=probeGun(weapon)
  if(kind==='brand'){probeRounds(g,Array(g.mag).fill('fire'));g.selected='fire'}
  const slot=weapon==='pistol'?0:1
  s.w.slots[slot]=g
  Object.assign(s.w,{slot,draw:0,ready:0})
  Object.assign(e,{state:'combat',yaw:Math.PI,walk:0,lastSeen:s.t,seekAt:40,stun:s.t+.14})
  if(desk){
   s.t=probeStart=probeLast=9;s.stage=3;s.flags.shot=s.flags.call=true;s.vanAt=0
   Object.assign(s.p,{x:98.61,y:5,z:24.29})
   Object.assign(e,{x:94.72,y:5,z:18.96,stun:s.t+.14,lastSeen:s.t})
  }else if(room){
   Object.assign(s.p,{x:21.52,y:10,z:14.25})
   Object.assign(e,{x:19.55,y:10,z:8.72})
  }else{
   Object.assign(e,{x:18,y:0,z:53,yaw:Math.PI-(kind==='arm'?.62:0)})
   Object.assign(s.p,{x:kind==='boden'?18.86:18,y:0,z:53+(kind==='arm'?3.14:kind==='brand'?4.3:kind==='boden'?2.98:5.45)})
  }
  this.aim()
  render(0)
 },
 aim(){
  const e=probeVictim
  if(probeScene==='redaktion')probeAim(96.36,5.71,18.2)
  else if(probeScene==='zimmer')probeAim(23.6,11.45,6.76)
  else if(probeScene==='arm')probeAim(e.x+.31*Math.cos(e.yaw),e.y+1.29,e.z+.31*Math.sin(e.yaw))
  else if(probeScene==='kopf')probeAim(e.x,e.y+1.69,e.z)
  else if(probeScene==='brand')probeAim(e.x+.038,e.y+1.23,e.z)
  else probeAim(e.x-.153,e.y+.46,e.z+.035)
 },
 sample(){probeTick(1,true)},
 tick(n){probeTick(n)},
 frame(gore){
  if(gore)options.gore=gore
  const e=probeVictim,r=actors.rigs[e.id],dt=s.t-probeLast
  // Nach dem Schuss dem Ziel links neben dem zurücklaufenden Zielfernrohr
  // folgen. Das Sichtfeld bleibt bei der im Spiel einstellbaren Brennweite.
  if(s.stats.shots&&['arm','kopf'].includes(probeScene)){
   s.p.yaw=.284;s.p.pitch=probeScene==='arm'?-.19:-.097
  }
  if(s.stats.shots&&probeScene==='redaktion')probeAim(96.81,5.95,18.65)
  if(s.stats.shots&&probeScene==='zimmer')probeAim(21.59,11.17,7.8)
  render(dt);probeLast=s.t
  const visible=name=>!!r.extras?.get(name)?.visible
  const state={t:+(s.t-probeStart).toFixed(3),hp:e.hp,posture:e.impact?.posture,
   sidearm:visible('Pistole im Holster'),pistol:e.impact?.pistol||false,weapon:r.weapon.visible,
   held:r.equipped||r.job?.id,head:r.head.visible,arm:r.limbs[0].arm.visible,
   loose:visible('Lose Teile · armR'),drop:!!e.drop,burn:e.burn?.anchor||!!e.burn,
   gore:options.gore,low:options.low,shots:s.stats.shots,events:probeEvents.splice(0),
   marks:Object.keys(s.damage||{}),yaw:e.yaw,gun:s.w.slots[s.w.slot]?.id}
  return {state,image:renderer.domElement.toDataURL('image/jpeg',.90)}
 }
}
