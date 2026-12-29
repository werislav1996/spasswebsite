import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {laeufer} from './schicht-ausbau.js'
import {zimmer} from './seefluegel.js'
const P=Math.PI,R=P/2,gold=0xe1ad52,brass=0xbc8242,green=0x234b42,walnut=0x75412e,creme=0xe3d1a9

export function seeMoebel(k,b){
 const {x,y,z,w,h,d,haus,nr}=b,{shade,box,cyl,ell,wire,flat,sign}=k
 const lo=y-h/2,hi=y+h/2
 shade(x,lo,z,w+.22,d+.24)
 if(b.kind==='lit'){
  box(x,lo+.226,z,w,.32,d,walnut,14)
  box(x,lo+.466,z,w-.031,.247,d-.034,white)
  for(const j of [-1,1]){
   ell(x+j*.414,hi+.035,z-.706,.723,.185,.424,white)
   wire(x+j*.622,lo+1.045,z-.989,x+j*.622,lo+1.181,z-.79,.037,brass)
   cyl(x+j*.622,lo+1.18,z-.79,.218,.178,.218,green)
   cyl(x+j*.622,lo+1.102,z-.79,.201,.034,.201,paper,12)
  }
  if(nr===106){
   for(let i=-4;i<=4;i++)box(x+.18*i,hi-.039,z+.079,.014,.01,1.16,light)
   cyl(x,hi+.092,z+.762,.256,1.678,.256,white,17,0,0,R)
   for(let i=0;i<3;i++)box(x-.281,hi+.051*i,z,.673,.058,.38,paper,17)
  }else{
   box(x,hi-.01,z+.24,w-.021,.096,1.477,nr===108?paper:ox,17)
   box(x,hi+.044,z+.68,1.763,.056,.301,nr===108?green:gold,17)
   if(nr===107){
    // Das Bett ist noch gemacht. Im Morgenmantel steckt Dianas
    // Tischkarte für das Frühstück oben hinter dem Sonnensegel.
    box(x-.272,hi+.108,z+.105,.642,.126,.803,white,17,0,-.083)
    for(const j of [-1,1]){
     box(x-.266+j*.194,hi+.197,z+.039,.161,.089,.693,paper,17,0,.28*j)
     wire(x-.276,hi+.245,z+.142,x-.272+j*.282,hi+.245,z-.251,.022,brass)
    }
    box(x-.27,hi+.233,z+.236,.646,.044,.089,green,17,0,-.074)
    box(x-.27,hi+.257,z+.236,.107,.038,.111,green,17,0,.347)
    sign('CAFÉ   DU   LAC',x-.257,hi+.267,z+.051,.333,.142,P,gold,green,.079,-R)
    for(const j of [-1,1]){
     const X=x+.453+j*.117
     box(X,hi+.065,z+.118,.188,.049,.443,creme,17,0,.104*j)
     ell(X,hi+.119,z+.015,.208,.088,.215,white,17)
     box(X,hi+.161,z+.035,.145,.019,.032,gold)
    }
    box(x+.401,hi+.153,z-.702,.256,.052,.166,green,17,0,.227)
    box(x+.401,hi+.181,z-.702,.04,.017,.178,gold,0,0,.227)
   }
   if(nr===109)for(let i=0;i<4;i++)box(x-.234+i*.138,hi+.099+i*.011,z+.102,.322,.016,.447,paper,0,0,.25*i)
  }
 }else if(haus==='bank'){
  for(const i of [-1,1])box(x+.97*i,lo+.218,z,.116,.436,.53,slate)
  for(const i of [-1,0,1])box(x,lo+.449,z+i*.194,w,.087,.174,walnut,14)
  for(const i of [0,1])box(x,lo+.591+i*.176,z-.247,w,.15,.072,walnut,14)
 }else if(haus==='sofa'){
  box(x,lo+.309,z,w,.396,d,green,17)
  box(x,hi-.219,z-d*.419,w,.438,.162,green,17)
  for(const j of [-1,1]){
   box(x+j*(w/2-.096),lo+.488,z,.192,.355,d-.06,walnut,14)
   box(x+j*w*.191,lo+.526,z+.092,w*.363,.093,d-.24,0x3b6656,17)
   box(x+j*w*.297,lo+.707,z-.141,.37,.346,.15,j===1?gold:ox,17,-.228)
  }
 }else if(haus==='koffer'){
  for(const j of [-1,1]){
   const X=x+j*w*.236
   box(X,y,z,w*.452,h,d,j===1?ox:walnut,14)
   for(const a of [-1,1])box(X+a*w*.13,y,z,.052,h+.013,d+.024,brass)
   box(X,hi+.054,z,w*.155,.084,.066,black)
  }
  if(lo>0){
   box(x,hi+.102,z-.175,w-.052,.13,d-.19,ox,17,-.049)
   box(x-.323,hi+.133,z+.165,.312,.07,.54,paper,17,-.12,.314)
  }
 }else if(haus==='schrank'){
  box(x,y,z,w,h,d,walnut,14)
  for(const j of [-1,1]){
   box(x+j*w*.5,y,z,.025,h-.12,d-.128,0x945c3b,14)
   box(x+j*(w*.5+.057),lo+1.023,z-.085,.076,.24,.038,gold)
  }
 }else{
  const edel=['bad','spuele','herd'].includes(haus),c=edel?steel:walnut
  if(edel)box(x,y,z,w-.08,h-.044,d-.038,light,3)
  else for(const i of [-1,1])for(const j of [-1,1])box(x+i*(w/2-.073),y-.031,z+j*(d/2-.071),.076,h-.063,.076,c)
  box(x,hi-.048,z,w,.096,d,haus==='gedeck'?paper:c,edel?3:14)
  if(haus==='herd'){
   for(const a of [-1,1])for(const j of [-1,1])cyl(x+w*.235*a,hi+.018,z+d*.218*j,.326,.033,.326,charcoal)
   cyl(x+w*.235,hi+.144,z+d*.218,.329,.265,.329,slate)
  }else if(haus==='bad'||haus==='spuele'){
   ell(x,hi+.042,z,Math.min(w-.072,1.13),.146,d-.067,white)
   const Z=z-d*.367
   box(x,hi+.192,Z,.039,.399,.044,steel)
   box(x,hi+.386,Z+.11,.042,.038,.22,steel)
   if(haus==='bad'){
    box(x,hi+.914,32.185,.813,.928,.037,0x749493,9)
    for(const j of [-1,1])box(x+j*.418,hi+.914,32.21,.033,.984,.039,brass)
    box(x,hi+.484,32.298,.914,.054,.225,brass)
    // Auf der Spiegelkonsole stehen einzeln beschriftete Flakons.
    for(const [j,label,c] of [[-1,'BAIN',green],[0,'LAIT',creme],[1,'SEL',ox]]){
     const X=x+.17*j,H=.174-.036*j
     cyl(X,hi+.514+H/2,32.31,.112,H,.112,c)
     cyl(X,hi+.544+H,32.31,.074,.058,.074,gold)
     sign(label,X,hi+.514+H/2,32.369,.101,.059,0,black,paper)
    }
    for(const j of [-1,1])cyl(x+j*.33,hi+.587,32.293,.135,.131,.135,white,17,R)
   }
  }else if(haus==='pult'){
   for(let i=0;i<3;i++)box(x-.163+i*.133,hi+.011+i*.014,z,.27,.014,.353,paper,0,0,.176*i)
   cyl(x+.45,hi+.049,z,.168,.092,.168,green)
   box(x+.45,hi+.211,z,.036,.312,.036,brass)
   cyl(x+.45,hi+.387,z,.292,.182,.292,green)
   if(x===18.06)sign('107   /   DIANA',x-.177,hi+.062,z-.016,.346,.061,0,black,paper,0,-R)
  }else if(haus==='konferenz'){
   for(const j of [-1,1]){
    const X=x+j*.59
    box(X,hi+.014,z,.319,.021,.412,paper)
    box(X+.235,hi+.026,z+.015,.027,.022,.251,black)
    box(X,lo+.469,z-.24,.493,.135,.481,green,17)
    box(X,lo+.709,z-.38,.493,.482,.081,green,17)
    for(const a of [-1,1])box(X+a*.17,lo+.21,z-.29,.045,.422,.048,brass)
   }
  }else if(haus==='gedeck'){
   for(const j of [-1,1]){
    cyl(x+.394*j,hi+.019,z,.294,.039,.294,white)
    cyl(x+.516*j,hi+.073,z-.213,.116,.139,.116,creme)
    box(x+.146*j,hi+.014,z,.124,.015,.239,green,17)
   }
   cyl(x,hi+.173,z-.217,.083,.346,.083,petrol)
  }
 }
}

export function seehotel(k,m,moving,licht,progress){
 const {box,wire,cyl,flat,sign,ell,begin,end}=k
 box(29.5,-.18,32,59,.36,64,creme,3)
 flat(29.5,.018,60.08,58.61,5.94,0xb48e68,14)
 for(const x of [9,31,48]){
  box(x,3.057,61,.57,.198,.57,green)
  cyl(x,2.879,61,.322,.306,.322,paper,12)
 }
 for(const x of [10,23,33,42,50])for(const z of [10,19])licht(k,x,9.474,z,2.73)
 for(const [x,z] of [[14,17],[23,17],[42,17],[42,23]])flat(x,5.022,z,2.184,1.59,ox,17)
 for(const x of [24,44]){
  box(x,7.216,16.787,5.34,2.38,.089,green)
  sign('LAC   /   07.30',x,7.81,16.73,3.26,.553,P,creme,green)
  for(let i=0;i<5;i++)box(x-1.31+i*.442,6.424+.077*i,16.72,.242,.37+.15*i,.062,gold)
 }
 for(const [x,y,z,w,d] of laeufer.hotel){
  flat(x,y+.019,z,w,d,ox,17)
  for(const j of [-1,1])flat(x+j*(w/2-.153),y+.024,z,.066,d,gold)
 }
 for(const [x,z] of [[24,13],[24,34],[15,33],[37,34]]){
  cyl(x,4.36,z,.099,.8,.099,brass)
  for(let j=0;j<8;j++){
   const a=j*P/4,X=x+.919*Math.cos(a),Z=z+.919*Math.sin(a)
   wire(x,4.01,z,X,3.62,Z,.054,brass)
   ell(X,3.68,Z,.192,.366,.192,0xffecbe,12)
  }
 }
 for(const x of [10,16,24,31,37,42])licht(k,x,9.31,30.57,1.88)
 for(const x of [11,21,32,42,51])licht(k,x,4.44,17,2.74)
 for(const x of [19.92,28.08]){
  for(const a of [6.07,9.91])cyl(x,2.36,a,.107,4.72,.107,brass)
  box(x,1.11,8,.074,.098,3.84,brass)
 }
 sign('RÉCEPTION    ←',20.17,2.44,11.36,2.17,.362,R,paper,green)
 sign('GLASLIFT    →',24,2.77,22.893,4.324,.648,P,creme,green)
 sign('↑   ZIMMER  106   –   109',24,3.9,28.09,4.34,.588,0,gold,green)
 for(const [x,z] of [[10,29.96],[42,30.36],[41.93,37.16]])flat(x,5.035,z,1.26,.099,gold)
 // Eine einzige Leitung kommt am Schacht hoch. In 107 wird sie an der
 // verdeckten Kamera abgegriffen, beide Äste enden am selben Empfänger.
 function kabel(...t){
  for(let n=1;n<t.length;n++)wire(...t[n-1],...t[n],.077,red,'tube',12)
 }
 kabel([21.18,2.78,28.14],[21.18,8.1,28.14],[21.18,8.1,31.75],[21.18,8.1,37.73],[17.29,8.1,37.73],[17.29,6.89,37.73])
 kabel([17.29,6.89,37.73],[17.29,5.079,37.73],[18.09,5.079,37.73],[18.09,5.079,38.27])
 kabel([17.29,8.1,37.73],[17.29,8.1,40.137],[6.55,8.1,40.137],[6.55,10.15,28.15],[6.55,10.15,6])
 kabel([21.18,8.1,31.75],[41.83,8.1,31.75],[41.83,8.1,41.15],[38.817,8.1,41.15],[38.817,10.15,31.5],[38.817,10.15,5],[6.55,10.15,5],[6.55,10.15,6])
 box(17.307,6.91,37.73,.338,.215,.272,charcoal)
 cyl(17.487,6.89,37.73,.151,.14,.151,black,0,0,0,R)
 cyl(17.561,6.89,37.73,.095,.013,.095,red,12,0,0,R)
 for(const j of [-1,1])flat(18.07+j*.72,5.03,38.812,.03,.733,0xb9a082)
 flat(18.07,5.03,39.128,1.43,.036,0xb9a082)
 const car=begin(24,0,25.5)
 box(24,-.104,25.51,5.98,.22,5.02,walnut,14)
 box(24,3.57,25.51,5.89,.16,4.9,green)
 box(24,1.83,23.37,5.65,3.52,.12,0x81abb4,9)
 sign('1   ↑    CHAMBRES',24,2.67,23.49,3.62,.47,0,brass,green)
 for(const x of [21.34,26.66]){
  box(x,1.44,25.5,.14,.093,4.87,brass)
  for(const z of [23.55,27.78])cyl(x,1.79,z,.12,3.58,.12,brass)
 }
 licht(k,24,3.37,25.5,4.9)
 end()
 moving.push(s=>{car.position.y=s.flags.hotelLift?5:s.transit?s.p.y:0})
 for(const {t,nr,l,r,links} of zimmer){
  const a=links?1:-1,scharnier=t+a*.606
  for(const j of [-1,1])box(t+j*.628,6.19,31.91,.081,2.38,.25,walnut,14)
  box(t,7.354,32,1.39,.123,.298,walnut)
  box(scharnier,6.132,32.649,.062,2.261,1.189,walnut,14)
  box(scharnier-a*.046,6.131,32.651,.023,2.078,1.031,0x965c40,14)
  box(scharnier-a*.091,5.971,33.047,.138,.054,.128,brass)
  flat((l+r)/2,5.014,36.3,r-l-.326,6.33,0xb1a58a,17)
  for(const x of [l+.217,r-.21])for(let j=0;j<3;j++)cyl(x+.071*j,7.272,39.511,.116,4.48,.134,j%2?ox:0x713732,17)
  if(nr===106){
   box(12.915,7.136,37.756,.124,.192,.057,brass)
  }
 }
 for(let i=0;i<34;i++){
  const x=5.47+i*1.151
  cyl(x,5.561,42.91,.113,1.122,.113,brass)
 }
 box(24.5,6.074,42.91,39,.086,.167,brass)
 for(const x of [10,18,29,41])for(const a of [-1,1]){
  const X=x+1.37*a
  cyl(X,10.48,24,.52,.96,.52,walnut);ell(X,11.47,24,1.68,2.38,1.67,green)
 }
 const signal=begin(6,11.99,4.73)
 ell(6,11.99,4.73,2.32,2.33,.44,light,3,-.42)
 wire(6,11.99,4.73,6,12.55,5.73,.13,red)
 end();moving.push(s=>signal.rotation.y=.94-progress(s,'antenne',2)*1.64)
}
