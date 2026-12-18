import {arm,leg,brace,aim,clamp,ramp,arc,timing} from './kinetics.js'
const {PI,sin,cos,max}=Math

function martin(b,a,p){
  const {ready:w,punch:k,pass,after,before}=p
  const [r,l]=b.limbs,route=a.move.route
  const hold=ramp(before,0,.45)*(1-ramp(after,.06,1))
  if(route==='single'){
    // Rangierstoss. Hammer neben die Hüfte, Ellenbogen anlegen, Schulter vor.
    brace(b,hold,.617,.237,.091)
    b.hips.position.z+=.21*k-.112*w
    b.hips.rotation.y+=.36*k
    b.body.rotation.set(.12+.74*k,.45*k-.34*w,.16*k)
    b.head.rotation.x-=.59*k
    b.head.rotation.y-=.52*k
    arm(r,hold,.379-.69*k,-1.47,.22,.044)
    arm(l,hold,-.46+.81*k,-1.24,.46,.418)
    aim(b,r,hold,-.55,.51,-1)
  }else if(route==='group'){
    // Der Griff führt den flachen Schwung an, der schwere Kopf folgt bis in den Auslauf.
    const sweep=ramp(pass),over=arc(after)
    const turn=-1.03*w+(.31+1.02*sweep)*k+over*.63
    brace(b,hold,.706,.119,.191)
    b.hips.rotation.y=turn*.36
    b.body.rotation.set(.14+.19*k,turn*.64,.05-.19*k)
    b.head.rotation.y=-turn*.49
    arm(r,hold,-1.18,-.183-.54*w,.13-.31*w,-.225)
    arm(l,hold,-.21,-1.32,-.443,.784-.53*w)
    const angle=-1.84*w+(-.65+2.05*sweep)*k+over*1.18
    aim(b,r,hold,sin(angle),-.092,cos(angle))
  }else{
    // Gegenkeil. Der Hammer steigt aus den Knien diagonal in die Lauflinie.
    brace(b,hold,.491+.235*ramp(before,.6,1),-.148,.137)
    b.body.rotation.x+=.44*w-.31*k
    b.body.rotation.y-=.32*w
    b.hips.position.z+=.165*k
    arm(r,hold,-.45-1.29*k,-.63+.44*k,.24,-.149)
    arm(l,hold,-.57-.741*k,-1.49+.57*k,-.37,.11)
    aim(b,r,hold,-.61*w+.34*k,.163+.48*k+.51*pass,.67+.29*k)
  }
}

function diana(b,a,p){
  const [r,l]=b.limbs,side=a.move.side<0?-1:1
  const {ready:w,punch:k,after,pass,before}=p
  const hold=ramp(before,0,.48)*(1-ramp(after,.18,1))
  if(a.move.route==='single'){
    const hook=side*(.63*w-.58*k-.37*pass*k)
    brace(b,hold,.657,side*.207,.11)
    b.hips.position.x+=side*.147*k
    b.hips.rotation.y=hook*.39
    b.body.rotation.y=hook*.61
    b.body.rotation.z-=.31*side*k
    arm(r,hold,-1.08-.37*k,-.29-.98*pass*k,-hook*.71,-.062)
    arm(l,hold,.49,-.96,.117,.54)
    aim(b,r,hold,side*(.66-1.73*ramp(pass)),.09,1)
    aim(b,l,hold,.54,.46,-.97)
  }else if(a.move.route==='group'){
    // Pro Vorstoss wechselt die führende Seite erst mit dem nächsten Kontaktfenster.
    const n=a.pulse||0,choose=n%2?1:0
    const front=b.limbs[choose],rear=b.limbs[1-choose]
    const targetGap=.108*(a.move.factor||1)
    const shift=n?clamp((p.t-p.active+targetGap)/targetGap):before
    const jab=ramp(shift,.16,1)*(1-ramp(pass,.37,1))*(1-ramp(after))
    const lean=front.a*jab
    brace(b,hold,.66,-front.a*.25,.088)
    b.body.rotation.set(.261+.25*jab,-lean*.51,.31*lean)
    b.head.rotation.y=.27*lean
    b.hips.position.z+=.19*jab
    arm(front,hold,-.563-1.02*jab,-1.47+1.37*jab,-front.a*.12,front.a*.14)
    arm(rear,hold,.38,-.79,rear.a*.31,rear.a*.48)
    aim(b,front,hold,-.18*front.a,.19,1)
    aim(b,rear,hold,rear.a*.55,.32,-.72)
  }else{
    // Handbremse. Unterarm hakt von aussen ein und reisst seitlich zurück.
    const pull=ramp(pass,.09,1)
    const angle=side*(1.29*w+(.62-1.94*pull)*k)
    brace(b,hold,.566,-side*.243,.099)
    b.hips.rotation.y=angle*.36
    b.body.rotation.set(.083-.34*k,angle*.66,-.28*k*side)
    b.head.rotation.y=-angle*.77
    arm(r,hold,-1.56+.75*pull*k,-.339-1.1*pull*k,angle*.35,-.219)
    arm(l,hold,.467,-.46,.278,1.14)
    aim(b,r,hold,sin(angle),.04,cos(angle))
    aim(b,l,hold,.86,.071,-.89)
  }
}

function lara(b,a,p){
  const [r,l]=b.limbs,side=a.move.side<0?-1:1
  const {before,pass,after,punch:k,ready:w}=p
  const hold=ramp(before,0,.42)*(1-ramp(after,.17,1))
  if(a.move.route==='single'){
    // Standbein einklappen. Die Ferse fegt knapp über dem Bühnenboden.
    const sweep=ramp(pass)
    brace(b,hold,.432,.087,.132)
    b.hips.rotation.y=(-.64+1.47*sweep)*k
    b.body.rotation.set(.42*hold,.67*w-.31*sweep*k,-.41*k)
    b.head.rotation.x-=.18*k
    leg(r,hold,-2.138+.83*k,2.32*(1-k)+.039,-.065,.06,.78*k)
    arm(l,hold,.281,-.292,.12,.31)
    arm(r,hold,-.78,-1.45,.43,-.71)
    b.hips.position.z-=arc(after)*.234
    b.hips.position.y+=arc(after)*.172
    aim(b,r,hold,-.91,.33,.44)
  }else if(a.move.route==='group'){
    // Seitlicher Radschlag. Der Körper dreht um die Hüfte über die Stützhand.
    const spin=.5*ramp(before,.17,1)+.19*ramp(pass)+.31*ramp(after,.0,.8)
    const invert=sin(PI*spin),angle=side*2*PI*spin
    b.hips.rotation.z=angle
    const lift=a.vy?max(0,3.3*p.t-10.5*p.t*p.t):0
    b.hips.position.y=.86+.023*w+.53*invert*invert-lift-.023*arc(clamp((after-.56)/.44))
    b.body.rotation.set(.051,-.22*side*invert,.07*side*invert)
    b.head.rotation.z=-.21*side*invert
    for(const limb of b.limbs){
      leg(limb,invert,-.29+limb.a*.37,.14,.92*limb.a,.02)
      arm(limb,invert,-.027,-.143,.03,limb.a*(2.93+.09*side))
    }
    aim(b,r,hold,-side,.39,.129)
  }else{
    // Umschwung. Blick und Trefferrichtung weisen über die abgestützte Hand zurück.
    brace(b,hold,.576+.375*k,.115,.091)
    b.hips.rotation.x+=1.09*k
    b.body.rotation.set(.42*hold+.16*k,-.18*k,.26*k)
    b.head.rotation.x-=.737*k
    arm(l,hold,-1.39,-.211,-.18,.137)
    arm(r,hold,-.11,-.79,.188,-1.27)
    leg(r,hold,-1.23+2.61*k,2.15*(1-k)+.061,-.121,.04,.39)
    leg(l,hold,-1.22,.44+1.65*(1-k),.17)
    aim(b,r,hold,-.81,.18,-.33)
  }
  for(const f of b.fins)f.rotation.z*=1+.44*hold
}

function ted(b,a,p){
  const [r,l]=b.limbs
  const {ready:w,punch:k,pass,after,before}=p
  const hold=ramp(before,0,.38)*(1-ramp(after,.06,1))
  const pull=ramp(pass,.05,1)
  if(a.move.route==='single'){
    brace(b,hold,.671,-.231,.098)
    b.body.rotation.y+=.49*k
    b.body.rotation.x+=.23*k-.39*pull*k
    arm(r,hold,-.53-.84*k,-.86+.78*k-.89*pull*k,-.31,-.078)
    arm(l,hold,.439,-1.26,.19,.363)
    extend(r,.79*k*(1-pull),.62*w-.71*k+.99*k*pull)
    aim(b,r,hold,.09,.041,1)
  }else if(a.move.route==='group'){
    brace(b,hold,.612,.07,.213)
    b.body.rotation.set(.125+.117*k,0,0)
    b.head.rotation.z=.18*w
    for(const hand of b.limbs){
      arm(hand,hold,.32*w-1.43*k,-.2-1.18*w,hand.a*.035,hand.a*.086)
      extend(hand,.56*k,.64*k-.28*w)
      aim(b,hand,hold,hand.a*.025,.157,1)
    }
  }else{
    // Zwei geöffnete Düsen hinten. Der Rückstoss kippt die Kabine nach vorn.
    brace(b,hold,.619,.217,.151)
    b.hips.position.z+=.18*k
    b.body.rotation.set(.78*k-.24*w,.08*k,.03)
    b.head.rotation.y=-.78*hold
    b.head.rotation.x-=.42*k
    for(const hand of b.limbs){
      arm(hand,hold,-.633,-.33-.47*w,.17*hand.a,hand.a*(.47+.93*k))
      hand.vent.rotation.x=-.65*k
      hand.vent.rotation.y=-hand.a*.29*k
      hand.jet.scale.setScalar(max(.001,k*(1-.31*pass)))
      aim(b,hand,hold,hand.a,.05,.34)
    }
  }
}

function extend(l,length,close){
  l.elbow.position.y-=length
  l.ram.scale.y=1+length/.128
  for(let i=0;i<2;i++)l.claws[i].rotation.x=(i?1:-1)*close
}

const players=[martin,diana,lara,ted]
export function routePose(b,a){players[b.id](b,a,timing(a))}
