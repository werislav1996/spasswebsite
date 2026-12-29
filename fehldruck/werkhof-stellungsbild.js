import {bauLimit} from './werkhof-basis82.js'
import {hqHoehe} from './werkhof-plan.js'
import {posten,ladungen} from './werkhof-schutz.js'
import {black,charcoal,slate,steel,petrol} from './world-ink.js'

const gelb=0xffbe48

// Ein fester Pool für die Kartenposten. Bei Kauf, Abbau und Laden
// wechseln nur Sichtbarkeit und Transformation, nie die Geometrie.
function bauplatz({begin,end,box,cyl,halo,wire}){
 const draht=begin()
 for(let i=0;i<6;i++){
  const a=Math.PI*i/3,x=.85*Math.cos(a),z=.85*Math.sin(a)
  box(x,.35,z,.06,.7,.06,slate,6)
  box(x,.57,z,.07,.08,.07,gelb,12)
  for(let j=0;j<3;j++){
   const t=a+j*Math.PI/9
   halo(.85*Math.cos(t),.3,.85*Math.sin(t),.55,.58,.28,steel,6,0,-t+.25)
  }
 }
 end()
 const sensor=begin()
 cyl(0,.06,0,.75,.12,.75,slate,6)
 cyl(0,.42,0,.13,.74,.13,steel,6)
 cyl(0,.82,0,.31,.28,.31,charcoal,6)
 cyl(0,.99,0,.4,.07,.4,gelb,6)
 end()
 const licht=begin()
 cyl(0,.84,0,.32,.18,.32,petrol,12)
 end()
 const sockel=begin()
 for(let i=0;i<3;i++){
  const a=Math.PI*i*2/3,x=.39*Math.cos(a),z=.39*Math.sin(a)
  wire(0,1,0,x,.06,z,.063,steel)
  box(x,.05,z,.14,.1,.14,charcoal,6)
 }
 cyl(0,1,0,.27,.19,.27,slate,6)
 cyl(0,1.04,0,.28,.05,.28,gelb,6)
 end()
 const lauf=begin()
 box(0,0,0,.35,.23,.55,charcoal,6)
 box(-.2,-.04,0,.15,.25,.32,slate,6)
 box(.11,.05,-.29,.09,.08,.045,petrol,12)
 cyl(0,0,-.46,.072,.6,.072,black,6,Math.PI/2)
 cyl(0,0,-.68,.1,.11,.1,steel,6,Math.PI/2)
 end()
 const feuer=begin()
 box(0,0,-.85,.08,.08,.23,gelb,12)
 end()
 return b=>{
  draht.visible=b?.art==='draht'
  sensor.visible=b?.art==='sensor'
  licht.visible=sensor.visible&&!!b.rest
  sockel.visible=lauf.visible=b?.art==='wache'
  feuer.visible=lauf.visible&&b.zeit>.25
  if(!b)return
  const {x,y,z}=b
  if(draht.visible){
   draht.position.set(x,y,z)
   draht.scale.y=b.rest?1:.12
  }
  if(sensor.visible){
   sensor.position.set(x,y,z)
   licht.position.copy(sensor.position)
  }
  if(lauf.visible){
   sockel.position.set(x,y,z)
   lauf.position.set(x,y+1.18,z)
   lauf.rotation.set(b.rest||feuer.visible?b.pitch:-.55,-b.yaw,0,'YXZ')
   if(feuer.visible){feuer.position.copy(lauf.position);feuer.rotation.copy(lauf.rotation)}
  }
 }
}
// Alle gekauften Einbauten verwenden dieselben Material- und Zeichenpuffer
// wie der Hof. Sichtbarkeit und Gelenke folgen dem laufenden Spielstand.
export function stellungsbild(k){
 const {begin,end,box,cyl}=k
 const plätze=Array.from({length:bauLimit},()=>bauplatz(k))
 const türen=Object.entries(posten).map(([seite,p])=>{
  const {x,z,b,dx,dz}=p,winkel=Math.atan2(-dx,-dz)
  const sperre=begin()
  for(const a of [-1,1]){
   box(a*(b-.13),.57,0,.23,1.14,.28,slate,6)
   box(a*(b-.13),1.06,0,.24,.08,.29,petrol,12)
  }
  for(const y of [.32,.83]){
   box(0,y,0,b*2-.24,.28,.12,charcoal,6)
   for(let j=-3;j<=3;j++)box(j*(b-.4)/3,y,0,.2,.28,.135,gelb,6,0,0,-.45)
  }
  end();sperre.position.set(x,0,z);sperre.rotation.y=winkel
  const mine=begin()
  cyl(0,.08,0,.46,.14,.46,slate,6)
  cyl(0,.13,0,.48,.04,.48,gelb,12)
  cyl(0,.16,0,.34,.07,.34,charcoal,6)
  cyl(0,.21,0,.09,.036,.09,petrol,12)
  end();mine.position.set(x+2.6*dx,0,z+2.6*dz)
  const sockel=begin()
  box(0,.4,.15,.46,.28,.55,slate,6)
  cyl(0,.19,0,.16,.28,.16,black)
  cyl(0,.17,0,.23,.06,.23,gelb,6)
  end();sockel.position.set(x+.45*dx,2.58,z+.45*dz);sockel.rotation.y=winkel
  const turm=begin()
  box(0,0,0,.48,.26,.53,charcoal,6)
  box(-.25,-.03,.03,.16,.27,.33,slate,6)
  box(.15,.05,-.27,.1,.08,.025,petrol,12)
  cyl(0,0,-.46,.08,.6,.08,black,6,Math.PI/2)
  cyl(0,0,-.68,.11,.12,.11,steel,6,Math.PI/2)
  end();turm.position.copy(sockel.position)
  const feuer=begin()
  box(0,0,-.85,.08,.08,.23,gelb,12)
  end();feuer.position.copy(sockel.position)
  return (s,v)=>{
   const q=v?.posten[seite]
   sperre.visible=!!q?.halt;mine.visible=!!q?.mine
   if(sperre.visible){
    const inTür=s.p.y<1&&Math.abs((s.p.x-x)*dz-(s.p.z-z)*dx)<b
    const abstand=Math.abs((s.p.x-x)*dx+(s.p.z-z)*dz)
    sperre.position.y=inTür?-1.13*Math.max(0,Math.min(1,2-abstand)):0
   }
   sockel.visible=turm.visible=!!q?.geschütz
   feuer.visible=turm.visible&&q.zeit>.25
   if(turm.visible){
    turm.rotation.set(q.schuss||feuer.visible?q.pitch:-.58,-q.yaw,0,'YXZ')
    if(feuer.visible)feuer.rotation.copy(turm.rotation)
   }
  }
 })
 const strasse=Object.entries(ladungen).map(([seite,p])=>{
  const platte=begin()
  box(0,.05,0,2.55,.1,.59,charcoal,6)
  for(let j=-3;j<=3;j++)box(j*.36,.11,0,.15,.033,.59,j?gelb:petrol,12)
  end();platte.position.set(p.x,0,p.z)
  return v=>{platte.visible=!!v?.ladungen[seite]}
 })
 const panzer=begin()
 for(const a of [-1,1])for(const b of [-1,1]){
  box(a*.963,.91,8+b*.665,.18,1.82,.18,slate,6)
  box(a*.963,1.1,8+b*.665,.19,.16,.19,gelb,6)
 }
 end()
 panzer.position.y=hqHoehe
 const service=begin()
 box(0,1.2,8.75,.64,.58,.18,charcoal,6)
 for(const a of [-1,1])box(0,1.2,8.85,a<0?.35:.1,a<0?.1:.35,.04,petrol,12)
 end();service.position.y=hqHoehe
 const rahmen=[1000,1150].map((grenze,i)=>{
  const ring=begin(),y=i?1.74:.15
  for(const a of [-1,1]){
   box(0,y,8+a*.755,2.16,.12,.11,steel,6)
   box(a*1.04,y,8,.11,.12,1.54,steel,6)
   box(0,y,8+a*.815,.45,.05,.022,petrol,12)
  }
  end()
  ring.position.y=hqHoehe
  return h=>{ring.visible=h.maxHp>grenze}
 })
 return s=>{
  const h=s.hof,v=h.versorgung
  service.visible=v?.wartung!==undefined
  for(let i=0;i<plätze.length;i++)plätze[i](v?.bauten?.[i])
  for(const tür of türen)tür(s,v)
  for(const platte of strasse)platte(v)
  for(const ring of rahmen)ring(h)
  panzer.visible=!!v?.panzer
 }
}
