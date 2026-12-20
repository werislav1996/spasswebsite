import {gripAt} from './contact.js'
import {arm,mix,ramp} from './kinetics.js'

// Last, Streckhöhe, Schritt, Beckendrehung, Schulterbogen und Dauer des Schubs.
// Der Gegner ist ab Wurfbeginn frei. Der Körper holt beim Griff aus.
const styles=[
  [.65,.83,.175,.16,.37,.105], // Martin stemmt
  [.69,.74,.302,.36,.88,.083], // Diana dreht
  [.76,.81,.206,.22,.48,.091], // Lara tritt vor
  [.73,.77,.127,.07,.18,.057]  // Ted schiebt
]
const {sin,cos,acos,atan2,hypot,min,max}=Math

// Die Hüfte dreht über dem Standbein. Das Knie folgt der Entfernung zum
// gesetzten Fuss. Während des Tragens bleibt der Laufschritt erhalten.
function plant(b,l,step,spread,lift,weight){
  const yaw=b.hips.rotation.y
  const x=l.a*(.135+spread)-b.hips.position.x,z=l.a*step-b.hips.position.z
  const side=cos(yaw)*x-sin(yaw)*z-l.a*.135,forward=sin(yaw)*x+cos(yaw)*z
  const down=b.hips.position.y-.147-lift
  const bend=acos(min(1,hypot(side,forward,down)/.744))
  const pitch=-atan2(forward,hypot(side,down)),roll=atan2(side,down)
  l.leg.rotation.set(mix(l.leg.rotation.x,pitch-bend,weight),0,mix(l.leg.rotation.z,roll,weight),'ZXY')
  l.knee.rotation.x=mix(l.knee.rotation.x,2*bend,weight)
  l.foot.rotation.set(mix(l.foot.rotation.x,-pitch-bend,weight),l.a*.13-yaw*weight,
    mix(l.foot.rotation.z,-roll,weight),'XZY')
}

export function throwPose(b,a,u){
  const [low,high,step,twist,arc,duration]=styles[b.id]
  const grab=a.state==='grab',cast=a.state==='throw',ted=b.id===3
  const grip=grab?ramp(u,0,.83):1
  const drive=cast?ramp(a.t,0,duration):0
  const swing=cast?ramp(a.t,.017,duration+.065):0
  const open=grab?1-grip:cast?ramp(a.t,0,.038):0
  const weight=cast?1-ramp(u,.57,1):grip
  const walk=cast?0:min(1,b.motion*1.52)
  const lean=cast?.23+drive*(ted?.28:.36):.24
  b.hips.position.y=mix(b.hips.position.y,mix(low,high,drive),weight*(1-walk*.63))
  b.hips.position.z+=weight*(b.id===1?.105:.05+.055*drive)
  b.hips.rotation.y=mix(b.hips.rotation.y,twist*(2*drive-1),weight)
  b.body.rotation.y=mix(b.body.rotation.y,twist*.6+arc*swing,weight)
  b.body.rotation.x=mix(b.body.rotation.x,lean,weight)
  b.head.rotation.y-=(b.hips.rotation.y+b.body.rotation.y)*.69*weight
  b.head.rotation.x-=weight*(lean-.15)
  const distance=max(.21,(a.carryReach??.92)-.215)
  for(const l of b.limbs){
    const side=l.a
    const advance=b.id===2&&side>0?.065*drive:0
    const lift=advance?sin(Math.PI*drive)*.066:0
    plant(b,l,step+advance,ted?.148:.079,lift,weight*(1-walk))
    arm(l,weight,-1.15+.49*swing,-.83+.61*drive,side*.18,side*(.32+.44*swing),-.13-.46*open)
    l.palm.rotation.y=side*weight*(.15+.67*open)
    if(l.palm.fingers)l.palm.fingers.rotation.z=side*1.32*open*(grab?1:weight)
    if(ted){
      l.claws.forEach((part,i)=>part.rotation.x=mix(part.rotation.x,(i?1:-1)*(.41-1.11*open),weight))
      l.ram.scale.y+=weight*drive*.64
      l.elbow.position.y-=weight*drive*.073
    }
    const hold=weight*(1-ramp(swing,.04,.9))
    if(hold)gripAt(b,l,side*((ted?.325:.24)+.18*open),1.49+.13*drive,distance+.26*drive,hold)
  }
}
