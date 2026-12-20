import {salute} from './acting.js'
import {weaponPose,buildUp} from './weaponPose.js'
import {striking,basicCue} from './strikes.js'
import {routePose} from './routes.js'
import {variantPose} from './variantPoses.js'
import {manoeuvre} from './manoeuvres.js'
import {timing,response} from './kinetics.js'
import {actuate} from './servos.js'
import {flourish,expression} from './performance.js'
import {physicalPose} from './physicalPose.js'
import {bossMotion} from './bosses.js'
import {pilotMotion} from './mech.js'
import {throwPose} from './throwPose.js'
const {abs,sin,cos,PI,min,max,acos,atan2,hypot}=Math
const sat=x=>min(1,max(0,x))
const ease=x=>{x=sat(x);return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
// Schlaghöhe, seitlicher Bogen, Vorspannung, Rücklauf des Handgelenks.
// Die Reihenfolge ist diejenige in combat/rules.js. Der Griff bleibt am Handknochen.
const handling=[
  [1.48,.57,1.04,.08],[1.52,.21,1.09,.16],[1.43,.37,.86,.09],[1.49,.74,1.13,.14],
  [1.4,.31,.8,.24],[1.44,.18,.81,.1],[1.6,.06,.54,.02],[1.35,.43,.83,.26],
  [1.34,.47,1.11,.32],[1.69,.08,.48,.03],[1.55,.08,.32,.17],[1.91,.24,.59,.07],
  [1.46,.51,.75,.26],[1.86,.62,.91,-.45],[1.5,.37,.67,.19],[1.62,.035,.46,.06],
  [1.55,.24,1.2,.23],[1.48,.83,.84,.49],[1.41,.08,.48,.19],[1.47,.12,.61,-.19],
  [1.56,.095,.47,.21],[1.58,.045,.52,-.22],[1.55,.047,.41,.29],[1.14,.54,.66,.63]
]
const attacks=new Set(['light','link','finish','heavy','charged','air','dash','counter','attack','special','finisher','launch','plunge','technique'])
const guards=new Set(['block'])
const falls=new Set(['fall','rise','dead','loss'])

// Zweigliedrige Beine. Die Fussspitze bleibt waagrecht, auch wenn sich das Becken senkt.
function stride(l,hip,step,lift,spread,twist,kick){
  const leg=.372, dy=max(.06,hip-.146-lift)
  const bend=acos(sat(hypot(step,dy,spread)/(2*leg)))
  const front=-atan2(step,dy)
  l.leg.rotation.set(front-bend-kick,twist*.15,atan2(spread,dy),'YXZ')
  l.knee.rotation.set(bend*2*(1-kick*.5),0,0)
  l.foot.rotation.set(-front-bend+lift*1.57,l.a*.16,-l.leg.rotation.z)
}

export function animate(b,a,dt){
  const state=a.state==='light'&&a.move?.name?a.move.name:(a.state||'idle')
  if(b.previous!==state){b.previous=state;b.lastPoseTime=0}
  b.lastPoseTime+=dt
  const t=state==='win'||state==='loss'?b.lastPoseTime:(a.t||0)
  const duration=a.duration>0?a.duration:1
  const u=sat(t/duration),speed=a.speed||0
  const hero=b.kind==='hero',boss=b.kind==='boss'
  const heavy=b.kind==='hero'?b.id===0||b.id===3:b.id===2||boss
  const variant=!hero&&a.variant&&(state==='windup'||state==='attack')
  const attacking=attacks.has(state)&&!variant, guard=guards.has(state)
  const carry=state==='carry', win=state==='win', spool=!variant&&(state==='windup'||state==='charge')
  const defensive=state==='dodge', hurt=state==='hurt'||state==='stun'
  const jumping=state==='jump'||state==='air'||state==='plunge'||state==='launch', running=state==='run'
  const kick=state==='air', spin=state==='special'
  const impact=a.active>0?a.active:state==='attack'?.086:duration*.36
  const after=a.end>impact?a.end:impact+.101
  // Bei Zeitlupe und Hitstop orientiert sich der Kontakt weiter an der aktiven Kampfzeit.
  const start=spin&&a.pulse>0?impact-Math.max(.046,(a.move?.gap||.2)-.12):impact*.36
  const recovery=spin&&a.pulse+1<a.move?.pulses?Math.min(.073,a.move.gap*.33):Math.max(.03,duration-after)
  const strike=attacking?ease((t-start)/Math.max(.01,impact-start))*(1-ease((t-after)/recovery)):0
  const draw=attacking?ease(t/(impact*.35))*(1-ease((t-impact*.35)/(impact*.6))):0
  const prep=variant?0:spool?(state==='windup'?ease(u/.81):ease(t/.2)):state==='attack'||state==='charged'?1-ease(t/impact):draw
  const wind=spool||attacking
  const stamp=a.pattern==='stamp', rush=a.tech==='charge'||a.tech==='leap'
  const ring=a.tech==='ring',shot=a.tech==='shot'||a.tech==='heal',pull=a.tech==='pull'
  const wide=state==='finisher'||state==='plunge'||state==='heavy'||state==='charged'||state==='special'||state==='charge'||state==='finish'||(boss&&!rush&&!shot&&!pull)||ring
  const hitHand=(state==='link'&&a.weapon<0)||(spin&&a.pulse%2)?1:-1
  const recoil=hurt?(a.reaction?.blocked?0:a.reaction?.heavy?.58:.36)*(1-ease(u)):0
  const dive=state==='throw'&&!b.releasing?1-ease(u):0
  const reach=state==='pickup'?sin(PI*u):0
  const drop=falls.has(state)&&!boss?(state==='rise'?1-ease(u):ease((state==='loss'?b.lastPoseTime:t)/.32)):0
  const roll=defensive?sin(u*PI):0
  const thrown=state==='thrown',held=state==='held'
  const land=state==='land'?sin(PI*u):0
  b.clock+=dt
  b.motion=mix(b.motion,running||carry?sat(speed/5):0,1-Math.exp(-dt*20))
  b.step+=dt*speed*(heavy?3.1:3.55)
  const walk=b.motion,beat=b.step, breath=sin(b.clock*(heavy?2.55:3.56)+b.id)
  const forward=a.forward??1,side=a.side||0
  const gait=sin(beat)*walk
  const wave=win?ease(t/.37):0
  const diana=hero&&b.id===1,lara=hero&&b.id===2,ted=hero&&b.id===3
  const raised=sin(b.clock*5)*.05*wave
  const crouch=prep*.113+roll*.235+strike*(wide?.193:.048)+reach*.169+land*.157+(guard?.063:0)
  const hip=.863+breath*.009-abs(gait)*.067-crouch
  const pitch=.074+(wind&&rush?.37*strike:0)+walk*.172+strike*(wide?.46:.19)+reach*.48+dive*.39-prep*.25-recoil*.45+land*.42
  const yaw=-gait*.184+hitHand*(prep*.505-strike*.465)+recoil*.52
  const flop=drop*1.50
  b.hips.position.set(.04*walk*cos(beat),mix(hip,.225,drop),-.18*drop+.054*strike)
  const tilt=a.trapChain&&a.reaction?.eject==='fan'?.94:a.trapChain&&a.reaction?.eject==='spring'?.57:.36
  b.hips.rotation.set(-flop+(thrown?min(tilt+t*8,5.4):held?.36:0),.26*yaw,roll*.72+recoil*.18+side*walk*.163)
  b.body.rotation.set(pitch,yaw*.74+wave*.21,-.26*gait*side+sin(b.clock*1.83)*.012-.05*strike)
  b.head.rotation.set(-pitch*.8+.047*breath+.16*recoil-.094*wave,-.75*yaw+cos(b.clock*.957)*.113,.045*breath+wave*.14)
  const blink=1-.967*max(0,(abs(sin(b.clock*.847+.592))-.995)/.005)
  for(const eye of b.eyes)eye.scale.y=blink
  if(b.hair)b.hair.forEach((lock,i)=>{
    lock.rotation.x=-walk*.42-.28*strike+.115*sin(beat-.33)*walk+.04*breath
    lock.rotation.z=sin(beat-.57)*walk*.143-yaw*.27
  })
  if(diana){
    b.head.rotation.y+=.47*wave
    b.body.rotation.x+=.154*walk
    b.body.rotation.z+=.24*side*walk
    b.hips.rotation.y+=spin?.32*sin(t*26):0
    if(win)b.head.rotation.x+=.145*sin(13*t)*wave
  }
  if(lara){
    b.head.rotation.z+=.14
    b.body.rotation.x+=.149*wave
    b.fins.forEach((f,i)=>f.rotation.z=(i?1:-1)*(.11+.036*breath+(jumping?.851:.73*strike)+.45*wave))
    if(spin){b.hips.position.y+=.41*sin(PI*u);b.hips.rotation.y+=2*PI*ease(u)}
    if(kick)b.body.rotation.z-=.48*strike
  }
  if(ted)pilotMotion(b,a,walk,prep,strike,wave)
  if(boss)bossMotion(b,a,dt,strike,prep)
  if(b.kind==='enemy'){
    if(b.id===11){
      for(const rotor of b.rotors)rotor.rotation.y=b.clock*29
      b.head.rotation.x+=.25*strike
    }
    if(b.id===7)b.body.rotation.z+=walk*.27*cos(beat*.62)
    if(b.id===8)b.body.rotation.z+=.14*cos(b.clock*5)
    if(b.id===10)b.hips.position.y+=.068*abs(sin(beat))*walk
    if(b.id===14)b.body.rotation.x+=.31*walk
  }
  for(const wheel of b.wheels)wheel.rotation.x=beat*1.35
  if(b.cart){
    b.hips.position.y=.884+breath*.003
    b.hips.rotation.set(-.022*strike,yaw*.14,0)
    b.body.rotation.x+=drop*.935
    b.head.rotation.z+=drop*.877
  }
  for(const l of b.limbs){
    const {a:sign,arm,elbow,palm}=l
    const active=sign===hitHand
    const off=sign===1
    const lean=hero?-.058:-.27
    const phase=beat+(off?PI:0)
    const strideSize=walk*(heavy?.266:.318), cycle=sin(phase)*strideSize
    const up=max(0,cos(phase))*strideSize*.658
    stride(l,hip,cycle*forward+sign*.084+strike*sign*.085,
      up+(jumping?(off?.303:.144):0),sign*.042+side*cycle*.5,yaw,kick&&active?strike*1.24:0)
    let upper=lean+sin(phase)*walk*.513
    let flex=heavy?-.704:-.914,spread=sign*(heavy?.289:.193)
    let turn=0,hand=0
    const armed=l.tool?.visible
    if(armed){upper+=.124;flex+=.181;spread+=sign*.09}
    if(wind){
      if(active||spin||ring||rush){
        upper=mix(upper,wide?-2.55:.844,prep)
        upper=mix(upper,wide?-1.186:-1.338,strike)
        flex=mix(flex,wide?-.552:-1.279,prep)
        flex=mix(flex,-.138,strike)
        turn=sign*(.395*prep-.244*strike)
        hand=wide?.177*strike:0
        if(rush) { upper=mix(upper,-1.59,strike);flex=mix(flex,-.35,strike) }
        if(ring){ spread=sign*(.75+prep*.73);upper=mix(upper,-1.17,strike) }
        if(stamp&&active)hand+=.5*strike
        spread*=1-.74*strike
      } else {flex-=.632*prep; upper+=strike*.389}
    }
    if(!hero&&b.id===8&&!wind){upper=-.55;flex=-2.09+sin(phase)*.08}
    if(!hero&&wind&&(shot||pull)){
      const aiming=.66*prep+strike
      upper=mix(upper,-1.51,aiming)
      flex=mix(flex,-.136,aiming)
      spread*=1-aiming*.7
      if(pull)flex-=.92*ease((t-impact)/.28)
      if(a.pattern==='can'){upper-=1.18*prep;turn+=.51*prep}
    }
    if(guard){upper=-.58;flex=-1.89;spread=sign*.182}
    if(reach||dive){
      const amount=max(reach,dive)
      upper=mix(upper,-1.422,amount)
      flex=mix(flex,-.26,amount)
      spread=mix(spread,sign*.127,amount)
    }
    if(held||thrown){upper=.35*cos(t*9+sign);flex=-.22;spread=sign*1.044}

    upper+=roll*.538+drop*.433+recoil*.81
    flex-=roll*.883
    spread+=sign*(.5*drop+.48*recoil)
    if(diana){upper-=.29+walk*.24;flex-=.18;spread+=sign*.041}
    if(spin&&diana){
      upper=mix(upper,active?-1.36:-.11,strike)
      flex=mix(flex,active?-.28:-1.51,strike)
      spread+=sign*.41*strike
    }
    if(spin&&lara){
      spread+=sign*(.45+.64*strike)
      l.leg.rotation.x-=active?strike*1.32:0
    }
    if(spin&&ted)spread+=sign*.628*strike
    if(lara){spread+=sign*(jumping?.67:.11);flex+=.212}
    if(ted){spread+=sign*.104;flex+=.1}
    if(win){upper=mix(upper,off?-1.018:.25,wave);flex=mix(flex,off?-1.99:-.32+raised,wave)}

    if(win&&diana){upper=mix(upper,-.49,wave);flex=mix(flex,-1.15,wave);spread+=sign*wave*.22}
    if(win&&lara){upper=mix(upper,-1.07,wave);flex=mix(flex,-.315,wave);spread+=sign*wave*1.19}
    if(win&&ted){upper=mix(upper,.088,wave);flex=mix(flex,-.774,wave)}
    arm.rotation.set(upper,turn,spread,'YZX')
    elbow.rotation.set(flex,0,0)
    palm.rotation.set(hand,0,0)
    if(palm.fingers)palm.fingers.rotation.z=0
    // Diese fünf Senderwachen tragen fest montierte Werkzeuge. Der Handballen bleibt am Griff.
    if(b.kind==='enemy'&&([4,5,9,12,13].includes(b.id))&&(!off||b.id===12)){
      const point=b.id===9?1.91:b.id===4?1.21:1.637
      palm.rotation.x=mix(.21,point,strike)-upper-flex-pitch-prep*.844
      palm.rotation.z=-sign*(b.id===9?.611:.487)
    }
    if(armed){
      const profile=handling[l.weapon]
      const reach=wide?Math.min(profile[0],1.24):profile[0]
      const angle=mix(.088+sin(phase)*walk*.19,reach,strike)
      const spring=wind?sin(PI*sat((t-after)/Math.max(.01,duration-after)))*profile[3]:0
      const arc=sign*profile[1]*(strike-.62*prep)*(wide?.14:1)
      if(l.weapon===15||l.weapon===16||l.weapon===21)l.tool.scale.y=1+(.35*strike-.12*prep)
      if(l.weapon===11&&wind&&t>=impact&&t<after)l.tool.visible=false
      // Die lokale Y-Achse des Griffs schwenkt von der Schulter zum Kontaktpunkt.
      l.tool.rotation.set(angle-upper-flex-pitch*.45-prep*(wide?1.97:.777)*profile[2]+spring,-.125*sign+arc,-sign*.396+turn*.29)
    }
    if(b.shield&&off){
      b.shield.rotation.x=-upper-flex-pitch
      b.shield.rotation.z=-spread
      b.shield.rotation.y=-yaw*.458
    }
  }
  expression(b,a,dt,{strike,prep,walk,win,guard,hurt,breath})
  if(hero){
    if(state==='grab'||carry||b.releasing)throwPose(b,a,u)
    else if(state==='route'&&a.move?.route)routePose(b,a)
    else if(a.move?.technique)weaponPose(b,a)
    else{
      striking(b,a,state)
      buildUp(b,a,state)
      flourish(b,a,{strike,prep,u})
    }
  }else{
    actuate(b,a,prep,strike,walk)
    if(state==='windup'||state==='attack'){
      const p=timing(a)
      if(!variant)basicCue(b,a,p)
      else if(boss)manoeuvre(b,a,p)
      else variantPose(b,a,p)
    }
    if(!boss)physicalPose(b,a)
  }
  response(b,a)
  if(hero)salute(b,a)
}
