import {aim,arm,brace,ramp,mix,arc,clamp,timing} from './kinetics.js'
const {sin,cos,max,min,PI}=Math

// Die Nummer bleibt bei einem Bruch am begonnenen Schlag. Das kurze Ausholen
// der ersten beiden Treffer unterscheidet bereits die Griffe der Dreierfolgen.
const holdHigh=new Set([1,4,7,8,13,16,23])
const guns=new Set([10,19,20,21,22])
export function buildUp(b,a,name){
  if(a.weapon<0||a.weapon==null||!(name==='light'||name==='link'))return
  const {ready,punch,pass}=timing(a)
  const [r,l]=b.limbs,id=a.weapon,second=name==='link'
  if(holdHigh.has(id)){
    const rising=second?.39:1
    b.body.rotation.z+=.17*ready*rising
    arm(r,.64*ready,-2.14*rising,-.67,.21,-.49)
    aim(b,r,.75*ready,-.61,1,second?-.51:.16)
  }else if(guns.has(id)){
    arm(l,punch*.66,-1.05,-.74,-.52,.17)
    arm(r,punch*.68,-1.33,-.28,.19,-.08)
    aim(b,r,.86*punch,second?-.19:.17,.05,1)
  }else if(id===11){
    b.body.rotation.x+=.31*ready
    r.arm.rotation.x+=.51*ready
    l.arm.rotation.z+=.72*punch
  }else if(id===15||id===6){
    arm(r,punch*.82,-1.48,-.12,.124,-.039)
    aim(b,r,punch,.06,.095,1)
  }else{
    b.body.rotation.y+=(second?.34:-.35)*ready
    r.arm.rotation.z-=.37*ready
    aim(b,r,.68*punch,second?.44-.97*pass:-.35+.87*pass,.19,1)
  }
}

// Ein einzelner Taktschlag steuert den Arm, die ganze Sequenz den Stand.
// Das Ergebnis hängt an den aktiven Fenstern, auch während eines Trefferstopps.
export function weaponPose(b,a){
  const m=a.move,[r,l]=b.limbs
  const id=m.weapon,sp=m.special,beat=max(0,m.beat||0)
  const {ready:w,before,pass,after,punch:k,t}=timing(a)
  const h=ramp(before,.0,.39)*(1-ramp(after,.14,1))
  const turn=ramp(pass),tail=arc(after)
  const tick=m.beats?.[beat]??a.active
  const pulse=clamp((t-tick+.067)/.067)
  const snap=ramp(pulse)*(1-ramp(t-tick,.022,.106))
  const hand=(pitch,bend,yaw,spread=0)=>arm(r,h,pitch,bend,yaw,spread)
  const free=(pitch,bend,yaw=0,spread=.21)=>arm(l,h,pitch,bend,yaw,spread)
  const point=(x,y,z)=>aim(b,r,h,x,y,z)
  const lean=(pitch,twist,bank=0)=>{
    b.body.rotation.x=mix(b.body.rotation.x,pitch,h)
    b.body.rotation.y=mix(b.body.rotation.y,twist,h)
    b.body.rotation.z=mix(b.body.rotation.z,bank,h)
    b.head.rotation.x-=.46*pitch*h
    b.head.rotation.y-=.52*twist*h
  }
  const swing=(angle,height)=>point(sin(angle),height,cos(angle))
  const line=(elevation,kick=0)=>{
    hand(-.74-.64*k+.17*kick,-1.18+1.07*k-.56*kick,.26,-.08)
    point(.08,elevation,1)
  }
  const wind=(sp?1:.72)*w
  // Verschiedene Eigengewichte führen zu unterschiedlichen Standbreiten.
  brace(b,h,.78-min(.155,m.w.weight*.035)-.068*wind,-.16,.081+.061*k)
  switch(id){
    case 0:{
      const angle=sp?-1.15*w-.47+1.54*turn:-1.62*w-.32+.94*turn
      lean(.126,-.73*w+turn*.72,sp?-.16:.117)
      hand(-1.21,-.29-.58*w,.13,-.23-.39*w)
      free(-.83,-1.21,-.49)
      swing(angle,sp?.153+.29*arc(pass):-.19+.12*turn)
      break
    }
    case 1:
      lean(.34*k-.39*w,.27*k,sp?.053:-.19)
      hand(-2.69*w-1.18*k,-.32,.16,-.19)
      free(-2.34*w-.96*k,-.59,-.39,.107)
      point(-.28*w,1.12*w-(sp?.32:.23)*k,.57*w+k)
      if(sp)b.hips.position.y-=.071*arc(pass)
      break
    case 2:
      lean(.16,-.43*w+.36*k,sp?-.28:.12)
      hand(-1.43+.78*w,-.26-.57*turn,.21,-.143)
      point(sp?.14:.46-.68*turn,.38*w+.16,1)
      if(r.tool)r.tool.rotateY((sp?3.1:1.54)*turn*h)
      free(-.52,-1.54,-.27)
      break
    case 3:
      lean(.08,sp?.27:.89*turn-.53*w,.17*w)
      hand(-1.42,-.28,.24,-.12-.33*w)
      free(-.61,-.98,-.37)
      if(sp)point(.21,1,.08)
      else swing(-1.53*w-.56+1.98*turn,.031)
      break
    case 4:
      lean(sp?.39*k-.19*turn:.49*k-.26*w,.14*k,sp?-.095:.13)
      free(-.86-.4*k,-.811-.32*turn,-.55,.37*w)
      hand(-.71-.53*k-1.89*w,-.29-.91*turn*k,.29,-.31+.21*k)
      point(.077,sp?.39+turn*.59:.99*w-.14*k,sp?1.03-.92*turn:1)
      break
    case 5:
      lean(.29-.52*turn*k,-.436*w+.55*k)
      hand(-1.32,-.14-1.5*turn,.11+.37*turn,-.24)
      free(-.26,-.95,-.29,.51)
      point(.34*turn,sp?-.19+1.13*turn:.12,1)
      break
    case 6:
      lean(.129+.18*snap,.17-.33*w,.08*snap)
      hand(-.46-.93*(sp?k:snap),-1.26+1.19*(sp?k:snap),.148,-.089)
      free(sp?-1.16:-.18,-.71,-.44,.18)
      point(-.08,sp?.034:beat?.19:-.1,1)
      break
    case 7:
      lean(.27*k-.31*w,.51*k-.341*w)
      hand(-2.75*w-1.26*k,-.17,.37,-.25)
      free(-1.39*w,-.46,-.71,.63)
      point(sp?-.21:.17,.92*w+.041,1)
      if(r.tool)r.tool.rotateY((sp?1.16:.22)*h)
      break
    case 8:
      lean(-.2*k,-.41*w+.35*turn,.19)
      hand(sp?-.51:-1.26,-.82,.47,-.286)
      free(-.99-.42*snap,-.84+.36*snap,-.56,.066)
      point(sp?1:.26,sp?.43:.16,sp?.13:1)
      break
    case 9:
      brace(b,h,.583+.09*w,-.264,.106)
      lean(sp?.59:.29,.09,.09*arc(pass))
      hand(-1.13,-.34,.28,-.04)
      free(-1.19,-.31,-.31,.06)
      point(.01,sp?-.31:-.04+.33*turn,1)
      break
    case 10:
      lean(.17,sp?1.65*turn-.69:-.16+.39*turn,-.116)
      hand(-1.31,-.35,.26,-.21)
      free(-.88,-1.04,-.47)
      swing((sp?2.62:1.04)*(turn-.5),.112)
      break
    case 11:
      brace(b,h,.532+.12*w,.253,.137)
      lean(.26+.41*k,sp?-.81*w+.64*k:-.46*w+.27*k,sp?-.34*k:.14*k)
      hand(.71*w-1.28*k,-.22,sp?-.33:.13,-.21)
      free(-.41,-.26,.16,1.21-.42*w)
      point(-.14,.156,.82)
      if(r.tool)r.tool.visible=t<a.active||after>.72
      break
    case 12:
      lean(.189,sp?-.16:.89*k,-.28*w)
      hand(-.58-.73*k,-.6-.55*w,.21,-.68*w-.17)
      free(-1.24,-.51,-.47)
      if(sp)point(.14,1,.12)
      else swing(-1.14*w+.87*turn,.09)
      break
    case 13:
      lean(.38-.27*turn,-1.12*w+.95*turn,sp?.297:.128)
      hand(-.84-.48*k,-.26,.31,-.17)
      free(-1.04,-.53,-.35,.05)
      swing(-1.76*w-.41+(sp?1.88:1.22)*turn,-.31+turn*(sp?.72:1.46))
      break
    case 14:
      lean(.17+.09*snap,.32-.2*snap,sp?.19*cos(pass*6*PI):.16*arc(pass))
      hand(-1.05,-.64,.16,-.13)
      free(-.59-.75*snap,-1.09+.67*snap,-.54,.18)
      point(.37,.91,.16+.31*snap)
      break
    case 15:
      lean(.246,-.55*w+.39*k,-.22*k)
      line(sp?.041:.237)
      free(-.37,-1.64,-.21)
      if(r.tool)r.tool.scale.y=1-.33*w+(sp?.98:.46)*snap
      break
    case 16:
      brace(b,h,.519+.253*k,.165,.12)
      lean(.37*w-.14*k,.44*k,.21*k)
      hand(-.38-1.147*k,-.347,.33,-.256)
      free(-.26,-1.32,-.28,.58)
      point(-.29*w,.062+(sp?.82:.54)*k,1)
      if(r.tool)r.tool.scale.y=1-.31*w+.39*k
      break
    case 17:{
      const reverse=sp?1-2*ramp(pass,.19,.7):1
      lean(.18,-.47*w+.68*reverse,(sp?.41:.18)*reverse)
      hand(-1.239,-.318,.21*reverse,-.371)
      free(-.51,-.78,-.27,.77)
      swing(-1.29*w+.91*reverse-.53*snap,.09*reverse)
      break
    }
    case 18:
      lean(.219,.16,-.12)
      hand(-.85-(sp?.14:.57)*k,-1.12+.51*k,.39,-.085)
      free(-.98,-.71,-.39,.11)
      point(.03,1,.13)
      if(r.tool)r.tool.rotateY(sp?.08:.95*h)
      break
    case 19:
      lean(.34-.61*turn,.25-.56*turn,-.18)
      hand(-1.4+.52*turn,-.17-1.22*turn,.27,-.12)
      free(-.381,-.43,-.14,sp?1.08:.59)
      point(.14,sp?.32:.087,1)
      break
    case 20:
      lean(.26*w-.27*snap,sp?-.17:.114,.176*snap)
      line(.05,snap)
      free(-.94,-.54,-.48,.19)
      break
    case 21:
      lean(.43-.67*turn,.25,.14*w)
      line(.1,.53*turn)
      free(-.25,-1.07,.18,.74)
      if(r.tool)r.tool.scale.y=1-.22*w+(sp?.99:.52)*k*(1-turn)
      break
    case 22:
      lean(.26-.49*snap,.18,.064)
      line(sp?.164:.02,.491*snap)
      free(-.91,-.77,-.58,.089)
      b.hips.position.z-=.133*snap
      break
    case 23:
      lean(-.27*w+.27*k,.39*k,.13*k)
      hand(-2.79*w-1.29*k,-.44,.18,-.361)
      free(-2.03*w-.63*k,-.29,-.137,.71)
      point(-.27*w,1,sp?.19:.77)
      break
  }
  b.body.rotation.y+=tail*(sp?.187:.11)
}