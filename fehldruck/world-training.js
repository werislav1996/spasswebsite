import {laborBild55} from './labor-bild55.js'
import {waermeVisier} from './swiss-waerme.js'
import {hof,einstiege} from './trainingshof.js'
import {waffenlicht,pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'

// Die Übungsbahnen nutzen dieselbe Schraffur, dieselben Druckfarben und die
// instanzierten Bauteile des Druckhauses. Ein Aufbau genügt für alle Versuche.
export function baueHof(scene){
 const root=new globalThis.THREE.Group()
 root.name='Werkshof · Gefechtsausbildung'
 scene.add(root)
 const {box,cyl,flat,shade,wire,sign,poster,stamp,finish,uniforms}=pressKit(root)
 const R=Math.PI*.5
 const scheibe=stamp('Ringscheibe',1,(c,w,h)=>{
  c.fillStyle='#f9f1d8';c.fillRect(0,0,w,h)
  c.translate(w/2,h/2)
  for(let j=5;j>0;j--){
   c.beginPath();c.arc(0,0,j*w*.087,0,Math.PI*2)
   c.fillStyle=j===1?'#df2822':j%2?'#172025':'#f8f3df';c.fill()
  }
  c.strokeStyle='#ba3124';c.lineWidth=w*.011
  c.beginPath();c.moveTo(-w*.48,0);c.lineTo(w*.48,0);c.moveTo(0,-w*.48);c.lineTo(0,w*.48);c.stroke()
 },256)
 box(18,-.17,56,28,.34,44,steel,4)
 for(let z=36;z<78;z+=4){
  flat(18,.005,z,28,.022,slate)
  for(const x of [5,11,17,23,29])flat(x,.005,z+2,.02,4,slate)
 }
 for(const x of [15,21])flat(x,.009,55,.085,39,paper,11)
 for(const x of [5.4,30.6])flat(x,.01,55,.12,39,petrol,11)
 for(const z of [45,55,65,75]){
  flat(18,.012,z,5.95,.105,paper,11)
  for(const x of [15.4,20.6]){
   flat(x,.014,z,.53,.25,red,11)
   sign((75-z)+' M',x,.019,z-.49,.82,.42,0,paper,black,0,-R)
  }
 }
 for(const b of hof.solids){
  const {x,y,z,w,h,d,kind}=b,wide=w>d
  const band=(height,thick,color)=>box(x,height,z,w+.025,thick,d+.025,color,11)
  shade(x+.14,.003,z+.12,w+.64,d+.56)
  if(kind==='wall'){
   box(x,y,z,w,h,d,light,5)
   band(.56,1.12,charcoal);band(1.23,.135,ox);band(h-.08,.16,black)
   const n=wide?6:10
   for(let j=0;j<n;j++){
    const off=(j+.5)/n-.5,X=x+(wide?off*w:0),Z=z+(wide?0:off*d)
    box(X,3.18,Z,wide?.21:.46,6.35,wide?.46:.21,slate)
    box(X,4.8,Z,wide?2.7:.4,1.26,wide?.4:2.7,charcoal)
    for(let k=-1;k<=1;k++)box(X+(wide?k*.84:0),4.8,Z+(wide?0:k*.84),wide?.77:.42,1.06,wide?.42:.77,k===1?steel:0x9bb1b3,6)
   }
  }else if(kind==='container'){
   const color=x<12?ox:x>18?0x2b535a:0x394551
   box(x,y,z,w,h,d,color,6)
   for(let j=0;j<22;j++){
    const off=(j+.5)/22-.5
    box(x+(wide?w*off:0),y,z+(wide?0:d*off),wide?.085:w+.04,h-.13,wide?d+.04:.085,charcoal)
   }
   for(const side of [-1,1]){
    box(x+side*w*.46,y,z,.13,h,d+.04,slate)
    box(x,y,z+side*d*.46,w+.05,h,.13,slate)
   }
   band(.08,.15,black);band(h-.06,.12,steel)
   sign(x<12?'06 / WEST':x>18?'03':'02',x,y+.24,z+d/2+.036,Math.min(w*.73,2.3),.67,0,paper,black)
  }else if(kind==='target'){
   box(x,y,z,w,h,d,0xae8359,6)
   for(let i=0;i<5;i++)box(x-w*.4+i*w*.2,y,z,w*.19,h-.05,d+.01,i%2?0xd3ac75:0xc79a65,6)
   for(const side of [-1,1])poster(scheibe,x,1.35,z+side*(d/2+.01),.99,.99,side===1?0:Math.PI)
   band(.18,.21,black)
  }else if(kind==='crate'){
   box(x,y,z,w,h,d,0xb39065,6)
   for(const side of [-1,1]){
    box(x+w*.39*side,y,z,.09,h+.02,d+.04,charcoal)
    box(x,y,z+d*.39*side,w+.02,h+.02,.065,slate)
   }
   for(const v of [.09,h-.09])band(v,.11,0x714f3a)
   sign('MR  /  '+Math.round(z),x,y,z+d/2+.02,.72,.26,0,black,paper)
  }else{
   box(x,y,z,w,h,d,kind==='baffle'?slate:charcoal,6)
   band(.25,.28,ox);band(h-.25,.22,red)
   for(const side of [-1,1])box(x+side*(w/2-.1),y,z,.19,h,d+.09,black)
   if(kind==='gateScreen'){
    const index=einstiege.findIndex(q=>q.x===x)
    sign(['A','B','C'][index],x,2.26,z+d/2+.018,1.13,.96,0,paper,red)
    sign('ZUGANG  '+(index+1),x,1.65,z-d/2-.018,2.4,.42,Math.PI,white,ox)
   }else sign(x<18?'←  WEST':'OST  →',x,1.65,z+d/2+.025,2.4,.52,0,black,petrol)
  }
 }
 sign('WERKSSCHUTZ',18,4.9,34.27,10.5,1.23,0,paper,red)
 sign('MORGENROT    /    ÜBUNGSHOF',18,3.73,34.27,10.5,.75,0,paper,black)
 sign('AUSGABE  /  01',18,3.15,77.73,6.5,1,Math.PI,paper,ox)
 for(const x of [4.27,31.73])for(const z of [46,56,69]){
  const dir=x<18?R:-R
  sign(z===69?'START':(75-z)+' M',x,2.8,z,3.2,1,dir,paper,black)
 }
 for(const z of [41,53,65,76]){
  box(18,6.18,z,27.72,.24,.21,charcoal)
  for(const x of [8,18,28]){
   box(x,6,z,3.8,.195,.51,slate)
   box(x,5.881,z,3.62,.06,.42,white,11)
  }
  wire(4.2,4,z,6.4,6.2,z,.15,charcoal,'box')
  wire(31.8,4,z,29.6,6.2,z,.15,charcoal,'box')
 }
 for(const x of [5,31])for(const z of [35,77]){
  cyl(x,4.1,z,.15,8.2,.15,black)
  box(x,7.75,z,.65,.58,.72,charcoal)
  box(x,7.78,z+(z===35?.37:-.37),.49,.35,.064,paper,11)
 }
 finish()
 const deckung=laborBild55(root)
 return {root,update(s,opt){deckung(s);uniforms.lampe.value=waffenlicht(s);uniforms.infrarot.value=+waermeVisier(s);uniforms.tick.value=s.t;uniforms.details.value=opt.low?0:1}}
}
