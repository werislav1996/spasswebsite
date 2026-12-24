import {kunde,bankTor,postBahnX,POST_ENDE} from './einsatz-ereignis.js'
import {gast} from './publikum.js'
import {tubePath,tubePose} from './extras.js'
import {gateLift} from './layout.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {ease,progress,lens} from './world-night.js'
const P=Math.PI,R=P/2,postal=0xffbf2e,copper=0xb66737,clay=0x754e43,bottle=0x1c483e,mint=0x7d9b88,brass=0xc6994c

export function special(k,b,moving,id){
 const {box,cyl,wire,sign,shade,ell,halo,flat,begin,end}=k
 const {x,y,z,w,h,d,kind,gate}=b,lo=y-h*.5,hi=y+h*.5,wide=w>d,L=wide?w:d
 const along=(offset,level,depth,length,height,thick,color,mode=0)=>box(x+(wide?offset:depth),level,z+(wide?depth:offset),wide?length:thick,height,wide?thick:length,color,mode)
 const side=wide?d:w
 if(kind==='postzug')return true // Die drei Wagen werden gemeinsam in post aufgebaut.
 if(kind==='gate'||kind==='panzer'){
  const bank=b.design==='vaultGate'||kind==='panzer'&&wide
  if(kind==='panzer'){
   for(const a of [-1,1]){
    along(a*(L*.5-.035),1.07,0,.132,.36,.69,brass)
    along(a*(L*.5-.035),1.07,0,.16,.095,.716,red,12)
   }
   const beam=begin(x,0,z)
   for(const i of [-1,1])along(0,1.07,i*.36,L,.018,.019,red,12)
   end()
   moving.push(s=>beam.visible=bankTor(s,b.index)<1&&s.toreAb!=null)
  }
  const g=begin(x,lo,z);g.name='gate-'+gate
  if(bank){
   box(x,y,z,w,h,d-.12,bottle,17)
   for(const a of [-1,1]){
    const Y=y,Z=z+.326*a
    cyl(x,Y,Z,6.31,.096,6.31,slate,6,R)
    for(const [v,c] of [[6.22,black],[5.77,brass],[5.46,bottle],[4.53,black],[3.83,steel]])halo(x,Y,Z+.078*a,v,v,.384,c)
    for(let n=0;n<18;n++){
     const t=n*P/9,X=x+Math.sin(t)*2.58,V=Y+Math.cos(t)*2.58
     cyl(X,V,Z+.146*a,.172,.16,.172,charcoal,0,R)
    }
    for(const i of [-1,1]){
     box(x+i*3.47,Y,Z+.048*a,.143,h-.5,.17,brass)
     for(const o of [-1,1])box(x+i*3.42,y+o*2.46,Z+.13*a,.66,.68,.24,slate,6)
    }
   }
  }else{
   box(x,y,z,w,h,d,bottle,kind==='panzer'?6:10)
   for(let j=-L/2;j<=L/2;j+=.58)along(j,y,0,.109,h,.23,slate)
   for(const q of [.165,1.45,h-.16])along(0,lo+q,0,L,.25,.54,postal,11)
  }
  end()
  if(bank){
   const lock=begin(x,y,z)
   for(const i of [-1,1]){
    const Z=z+i*.59
    for(let j=0;j<8;j++){
     const a=j*P/4
     wire(x,y,Z,x+1.5*Math.sin(a),y+1.5*Math.cos(a),Z,.127,brass)
    }
    halo(x,y,Z,3.29,3.29,.53,brass)
    cyl(x,y,Z+i*.122,.974,.31,.974,bottle,0,R)
    sign('17',x,y,Z+i*.29,.64,.44,i<0?P:0,brass,bottle)
   }
   end();g.add(lock);lock.position.set(0,h*.5,0)
   moving.push(s=>lock.rotation.z=(kind==='panzer'?bankTor(s,b.index):progress(s,gate,.65))*P*1.41)
  }
  moving.push(s=>{const t=kind==='panzer'?1-bankTor(s,b.index):gateLift(s,gate);g.position.y=lo+t*h;g.visible=t<.997})
  return true
 }
 if(kind==='mailCart'){
  shade(x,lo,z,w+.74,d+.69)
  box(x,.42,z,w,.19,d,charcoal)
  for(const i of [-1,1])for(const j of [-1,1]){
   cyl(x+.887*i,.236,z+1.22*j,.431,.169,.431,black,0,0,0,R)
   cyl(x+.887*i,.984,z+1.57*j,.074,1.28,.074,postal)
  }
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const X=x+.92*(j-.5),Z=z+(i-1)*.97
   ell(X,.867,Z,.98,.86,1.14,(i+j)%2?0xbea775:light,17,0,i*.3)
   cyl(X,1.303,Z,.22,.326,.22,copper);cyl(X,1.34,Z,.266,.077,.266,black)
  }
  for(const a of [-1,1]){
   box(x,.946,z+a*1.578,1.8,.98,.082,slate,10)
   box(x+a*.99,.918,z,.055,.99,3.06,black,10)
   sign('PTT',x,1.084,z+a*1.633,1.42,.516,a<0?P:0,black,postal)
  }
  return true
 }
 if(kind==='mailVan'){
  shade(x,0,z,5.15,16.22)
  box(x,.45,z,4,.86,d,black);box(x,1.83,z,4.2,2.29,d,postal,6)
  box(x,3.104,z,w,.294,d,slate)
  for(const j of [-1,1]){
   box(x,1.236,z+j*7.534,w,.239,.093,red,11)
   sign('PTT   17',x,2.052,z+j*7.532,3.21,.834,j<0?P:0,postal,black)
   for(const i of [-1,1]){
    cyl(x+i*1.46,.911,z+j*7.559,.354,.1,.354,white,12,R)
    cyl(x+2*j,.452,z+i*4.97,.79,.275,.79,steel,0,0,0,R)
    box(x+2.12*j,1.83,z+i*3.718,.076,1.93,5.39,0xaa773b,6)
    box(x+2.196*j,2.35,z+i*3.718,.11,.591,4.76,0x307478,9)
   }
   sign('POSTBAHN  /  17',x+j*2.205,1.46,z,4.26,.71,j*R,white,ox)
  }
  return true
 }
 if(kind==='vessel'){
  shade(x,0,z,w+1.49,w+1.49)
  cyl(x,y,z,w,h,d,0x396264,6)
  for(const v of [.144,.93,h*.7,h-.28])cyl(x,v,z,w+.12,.172,d+.12,v===.93?postal:black)
  cyl(x,hi+.25,z,1.48,.41,1.48,copper)
  wire(x,hi+.3,z,x,hi+.82,z,.58,steel)
  for(let j=0;j<8;j++){
   const a=P*j/4,X=x+2.199*Math.cos(a),Z=z+2.199*Math.sin(a)
   cyl(X,y,Z,.074,h,.074,steel)
  }
  for(const i of [-1,1])sign('6  BAR',x,2.31,z+i*2.219,2.48,.82,i===1?0:P,black,postal)
  return true
 }
 if(kind==='sorter'||kind==='deposit'){
  const bank=kind==='deposit',cols=Math.floor(L/(bank?.756:.68)),rows=Math.floor(h/.507),dh=(h-.23)/rows,dw=L/cols
  shade(x,lo,z,w+.59,d+.63)
  box(x,y,z,w,h,d,bank?bottle:black,17)
  for(let j=0;j<rows;j++){
   const v=lo+.11+dh*(j+.5)
   along(0,v-dh/2,0,L,.044,side+.064,bank?charcoal:steel)
   for(let i=0;i<cols;i++){
    const u=(i+.5)*dw-L/2
    along(u,v,0,dw-.043,dh-.047,side+.044,bank?(i+j)%3===0?0x3d5648:0x2d433c:0x9d7149,6)
    if(bank){
     along(u,v,0,dw*.29,.058,side+.082,brass)
     along(u-.22,v-.087,0,.061,.094,side+.091,black)
    }else{
     const offset=(i*17+j*37)%11
     if(offset<8)along(u,v-.078,0,dw-.092,offset*.023+.097,side+.11,offset===5?ox:paper,14)
     along(u,v+.125,0,.24,.062,side+.13,postal)
    }
   }
  }
  along(0,hi-.048,0,L+.043,.091,side+.11,bank?brass:postal)
  return true
 }
 if(kind==='column'){
  cyl(x,y,z,1.92,h,1.92,bottle,17)
  for(const a of [-1,1]){
   const e=y+a*(h/2-.647)
   box(x,e,z,2.19,1.272,2.19,charcoal,3)
   for(const t of [-1,1])box(x,e+.466*t,z,2.243,.112,2.243,brass)
  }
  for(let i=0;i<14;i++)cyl(x+.954*Math.cos(i*P/7),y,z+.954*Math.sin(i*P/7),.073,h-.973,.073,mint)
  return true
 }
 if(kind==='strongbox'){
  box(x,y,z,w,h,d,charcoal,6)
  for(const i of [-1,1]){
   box(x+w*.38*i,y,z,.169,h+.062,d+.12,brass)
   box(x,y,z+i*(d*.5+.048),1.23,.53,.131,slate)
   sign('R   /   17',x,y,z+i*(d*.5+.131),1,.33,i<0?P:0,white,bottle)
  }
  return true
 }
 if(kind==='teller'||kind==='banquette'){
  const desk=kind==='teller'
  box(x,y,z,w-.08,h,d-.067,desk?0x5f3930:bottle,17)
  box(x,hi-.107,z,w,.21,d,desk?light:mint,3)
  for(const v of [.135,h-.23])box(x,lo+v,z,w+.029,.069,d+.026,brass)
  for(let i=0;i<4;i++){
   const X=x+w*(i-1.5)/4
   if(desk){
    box(X,hi+.069,z,1.24,.13,.76,charcoal)
    box(X,hi+.314,z,1.08,.466,.105,black)
   }else box(X,hi+.022,z,w/4-.065,.098,d-.071,0x397460,17)
  }
  return true
 }
 return false
}

export function post(k,moving){
 const {box,cyl,ell,wire,halo,sign,flat,begin,end}=k
 box(56,11.15,40,112,.3,80,charcoal,2)
 // Die Postbahn verschwindet im seitlichen Stollen vor der Druckkammer.
 for(const i of [-1,1]){
  box(23.5,.057,35.54+i*.68,46.8,.08,.092,steel)
  flat(23.5,.034,35.54+i*1.47,46.8,.14,postal,11)
  const x=i<0?.28:46.56
  box(x,1.67,35.54,.032,3.34,2.47,black)
  for(const j of [-1,1])box(x,1.82,35.54+j*1.36,.27,3.64,.25,clay)
  box(x,3.51,35.54,.29,.33,2.94,clay)
 }
 for(const x of [10,26]){
  box(x,3.18,39.16,3.85,.19,2.31,slate)
  flat(x,.042,39.51,3.12,2.17,0x33716e,3)
  box(x,3.035,38.36,2.58,.085,.13,white,12)
 }
 const blink=begin()
 for(const x of [15.1,21.6,34]){
  box(x,.089,37.23,1.2,.058,.21,red,12)
  box(x,.089,33.85,1.2,.058,.21,red,12)
 }
 end()
 blink.visible=false
 moving.push((s,_,u,options)=>blink.visible=s.postFahrt!=null&&s.postFahrt<POST_ENDE&&(options?.flash||Math.cos(s.t*7)>.1))
 for(let i=0;i<3;i++){
  const car=begin()
  box(0,.43,0,4.13,.74,1.88,charcoal,6)
  box(0,1.88,0,4.15,2.18,1.95,postal,11)
  box(0,2.96,0,4.21,.11,1.98,slate,6)
  for(const j of [-1,1]){
   box(0,1.52,j*.98,4.15,.25,.026,ox)
   for(const a of [-1,1]){
    box(1.32*a,2.24,j*.98,1.16,.78,.03,petrol,9)
    cyl(1.31*a,.35,j*.84,.64,.146,.64,black,0,R)
   }
   sign('PTT',0,2.08,j*.997,1.06,.48,j>0?0:P,black,postal)
   if(i===2)cyl(2.079,1.3,j*.65,.29,.087,.29,white,12,0,0,R)
  }
  end()
  car.visible=false
  moving.push(s=>{
   const x=postBahnX(s)+(i-1)*4.25
   const l=Math.max(.19,x-2.13),r=Math.min(46.7,x+2.13)
   car.visible=r>l;car.position.set((l+r)*.5,0,35.54)
   car.scale.x=Math.max(0,(r-l)/4.26)
  })
 }
 // Gewölbebögen aus einzelnen Keilsteinen, zwei gemauerte Hallenschiffe.
 for(const [x,r] of [[11.75,11.75],[35.25,11.75],[63.25,16.25],[95.75,16.25]]){
  for(let z=2;z<80;z+=9.39){
   for(let i=0;i<16;i++){
    const a=P*i/16,b=P*(i+1)/16
    wire(x+Math.cos(a)*r,7.28+3.51*Math.sin(a),z,x+Math.cos(b)*r,7.28+3.51*Math.sin(b),z,.481,i===7||i===8?0xbd8c63:clay,'beam',2)
   }
   for(const n of [-1,1]){
    wire(x+n*r,7.19,z,x+n*(r-1.83),9.19,z,.252,steel,'beam')
    box(x+n*r,7.14,z,.7,.31,.76,black)
   }
  }
  box(x,10.63,40,.34,.34,79.5,black)
  for(let i=0;i<9;i++){
   const z=4+i*9
   wire(x,10.68,z,x,9.18,z,.05,black)
   box(x,9.21,z,3.89,.193,.581,black);box(x,9.106,z,3.46,.096,.4,0xffda8a,12)
   flat(x,.028,z,11,9,0xe0b65a,13)
  }
 }
 for(const x of [14,33]){
  for(let j=0;j<42;j++)box(x,.033,j,3.93,.064,.18,black)
  for(const a of [-1,1])box(x+1.33*a,.077,21,.137,.098,42,steel)
  wire(x,5.68,.4,x,5.68,41.8,.046,black)
  box(x,4.57,.38,9.86,8.9,.42,charcoal,2)
  box(x,3.88,.615,7.26,7.68,.144,black)
  for(let i=0;i<10;i++)box(x,4.86+i*.288,.7,7.31,.09,.14,slate)
  sign('GLEIS 0'+(x===14?'1':'2'),x,7.67,.82,5.73,.89,0,black,postal)
 }
 for(const j of [-1,1]){
  wire(14+1.33*j,.166,4.5,14+1.33*j,.166,9.1,.132,postal,'beam')
 }
 for(const z of [44.5,67.5])for(let i=0;i<11;i++)flat(2+i*4,.015,z,2.23,.153,postal)
 for(const j of [-1,1]){
  const x=18+j*3.1
  box(x,.041,28,.177,.058,28,postal,11)
  box(47,.048,19+j*2.73,6,.068,.169,postal,11)
 }
 for(const [x,z,t] of [[11.76,65.5,'↑  POSTBAHN'],[34.1,65.5,'←  WAGEN  R 17'],[79,42.5,'ROHRPOST'],[77,78.74,'ZIEL R 17   /   BANK']]){
  for(const a of [-1,1])wire(x+a*2,5.77,z,x+a*2,10.75,z,.048,black)
  box(x,5.31,z,6.83,1.04,.129,black)
  for(const a of [-1,1])sign(t,x,5.31,z+a*.077,6.58,.88,a<0?P:0,black,postal)
 }
 // Die Druckluft speist die Rohrpost bereits beim Betreten der Halle.
 for(const [x,z] of [[61,7],[106,12]]){
  wire(x,7.17,z-.89,x,10.93,z-.89,.37,copper)
  wire(x,7.17,z-.89,x,7.17,27,.37,copper)
  wire(x,7.17,27,83,7.17,27,.37,copper)
  for(let q=8;q<27;q+=2.22)cyl(x,7.17,q,.496,.144,.496,black,0,R)
 }
 for(let i=0;i<3;i++){
  const x=82.16+i*.84,z=29.46
  cyl(x,6.97,z,.833,.19,.833,black,0,R)
  cyl(x,6.97,z+.087,.721,.113,.721,paper,0,R)
  const g=begin(x,6.97,z+.17)
  wire(x,6.97,z+.17,x-.267,7.08,z+.17,.04,red)
  end();moving.push((s,_,u)=>g.rotation.z=-1.45+i*.31+Math.sin(s.t*1.96+i)*.035+Math.sin(u*P)*.85)
 }
 for(const [x,z] of [[83,29.3],[61,15],[98,26]]){
  for(const j of [-1,1])wire(x+j*1.23,x===83?5:4.7,z,x+j*1.23,10.93,z,.112,slate)
 }
 box(83,6.899,29.287,3,1.55,.171,slate)
 sign('→   GALERIE   /   04',77,7.2,35.766,8.14,.78,P,black,postal)
 // Die Kapsel bleibt auch in der Kurve sichtbar. Die dickeren Hülsen
 // zeigen die Dichtungen und den genauen Verlauf der Druckleitung.
 for(let i=1;i<tubePath.length;i++){
  const a=tubePath[i-1],b=tubePath[i],L=Math.hypot(...b.map((v,j)=>v-a[j]))
  wire(...a,...b,.886,0xa5ece9,'tube',8)
  for(let n=1;n<L-.18;n+=2.4){
   const at=t=>b.map((v,j)=>a[j]+(v-a[j])*t/L)
   wire(...at(n),...at(n+.123),.969,steel)
   if(n%4.8<2.39&&a[1]===b[1]){
    const [x,y,z]=at(n)
    wire(x,y+.39,z,x,10.83,z,.063,black)
   }
  }
  ell(...b,1.057,1.057,1.057,postal,9)
 }
 for(const a of [-1,1])box(74+a*.55,1.92,76,.113,1.63,.62,steel)
 wire(47.39,8.55,50,48.38,8.55,50,1.47,black)
 sign('R 17    /    TRESOR',47.359,7.31,50,4.7,.78,R,black,postal)
 sign('BANK    /    R 17',74,2.624,75.489,1.88,.412,P,black,postal)
 const tube=begin();tube.name='Kapsel R 17'
 cyl(0,0,0,.587,1.082,.587,red)
 cyl(0,0,0,.599,.444,.599,paper)
 for(const i of [-1,1]){
  cyl(0,i*.499,0,.737,.117,.737,black)
  cyl(0,i*.42,0,.648,.044,.648,postal)
  sign('R 17',0,0,i*.304,.493,.247,i<0?P:0,black,paper)
 }
 end();moving.push((s,_,u)=>{
  const p=tubePose(u)
  tube.visible=!!s.flags.capsule||u>0
  tube.position.set(p.x,p.y,p.z);tube.rotation.set(p.dz<0?-R:0,0,p.dx<0?R:0)
 })
 return (cam,s,u)=>{
  const p=tubePose(u)
  if(u<.165)lens(cam,[71.3,2.194+u*21,73.23],[74,p.y+.43,76])
  else if(u<.445)lens(cam,[p.x+4.4,7.88,p.z+3.7],[p.x-.67,6.67,p.z-1.14])
  else if(u<.78)lens(cam,[p.x+4.38,p.y-1.54,p.z+3.2],[p.x-.8,p.y,p.z-1.44])
  else lens(cam,[p.x+4.76,7.71,55.2],[p.x-.58,8.54,50])
 }
}

export function bank(k,moving){
 const {box,cyl,wire,sign,flat,halo,begin,end}=k
 box(52,12.12,43,104,.27,86,0xb0ad95,3)
 // Kassettendecke, Lichtbänder und Kronenleuchter aus konzentrischen Messingringen.
 for(let x=4;x<104;x+=8)for(let z=3;z<86;z+=8){
  box(x,11.817,z,7.88,.31,7.88,bottle)
  box(x,11.62,z,6.64,.163,6.64,brass)
  box(x,11.51,z,6.42,.113,6.42,0xd5c7a4,17)
  if((x+z)%16===7){
   box(x,11.417,z,3,.09,3,0xffe3a1,12)
   flat(x,.021,z,9,9,0xead2a1,13)
  }
 }
 for(const [x,z] of [[24,70],[23,44],[24,14],[52,14],[80,14],[77,38],[77,57],[77,77]]){
  cyl(x,10.52,z,.162,2.15,.162,black)
  for(let i=0;i<3;i++){
   const v=9.47-i*.462,w=4.89-i*1.27
   halo(x,v,z,w,w,.671,brass,0,R)
   for(let j=0;j<12;j++){
    const X=x+w*.42*Math.cos(j*P/6),Z=z+w*.42*Math.sin(j*P/6)
    cyl(X,v-.23,Z,.157,.49,.157,0xffedb9,12)
    if(i===0&&j%3===0)wire(X,v,Z,x,11.6,z,.043,black)
   }
  }
 }
 for(const [x,z,w,d] of [[24,73,44,21],[25,42,43,31],[52,12,97,19],[77,55,44,55]]){
  for(const a of [-1,1])for(const j of [0,.37]){
   flat(x,.029+j*.015,z+a*(d*.5-j),w,.119,brass)
   flat(x+a*(w*.5-j),.029+j*.015,z,.119,d,brass)
  }
 }
 for(const [x,z] of [[24,54],[24,18],[77,48],[77,64]]){
  for(const [v,c] of [[7,bottle],[6.85,brass],[6.62,bottle]])flat(x,.034+(7-v)*.02,z,v,v,c,3,P/4)
  for(let i=0;i<8;i++){
   const a=i*P/4
   wire(x+.62*Math.sin(a),.061,z+.62*Math.cos(a),x+3.1*Math.sin(a),.061,z+3.1*Math.cos(a),.115,brass,'beam')
  }
  cyl(x,.057,z,1.57,.052,1.57,brass)
  cyl(x,.087,z,1.25,.044,1.25,charcoal)
 }
 // Aktenfächer an den Wänden und fortlaufende Nummern im Gang.
 // Im Osten reicht das Archiv bis zur Trennwand vor den Beratungszimmern.
 for(const [x,zahl] of [[.51,8],[116.49,2]])for(let n=0;n<zahl;n++){
  const z=5+n*10
  box(x,4.13,z,.216,7.86,8.5,bottle,17)
  for(const q of [-1,1]){
   box(x,4.13,z+q*4.26,.282,8.3,.214,brass)
   box(x,4.13+q*3.91,z,.28,.16,8.79,brass)
  }
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
   const h=1.55+i*.833,t=z+(j-3)*1.074
   box(x,h,t,.269,.737,.992,(i+j)%2?0x314c42:0x486358,6)
   box(x,h,t,.302,.078,.241,brass)
  }
 }
 for(const [x,z,t] of [[13,43,'A  /  SOLL'],[30,43,'B  /  RENTE'],[40,43,'C  /  IST'],[13,20,'01 – 08'],[42,20,'09 – 16'],[64,20,'17 – 24'],[88,20,'25 – 32']]){
  for(const j of [-1,1])wire(x+j*1.9,6.16,z,x+j*1.9,11.6,z,.047,black)
  box(x,5.88,z,4.57,.951,.161,bottle)
  for(const j of [-1,1])sign(t,x,5.88,z+j*.084,4.39,.79,j<0?P:0,brass,bottle)
 }
 // Die Kapsel aus der Sihlpost liegt hinter dem Glas der Empfangsstelle.
 wire(5,1.25,79,5,10.13,79,.861,mint,'tube',8)
 wire(5,10.13,79,.13,10.13,79,.842,copper)
 for(const h of [2.96,5.62,7.43,10])cyl(5,h,79,.98,.17,.98,brass)
 cyl(5,1.84,79,.577,1.095,.577,red)
 cyl(5,1.84,79,.596,.49,.596,paper)
 sign('R 17',5.303,1.84,79,.507,.24,R,black,paper)
 for(const i of [-1,1])cyl(5,1.84+i*.494,79,.712,.141,.712,charcoal)
 for(const [x,z,txt] of [[6,29,'4 820.–'],[46,54,'1 820.–'],[24,28,'3 000.–']]){
  const a=z===54?P:0,i=a===0?1:-1
  box(x,1.728,z-i*.36,1.97,1.07,.116,bottle)
  sign('KONTO  17',x,1.956,z-i*.283,1.73,.317,a,brass,bottle)
  sign(txt,x,1.538,z-i*.283,1.74,.459,a,black,paper)
 }
 for(const a of [-1,1]){
  box(77+a*11.81,5.6,85.284,1.06,11.2,.742,bottle)
  box(77+a*11.81,5.6,84.865,.132,10.83,.068,brass)
 }
 // Die Schalteruhr bleibt nach der Veröffentlichung auf der Buchungszeit stehen.
 cyl(77,8.971,24.72,5.045,.48,5.045,bottle,0,R)
 cyl(77,8.971,24.99,4.714,.116,4.714,paper,0,R)
 for(let i=0;i<12;i++)box(77+Math.sin(i*P/6)*2.081,8.971+Math.cos(i*P/6)*2.081,25.06,.127,.39,.059,brass,0,0,0,-i*P/6)
 for(const a of [-1.17,2.388])wire(77,8.971,25.121,77+Math.sin(a)*1.647,8.971+Math.cos(a)*1.647,25.121,.101,black,'beam')
 box(77,10.459,85,22.9,.87,1.12,charcoal,6)
 sign('ZÜRCHER RENTENBANK   /   KUNDENSAAL',77,10.45,84.409,22,.711,P,brass,bottle)
 const screen=begin(77,10.12,85)
 box(77,6.23,85,22.112,7.77,.266,black)
 box(77,6.23,84.823,21.46,7.34,.146,bottle,17)
 sign('PENSIONSKONTO  17   /   R 17',77,9.087,84.716,20.583,1.047,P,brass,bottle)
 for(const i of [-1,1]){
  const X=77-i*5.23
  box(X,6.554,84.71,9.97,3.32,.078,paper)
  sign(i<0?'SOLL   /   REGISTER':'IST   /   DOPPELBUCH',X,7.537,84.64,9.66,.891,P,paper,bottle)
 }
 end()
 const report=begin(77,6.58,84.6)
 for(const i of [-1,1])sign(i<0?'4 820.–':'1 820.–',77-i*5.23,6.1,84.616,8.65,1.731,P,black,paper)
 sign('3 000.–    AN    MORGENROT',77,3.937,84.698,20.82,1.516,P,white,red)
 end()
 // Dokumentenkamera mit Schwanenhals und Kontrollleuchte.
 wire(77.56,1.11,69.39,77.56,2.21,69.39,.071,charcoal)
 wire(77.56,2.21,69.39,77,2.23,69,.082,charcoal)
 box(77,2.23,69,.43,.13,.33,black)
 cyl(77,2.12,69,.162,.12,.162,steel)
 cyl(77,2.047,69,.096,.024,.096,petrol,12)
 // Alle acht Kunden bleiben von der Flucht bis zur Projektion dieselben.
 for(let i=0;i<8;i++){
  const {body,head,arm,other,legs}=gast(k,0,0,0,i)
  body.name='Kundschaft '+(i+1)
  moving.push((s,_,u)=>{
   const p=kunde(s,i),v=ease((u-.17-i*.026)/.21)
   const panic=s.toreAb!=null||s.stats?.alarms>0
   const stride=p.walk?Math.sin((s.t+i)*13)*.68:0
   // Vor dem Alarm prüfen die Wartenden ihre Nummer und winken am Schalter.
   const warten=panic||p.walk?0:.5+.5*Math.sin(s.t*1.21+i)
   const shelter=panic&&p.hide?(1-v)*(.23+i%3*.03):0
   body.position.set(p.x,.04+Math.abs(stride)*.087,p.z)
   body.rotation.y=p.yaw*(1-v)+Math.atan2(77-p.x,85.3-p.z)*v
   body.scale.y=1-shelter
   head.rotation.x=shelter-.49*v;head.rotation.y=.31*Math.sin(s.t*1.6+i)*(1-v)
   arm.rotation.x=-stride-shelter*6-v*(i%3?1.37:2.49)-warten*(i%2?1.12:.35)
   other.rotation.x=stride-shelter*5.7-.49*v-warten*(i%2?.74:1.65)
   arm.rotation.z=shelter*1.27;other.rotation.z=-shelter*1.24
   legs[0].rotation.x=stride;legs[1].rotation.x=-stride
  })
 }
 const receipt=begin(77,1.36,69)
 box(77,1.34,69,.87,.031,.97,ox)
 box(77,1.36,69,.725,.021,.815,paper)
 sign('R 17   /   BELEG',77,1.376,69.242,.638,.134,P,white,ox,0,-R)
 sign('4 820.–',77,1.378,69.069,.537,.147,P,black,paper,0,-R)
 sign('1 820.–',77,1.378,68.909,.537,.147,P,black,paper,0,-R)
 sign('3 000.–',77,1.378,68.731,.619,.17,P,white,red,0,-R)
 end()
 moving.push((s,_,u)=>{
  const fertig=!!s.flags.publish&&s.mode!=='finale'
  const open=fertig?1:ease(u/.17)
  screen.visible=open>.003;screen.scale.y=Math.max(.006,open)
  report.visible=fertig||!!s.flags.publish&&u>.236
  receipt.visible=!!s.flags.publish||u>0;receipt.position.z=69+ease(u/.26)*.21;receipt.position.y=1.174+ease(u/.064)*.292
  receipt.rotation.x=-ease(u/.19)*.94
 })
 return (cam,s,u)=>{
  if(u<.249){
   const t=ease(u/.249)
   lens(cam,[76.74+t*.39,2.271-t*.398,68.33-t*.133],[77,1.33+.137*t,69.08])
  }else{
   const t=ease((u-.249)/.751)
   // Die obere Perspektive trennt die Kunden vom Gefecht vor dem Schalter.
   lens(cam,[78.72-2.41*t,4.89+.62*t,72.72-t*2.86],[77,4.91+t*1.25,85])
  }
 }
}
