import {arm,leg,brace,mounted,ramp,arc,clamp} from './kinetics.js'
const {PI,sin,cos}=Math

function sweep(b,p){
  const [r,l]=b.limbs,{hold:h,side:s,ready:w,hit:k,pass}=p
  // Bodensichel. Die Hand auf der Gegenseite bleibt unter der Schulter.
  brace(b,h,.365,.07,.103)
  const trail=s<0?l:r,foot=s<0?r:l
  b.hips.rotation.y+=s*(.67*w+(.32-1.09*ramp(pass))*k)
  b.body.rotation.x+=.89*h
  b.body.rotation.z-=.67*h*s
  b.head.rotation.x-=.58*h
  arm(trail,h,-.43,-.12,.51*s,-.74*s)
  arm(foot,h,.27,-.59,0,.83*s)
  leg(foot,h,-2.278+.9*k,2.52*(1-k)+.029,.386*s*w,.17*s,.713*k)
}

function vault(b,p){
  // Handstand vor der offenen Flanke. Die Höhe des Sprungs setzt die Simulation.
  const {side:s,hold:h,warning:w,travel:t,after}=p
  const rotation=.493*w+(p.waiting?0:.493+.507*ramp(t,.03,.99))
  const invert=sin(PI*rotation)
  b.hips.rotation.z=2*PI*rotation*s
  b.hips.position.y=.863+.489*invert*invert-.205*arc(after)
  b.body.rotation.x=.18*(1-invert)
  b.body.rotation.y=.17*invert
  for(const hand of b.limbs){
    arm(hand,h,-.11,-.17,.06,hand.a*(.77+2.13*invert))
    leg(hand,h,-.2+hand.a*.31,.18+.43*(1-invert),hand.a*(.28+.33*invert))
  }
}

function wave(b,p){
  const {hold:h,warning:w,travel:t}=p
  const slam=ramp(t,0,.68)
  const force=p.waiting?0:slam*h
  brace(b,h,.838-.39*slam,.113,.157)
  b.body.rotation.x+=.87*force-.32*w
  b.head.rotation.x-=.57*force
  for(const l of b.limbs)arm(l,h,-2.97+2.94*slam,-.27+.18*slam,0,l.a*.27)
}

function edge(b,p){
  const [r,l]=b.limbs,{hold:h,side:s,ready:w,hit:k}=p
  brace(b,h,.656,.188,.141)
  b.body.rotation.y+=s*(.67*w-.29*k)
  b.body.rotation.z+=s*.27*h
  b.head.rotation.y-=s*.51*w
  arm(r,h,.43-.95*k,-.94,.14,-.45)
  arm(l,h,-.87-.55*k,-.8+.66*k,.67*s-.35,.079)
  mounted(b,l,h,s*(.73-.51*k),-.14,1,true)
  b.shield.rotation.z+=s*h*(.72-.29*k)
}

function lob(b,p){
  const [r,l]=b.limbs,{hold:h,ready:w,hit:k,pass}=p
  b.body.rotation.y+=.74*k-.49*w
  b.body.rotation.x+=.47*k-.61*w
  b.head.rotation.x-=.34*k
  arm(r,h,-3.54+1.39*k,-1.06*w-.13,.17,-.29,.43*k)
  arm(l,h,-1.93+1.87*k,-.37,-.44,.359)
  mounted(b,r,h,.08,.99,1.35*k)
  r.palm.rotation.z+=.48*h*pass
}

function riposte(b,p){
  const [r,l]=b.limbs,{hold:h,ready:w,hit:k}=p
  b.body.rotation.x-=.183*w
  b.body.rotation.y-=.74*k
  arm(r,h,-.68-.61*k,-.99+.79*k,.085,-.121)
  arm(l,h,-.59+.42*k,-1.14,-.22,.157)
  mounted(b,r,h,1-k*.72,.057,.03+1.07*k)
  l.palm.rotation.z-=.78*w
}

function clampArms(b,p){
  const {hold:h,hit:k,after}=p
  brace(b,h,.691,-.14,.131)
  b.body.rotation.x+=.35*k-.39*arc(after)
  for(const l of b.limbs)arm(l,h,-1.39,-.22-.42*k,l.a*(1.04-1.41*k),l.a*(.55-.49*k))
}

function curve(b,p){
  const {hold:h,side:s,travel:t}=p
  const roll=s*h*(.35+.29*arc(t))
  brace(b,h,.572,-.249,.097)
  b.body.rotation.set(.49,-.34*roll,-roll)
  b.hips.position.x+=.15*roll
  b.head.rotation.y+=roll
  for(const l of b.limbs){
    const inner=l.a===s
    arm(l,h,inner?.07:.69,inner?-.237:-.73,.16*s,l.a*(inner?.61:1.29))
  }
  for(const wheel of b.wheels)wheel.rotation.x+=t*22
}

function feint(b,p){
  const {hold:h,side:s,hit:k,u,waiting}=p
  const fake=waiting?arc(clamp((u-.18)/.355)):0
  const front=b.limbs[s<0?1:0],back=b.limbs[s<0?0:1]
  const wind=waiting?ramp(u,.43,.92):1-k
  b.body.rotation.y+=s*(.49*fake+.93*wind-.77*k)
  b.body.rotation.z-=s*(.19*fake+.28*k)
  b.hips.position.z+=.146*fake
  arm(front,h,-.47-.84*fake,-1.93+1.5*fake,.28*s,-.19*s)
  arm(back,h,-.58-.73*k,-1.08+.17*k,s*(.71*wind-.64*k),s*(.42+.74*wind))
}

function fault(b,p){
  const [r,l]=b.limbs,{hold:h,hit:k,ready:w}=p
  brace(b,h,.777-.193*k,-.093,.177)
  b.body.rotation.x+=.42*k-.31*w
  arm(r,h,-2.47+1.88*k,-.27+.14*k,.22,-.19)
  arm(l,h,-1.98+.46*k,-.61,-.44,.094)
  mounted(b,r,h,-.02,1-1.125*k,.33+.59*k)
}

function highJump(b,p){
  const {hold:h,waiting,travel:t,after}=p
  const air=waiting?0:arc(t)
  const sink=h*(1-air)
  brace(b,h,.385+.277*air,.055,.141)
  b.body.rotation.x+=.64*sink
  b.head.rotation.x-=.52*sink
  for(const l of b.limbs){
    const landing=waiting?0:ramp(t,.68,1)
    arm(l,h,.62-2.69*air-1.42*landing,-.38,l.a*.11,l.a*(.61+.31*air+.39*landing))
    l.knee.rotation.x+=.54*air
    l.arm.rotation.z+=l.a*arc(after)*.42
  }
}

function laser(b,p){
  const {hold:h,side:s,travel:t,after,waiting}=p
  // Während des Schwenks dreht die Simulation bereits die gesamte Drohne.
  const sweep=waiting||p.t<p.active?-.61:0
  b.body.rotation.set(0,0,0)
  b.hips.rotation.set(0,0,0)
  b.head.rotation.set(.267*h+.46*arc(after),s*sweep*h,-.287*s*h)
  for(const rotor of b.rotors)rotor.rotation.y+=t*23
}

function returnCut(b,p){
  const {hold:h,side:s,waiting,split,travel:t,u}=p
  const second=ramp(split,.03,.93)
  const pulse=waiting?arc(clamp((u-.12)/.28))+arc(clamp((u-.49)/.28)):0
  const turn=s*((1.27*t-.73)-1.35*second)
  b.body.rotation.y+=turn*h
  b.hips.rotation.y+=turn*h*.31
  b.head.rotation.y-=turn*.47*h
  brace(b,h,.605,-.23,.11)
  for(const l of b.limbs){
    const lead=l.a===s?t*(1-ramp(split,.43,.86)):ramp(split,.79,1)
    arm(l,h,-.62-.83*lead-.17*pulse,-.92+.64*lead,l.a*(.42-.8*lead),l.a*(.42+.36*pulse))
    mounted(b,l,h,l.a*(.91-1.44*lead),.49-.47*lead,.171+.94*lead)
  }
}

function linkBeam(b,p){
  const [r,l]=b.limbs,{hold:h,travel:t}=p
  brace(b,h,.687,.07,.119)
  const focus=p.waiting?0:ramp(t,.22,1)
  const pulse=arc(p.split)
  b.body.rotation.y+=p.ally*h*.72
  b.hips.rotation.y+=p.ally*h*.28
  arm(r,h,-.89-.59*focus,-.85+.76*focus,.33,-.126)
  arm(l,h,-.45-.81*focus,-1.69+1.12*focus,-.57,.14+.24*pulse)
  r.palm.rotation.x+=h*(1.33+.31*pulse)
  l.palm.rotation.z+=h*.93
  b.head.rotation.z+=h*.24
  b.body.rotation.x+=h*.164*cos(t*PI*2)
}

function flank(b,p){
  const [r,l]=b.limbs,{hold:h,side:s,ready:w,hit:k}=p
  brace(b,h,.544+.112*k,-.243*s,.125)
  b.body.rotation.set(.421+.21*k,s*(.81*w-.457*k),-.31*h*s)
  b.head.rotation.y-=s*.67*w
  b.hips.position.z+=.23*k
  arm(s<0?r:l,h,.27-1.71*k,-1.06+.99*k,-.47*s,.23*s)
  arm(s<0?l:r,h,.27,-.24,-.21*s,-.93*s)
}

function mortar(b,p){
  const {hold:h,side:s,waiting}=p
  brace(b,h,.582,.082,.195)
  b.body.rotation.x-=.443*h
  for(const l of b.limbs){
    const start=p.flight?.[l.a===s?1:0]?.start??(l.a===s?.32:.08)
    const fire=waiting?0:arc(clamp((p.t-start+.027)/.16))
    arm(l,h,-2.67+.43*fire,-.17,l.a*.18,l.a*.239)
    l.palm.rotation.x-=.232*h
    b.body.rotation.z+=l.a*.167*fire
  }
}

const actions=[sweep,vault,wave,edge,lob,riposte,clampArms,curve,feint,fault,highJump,laser,returnCut,linkBeam,flank,mortar]
export function variantPose(b,a,p){
  const {u,waiting,after,before}=p
  p.hold=waiting?ramp(u,0,.69):1-ramp(after,.15,1)
  p.warning=waiting?ramp(u,.06,.93):0
  p.flight=a.plan?.flight
  const beam=a.plan?.zones?.[0]
  if(b.id===13){
    const turn=beam?Math.atan2(beam.x2-beam.x,beam.z2-beam.z)-(a.yaw||0):0
    p.ally=Math.atan2(sin(turn),cos(turn))
    if(a.plan?.cut)p.hold=0
  }
  p.travel=waiting?0:b.id===7?clamp(p.t/p.end):before
  p.hit=waiting||b.id===5&&!a.plan?.parried?0:ramp(before,.15,1)*(1-ramp(after))
  actions[b.id](b,p)
  if(waiting){
    // Am Ende der Warnung ziehen Schultern und Kopf noch einmal kurz an.
    const lock=ramp(u,.71,.95)
    b.head.rotation.x-=.112*lock
    for(const l of b.limbs)l.elbow.rotation.x-=.156*lock
  }
}
