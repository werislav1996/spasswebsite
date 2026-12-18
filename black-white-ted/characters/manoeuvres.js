import {arm,brace,ramp,arc,mix} from './kinetics.js'
const {PI}=Math

// Die Markierungen, Bewegungen und Schäden gehören combat/encounters.js.
// Hier nutzen die beiden Arme, der Blick und das Fahrwerk dieselben Takte.
function platforms(b,p){
  const [r,l]=b.limbs
  const {side:s,hold:h,travel:t,split,waiting}=p
  const lift=arc(split)
  const hit=waiting?0:ramp(t,.12,1)*(1-lift)
  const change=s*ramp(split,.07,.86)
  b.body.rotation.x+=.57*hit-.23*lift
  b.body.rotation.y+=h*.59*change
  b.head.rotation.y+=s*.39*lift
  b.hips.rotation.z-=.13*change
  arm(r,h,-2.58+2.33*hit,-.53+.47*hit,.24+.32*change,-.29,.33*hit)
  arm(l,h,-.71-.58*lift,-.72-.36*hit,-.434,.68-.33*hit)
  // Der erste Stempel bleibt gerade. Beim zweiten dreht die Plattform ein.
  r.palm.rotation.y-=.34*change
  for(const wheel of b.wheels)wheel.rotation.x+=change*6.2
}

function hookLine(b,p){
  const [r,l]=b.limbs,{hold:h,travel:t,after}=p
  const reel=ramp(t,.05,.97)
  brace(b,h,.674,-.252,.155)
  b.body.rotation.x+=(.57-.95*reel)*h
  b.body.rotation.y+=.44*h-.81*h*reel
  b.head.rotation.x+=h*.33*reel
  arm(r,h,-1.47+.273*reel,-.17-1.17*reel,.18,-.167)
  arm(l,h,.17,-.87,-.25,.74)
  r.palm.rotation.z+=PI*h*.54
  b.body.rotation.z+=arc(after)*.39
}

function merge(b,p){
  const {side:s,hold:h,travel:t,split}=p
  const bank=s*(1-2*ramp(t,.65,1))*(1-.51*split)*h
  b.body.rotation.z-=.365*bank
  b.head.rotation.y+=.519*bank
  b.hips.rotation.y+=.163*bank
  b.hips.rotation.z-=.096*bank
  b.body.rotation.x+=.32*h
  for(const l of b.limbs)arm(l,h,-.85-.31*l.a*bank,-.781,-l.a*.47,l.a*.13)
  for(const wheel of b.wheels)wheel.rotation.x+=t*10+split*12
}

function checkout(b,p){
  const [r,l]=b.limbs,{side:s,hold:h,travel:t}=p
  const draw=1-ramp(t,0,.26)
  brace(b,h,.652,.173,.111)
  b.hips.position.x+=s*.085*h
  b.body.rotation.x+=.28*h
  arm(r,h,-1.38,-.172-.79*draw,.26*s-.18,-.46)
  arm(l,h,-1.394,-.148-.79*draw,.26*s+.16,.55)
  b.head.rotation.y+=s*h*.34
  l.palm.rotation.x+=1.49*h
  r.palm.rotation.x+=1.56*h
  // Die Lücke entspricht der Richtung des Kopfes. Der Scanner fährt sichtbar zurück.
  r.palm.rotation.z+=s*(.5-.32*t)*h
}

function encoreLeap(b,p){
  const {side:s,hold:h,travel:t,split,waiting}=p
  const float=waiting?0:arc(t)+arc(split)
  const crouch=h*(1-float)
  brace(b,h,.421+.335*float,.091,.135)
  b.hips.rotation.y=s*2*PI*split
  b.body.rotation.x+=.39*crouch
  b.head.rotation.z+=.62*s*h*(1-2*split)
  for(const l of b.limbs){
    arm(l,h,.37-2.09*float,-.24,l.a*.29,l.a*(.36+1.29*float))
    l.leg.rotation.z+=l.a*.71*float
    l.knee.rotation.x+=l.a*s*.45*float
  }
  for(let i=0;i<2;i++)b.bells[i].rotation.z+=(i?1:-1)*(.51*crouch-.76*float)
}

function searchlight(b,p){
  const {hold:h,side:s,travel:t}=p
  const angle=(2*t-1)*s*.73*h
  b.hips.rotation.y=0
  b.body.rotation.set(.138*h,angle,0)
  b.head.rotation.y=0
  brace(b,h,.692,.091,.182)
  for(let i=0;i<2;i++){
    const l=b.limbs[i]
    arm(l,h,-.143,-.81,-l.a*.046,l.a*.224)
    b.cameras[i].rotation.set(0,0,-l.a*.22*h)
  }
}

function rejects(b,p){
  const {hold:h,side:s,travel:t}=p
  brace(b,h,.462+.089*t,.143,.168)
  b.body.rotation.x+=.61*h
  b.body.rotation.z-=.14*s*h
  b.head.rotation.x-=.44*h
  for(const l of b.limbs){
    arm(l,h,.69-.87*ramp(t,0,.26),-.23,.11*s,l.a*(.66+.58*t))
    l.palm.rotation.z+=l.a*.43*h
  }
  for(const r of b.rotors)r.rotation.z+=t*PI*6
}

function echo(b,p){
  const {hold:h,waiting,travel:t,side:s}=p
  const flash=waiting?0:ramp(t)
  for(let i=0;i<b.broadcast.length;i++){
    const m=b.broadcast[i],a=i<2?-1:1,row=i%2
    m.position.x=mix(m.position.x,a*(.439+row*.25-.147*flash),h)
    m.position.y=mix(m.position.y,1.19-row*.39+.16*flash,h)
    m.position.z=mix(m.position.z??-.31,-.16+.59*flash,h)
    m.rotation.z=mix(m.rotation.z,a*(.51-.51*flash),h)
  }
  b.head.rotation.z=.19*h*s
  b.body.rotation.x-=.31*h
  for(const l of b.limbs){
    arm(l,h,-1.63-.67*(1-flash),-.18,l.a*(.71-.74*flash),l.a*.29)
    l.palm.rotation.x+=1.75*h
    l.palm.rotation.z+=.77*l.a*h
  }
}

const actions=[platforms,hookLine,merge,checkout,encoreLeap,searchlight,rejects,echo]
export function manoeuvre(b,a,p){
  p.hold=p.waiting?ramp(p.u,.0,.72):1-ramp(p.after,.18,1)
  p.travel=p.waiting?0:p.before
  actions[b.id](b,p)
  if(p.waiting){
    const lock=ramp(p.u,.74,.96)
    b.head.rotation.x-=.128*lock
    for(const limb of b.limbs)limb.arm.rotation.z+=limb.a*.123*lock
  }
}
