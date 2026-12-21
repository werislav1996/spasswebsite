// Kulissen der zweiten Schicht. Fahrpläne, Förderbänder und Witterung hängen
// ausschliesslich an der Spieluhr und laufen nach dem Laden im selben Takt.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {lens,ease,progress} from './world-night.js'
import {gepaeckZ,pendelZ,fluchtwegeHB} from './schicht-orte.js'
import {moebel,ortsbild} from './schicht-bild.js'
import {laeufer} from './schicht-ausbau.js'
import {gast} from './publikum.js'
import {gateLift} from './layout.js'
import {bahnfahrt,tunnelBand} from './soundscape.js'
const P=Math.PI,R=P/2,gold=0xe1ad52,blue=0x124573,brass=0xbc8242,sea=0x205769,green=0x234b42,walnut=0x75412e
const palette={bahnhof:[0xb6afa0,blue],hotel:[0xdfcb9e,0x5f292a],server:[0x485763,0x1696a1],zug:[0x455054,0xe2ab43],sturm:[0x516065,gold],villa:[0xb6a383,green]}
const cap=(n,a,b)=>Math.max(a,Math.min(b,n))
function lauf(k,camera,a,b,target,u,options){
 const f=options.motion?.5:ease(u)
 lens(camera,a.map((v,i)=>v+(b[i]-v)*f),target)
}
function licht(k,x,y,z,w){
 k.box(x,y,z,w,.22,.6,black)
 k.box(x,y-.12,z,w-.18,.05,.42,0xffedc7,12)
}
export function shiftPiece(k,b,moving,m){
 if(b.kind==='klavierbein'||moebel(k,b,moving,m))return true
 const {x,y,z,w,d,h,kind}=b,{box,cyl,halo,sign,wire,begin,end,shade,flat,ell}=k
 const lo=y-h/2,hi=y+h/2,[coat,trim]=palette[m.id],wide=w>d
 if(kind==='ablage'){
  box(x,hi-.09,z,w,.18,d,walnut,14)
  for(const a of [-1,1])box(x+a*(w/2-.12),lo+.47,z,.15,.94,d-.13,green)
  sign('ERSTER   ABZUG',x,hi-.12,z+d/2+.022,2.02,.21,0,black,gold)
  for(const a of [-1,1])wire(39.9,2.06,33.8+a*.31,x,hi+.022,z+a*.32,.081,steel)
  const probe=begin(x,hi+.032,z)
  box(x,hi+.032,z,1.36,.048,.93,paper)
  sign('GEGENDARSTELLUNG',x,hi+.061,z-.29,1.22,.17,0,ox,paper,0,-R)
  for(let j=0;j<5;j++)box(x,hi+.062,z-.084+j*.076,1.16,.014,.023,black)
  end()
  moving.push(s=>{
   const q=ease((s.t-(s.druckStart??s.t)-.84)/1.41)
   probe.visible=!!s.flags.druckLaeuft&&!s.flags.probe&&q>0
   probe.position.set(39.9+(x-39.9)*q,hi+.032+1.04*(1-q),33.8+(z-33.8)*q)
   probe.rotation.z=-.21*(1-q)
  })
 }else if(kind==='laufsteg'||kind==='reling'){
  const steg=begin(x,lo,z)
  if(kind==='laufsteg'){
   box(x,y,z,w,h,d,slate,7)
   for(const j of [-1,1])flat(x,hi+.013,z+j*1.67,w,.11,gold,11)
   for(let i=-4;i<=4;i++)flat(x+i,hi+.017,z,.064,3.11,steel)
  }else{
   box(x,y,z,w,h,d,steel,6)
   for(let i=-4;i<=4;i++)box(x+i,y,z,.12,h,d+.07,charcoal)
   box(x,hi-.061,z,w,.11,d+.08,gold,11)
  }
  end();moving.push(s=>steg.position.z=z+(s.stegVersatz??0))
 }else if(kind==='postRand')return true
 else if(kind==='trennGitter'){
  const gitter=begin()
  for(const H of [.31,.98,1.62,2.15])box(x,H,z,w,.13,d,ox)
  for(let n=-3;n<4;n++)box(x+n*.54,1.13,z,.082,h,.13,black)
  box(x,1.32,z,w,.35,d+.04,gold,11)
  end();moving.push(s=>gitter.visible=!!s.flags.wagenAb)
 }else if(kind==='pendel'){
  const zug=begin(x,0,0)
  for(let j=0;j<3;j++){
   const Z=-6.5-13*j
   box(x,1.97,Z,3,3.44,12.86,paper,6)
   box(x,.77,Z,3.12,1.04,12.91,red)
   for(const a of [-1,1]){
    box(x+1.51*a,2.37,Z,.056,1.37,12.89,charcoal)
    for(let i=-3;i<=3;i++)box(x+1.549*a,2.4,Z+i*1.55,.029,1.04,1.36,i===-3?gold:0x5c8491,i===-3?12:9)
    box(x+1.55*a,1.93,Z+5.57,.062,3.21,1.6,ox)
    for(const b of [-1,1])cyl(x+a*1.19,.41,Z+b*4,.71,.22,.71,black,0,0,0,R)
   }
  }
  box(x,2.52,-.066,2.77,1.36,.13,black)
  sign('ZÜRICH  HB   /   01',x,3.31,.01,2.53,.36,0,paper,black)
  for(const j of [-1,1])cyl(x+j,1.18,-.033,.33,.09,.33,white,12,R)
  end();moving.push(s=>zug.position.z=pendelZ(s.gleisZeit??0))
 }else if(kind==='notschott'){
  const tor=begin(x,lo,z)
  box(x,y,z,w,h,d,charcoal,6)
  for(let i=0;i<10;i++)box(x,lo+.18+i*.334,z,w-.09,.28,d+.035,slate,6)
  for(let j=0;j<11;j++)box(x-2.52+j*.506,lo+.31,z,.24,.52,d+.08,gold,11,0,0,-.39)
  for(const dir of [-1,1])sign('HOCHDRUCK   /   04',x,lo+1.88,z+dir*.185,4.68,.64,dir>0?0:P,white,ox)
  end();moving.push(s=>tor.position.y=lo-3.7*(s.klappe??0))
 }else if(kind==='console'&&b.key==='praege'){
  box(x,lo+.57,z,w,1.14,d,charcoal,6)
  box(x,lo+.91,z+.46,1.07,.39,.06,ox)
  sign('NOT-AUS',x,lo+.91,z+.497,.94,.21,0,paper,ox)
  cyl(x+.37,lo+1.22,z+.28,.19,.2,.19,red,12)
  const teeth=[]
  for(const j of [-1,1]){
   const roller=begin(x,lo+1.2,z+j*.13)
   cyl(x,lo+1.2,z+j*.13,.23,.91,.23,steel,6,0,0,R)
   for(let i=-3;i<=3;i++)box(x+i*.117,lo+1.2,z+j*.13,.054,.26,.092,black)
   end();teeth.push(roller)
  }
  // Papierführung hinter dem Einzug. Der Bogen kippt nach dem Rücklauf auf die Ablage.
  box(x,lo+1.283,z-.679,.85,.048,.95,steel)
  for(const j of [-1,1])wire(x+j*.39,lo+.63,z-.29,x+j*.39,lo+1.267,z-1.12,.048,slate)
  const original=begin(x,lo+1.34,z)
  box(x,lo+1.68,z,.67,.86,.028,paper)
  for(let i=0;i<7;i++)box(x,lo+1.93-i*.049,z+.02,.52,.016,.011,black)
  cyl(x-.16,lo+1.47,z+.04,.185,.034,.185,brass,0,R)
  end()
  moving.push((s,_,u)=>{
   const rescued=s.flags.praege||s.flags.seefunk
   const t=s.finalAt??s.t,v=Math.min(1,4*u)
   teeth[0].rotation.x=t*6-(s.flags.seefunk?v*11:0);teeth[1].rotation.x=-teeth[0].rotation.x
   // Der Prägestempel ist zu dick für die Walzen. Sie greifen immer wieder daneben.
   const free=ease(Math.min(1,3*v)),fall=ease(Math.max(0,(v-.33)/.67))
   original.position.y=lo+1.34-.069*Math.abs(Math.sin(t*4))*(1-free)+.31*Math.sin(v*P)
   original.position.z=z-.27*fall
   original.rotation.x=rescued?-R*fall:.034*Math.sin(t*11)
  })
 }else if(kind==='console'&&b.key==='bankrot'){
  box(x,y,z,w,h,d,charcoal,6);box(x,hi+.07,z,w,.15,d,black)
  for(const j of [-1,1])sign('04  •  BAND',x,hi-.24,z+j*.46,.94,.26,j<0?P:0,white,red)
 }else if(kind==='koffer'){
  const trolley=begin(x,0,z)
  box(x,.29,z,1.06,.16,1.46,blue,6)
  for(const a of [-1,1])for(const b of [-1,1])cyl(x+a*.43,.15,z+b*.55,.29,.12,.29,black,0,0,0,R)
  for(const j of [-1,1])wire(x+j*.44,.29,z+.61,x+j*.44,1.16,z+.61,.052,steel)
  wire(x-.44,1.16,z+.61,x+.44,1.16,z+.61,.067,black)
  end()
  const bag=begin(x,0,z)
  box(x,.56,z,.96,.39,1.09,red,14)
  for(const j of [-1,1]){
   box(x,.56,z+j*.34,.99,.41,.079,walnut)
   box(x+.493,.68,z+j*.34,.036,.12,.094,gold)
   sign('E. KELLER  •  17',x,.57,z+j*.551,.78,.21,j===1?0:P,black,paper)
  }
  box(x,.776,z,.85,.035,1.01,ox)
  box(x,.8,z,.68,.019,.81,paper)
  sign('SEEHOTEL',x,.814,z-.24,.61,.134,0,ox,paper,0,-R)
  sign('ZIMMER  107',x,.815,z-.066,.57,.089,0,black,paper,0,-R)
  for(let n=0;n<4;n++)box(x,.816,z+.053+n*.066,.48,.007,.017,walnut)
  end()
  const lid=begin(x,.805,z-.54)
  box(x,.88,z,.96,.156,1.09,red,14)
  box(x,.797,z,.84,.015,.96,walnut)
  for(const j of [-1,1])box(x,.88,z+j*.34,.99,.177,.079,walnut)
  box(x,1.016,z,.42,.095,.12,black)
  end()
  const ring=begin(x,1.44,z)
  halo(x,1.44,z,.39,.39,.16,gold,12)
  end()
  moving.push((s,_,u)=>{
   trolley.position.z=bag.position.z=ring.position.z=gepaeckZ(s)
   lid.position.z=trolley.position.z-.54;lid.rotation.x=-ease(Math.min(1,3*u))*1.89
   ring.visible=!s.flags.gepaeck
  })
 }else if(kind==='wall'){
  const oak=m.id==='villa'||m.id==='hotel',panel=(at,H,c,margin=.09)=>box(x,at,z,w+(wide?0:margin),H,d+(wide?margin:0),c)
  box(x,y,z,w,h,d,coat,oak?17:6)
  panel(lo+.64,1.28,trim);panel(lo+1.32,.088,oak?gold:paper,.115)
  panel(lo+.17,.34,charcoal,.13);panel(hi-.13,.24,trim)
  for(let j=.5;j<(wide?w:d);j+=oak?2.5:3.1){
   box(wide?x-w/2+j:x,lo+.75,wide?z:z-d/2+j,wide?.08:w+.12,.8,wide?d+.12:.08,oak?brass:slate)
  }
  if(oak)panel(hi-.31,.075,brass)
 }else if(kind==='schalter'){
  box(x,y,z,w,h,d,blue,17);box(x,lo+.75,z,w+.2,.13,d+.31,steel)
  for(const dir of [-1,1]){
   const face=z+dir*(d/2+.04),a=dir<0?P:0
   box(x,y+.13,face,w-.38,1.51,.08,0x264452,9)
   for(const q of [-1,0,1]){
    box(x+q*2.5,y+.06,face+.08*dir,.085,1.67,.12,steel)
    box(x+q*2.5+.5,y-.29,face+.09*dir,.67,.42,.08,black)
   }
   sign(z>60?'BILLETTE   /   TICKETS':'SCHLIESSFÄCHER',x,hi-.33,face+.14*dir,w*.8,.48,a,paper,blue)
  }
  box(x,hi,z,w+.38,.25,d+.32,red)
 }else if(kind==='faecher'){
  box(x,y,z,w,h,d,charcoal)
  for(const j of [-1,1])for(let n=0;n<8;n++)for(let l=0;l<3;l++){
   const X=x+w*((n+.5)/8-.5),Y=lo+h*(l+.5)/3,Z=z+j*(d*.5+.025)
   box(X,Y,Z,w/8-.049,h/3-.05,.065,(l+n)%3===1?steel:blue,6)
   box(X+.33,Y,Z+.051*j,.12,.27,.052,black);box(X-.25,Y+.22,Z+.049*j,.24,.1,.041,paper)
  }
 }else if(kind==='lit'){
  shade(x,lo,z,w+.56,d+.67);box(x,lo+.35,z,w,.52,d,walnut,14);box(x,lo+.75,z,w-.17,.38,d-.12,paper)
  if(x===28){
   // Der Zimmerservice hat den Bezug schon abgezogen. Die Längsnähte
   // und die zusammengerollte Decke bleiben auf der Matratze sichtbar.
   box(x,hi-.12,z,w-.16,.24,d-.12,0xb1b5ad,17)
   for(let i=-5;i<=5;i++)box(x+.4*i,hi+.004,z,.022,.013,d-.19,steel)
   cyl(x-1.22,hi+.21,z+1.08,.44,1.93,.44,white,17,0,0,R)
  }else{
   const frisch=x===24
   box(x,hi-.12,z+.53,w-.16,.24,d-.98,frisch?paper:ox,17)
   for(const j of [-1,1])ell(x+j*1.16,hi-.055,z-1,1.62,.37,.82,white)
   box(x,hi,z+(frisch?1.21:.27),w-.12,.067,frisch?.57:.14,frisch?green:gold)
  }
 }else if(kind==='rack'){
  box(x,y,z,w,h,d,black,6)
  for(const dir of [-1,1]){
   const X=x+dir*(w/2+.04)
   for(let i=0;i<4;i++)for(let j=0;j<9;j++){
    const Z=z+(i-1.5)*d/4,Y=lo+.28+j*.36
    box(X,Y,Z,.09,.315,d/4-.085,charcoal,6)
    for(const l of [-1,1])box(X+dir*.057,Y,Z+.62*l,.04,.15,.05,l===1?steel:petrol,l===1?0:12)
   }
   sign('R  /  '+(x+z),x,hi-.45,z+dir*(d*.5+.024),2,.53,dir===1?0:P,paper,blue)
  }
  const leds=begin(x,y,z)
  for(let i=0;i<29;i++){
   const j=i%2?1:-1
   box(x+j*(w/2+.11),lo+.28+i%9*.36,z+(i%4-1.5)*d/4+.43,.04,.077,.17,i%5?petrol:gold,12)
  }
  end();moving.push(s=>{leds.visible=!s.flags.strom||Math.sin(x*8+s.t*5)>.41})
  for(const j of [-1,1])wire(x+j*.79,hi,z,x+j*.79,hi+.43,z+1.42,.23,j===1?blue:ox)
 }else if(kind==='tank'){
  cyl(x,y,z,w,h,d,steel,6)
  for(const Y of [lo+.19,lo+1.31,hi-.48])cyl(x,Y,z,w+.21,.25,d+.21,blue)
  const on=begin(x,y,z)
  for(let i=0;i<7;i++)cyl(x,lo+1.71+i*.27,z,w+.039,.105,d+.039,petrol,12)
  end();moving.push(s=>on.visible=!!s.flags[z<30?'kaltA':'kaltB'])
  for(const j of [-1,1])wire(x,y,z+j*1.4,x,hi+1,z+j*1.4,.29,slate)
 }else if(kind==='piano'){
  for(const j of [-1,1])for(const q of [-1,1]){
   cyl(x+j*2.35,.58,z+q*1.68,.32,1.14,.32,black)
   cyl(x+j*2.35,.1,z+q*1.68,.38,.18,.38,gold)
  }
  box(x,1.22,z,w,.53,d,black);box(x,1.54,z,w-.19,.1,d-.29,brass)
  for(let n=0;n<35;n++){
   box(x+(n-17)*.15,1.52,z+1.93,.139,.13,.66,paper)
   if(n%7!==2&&n%7!==6)box(x+(n-16.5)*.15,1.61,z+1.78,.085,.11,.34,black)
   wire(x+(n-17)*.15,1.61,z+1.13,x+(n-17)*.096,1.61,z-1.67,.021,gold)
  }
  const lid=begin(x,1.66,z-2.21)
  box(x,1.66,z-.37,w+.08,.12,3.69,black);end()
  moving.push(s=>lid.rotation.x=-.19-progress(s,'fluegel',1.26)*.69)
 }else if(kind==='gate'&&b.gate==='buchwand'){
  const shelf=begin(x,lo,z)
  box(x,y,z,.43,h,d,walnut,14)
  for(let n=0;n<5;n++){
   const Y=lo+.07+n*.736
   box(x,Y,z,.72,.12,d,black)
   for(let i=0;i<16;i++)box(x-.23,Y+.38,z+(i-7.5)*.24,.18,.47+k.random()*.14,.2,[green,ox,blue,brass][(i+n)%4],14)
  }
  end();moving.push(s=>shelf.position.y=lo+gateLift(s,b.gate)*h)
 }else if(kind==='presse'){
  box(x,y,z,w,h,d,green,6);box(x,hi,z,w+.1,.21,d+.12,black)
  for(const j of [-1,1]){
   for(const q of [-1,1])box(x+j*w*.46,y,z+q*d*.45,.49,h+.14,.48,brass)
   cyl(x,y,z+j*d*.51,1.19,w*.79,1.19,black,0,0,0,R)
   box(x,y+.49,z+j*d*.61,w*.7,.045,.72,paper)
  }
  const roller=begin(x,y,z)
  for(const j of [-1,1])for(let i=0;i<5;i++){
   const a=i*2*P/5
   box(x,y+.585*Math.sin(a),z+j*d*.51+.585*Math.cos(a),w*.73,.06,.06,i===0?red:steel)
  }
  end()
  moving.push(s=>roller.rotation.x=s.flags.satz?s.t*4.6:.25)
 }else if(kind==='water'&&m.id==='sturm'){
  box(x,y,z,w,h,d,0x1d3846,4)
 }else return false
 return true
}
function see(k,z,level){
 const {box,wire,cyl,ell}=k
 box(29,level-1.13,z,260,.27,164,sea,4)
 for(let i=0;i<28;i++){
  const X=8*i-79,H=2.7+k.random()*14
  box(X,H*.5-1,z+47,7,H,8,i%2?slate:green,17)
  for(let j=0;j<5;j++)box(X-2+j,level+H*.6,z+42.87,.54,.77,.16,(i+j)%3?gold:black,12)
 }
 for(let i=0;i<8;i++){
  const x=i*16-26,Z=z+2+(i*31)%23
  box(x,level-.71,Z,5,.71,1.56,white)
  cyl(x,level+2,Z,.087,5.5,.087,black)
  wire(x,level+4.68,Z,x+2.28,level+.08,Z,.057,paper)
  ell(x+1.05,level-.03,Z,1.32,.31,1.07,blue)
 }
}
function bahnhof(k,m,moving){
 const {box,wire,begin,end,flat,sign,cyl,ell,halo}=k
 box(27,-.2,38,54,.4,76,0xb2aea3,3)
 for(const x of [22.51,24.29])flat(x,.026,27,.14,54,steel,6)
 for(const x of [21.49,25.31])flat(x,.028,27,.12,54,gold,11)
 for(let i=1;i<54;i+=2)flat(23.4,.017,i,2.81,.3,charcoal)
 sign('01  /  PENDELZUG',23.4,4.39,54.31,4.13,.58,0,white,blue)
 for(const [j,[x,z,X,Z]] of fluchtwegeHB.entries()){
  const {body,arm,head,other,legs}=gast(k,x,0,z,j+1)
  moving.push(s=>{
   const t=s.t,d=Math.hypot(X-x,Z-z)
   const q=s.schutzAt==null?0:cap((t-s.schutzAt-.17*j)*2.88/d,0,1)
   const lauf=q>0&&q<1?Math.sin(12*t+j)*.64:0
   body.position.x=x+(X-x)*q;body.position.z=z+(Z-z)*q
   body.rotation.y=q===0?Math.atan2(9.65-x,6-z):Math.atan2(X-x,Z-z)
   body.scale.y=1-.28*ease((q-.86)/.14)
   head.rotation.y=q===0?.32*Math.sin(t+j):.42
   arm.rotation.x=q===0?-1.4+.15*Math.sin(t*2+j):q===1?-2.52:lauf-.5
   other.rotation.x=q===1?-2.5:-lauf-.32
   legs[0].rotation.x=-lauf;legs[1].rotation.x=lauf
  })
 }
 for(const x of [2,5,49,52])flat(x,.014,38,.15,76,gold,11)
 // Bogenhalle aus genieteten Fachwerkträgern. Das Nordlicht fällt durch das Glasband.
 for(let z=1;z<80;z+=8){
  for(const x of [-9,63])box(x,5.37,z,.55,11,.55,green)
  for(let j=0;j<14;j++){
   const p=j*P/14,q=(j+1)*P/14,X=27+36*Math.cos(p),Y=10.4+8*Math.sin(p),U=27+36*Math.cos(q),V=10.4+8*Math.sin(q)
   for(const dy of [0,1.14])wire(X,Y+dy,z,U,V+dy,z,.24,green,'beam')
   wire(X,Y,z,U,V+1.14,z,.13,green,'beam')
   if(z<73)box((X+U)/2,(Y+V)/2+1.11,z+4,Math.hypot(U-X,V-Y),.11,8,j%3?0x6b868b:0x566465,j%3?8:6,0,0,Math.atan2(V-Y,U-X))
  }
  for(const x of [10,27,44])licht(k,x,10.18,z,6)
 }
 for(const [x,y,z] of [[27,6.7,60],[26,11,25]]){
  wire(x,y,z,x,17,z,.17,black);cyl(x,y,z,4.74,.38,4.74,black,0,R)
  cyl(x,y,z+.22,4.48,.115,4.48,paper,12,R)
  for(let i=0;i<60;i++){
   const a=i*P/30
   box(x+1.96*Math.sin(a),y+1.96*Math.cos(a),z+.29,i%5?.042:.16,i%5?.19:.42,.06,black,0,0,0,-a)
  }
  wire(x,y,z+.34,x-1.13,y+.31,z+.34,.21,black,'beam')
  wire(x,y,z+.34,x+.46,y+1.69,z+.34,.14,black,'beam')
  const seconds=begin(x,y,z)
  box(x,y+.83,z+.4,.067,1.85,.079,red);cyl(x,y+1.67,z+.4,.35,.08,.35,red,0,R)
  end();moving.push(s=>seconds.rotation.z=-s.t*P/30)
 }
 for(const [a,b,c,d,,lo,hi] of m.ramps){
  const x=(a+b)/2
  for(const X of [a,b]){
   for(const y of [-.19,.74,1.03])wire(X,lo+y,c,X,hi+y,d,y===1.03?.15:.24,y===1.03?black:steel,'beam')
   for(let i=0;i<11;i++)box(X,lo+(hi-lo)*i/10+.38,c+(d-c)*i/10,.13,1.04,.11,blue)
  }
  const belt=begin(x,lo,c)
  const dz=(d-c)/30,dy=(hi-lo)/30
  for(let j=0;j<30;j++){
   box(x,lo+j*dy-.087,c+j*dz,b-a,.21,dz+.02,charcoal,7)
   box(x,lo+j*dy+.022,c+j*dz,b-a,.065,.049,gold)
  }
  end();moving.push(s=>{const q=1-s.t*.82/dz%1;belt.position.set(x,lo+q*dy,c+q*dz)})
  sign('↑  GLEIS  2',x,Math.max(lo,hi)+1.57,(c+d)*.5,4,.74,0,white,blue)
 }
 for(const side of [-1,1]){
  const X=side===1?58:-4
  box(X,-.68,38,8,.42,190,slate,7);for(const j of [-1,1])box(X+j*.98,-.41,38,.1,.21,195,steel)
  const train=begin(X,0,0)
  for(let i=0;i<4;i++){
   const z=-17*i
   box(X,1.72,z,4.31,3.66,16.44,paper,6);box(X,.41,z,4.47,.9,16.45,red)
   for(const j of [-1,1]){
    box(X+j*2.19,2.41,z,.14,1.37,16.47,black)
    for(let n=-3;n<=3;n++)box(X+j*2.28,2.4,z+2*n,.09,1.14,1.7,n%2?0x597786:gold,n%2?9:12)
    box(X+j*2.28,1.79,z+6,.18,3.19,1.81,red)
   }
  }
  box(X,1.89,8.26,4.41,3.45,.37,red)
  box(X,2.58,8.51,3.75,1.24,.12,black)
  for(const j of [-1,1])cyl(X+1.55*j,1.24,8.52,.45,.17,.45,white,12,R)
  sign('ZÜRICH HB',X,3.45,8.48,2.41,.41)
  end()
  moving.push((s,_,u)=>{train.position.z=bahnfahrt(s.t,side,s.p).head+u*12})
  // Reisende auf dem Parallelperron hinter der Gleissperre.
  const behind=side===1?64:-10
  box(behind,-.17,38,6,.36,112,light,3)
  for(let g=0;g<3;g++){
   const people=begin(behind,0,0)
   for(let n=0;n<8;n++){
    const x=behind+(k.random()-.5)*3,z=n*8+g*2.2,t=[ox,walnut,blue,green,gold][(g+n)%5]
    for(const a of [-1,1])box(x+a*.115,.41,z,.19,.82,.23,black,0,a*.17)
    ell(x,1.13,z,.63,.87,.43,t);ell(x,1.71,z,.4,.46,.39,0xc78453);ell(x,1.89,z,.43,.21,.46,black)
    box(x+.48,.61,z,.36,.53,.42,t)
   }
   end();moving.push(s=>people.position.z=4*Math.sin(s.t*.22+g*1.71))
  }
 }
 for(const [z,text] of [[57,'←  GEPÄCK   /   GLEIS 2   ↑'],[12,'2   |   WINTERTHUR']]){
  sign(text,26,4.76,z,13,1.29,0,white,blue)
  for(const x of [20,32])wire(x,5.37,z,x,14,z,.074,black)
 }
 for(const x of [8.98,10.32])flat(x,.029,28.5,.071,46,gold,11)
 sign('GEPÄCK   /   2',9.65,2.98,5.16,4.27,.67,0,paper,blue)
 return (camera,s,u,o)=>{
  const z=gepaeckZ(s)
  lauf(k,camera,[11.3,2.79,z+2.52],[9.68,2.01,z+.35],[9.65,.84,z],Math.min(1,u*1.31),o)
 }
}
function hotel(k,m,moving){
 const {box,wire,cyl,flat,sign,ell,begin,end}=k
 see(k,95,.2)
 box(24,-.18,27,48,.36,54,0xe3d1a9,3)
 for(const [x,y,z,w,d] of laeufer.hotel){
  flat(x,y+.019,z,w,d,ox,17)
  for(const j of [-1,1])flat(x+j*(w/2-.19),y+.024,z,.085,d,gold)
 }
 for(const x of [11,24,37])for(const z of [10,30,46]){
  const y=z===10?9.8:4.8
  cyl(x,y-.4,z,.1,.82,.1,brass)
  for(let j=0;j<9;j++){
   const a=j*P*2/9,X=x+1.12*Math.cos(a),Z=z+1.12*Math.sin(a)
   wire(x,y-.67,z,X,y-1.12,Z,.073,brass)
   ell(X,y-1.03,Z,.22,.39,.22,0xffecbe,12)
  }
 }
 for(const x of [4,12,20,28,36,44]){
  for(const y of [5,10]){
   if(y===10&&x>38)continue
   const z=y===5?53:22
   box(x,y+.59,z,5.9,.26,.46,brass)
   for(let i=0;i<12;i++)cyl(x-2.75+i*.5,y+.46,z,.094,.91,.094,paper)
   for(const a of [-1,1])cyl(x+a*3,y+.71,z,.23,1.42,.23,green)
  }
 }
 // Die dicke rote Leitung steigt neben der Kabine bis zur Kamera.
 function kabel(...punkte){
  for(let j=1;j<punkte.length;j++)wire(...punkte[j-1],...punkte[j],.115,red,'tube',12)
 }
 kabel([20.73,2.65,6],[20.73,8.28,6],[6,8.28,6],[6,8.28,26],[6,7.85,26])
 kabel([6,7.85,26],[6,8.28,41],[5,8.28,41],[5,10.17,37],[5,10.17,6],[6,10.17,6])
 kabel([6,8.28,6],[41.5,8.28,6],[41.5,8.28,25],[41.5,11.09,11],[41.5,11.09,5],[6,11.09,5])
 box(6,7.68,26,.56,.46,.86,charcoal)
 cyl(6,7.69,26.51,.31,.33,.31,black,0,R)
 cyl(6,7.69,26.69,.21,.027,.21,red,12,R)
 sign('KAMERA  •  107',6.29,7.65,26,.74,.16,R,paper,ox)
 sign('↑  DACH',41.5,8.56,25.33,3,.55,P,paper,ox)
 sign('↑  DACH',5,8.56,50.72,3,.55,0,paper,ox)
 // Geschosshoch verglaste Loggia und mitfahrender Kabinenspiegel.
 const car=begin(24,0,2.5)
 box(24,-.104,2.51,5.98,.22,5.02,walnut,14)
 box(24,3.57,2.51,5.89,.16,4.9,green)
 box(24,1.83,.37,5.65,3.52,.12,0x81abb4,9)
 sign('1   ↑    CHAMBRES',24,2.67,.49,3.62,.47,0,brass,green)
 for(const x of [21.34,26.66]){
  box(x,1.44,2.5,.14,.093,4.87,brass)
  for(const z of [.55,4.78])cyl(x,1.79,z,.12,3.58,.12,brass)
 }
 licht(k,24,3.37,2.5,4.9)
 end()
 moving.push(s=>{car.position.y=s.flags.hotelLift?5:s.transit?s.p.y:0})
 for(const [x,z,n] of [[6,22,107],[24,22,108],[37,40,109]]){
  sign(String(n),x+3.59,6.72,z+.29,1,.5,0,gold,green)
 }
 for(const x of [3,18,32])for(const a of [-1,1]){
  const X=x+1.37*a
  cyl(X,10.48,15,.52,.96,.52,walnut);ell(X,11.47,15,1.68,2.38,1.67,green)
 }
 for(const x of [3,46])box(x,11.29,4,.19,2.58,.19,steel)
 const signal=begin(6,11.99,4.73)
 ell(6,11.99,4.73,2.32,2.33,.44,light,3,-.42)
 wire(6,11.99,4.73,6,12.55,5.73,.13,red)
 end();moving.push(s=>signal.rotation.y=.94-progress(s,'antenne',2)*1.64)
 return (camera,s,u,o)=>lauf(k,camera,[16,14,6],[11,12.4,1.7],[6,11.6,8],u,o)
}
function server(k,m,moving){
 const {box,flat,wire,cyl,begin,end,sign}=k
 box(32,-.18,31.5,64,.36,63,0x243948,7);box(32,11.43,31.5,64,.35,63,0x1d2f32,6)
 for(const x of [7,15,29,33,45,53,61]){
  for(const j of [-1,1])flat(x+.32*j,.022,31,.09,60,x<22?gold:x>41?red:petrol,12)
  for(let z=2;z<64;z+=6)box(x,10.69,z,3.61,.5,.27,black)
  box(x,10.1,31,.52,.62,62,x===29?red:blue,6)
 }
 for(const z of [7,22,37,53]){
  box(32,9.52,z,64,.55,.54,charcoal)
  for(let x=4;x<64;x+=8)licht(k,x,9.19,z,5.62)
 }
 for(const i of [0,1]){
  const z=i?55:10,key=i?'kaltB':'kaltA'
  for(const X of [26,37]){
   const fan=begin(X,4.83,z)
   for(let j=0;j<8;j++){
    const a=j*P/4
    box(X+.98*Math.sin(a),4.83,z+.98*Math.cos(a),.47,.17,1.18,petrol,6,0,a)
   }
   end();moving.push(s=>fan.rotation.y=s.t*(s.flags[key]?7:.42))
   cyl(X,4.78,z,.84,.54,.84,black)
  }
  for(const x of [29,33]){
   wire(x,3.79,z,x,7.22,z,.33,steel)
   wire(x,7.22,z,x<31?26:37,7.22,z,.32,blue)
  }
  for(const x of [29,33])wire(x,4.41,z,x,4.41,z+1.24,.096,steel)
  box(31,4.41,z+1.26,4.44,.6,.12,blue)
  sign(i?'RING  B   /   3 BAR':'RING  A   /   6 BAR',31,4.41,z+1.34,4.38,.54,0,paper,blue)
 }
 const emergency=begin()
 for(const x of [4,22,41,59])for(let z=4;z<63;z+=5)box(x,.31,z,.09,.09,1.93,red,12)
 for(let j=0;j<14;j++){
  const z=41.6-2.38*j
  for(const x of [56.12,58.88])flat(x,.035+Math.min(5,Math.max(0,(26-z)/3)),z,.18,.55,gold,12)
 }
 for(const x of [52.1,62.2])for(const z of [28,31,34,37])flat(x,.035,z,.26,1.44,gold,12)
 for(const x of [55.14,59.86])box(x,6.68,4.54,.18,3.36,.25,gold,12)
 end();moving.push(s=>emergency.visible=!!s.flags.notnetz)
 // Aus dem Rohr am Südring entweicht Druck, nach dem Auswurf auch aus
 // der tiefen Rückleitung. Die Wolken zeichnet der gemeinsame Partikelpool.
 for(const [x,z,side] of [[31,55,-1],[51.6,35,1],[54.85,27.4,-1]]){
  wire(x,6.87,z,x,3.21,z,.22,steel)
  wire(x,3.21,z,x+.98*side,3.21,z,.19,blue)
  wire(x+.98*side,3.21,z,x+.98*side,1.91,z,.16,steel)
  wire(x+.98*side,1.91,z,x,1.91,z,.16,steel)
  cyl(x,1.87,z,.27,.25,.27,ox)
 }
 box(57.5,4.89,3.79,5.24,.21,2.42,steel)
 for(const x of [54.92,60.08])box(x,6.69,3.51,.26,3.4,2.8,charcoal)
 box(57.5,8.54,3.55,5.44,.46,2.86,black)
 box(57.5,6.69,3.16,5.24,3.42,.23,steel)
 sign('↑   2',57.5,6.84,3.3,1.23,.45,0,black,gold)
 const fluegel=[]
 for(const side of [-1,1]){
  const leaf=begin(57.5,5,4.48)
  box(57.5+side*1.19,6.69,4.48,2.36,3.35,.17,slate,6)
  box(57.5+side*.14,6.69,4.48,.16,3.35,.21,gold,11)
  end();fluegel.push(leaf)
 }
 moving.push((s,_,u)=>fluegel.forEach((leaf,i)=>leaf.position.x=57.5+(i?1:-1)*2.4*(1-ease((u-.18)*2))))
 for(const z of [11,56]){
  flat(33,.031,z,39,.19,z===11?blue:petrol,12)
  for(const x of [21,40])sign('04  →',x,3.53,z,3.74,.68,-R,white,blue)
 }
 flat(52,.027,33,.23,46,red,12)
 flat(54,.031,42,4,.18,red,12)
 for(const x of [55.43,56.57])wire(x,1.03,41.65,x,2.43,41.65,.058,steel)
 sign('04   |   ORIGINAL',56,2.31,41.72,1.51,.26,0,paper,red)
 const tape=begin(56,1.44,42)
 box(56,1.34,42,1.03,.088,.72,steel)
 box(56,1.391,42,.96,.036,.65,charcoal)
 box(56,1.462,42.185,.474,.063,.025,red)
 sign('04',56,1.344,42.37,.25,.081,0,white,ox)
 for(const x of [55.77,56.23]){
  cyl(x,1.44,42,.41,.12,.41,red)
  cyl(x,1.52,42,.13,.07,.13,paper)
 }
 end();moving.push(s=>{
  const age=s.flags.bankrot?s.t-s.actionAt.bankrot:0
  tape.position.z=42+(s.flags.bandBereit?1:ease(age/.33))*.46
  tape.position.y=1.44+.15*ease((age-.26)/.19)
  tape.visible=age<.46
 })
 return (camera,s,u,o)=>lauf(k,camera,[57.5,6.74,7.13],[53.44,7.85,10.9],[57.5,6.56,3.72],u,o)
}
function zug(k,m,moving){
 const {box,wire,begin,end,sign,flat}=k
 box(6,-1.33,45,100,.37,410,0x313a38,4)
 for(const [a,b] of [[0,26],[26,41],[41,61],[61,82]]){
  const d=b-a,z=(a+b)/2
  box(6,-.25,z,12,.5,d-.09,0x645245,14)
  box(6,-.71,z,11.42,.68,d-.51,black)
  for(const x of [.29,11.71]){
   box(x,1.31,z,.36,.22,d,ox)
   for(let j=1;j<d;j+=3){
    box(x,.82,j+a,.32,1.63,.28,black)
    if(a===0||a===61)box(x,2.57,j+a,.27,4.68,.43,0x384d57)
   }
  }
  if(a===0||a===61){
   const e=a===0?11:d
   box(6,4.88,a+e/2,12.43,.43,e,green,6)
   for(let j=3;j<e;j+=5){licht(k,6,4.49,a+j,6);box(6,4.11,a+j+.39,11.98,.22,.3,black)}
  }
  for(const x of [1,11])flat(x,.021,z,.18,d-.18,0xe2b84b,11)
 }
 // Die Kupplung verbindet den kurzen Postwagen mit den beiden
 // Übergängen. Die roten Sicherungsgitter gehören zum vorderen Wagen.
 const post=begin(6,0,86)
 box(6,-.24,86,12,.48,7.93,0x645245,14)
 box(6,-.74,86,11.4,.62,7.24,black)
 box(6,4.77,86,12,.35,8,green,6)
 box(6,.61,89.96,12,1.22,.31,steel)
 for(const x of [.08,11.92]){
  box(x,.61,86,.31,1.22,8,green)
  box(x,2.91,86,.18,3.36,8,0x7299a3,9)
  for(const z of [82.05,85.91,89.93])box(x,2.34,z,.36,4.67,.34,charcoal)
 }
 for(const x of [2,10]){
  box(x,.017,82.75,2.77,.035,1.51,gold,11)
  for(let j=0;j<5;j++)box(x,.04,82.11+j*.3,2.77,.018,.09,black)
 }
 box(6,4.42,86,5,.13,.38,white,12)
 end()
 moving.push(s=>post.position.z=86+(s.wagenWeg??0))
 const warn=begin()
 for(const x of [2,10])box(x,3.38,82.11,2.94,.22,.15,red,12)
 end()
 moving.push((s,_,u,o)=>warn.visible=s.trennWarnung!=null&&!s.flags.wagenAb&&(o.flash||s.t%1<.66))
 for(const x of [2,10]){
  box(x,3.42,82,3.38,.34,.23,charcoal)
  flat(x,.027,81.48,2.72,.96,gold,11)
  sign('↑   UMSTIEG',x,2.97,82.18,2.89,.53,0,black,gold)
 }
 sign('WAGEN   05   •   POST',6.64,1.81,82.26,3.16,.42,0,white,green)
 // Die Landschaft läuft auf zwei versetzten Bändern. Zwischen den Tunnelportalen
 // wechseln beleuchtete Wärterhäuser, Telegrafenmasten und die dunklen Lärchen.
 for(const dir of [-1,1]){
  const x=6+dir*21
  for(let i=0;i<14;i++)box(x+dir*17,2.76,i*9-15,16,12+k.random()*19,16,0x283951,17,0,.12*i)
 }
 for(let n=0;n<3;n++){
  const segment=begin()
  for(let i=0;i<10;i++){
   const z=i*8.71
   for(const x of [-3,15]){
    box(x,3.4,z,.45,10.56,8.74,0x423c36,2);box(x,3.33,z,.62,10.65,.51,charcoal)
    box(x+(x<0?.49:-.49),5,z,.39,.49,2.17,gold,12)
   }
   box(6,9.13,z,18.5,.41,8.74,charcoal,2)
   box(6,8.69,z,18.5,.39,.59,slate)
  }
  for(let i=0;i<12;i++){
   const z=89+i*7.21,x=i%2?-8:21
   box(x,2.58,z,.36,7.62,.36,walnut);box(x,5.73,z,4,.24,.23,slate)
   if(i%3===0){
    box(x+(x<0?-8:8),2,z,8,6,11,0x3b4f58,2)
    for(const j of [-1,0,1])box(x+(x<0?-3.92:3.92),2.46,z+3*j,.15,1.28,1.77,gold,12)
   }else for(let j=0;j<4;j++)box(x,2.95+j*1.41,z,6-j*1.27,1.99,6-j*1.27,green,17,0,j*.54)
  }
  end();moving.push((s,_,u,o)=>{segment.position.z=tunnelBand(o.motion?s.t*.16:s.t,n)})
 }
 sign('WAGEN 04    |    BAHNPOST',6,3.31,61.42,6,.73,0,black,gold)
 sign('↑  DACH',6,3.11,55,4,.64,0,black,gold)
 for(const x of [1.4,10.6]){
  flat(x,.031,33.5,.13,24,gold,12)
  for(const z of [27,34,40])licht(k,x,4.51,z,1.96)
 }
 sign('ZUGLEITUNG  ↑',7,3.46,10.11,4.4,.58,0,black,gold)
 box(6,1.64,1.68,1.14,.81,.47,charcoal)
 sign('MS MÖWE   /   40',6,1.75,1.93,1.06,.28,0,black,gold)
 for(let i=0;i<8;i++)box(5.62+.113*i,1.44,1.93,.072,.057,.023,i<5?petrol:gold,12)
 return (camera,s,u,o)=>lauf(k,camera,[3,3.4,9],[7,2.4,5],[6,1.44,2],u,o)
}
function sturm(k,m,moving){
 const {box,cyl,wire,flat,sign,begin,end}=k
 box(20.5,-.27,36,41,.54,72,0x485763,3)
 box(50,-.9,45,260,.54,220,sea,4)
 for(const x of [12,35,39])flat(x,.017,36,.16,72,gold,11)
 for(const [x,z] of [[11,14],[27,57]]){
  cyl(x,6.84,z,1.5,13.69,1.5,slate)
  for(const dir of [-1,1]){
   wire(x,12.8,z,x+dir*4,.1,z+1.74,.42,gold,'beam')
   wire(x,12.8,z,x+dir*4,.1,z-1.74,.42,gold,'beam')
   box(x,13.68,z+dir*1.51,8,.72,.51,gold)
  }
  const crane=begin(x,14,z)
  box(x,14,z,6,1.2,5.4,charcoal)
  box(x+1.6,15.2,z,3.2,1.94,3.6,steel)
  box(x+1.6,15.52,z,3.46,1.04,3.64,0x95bfcb,9)
  for(const Y of [15,17])box(x+9,Y,z,34,.4,1.5,gold)
  for(let n=-8;n<25;n+=2)wire(x+n,15,z,x+n+2,17,z,.23,brass,'beam')
  wire(x-7,17,z,x,22,z,.17,black);wire(x,22,z,x+23,17,z,.17,black);box(x,19,z,.5,6,.51,gold)
  box(x-6,14.41,z,3.7,3,2.61,slate)
  for(const j of [-1,1])wire(x+22,15,z+j*.44,x+22,z===57?11.13:8,z+j*.44,.091,black)
  box(x+22,z===57?11.03:7.9,z,1.62,1.05,1.39,gold,11)
  end();moving.push(s=>crane.rotation.y=.08*Math.sin(s.t*.53)+(z===14?-1:1)*progress(s,z===14?'ketteB':'ketteA',3.6)*.81)
 }
 for(let i=0;i<7;i++){
  const X=14+i*8
  box(X,6,-9,7.77,14,10,slate,2);box(X,12,-3.98,6,.64,.11,gold,12)
 }
 for(const [x,z] of [[54.5,37],[84,52],[86,-4]]){
  const movingBoat=x>70,boat=begin(x,0,z)
  box(x,2.77,z,24.5,4.18,61.4,0x1b3448,6)
  box(x,1.22,z,24.61,.78,61.74,ox)
  box(x,4.34,z,24.76,.54,61.81,paper)
  sign(movingBoat?'NORDSTERN':'ZÜRICH   |   MÖWE',x-12.51,3,z,10,1,-R,paper,blue)
  if(movingBoat){
   box(x,7.01,z,17,5,20,paper)
   box(x,8.43,z,17.3,1.46,20.26,blue)
   cyl(x,11,z+3,4,5,4,red)
  }
  end()
  if(movingBoat)moving.push(s=>{boat.position.y=.39*Math.sin(s.t*.74+z);boat.rotation.z=.037*Math.sin(s.t*.68+z)})
 }
 box(55,9.47,59,20.2,.62,17.32,paper)
 for(const x of [47,64]){cyl(x,12,65,.21,6,.21,slate);cyl(x,15,65,.43,.41,.43,red,12)}
 const fahne=begin(33,7.66,9.28)
 for(let i=0;i<6;i++)box(33.18+.31*i,7.66,9.28,.34,.48-i*.036,.45-i*.032,i%2?paper:ox)
 end()
 box(33,6.59,9.28,.12,2.69,.12,steel)
 moving.push((s,_,u,o)=>{
  const kraft=Math.sin(P*cap(((s.t+2)%8.6-1.7)/2.26,0,1))**2
  fahne.rotation.z=-.73+kraft*.64
  fahne.rotation.y=-.8+(o.motion?0:.17*Math.sin(7*s.t))
 })
 const on=begin()
 for(const x of [7,26,40])for(const z of [9,31,55]){
  box(x,6.72,z,2,.45,.29,white,12)
  k.shaft(x,3.41,z,8,6.67,8,0xf8eddb,15)
 }
 end();moving.push((s,_,u,o)=>on.visible=!o.flash&&Math.abs(s.t%13-3)<.16)
 for(const x of [7,26,40])for(const z of [9,31,55])box(x+1,3.49,z,.14,7,.14,black)
 const bolt=begin(14,0,-6)
 let a=12
 for(let j=0;j<13;j++){
  const x=13+(k.random()-.5)*6
  wire(a,12+j*2,-6,x,14+j*2,-6,.17,white,'beam',12);a=x
 }
 end();moving.push((s,_,u,o)=>{bolt.visible=!o.flash&&Math.abs(s.t%13-3)<.14})
 return (camera,s,u,o)=>lauf(k,camera,[59.36,7.63,36.75],[60.53,7.45,36.56],[61,6.31,35],u,o)
}
function villa(k,m,moving){
 const {box,wire,cyl,flat,sign,begin,end,ell,halo}=k
 box(32,-.18,32,64,.36,64,0xac9777,3)
 for(const [x,z,w,d] of [[15,17,30,34],[47,24,34,48]]){
  box(x,6.44,z,w,.29,d,0x997452,14)
  for(let i=1;i<w;i+=4)box(x-w/2+i,6.03,z,.37,.67,d,walnut,14)
 }
 for(const [x,y,z,w,d] of laeufer.villa)flat(x,y+.022,z,w,d,ox,17)
 for(const x of [5.42,24.58])flat(x,.026,16,.097,30,gold)
 for(const x of [4,14,25,37,51,60]){
  const z=x<30?34.4:47.46
  for(const v of [0,3.9])box(x,v+.43,z,1.62,.87,1.77,light,3)
  cyl(x,2.37,z,1.21,4.71,1.21,0xe3d1b4,3)
  for(const Y of [.95,3.8,4.67])cyl(x,Y,z,1.53,.14,1.53,brass)
 }
 for(const x of [6,16,26,36,46,56])for(const z of [-3,67]){
  cyl(x,1.78,z,.51,3.56,.51,walnut)
  for(let i=0;i<4;i++)ell(x,2.3+i,z,4.34-i*.6,3.71,3.81-i*.52,green)
 }
 // Die gerahmte Zeitung hinter dem Flügel lässt die ausgesparten Zeilen erkennen.
 for(const x of [6,15,25,52]){
  box(x,2.73,.27,4.55,3.65,.14,brass)
  box(x,2.73,.35,4.23,3.39,.09,paper)
  sign('MORGENROT',x,3.95,.42,3.88,.63,0,black,paper)
  for(let n=0;n<10;n++)for(const dir of [-1,1])box(x+.98*dir,3.33-n*.226,.42,1.46+k.random()*.32,.075,.041,n===3?ox:slate)
 }
 for(const x of [32,44,58]){
  box(x,2.81,55,.5,5.61,.51,green)
  cyl(x,5.48,55,1.27,.23,1.27,brass)
  ell(x,5.98,55,1.02,1.21,1.06,0xffe496,12)
 }
 for(const [x,z,w,d] of [[39,12,21,.12],[49.5,19,.12,14],[45.5,26,8,.12],[41.5,30,.12,8],[40.2,34,2.6,.12],[47,42,.12,12],[43.5,36,7,.12]])
  flat(x,.031,z,w,d,petrol,12)
 sign('BIBLIOTHEK  →',16,3.19,35.34,4.49,.53,0,paper,green)
 sign('PRIVATDRUCK  ↑',51,3.48,23.65,4.3,.54,P,paper,green)
 const door=begin(56,2,6)
 box(56,2,6,5,4,.53,green,6)
 for(const r of [2.6,1.86,.53])halo(56,2,6.33,r,r,.57,brass)
 for(let i=0;i<8;i++)box(56,2,6.36,.14,2.61,.21,steel,0,0,0,P*i/4)
 end();moving.push(s=>door.rotation.z=progress(s,'tresor',1.11)*P*.68)
 sign('S A T Z   /   P R I V A T',52,3.4,24.39,9,.79,0,gold,green)
 for(let i=0;i<4;i++){
  const sheet=begin(39,2.01,34.46)
  box(39,2.01,34.46,2,.036,1.34,paper)
  sign('GEGENDARSTELLUNG',39,2.039,34.09,1.84,.27,0,ox,paper,0,-R)
  for(let n=0;n<4;n++)box(39,2.039,34.41+n*.14,1.76,.018,.037,slate)
  end();moving.push((s,_,u)=>{const v=((s.t-(s.druckStart??s.t))*.62+i*.25)%1;sheet.visible=!!s.flags.druckLaeuft;sheet.position.z=34.32+v*3.59;sheet.position.y=2.18+.58*v-2.31*v*v;sheet.rotation.x=.74*v})
 }
 return (camera,s,u,o)=>lauf(k,camera,[36,3.66,39],[40,2.95,37],[39,1.62,34.72],u,o)
}
export function shiftSet(k,m,moving){
 ortsbild(k,m)
 return {bahnhof,hotel,server,zug,sturm,villa}[m.id](k,m,moving)
}
