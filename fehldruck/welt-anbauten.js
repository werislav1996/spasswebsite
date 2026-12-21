import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gold=0xdfac46,brass=0xb57c42,blue=0x155177,green=0x224b41,wood=0x774630,cream=0xffedc6
export function ausruestung(k,b){
 const {x,y,z,w,h,d,typ}=b,{box,sign,cyl,wire,halo,ell,flat,shade}=k
 const lo=y-h/2,hi=y+h/2
 shade(x,lo,z,w+.37,d+.39)
 switch(typ){
 case 'sofa':
  box(x,lo+.327,z,w,.413,d,green,17)
  box(x,hi-.217,z-d*.422,w,.43,.139,green,17)
  for(const a of [-1,1]){
   box(x+a*(w*.5-.103),lo+.438,z,.192,.532,d,wood,14)
   box(x+a*w*.193,lo+.55,z+.072,w*.383,.11,d-.198,0x467062,17)
   box(x+a*w*.284,lo+.714,z-.131,.481,.413,.153,ox,17,-.079)
  }
  break
 case 'tisch':case 'tafel':case 'karte':
  for(const a of [-1,1])for(const j of [-1,1])box(x+a*(w/2-.103),y,z+j*(d/2-.107),.087,h-.035,.082,wood,14)
  box(x,hi-.046,z,w,.094,d,wood,14)
  if(typ==='tafel'){
   flat(x,hi+.012,z,w-.31,.314,ox,17)
   for(const j of [-1,1])for(const a of [-1,0,1]){
    cyl(x+a*1.29,hi+.021,z+j*.423,.368,.049,.368,paper)
    cyl(x+a*1.29+.296,hi+.117,z+j*.431,.117,.216,.117,0x91a7a8,8)
    box(x+a*1.29-.262,hi+.013,z+j*.436,.046,.014,.266,steel)
   }
   for(const j of [-1,1])cyl(x+j*.676,hi+.146,z,.218,.315,.218,green)
  }else if(h>.65){
   for(const j of [-1,0,1]){
    const X=x+j*.411
    box(X,hi+.016,z,.374,.031,.514,paper,0,0,.151*j)
    for(let i=0;i<6;i++)box(X,hi+.034,z-.15+i*.064,.311,.009,.018,i===4?red:charcoal)
   }
   if(typ==='karte')wire(x-.56,hi+.046,z-.26,x+.593,hi+.047,z+.16,.027,red)
   else cyl(x+.89,hi+.113,z,.145,.218,.145,black)
  }
  break
 case 'wc':
  box(x,y,z,w,h,d,light,3)
  ell(x,hi+.063,z,w-.06,.186,d-.131,white)
  box(x,hi+.237,z+.277,.051,.426,.046,steel)
  box(x,hi+.422,z+.197,.047,.048,.189,steel)
  box(x,hi+.798,z+.467,.932,.935,.046,0x8da5aa,9)
  break
 case 'garderobe':
  box(x,y,z+.244,w,h,.076,wood,14)
  box(x,lo+.274,z,w,.409,d,wood,14)
  for(let i=-2;i<=2;i++){
   const X=x+i*.486
   box(X,hi-.305,z,.061,.075,.44,brass)
   if(i!==1)box(X,y+.037,z-.079,.412,1.261,.286,i%2?green:ox,17)
  }
  sign('VESTIAIRE',x,hi-.112,z-.239,1.739,.241,P,cream,wood)
  break
 case 'schrank':
  for(const j of [-1,1])box(x,y,z+j*d*.491,w,h,.072,wood,14)
  for(let n=0;n<5;n++){
   const Y=lo+.114+.512*n
   box(x,Y,z,w,.071,d,wood,14)
   for(let j=0;j<6;j++){
    if((n+j)%5===1)continue
    const Z=z-2.151+j*.851
    cyl(x,Y+.196,Z,.383,.323,.383,j%3===2?ox:green)
    cyl(x,Y+.336,Z,.392,.052,.392,brass)
    cyl(x,Y+.186,Z,.388,.105,.388,cream)
   }
  }
  break
 case 'laster':
  box(x,lo+.706,z,w-.155,.427,d,black)
  box(x,lo+2.18,z-1.24,w,2.787,d-2.48,light,7)
  box(x,lo+1.553,z+d*.357,w-.084,2.156,2.39,green,6)
  box(x,lo+2.043,z+d*.358,w-.047,.827,2.424,0x253b46)
  for(const a of [-1,1]){
   for(const j of [-1,1])cyl(x+a*(w/2-.083),lo+.49,z+j*2.723,1,.371,1,black,0,0,0,R)
   box(x+a*.93,lo+.97,z+d*.5,.636,.294,.072,white,12)
   sign('MORGENROT',x+a*(w/2+.021),lo+2.48,z-1.24,4.22,.718,a*R,ox,cream)
  }
  for(let n=0;n<10;n++)box(x,1.044+n*.237,z-d*.5,w-.23,.209,.089,steel,6)
  break
 case 'band':
  box(x,y,z,w,h,d,slate,6)
  for(let i=0;i<18;i++)cyl(x,hi,z+(i-8.5)*.319,.137,w-.16,.137,i%2?steel:charcoal,0,0,0,R)
  for(const a of [-1,1])box(x+a*w*.47,hi,z,.116,.19,d,gold,11)
  for(const a of [-1,1]){
   box(x,hi+.267,z+a*.741,1.21,.36,.789,a>0?red:wood,14)
   for(const j of [-1,1])box(x+.337*j,hi+.267,z+a*.741,.067,.389,.826,brass)
  }
  break
 case 'sack':
  box(x,y,z,w,h,d,wood,14)
  for(const a of [-1,1])box(x+a*w*.37,y,z,.074,h+.012,d+.02,steel)
  box(x,hi+.007,z,.69,.018,.413,paper)
  break
 case 'annahme':
  box(x,y,z,w,h,d,blue,7)
  box(x,hi-.049,z,w+.03,.098,d+.03,steel)
  for(let j=0;j<4;j++)box(x-.416+.19*j,hi+.017+j*.021,z,.35,.023,.412,paper,0,0,j*.08)
  cyl(x+.727,hi+.069,z,.317,.138,.317,black)
  ell(x+.727,hi+.151,z,.337,.266,.337,gold)
  sign('AUFGABE',x,y,z+d*.5+.019,w-.167,.427,0,white,blue)
  break
 case 'bank':
  for(const j of [-1,1])box(x+j*w*.36,lo+.244,z,.079,.488,d-.07,steel)
  for(const i of [-1,0,1])box(x,lo+.462,z+i*.178,w,.087,.15,wood,14)
  box(x,hi-.128,z-.245,w,.25,.093,wood,14)
  break
 case 'uhr':
  for(const j of [-1,1])box(x+j*.77,y,z,.116,h,.114,charcoal)
  box(x,hi-.521,z,w,1.042,d,blue)
  sign('GLEIS   2',x,hi-.29,z+.164,w-.1,.399,0,paper,blue)
  sign('22.48   /   HB',x,hi-.779,z+.164,w-.1,.383,0,gold,black)
  break
 case 'pumpe':
  box(x,lo+.264,z,w,.528,d,slate,6)
  cyl(x,lo+1.376,z,2.698,1.68,2.698,green,6)
  for(const off of [.67,1.22,2.15])cyl(x,lo+off,z,2.851,.093,2.851,steel)
  cyl(x,hi-.371,z,1.78,.756,1.78,petrol,6)
  for(const a of [-1,1])cyl(x,lo+.86,z+a*1.363,.756,1.074,.756,petrol,6,R)
  halo(x-1.39,lo+1.64,z,.836,.836,.121,red,0,0,R)
  for(const a of [0,R])wire(x-1.39,lo+1.64-.375*Math.sin(a),z-.375*Math.cos(a),x-1.39,lo+1.64+.375*Math.sin(a),z+.375*Math.cos(a),.077,red)
  break
 case 'rohr':
  cyl(x,y,z,w,d,w,petrol,6,R)
  for(let n=-2;n<=2;n++)cyl(x,y,z+d*.209*n,w+.072,.18,w+.072,steel,6,R)
  break
 case 'leitstand':
  box(x,y,z,w,h,d,slate,6)
  const j=x<70?1:-1
  for(let i=-1;i<=1;i++){
   const Z=z+i*1.97
   box(x+j*.309,hi+.122,Z,.221,.92,1.73,black)
   box(x+j*.429,hi+.103,Z,.016,.777,1.611,green)
   for(let n=0;n<7;n++)box(x+j*.45,hi+.052,Z-.621+.195*n,.019,.114+.391*Math.abs(Math.cos(n)),.081,n===4?red:petrol,12)
   for(let a=-2;a<=2;a++)cyl(x+j*.602,hi+.043,Z+a*.294,.115,.087,.115,a===1?red:gold)
  }
  break
 }
}

export function neueRaeume(k,id){
 const {box,cyl,sign,wire,flat,ell}=k
 const licht=(x,y,z,w)=>{
  box(x,y,z,w,.196,.45,charcoal)
  box(x,y-.106,z,w-.148,.033,.342,cream,12)
 }
 if(id==='bahnhof'){
  for(const j of [-1,1])box(60+j*2.915,1.87,65,.192,3.74,.33,blue)
  cyl(60,4.367,65,.682,6.31,.682,steel,6,0,0,R)
  for(let i=0;i<7;i++)box(60,2.485+i*.194,65,5.71,.178,.234,i?slate:gold,6)
  for(const z of [19,25,31,38,47,54,61]){
   licht(60,z>35?4.93:4.427,z,3.14)
   for(const j of [-1,1])flat(60+j*1.332,.034,z,.078,4.8,gold)
  }
  for(let i=0;i<8;i++){
   flat(60,.042,24.6+4.19*i,1.343,.24,white)
   for(const j of [-1,1])flat(60+j*.258,.048,24.1+4.19*i,.742,.113,white,0,-j*.78)
  }
  for(const x of [55,61,67])for(const z of [18,34]){
   box(x,10.49,z,.237,.246,16,blue,6)
   licht(x,10.27,z+1.79,1.78)
  }
  sign('GEPÄCK   ↓',9.2,5.722,32.074,2.191,.418,0,paper,blue)
  for(const x of [6.5,10.39])flat(x,5.03,28,.19,8.39,gold,11)
 }else if(id==='server'){
  for(const x of [68,77])for(const z of [7,16,26,36,49,58])licht(x,10.24,z,4.7)
  for(const z of [15,21,40,47]){
   cyl(76.8,5.44,z,.753,5,.753,petrol,6)
   for(const y of [3.6,6.2])cyl(76.8,y,z,.821,.221,.821,steel,6)
   wire(76.8,7.91,z,80.79,7.91,z,.656,petrol,'tube')
  }
  for(const x of [70.27,73.73])flat(x,5.037,26.64,.192,16.86,gold,11)
  for(const z of [25,30,37])for(const a of [-1,1])flat(72+a*.344,5.06,z,1.07,.192,paper,0,a*.646)
  for(const z of [16,26,38,55]){
   for(const j of [-1,1])box(64,2.33,z+j*2,.44,4.66,.105,petrol,12)
   box(64,4.671,z,.442,.168,4.26,petrol,12)
  }
  sign('SEEWASSER   /   1938',78.43,6.669,34.163,3.22,.477,P,gold,green)
  for(const z of [36,42])licht(72,8.03,z,3.8)
 }else if(id==='sturm'){
  for(const x of [46,50])licht(x,8.054,28.9,1.68)
  for(const x of [53,57,61])licht(x,8.147,36.01,2.26)
  for(const z of [58,63])licht(54,13.821,z,4.71)
  for(const x of [47.2,50.7,54.1,57.6,61.8])box(x,11.98,66.77,.108,3.971,.116,steel)
  for(const x of [47,62])box(x,13.817,61.5,.168,.351,11.21,blue)
  for(const z of [33.688,37.947]){
   box(57,6.08,z,11.24,.096,.112,blue)
   box(57,7.927,z,11.24,.148,.143,ox)
  }
  sign('NOTGRIFF   →',55.876,6.921,33.688,3.19,.412,0,paper,ox)
  sign('←   MESSE',56,6.91,37.929,2.23,.369,P,paper,blue)
  for(const x of [44,65.56]){
   const z=x<50?41:39
   for(const a of [-1,1])wire(x+a*.816,5.026,z-2.142,x+a*.816,5.026,z-.073,.094,gold)
   for(let j=0;j<3;j++)flat(x,5.032,z-.551*j,1.697,.242,gold,11)
  }
 }else if(id==='villa'){
  for(const z of [6,10,14]){
   box(.151,2.486,z,.166,3.42,.129,wood)
   cyl(-3.716,1.927,z,.363,3.88,.363,wood)
   ell(-3.71,4.11,z,4.1,4.9,3.63,green)
  }
  box(.151,3.61,10,.167,.104,12,wood)
  box(-6,-.16,10,12,.31,18,0x657857,17)
  for(const z of [4.45,15.38])for(let i=0;i<5;i++)cyl(.25+.089*(i%2),2.46,z+i*.122,.167,4.01,.176,i%2?0x80372e:ox,17)
  sign('KÜCHE   /   VORRAT   ↑',4.1,3.441,41.378,4.071,.542,0,gold,green)
  sign('LIEFERHOF   /   PRIVATDRUCK',18.14,3.742,64.352,4.93,.5,P,cream,green)
  for(const z of [66,72,77])licht(12,4.938,z,3.11)
  for(const j of [-1,1])flat(6.2+j*2.099,.038,71.69,.127,12.664,gold)
  for(let i=0;i<11;i++)box(4.02+i*.441,1.87,78.81,.392,3.74,.094,slate,6)
  for(const a of [-1,1])box(6.24+a*2.519,1.967,78.75,.24,3.93,.244,green)
  sign('PAPIER    /    TOR  2',6.24,4.185,78.716,4.385,.453,P,paper,green)
  for(const z of [55,60])licht(8,7.231,z,3.115)
  for(const x of [37,47,57])for(const z of [68,74]){
   cyl(x,1.244,z,.092,2.49,.092,green)
   ell(x,2.644,z,.402,.62,.402,cream,12)
  }
 }
}
// 52 weisse und 36 schwarze Tasten, Resonanzboden und vier Rollen
// innerhalb der 1,50 × 2,30 m grossen Spielfläche.
export function klavier(k,b){
 const {x,z,w,d}=b,{box,cyl,wire,shade}=k
 shade(x,0,z,w+.32,d+.29)
 for(const j of [-1,1])for(const q of [-1,1]){
  cyl(x+j*.56,.358,z+q*.85,.084,.698,.084,black)
  cyl(x+j*.56,.056,z+q*.85,.123,.098,.123,gold)
 }
 box(x,.844,z,w,.303,d,black)
 box(x,1.011,z-.17,w-.077,.042,d-.445,brass)
 for(let i=0;i<52;i++){
  const X=x+(i-25.5)*.026
  box(X,1.026,z+.989,.024,.039,.238,paper)
  if(![1,4].includes(i%7)&&i!==51)box(X+.013,1.058,z+.94,.016,.034,.148,black)
  if(i%2===0)wire(X,1.044,z+.499,x+(i-25.5)*.018,1.044,z-1.034,.009,gold)
 }
 box(x,1.302,z-.247,w-.018,.049,1.816,black,0,0,0,-.345)
 wire(x-.562,1.043,z+.419,x-.614,1.504,z+.388,.024,brass)
 for(const j of [-1,0,1])box(x+.075*j,.137,z+.916,.043,.035,.171,brass)
}
