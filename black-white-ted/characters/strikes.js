import {arm,brace,aim,ramp,arc,clamp,timing} from './kinetics.js'
const {sin,cos}=Math
const groundMoves=new Set(['light','link','finish','counter','dash','heavy','charged','charge'])

export function striking(b,a,state){
  if(!groundMoves.has(state))return
  const [r,l]=b.limbs
  const p=timing(a),{before,pass,after,punch:k}=p
  const load=state==='charge',charged=load||state==='charged'
  const w=load?ramp(a.t,0,.24):charged?1-ramp(before):p.ready
  const h=load?w:charged?1-ramp(after):ramp(before,0,.38)*(1-ramp(after))
  const across=ramp(pass)
  const spring=arc(after),speed=b.id===1?1.19:b.id===3?.82:1
  if(state==='dash'){
    // Der Ausweichschlag kommt tief aus der Drehung. Der hintere Arm stabilisiert.
    brace(b,h,.524+.127*k,-.265,.105)
    b.hips.position.z+=.21*k
    b.body.rotation.x+=.31*h
    b.body.rotation.y+=.29*k-.29*w
    b.body.rotation.z-=.235*h
    b.head.rotation.x-=.33*h
    arm(r,h,-.49-1.31*k,-.194-.81*w,-.38*k,-.091)
    arm(l,h,.615,-.66,.23,.527)
    aim(b,r,h,-.27*w,.16,1)
  }else if(state==='counter'){
    const raise=1-ramp(before,.58,.99)
    const snap=ramp(before,.47,1)
    b.body.rotation.x-=.27*h
    b.body.rotation.y+=.42*h*raise-.245*snap*h
    b.hips.rotation.y-=.33*h
    arm(l,h,-.86,-1.89,-.46,.137)
    arm(r,h,-.61-.96*snap,-1.81*raise-.19,.33*snap,-.081)
    aim(b,r,h,.34*raise,.81*raise+.21,.27+snap)
    aim(b,l,h,-.32,.91,.42)
  }else if(state==='link'){
    // Auch mit einer aufgehobenen Waffe hat der zweite Schlag eine eigene Rückhand.
    const hand=a.weapon>=0?r:l
    const sign=hand.a
    b.body.rotation.z-=.235*sign*h
    b.body.rotation.y+=sign*(.32*w-.19*k)
    arm(hand,h,-1.28-.2*k,-.33-.51*w,-sign*(.22-.31*across),sign*(.284+.43*w))
    aim(b,hand,h,sign*(.84*w+.38-.97*across),.09,1)
  }else if(state==='finish'){
    // Kurzer Querschnitt. Der Griff folgt dem durchgezogenen Becken.
    const turn=-.86*w+(.17+.91*across)*k+.52*spring
    b.hips.rotation.y=.32*turn
    b.body.rotation.set(.17+.06*k,.69*turn,-.29*h)
    b.head.rotation.y-=.31*turn
    arm(r,h,-1.46,-.174-.42*w,.18+.4*across,-.307)
    arm(l,h,-.44,-1.27,-.32,.51)
    const azimuth=-1.31*w-.53+1.68*across
    aim(b,r,h,sin(azimuth),.095,cos(azimuth))
    aim(b,l,h,.73,.24,-.47)
  }else if(state==='heavy'){
    // Die Ausholbewegung bleibt an der Hüfte, der Kopf trifft nahe am Boden.
    brace(b,w,.602,.172,.187)
    b.body.rotation.y-=.54*w
    b.body.rotation.x+=.37*w
    arm(r,w,.387,-.87,-.37,-.47)
    arm(l,w,-1.25,-.59,-.24,.69)
    aim(b,r,w,-1,.11,-.48)
    b.body.rotation.y+=spring*.39
    b.head.rotation.z+=spring*.172
  }else if(charged){
    const tension=load?clamp(a.t/.8):1
    brace(b,h,.706-.084*k-.04*w*tension,-.154,.122)
    b.body.rotation.x+=-.16*w+.064*k
    b.head.rotation.x+=.29*w
    arm(l,h,-.7-1.73*w-.53*k,-.344-.36*w,-.42,.168)
    arm(r,h,-1.39-1.42*w,-.09-.41*w,.35*w,-.194)
    aim(b,r,h,-.17*w,.993*w-.27*k,.37*w+k)
    aim(b,l,h,-.31,.84*w+.14,.36+.36*k)
  }else{
    // Blitzschneller erster Kontakt. Auf der Gegenseite bleibt die Deckung oben.
    arm(l,h,-.37,-1.7,-.21,.203)
    b.body.rotation.z-=.086*k*speed
    b.hips.position.z+=.058*k
  }
}

// Grundangriffe der Wachen und Bosse. Richtung und Vorlauf bleiben bis zum
// letzten Teil der Warnung sichtbar, auch bei verkürzter Bossphase.
export function basicCue(b,a,p){
  const [r,l]=b.limbs
  const {u,waiting,after,before}=p
  const h=waiting?ramp(u,0,.66):1-ramp(after,.19,1)
  const w=waiting?ramp(u,.06,.93):1-ramp(before,.12,.91)
  const k=waiting?0:ramp(before,.1,1)*(1-ramp(after))
  const v=waiting?arc(clamp((u-.68)/.32)):0
  const pattern=a.pattern
  if(a.tech==='leap'){
    brace(b,w,.444,.141,.137)
    b.body.rotation.x+=.68*w-.21*k
    b.head.rotation.x-=.55*w
    for(const hand of b.limbs){
      arm(hand,h,.84*w-1.82*k,-.33,0,hand.a*(.62-.39*k))
      hand.knee.rotation.x+=k*(hand.a<0?.23:.63)
    }
  }else if(a.tech==='charge'){
    brace(b,w,.652,-.245,.081)
    b.body.rotation.x+=.61*w
    b.head.rotation.x-=.54*w
    b.hips.position.z-=.115*w
    b.body.rotation.z+=.259*w+.127*k
    arm(r,h,-.78-.54*k,-1.02+.73*k,.115,-.29)
    arm(l,h,.73-.97*k,-.54,-.28,.39)
  }else if(a.tech==='pull'){
    b.body.rotation.x+=.37*w-.48*k
    b.hips.position.z-=.164*k
    arm(r,h,-1.42,-.141-1.4*k,.23,-.174)
    arm(l,h,-.26,-.7-.94*k,-.43,.64)
    b.body.rotation.y+=.27*w-.54*k
  }else if(a.tech==='ring'){
    const sweep=pattern==='carousel'||pattern==='agenda'
    const clap=pattern==='bell'||pattern==='fanvote'
    const drop=pattern==='gate'||pattern==='rerun'
    brace(b,.77*h,.796-.285*k,.103,.165)
    for(const hand of b.limbs){
      const s=hand.a
      if(sweep)arm(hand,h,-.23,-.12,.18*s,s*(.73+.754*w+.76*k))
      if(clap)arm(hand,h,-1.36,-.29,s*(.87*w-.43*k),s*.17)
      if(drop)arm(hand,h,-2.9*w-.63*k,-.22,.07*s,.336*s)
    }
    b.body.rotation.y+=sweep?.83*w-1.73*k:0
    b.body.rotation.x+=drop?.38*k-.19*w:0
    if(pattern==='brake')b.body.rotation.x+=.48*k
  }else if(a.tech==='shot'||a.tech==='heal'){
    const single=a.shots===1||a.tech==='heal'
    const shot=a.pattern==='cut'||a.pattern==='confetti'
    b.body.rotation.z+=h*(single?.117:shot?-.275:.094)
    b.body.rotation.x+=.145*w-.33*k
    if(single)arm(l,h,-.62,-1.49,-.46,.146)
    if(shot)for(const hand of b.limbs)hand.arm.rotation.y+=hand.a*(.41*w-.33*k)
    if(pattern==='broadcast')b.head.rotation.x+=.32*w
  }else{
    switch(pattern){
      case 'guard':
        arm(l,h,-.67-.81*k,-.8+.66*k,-.13,.17)
        if(b.shield)b.shield.rotation.x=1.47-b.body.rotation.x
        break
      case 'boxing':
        arm(l,h,-.51,-1.94,-.29,.085)
        b.body.rotation.z-=.17*k
        break
      case 'press':
        arm(l,h,-.64-.72*k,-1.31+1.11*k,-.067,.092)
        break
      case 'cloak':
        b.hips.position.z-=.17*w
        b.body.rotation.z+=.27*k
        break
      case 'opener':
        l.arm.rotation.z+=.74*w
        l.arm.rotation.x-=1.13*k
    }
  }
  // Die letzten Zehntelsekunden verriegeln Visier und Schulter vor dem Auslösen.
  b.head.rotation.x+=.108*v
  b.body.rotation.z-=.089*v
}
