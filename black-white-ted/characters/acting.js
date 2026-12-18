import {clamp,mix,ramp,arc,arm,aim} from './kinetics.js'
const {min,max,sin,cos,atan2,hypot,abs,exp,PI}=Math
const signed=n=>min(1,max(-1,n))

// Augen führen, der Kopf folgt. Seitlich wird der Blick begrenzt. Bei einer
// Wendung um 180° bleibt die Figur dem gewählten Gegner nicht rückwärts zugewandt.
function gaze(b,a,dt){
  const obj=a.lookAt
  let x=0,y=0
  if(obj&&Number.isFinite(obj.x)&&Number.isFinite(a.x)){
    const dx=obj.x-a.x,dz=obj.z-a.z,d=hypot(dx,dz)||.1
    const theta=atan2(dx,dz)-(a.yaw||0)
    const forward=cos(theta)
    x=signed(sin(theta)*1.43)*ramp(forward,-.93,-.16)
    y=signed(((obj.y||0)-(a.y||0)-.15)*1.83/d)*ramp(forward,-.54,.02)
  }
  if(a.state==='win'||a.state==='loss')x=y=0
  const eye=1-exp(-dt*23),neck=1-exp(-dt*9.8)
  b.aimX=mix(b.aimX||0,x,eye)
  b.aimY=mix(b.aimY||0,y,eye)
  b.looking=mix(b.looking||0,x,neck)
  b.nodding=mix(b.nodding||0,y,neck)
}

export function acting(b,a,dt,pose){
  const {strike,prep,walk,win,guard,hurt,breath}=pose
  gaze(b,a,dt)
  const t=b.clock,cue=b.lastPoseTime
  const force=a.reaction?.blocked?.23:a.reaction?.heavy?1:.77
  const hit=(hurt?1-ramp(a.t||0,.037,max(.12,a.duration||.2)):0)*force
  const recoil=(a.rebound||0)/.14
  const winTime=win?ramp(cue,0,.49):0
  const close=a.state==='carry'||a.state==='grab'
  const diving=['launch','air','plunge'].includes(a.state)
  const effort=clamp(strike+.9*prep+recoil*.63+(guard?.54:close?.47:diving?.35:0))
  const side=a.reaction?sin(a.reaction.yaw-(a.yaw||0)):0
  const attention=(1-winTime)*(1-.74*effort)*(1-.79*hit)
  b.head.rotation.y+=b.looking*attention*.33+side*hit*.14
  b.head.rotation.x-=b.nodding*attention*.244
  b.head.rotation.x+=hit*.28+(close?.135:0)
  b.head.rotation.z-=side*hit*.171
  if(b.id===3){
    for(let i=0;i<2;i++){
      const s=i?1:-1
      b.pupils[i].position.x+=.024*b.aimX+.008*sin(2*t)*winTime
      b.pupils[i].position.y=.004+.01*b.aimY-.009*effort
      b.pupils[i].scale.x*=1-.36*effort+.31*hit
      b.eyes[i].scale.y*=max(.075,1-.34*effort-.88*hit-.39*winTime)
      b.ears[i].rotation.z-=s*(.49*effort+.69*hit)
      b.ears[i].rotation.x=-.27*hit+.32*winTime*max(0,sin(4*t+s))
    }
    b.jaw.rotation.x+=.22*effort+.29*hit
    b.head.rotation.y+=.23*winTime*sin(3.2*cue)
    b.head.rotation.x+=.14*winTime*cos(cue*5)
    b.paws[1].position.y+=.091*winTime*max(0,sin(5*cue))
    return
  }
  if(!b.brows)return
  const martin=b.id===0,diana=b.id===1
  const smile=winTime*(.81+.19*cos(4*cue))
  const blink=diana?arc(clamp((cue-.57)/.28))*winTime:0
  const aim=b.aimX*.015+.0021*cos(t*1.77)+(b.turn||0)*.011
  for(let i=0;i<2;i++){
    const s=i?1:-1
    const dominance=martin?i===0:diana?i===1:i===0
    const brow=b.brows[i]
    brow.rotation.z=s*(effort*(martin?.273:.21)+.034*breath+.16*hit-.116*smile)
    brow.position.y=.047+(martin?.004:diana?.005:.009)
      -.008*effort+.008*hit+.002*s*breath+(dominance?.01:-.004)*smile
    b.irises[i].position.set(aim-.008*hit*side,.008*b.aimY-.003*effort,0)
    b.irises[i].scale.x=1-.15*effort+.17*hit
    b.eyes[i].scale.y*=max(.074,1-effort*(martin?.29:.21)-hit*(dominance?.87:.61)
      -(i?blink:0)-(martin?.17:.061)*smile)
  }
  const opening=clamp((martin?.47:diana?.76:.29)*strike+.79*hit+(diana?.51:.19)*smile)
  b.mouth.scale.set(1+.088*smile-.14*hit,1-.23*effort+.25*smile,1)
  b.mouth.rotation.z=(martin?-.104:diana?.095:.067)*smile-.083*side*hit-.028*effort
  b.lowerLip.position.y=-.0136*opening
  b.opening.scale.set(max(.001,ramp(opening,0,.29)),max(.001,opening),1)
  b.opening.position.y=(martin?.006:.001)*(1-opening)
  b.head.rotation.x+=smile*(martin?-.15:diana?.097:.086)*sin(cue*4.3)
  b.head.rotation.z+=smile*(martin?-.137:diana?.178:-.168)
  if(martin){
    b.body.rotation.x+=.085*hit+.039*close
    b.head.rotation.y-=.19*smile
  }else if(diana){
    b.head.rotation.y+=.11*smile*cos(cue*3.9)
    b.body.rotation.z+=.077*hit
  }else{
    b.head.rotation.y+=.29*smile*sin(cue*2.1)
    b.head.rotation.x-=.052*effort
    b.body.rotation.z-=.21*hit
  }
}

// Diese Bewegung liegt nach dem Grundschritt. Die Handkette folgt der Pose,
// auch wenn das Modell im Nahbild separat gezeichnet wird.
export function salute(b,a){
  if(a.state!=='win')return
  const t=b.lastPoseTime,raise=ramp(t,.11,.74),[r,l]=b.limbs
  if(b.id===0){
    arm(l,raise,-.94,-1.89-.17*cos(t*4),-.13,.45)
    l.palm.rotation.y+=.32*raise
    b.hips.rotation.y-=.22*raise
  }else if(b.id===1){
    b.body.rotation.y+=.38*raise
    arm(l,raise,-1.24,-1.07,.13,.62)
    l.palm.rotation.z+=raise*(.47+.21*sin(5*t))
    aim(b,r,raise,-.96,.56,-.19)
    aim(b,l,raise,.94,.57,-.13)
  }else if(b.id===2){
    const bow=arc(clamp((t-.52)/.83))
    b.body.rotation.x+=.31*bow
    b.head.rotation.x-=.112*bow
    r.palm.rotation.z-=.61*raise
    l.palm.rotation.z+=.61*raise
  }else{
    arm(l,raise,-.26,-.91,.076,.72)
    for(let n=0;n<l.claws.length;n++)l.claws[n].rotation.x+=(n?1:-1)*.28*raise*sin(t*6)
  }
}