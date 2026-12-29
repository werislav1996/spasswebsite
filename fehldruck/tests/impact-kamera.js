// Nur vom lokalen Bildtest in die echte Spielschleife eingefügt.
// Spieler und Ziel starten in reproduzierbarer Entfernung. Ohne Aufruf
// von injure, explode oder KI-Interna, mit normalem Waffen- und Flugweg.
let probeScene,probeVictim,probeStart,probeEvents=[],probeLast
const probeTick=(n,sample=false,halten=false)=>{
 for(let i=0;i<n;i++){
  // Der erste Treffer lässt die Wache seitlich aus dem Strahl laufen.
  // Wie bei einer Mausbewegung während des Feuerns dem Oberkörper folgen.
  if(halten&&probeVictim.hp>0){
   const p=probePose(probeVictim,s.t).chest
   probeAim(p.x,p.y,p.z)
  }
  const input=sample&&!i?controls.sample(performance.now()+10):halten?{fire:true}:{}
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
  const weapon=room||desk?'rocket':kind==='strahl'?'flamer':['arm','kopf','spreng','glut'].includes(kind)?'m82':'pistol'
  const g=probeGun(weapon)
  if(kind==='strahl')g.alt=true
  if(['brand','glut','spreng'].includes(kind)){
   g.selected=kind==='spreng'?'explosive':'fire'
   probeRounds(g,Array(g.mag).fill(g.selected))
  }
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
  if(['spuren','strahl','glut','spreng'].includes(kind)){
   Object.assign(s.p,{x:18.18,z:kind==='strahl'?56.67:55.74})
   e.stun=s.t+.75
  }
  if(kind==='naehe'){
   options.gore='extreme'
   const m=probeGun('m82')
   s.w.slot=1;s.w.slots[1]=m
   Object.assign(s.p,{x:18.05,z:54.62})
   Object.assign(s.enemies[2],{x:18.84,y:0,z:52.74,stun:100,yaw:Math.PI})
  }
  this.aim()
  render(0)
 },
 aim(){
  const e=probeVictim
  if(probeScene==='redaktion')probeAim(96.36,5.71,18.2)
  else if(probeScene==='zimmer')probeAim(23.6,11.45,6.76)
  else if(probeScene==='arm')probeAim(e.x+.31*Math.cos(e.yaw),e.y+1.29,e.z+.31*Math.sin(e.yaw))
  else if(probeScene==='spuren'){
   const k=s.stats.shots?'chest':'armR'
   const q=probePose(e,s.t)[k]
   probeAim(q.x,q.y,q.z)
  }
  else if(['glut','strahl'].includes(probeScene))probeAim(e.x,e.y+1.23,e.z)
  else if(probeScene==='naehe')probeAim(e.x,e.y+1.24,e.z)
  else if(probeScene==='kopf'||probeScene==='spreng')probeAim(e.x,e.y+1.69,e.z)
  else if(probeScene==='brand')probeAim(e.x+.038,e.y+1.23,e.z)
  else probeAim(e.x-.153,e.y+.46,e.z+.035)
 },
 sample(){probeTick(1,true)},
 halten(n){probeTick(n,false,true)},
 tick(n){probeTick(n)},
 frame(gore){
  if(gore)options.gore=gore
  const e=probeVictim,r=actors.rigs[e.id],dt=s.t-probeLast
  // Nach dem Schuss dem Ziel links neben dem zurücklaufenden Zielfernrohr
  // folgen. Das Sichtfeld bleibt bei der im Spiel einstellbaren Brennweite.
  if(s.stats.shots&&['arm','kopf'].includes(probeScene)){
   s.p.yaw=.284;s.p.pitch=probeScene==='arm'?-.19:-.097
  }
  if(s.stats.shots&&['glut','strahl','spuren','spreng'].includes(probeScene)){
   probeAim(e.x+.56,e.y+(e.hp?1.07:Math.max(.35,1.4-(s.t-e.dead)*1.8)),e.z-.32)
  }
  if(s.stats.shots&&probeScene==='redaktion')probeAim(96.81,5.95,18.65)
  if(s.stats.shots&&probeScene==='zimmer')probeAim(21.59,11.17,7.8)
  render(dt);probeLast=s.t
  // Nach dem Ausweichen liegt die Wache oft hinter der Holzkiste.
  // Für die Nachbrandprobe die freie Sicht der Laborkamera verwenden.
  // Spieler, Schussrichtung und Körper bleiben in der Originalwelt.
  if(probeScene==='strahl'&&!e.hp&&typeof probeKamera==='function'){
   const p=probeSturz(e)?.chest||e
   const k={winkel:-.45,neigung:.68,abstand:2.72}
   const y=p.y+.2
   probeKamera(s,p,k,y)
   const d=k.abstand*Math.cos(k.neigung)
   camera.position.set(p.x-d*Math.sin(k.winkel),y+k.abstand*Math.sin(k.neigung),p.z+d*Math.cos(k.winkel))
   if(!probeSicht(s,p,camera.position))throw Error('Laborkamera hinter Deckung')
   camera.rotation.set(-k.neigung,-k.winkel,0,'YXZ')
   camera.updateMatrixWorld()
   actors.update(s,0,{...options,camera,spielansicht:true,viewHeight:renderer.domElement.height})
   renderer.render(scene,camera)
  }
  const visible=name=>!!r.extras?.get(name)?.visible
  const state={t:+(s.t-probeStart).toFixed(3),hp:e.hp,posture:e.impact?.posture,
   sidearm:visible('Pistole im Holster'),pistol:e.impact?.pistol||false,weapon:r.weapon.visible,
   held:r.equipped||r.job?.id,head:r.head.visible,arm:r.limbs[0].arm.visible,
   loose:visible('Lose Teile · armR'),drop:!!e.drop,burn:e.burn?.anchor||!!e.burn,
   spuren:e.impact?.spuren?.map(a=>a.zone)||[],stufe:e.impact?.last?.kopfStufe,
   russ:e.russ?.stufe,glut:e.glow?.until>s.t,flamme:e.glow?.bisFlamme>s.t,
   detail:e.impact?.last?.detail,tropfen:s.faehrte51?.length||0,lache:!!e.impact?.lache,kills:s.stats.kills,
   gore:options.gore,low:options.low,shots:s.stats.shots,events:probeEvents.splice(0),
   marks:Object.keys(s.damage||{}),yaw:e.yaw,gun:s.w.slots[s.w.slot]?.id}
  if(probeScene==='naehe'){
   const bild=document.createElement('canvas'),view=renderer.domElement
   bild.width=view.width;bild.height=view.height
   const c=bild.getContext('2d')
   c.drawImage(view,0,0);c.drawImage($('overlay'),0,0,bild.width,bild.height)
   state.spritzer=scene.getObjectByName('Spritzer · Uniform und Gerät')?.count||0
   return {state,image:bild.toDataURL('image/jpeg',.94)}
  }
  return {state,image:renderer.domElement.toDataURL('image/jpeg',.90)}
 }
}
