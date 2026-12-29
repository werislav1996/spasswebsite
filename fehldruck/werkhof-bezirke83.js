import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffbf44,rost=0xa65032,ozean=0x176167,blau=0x31566d
const farben={signal:ozean,kraft:gelb,frachter:rost,lokdach:red,stadtbusdach:blau}
const namen={signal:'07    STELLWERK',kraft:'09    GENERATOREN',frachter:'10    MS LIMMAT'}
export function bezirksteil(k,b){
 const {x,y,z,w,d,h,art}=b,{box,cyl,sign,flat}=k
 const sockel=y-h/2
 if(Object.hasOwn(farben,art)){
  const c=farben[art],name=namen[art]
  box(x,y,z,w,h,d,c,6)
  flat(x,y+h/2+.008,z,w-.09,d-.09,slate,7)
  if(name){
   for(const a of [-1,1]){
    box(x,y-.63,z+a*d/2,6.21,1.15,.11,c,6)
    sign(name,x,y-.61,z+a*(d/2+.063),5.89,.81,a>0?0:P,c===gelb?black:white,c,0,0,52)
    for(const j of [-1,1]){
     const u=x+j*(w/2-.21)
     box(u,sockel/2,z+(d/2-.23)*a,.36,sockel,.36,c,6)
     box(u,sockel-.31,z+a*(d/2-.21),.39,.21,.4,paper,12)
    }
   }
   if(art!=='kraft')for(const a of [-1,1]){
    flat(x,y+.146,z+a*1.51,w,.097,gelb,12)
    sign('↓',x+a*(w/2-.88),y+.164,z,1.16,1.17,a*R,black,gelb,0,-R,64)
   }
   if(art==='frachter'){
    for(const a of [-1,1]){
     for(let j=0;j<5;j++){
      const u=x+a*(4+j*1.84)
      for(const v of [-1,1]){
       cyl(u,.6,z+v*5.138,.611,.115,.611,charcoal,6,R)
       cyl(u,.6,z+v*5.213,.478,.041,.478,blau,6,R)
      }
     }
     cyl(x+a*11.9,5.08,z+3.7,.82,2.21,.82,rost,6)
     cyl(x+a*11.9,5.57,z+3.7,.84,.39,.84,white,6)
    }
   }
  }else{
   const lok=art==='lokdach'
   flat(x,.045,z,w-.27,d-.3,light,7)
   for(const a of [-1,1]){
    sign(lok?'SBB   /   460':'31    ALTSTETTEN',x,y-.495,z+a*1.714,3.4,.43,a<0?P:0,paper,black,0,0,48)
    for(const j of [-1,1]){
     const u=x+j*(w/2-3.87)
     cyl(u,.493,z+a*1.7,.97,.159,.97,black,6,R)
     cyl(u,.493,z+a*1.794,.52,.056,.52,steel,6,R)
     box(x+j*(w/2-2.34),.081,z+a*1.56,2.28,.071,.24,gelb,12)
     box(x+j*(w/2-3.435),1.24,z+a*1.67,.096,2.49,.091,gelb,12)
     box(x+j*(w/2-.53),1.86,z+a*1.68,.808,.86,.09,0x183044,8)
    }
    box(x,y-.2,z+a*.38,w-.8,.093,.18,white,12)
   }
  }
 }else if(art==='lok'||art==='stadtbus'){
  box(x,y,z,w,h,d,art==='lok'?red:blau,6)
  if(y<1)box(x,y+.244,z,w+.031,.093,d+.038,paper,12)
 }else if(art==='sitz'){
  box(x,sockel+.31,z,w*.87,.58,d*.86,slate,6)
  box(x,sockel+.6,z,w,.23,d,0x3b7ca0,6)
  box(x,sockel+.91,z,w,.68,.11,blau,6)
 }else if(art==='motorblock'||art==='diesel'){
  box(x,y,z,w,h,d,ozean,6)
  for(let i=0;i<9;i++){
   const u=x+((i-4)*w*.11)
   box(u,y,z,w*.061,.71*h,d+.036,slate,6)
   cyl(u,y+h*.52,z,w*.087,.21,w*.087,steel,6)
  }
  for(const a of [-1,1])box(x,y,z+a*d*.5,w+.06,.092,.079,gelb,12)
 }else if(art==='hebebock'){
  box(x,y,z,w,h,d,blau,6)
  box(x,y+.86,z,w+.16,.27,d+.16,gelb,11)
  box(x,y-.62,z,w+.03,.34,d+.03,steel,6)
 }else if(art==='fahrpult'){
  box(x,y,z,w,h,d,slate,6)
  box(x,y+h/2,z,w+.02,.09,d+.012,paper,6)
  const t=w>=2
  for(let i=-2;i<=2;i++){
   const a=i*(t?w:d)*.176
   box(x+(t?a:0),y+h/2+.129,z+(t?0:a),.18,.224,.183,black,6)
   box(x+(t?a:0),y+h/2+.26,z+(t?0:a),.19,.061,.2,i===0?red:gelb,12)
  }
 }else if(art==='ladung83'){
  box(x,y,z,w,h,d,blau,6)
  for(let i=-5;i<=5;i++)box(x+i*.688,y,z,.13,h+.07,d+.07,slate,6)
 }else return false
 return true
}

export function bezirke({box,flat,sign,wire,cyl}){
 // Vordach der Lok und symmetrische Stromabnehmer.
 for(const a of [-1,1]){
  box(30+a*3.45,3.93,-72,3.54,.54,2.3,slate,6)
  for(const j of [-1,1]){
   const x=30+3.45*a,z=-72+.56*j
   wire(x,4.17,z,x-1.12*a,5.23,z,.077,red)
   wire(x-1.12*a,5.23,z,x+.08*a,6.34,z,.077,red)
  }
  box(30+a*3.53,6.34,-72,.275,.066,2.53,slate)
  // Leitungen, Schilder und gelbe Bodenpfeile zum dritten Ausgang.
  for(const x of [38,46,54,62]){
   const z=-19+1.92*a
   box(x,-1.54,z,7.96,.42,.07,blau)
   sign(a<0?'←  11   /   WERKHOF':'SCHALTWARTE  →',x,-1.54,z-a*.08,3.25,.29,a<0?0:P,white,blau,0,0,42)
   box(x,-.32,-19,1.23,.11,.31,white,12)
  }
  cyl(49,-.54,-19+1.54*a,.21,31.93,.21,steel,7,0,0,R)
  flat(49,-3.158,-19+1.52*a,31.97,.12,gelb,12)
  for(let j=0;j<9;j++)flat(-108.5+j,.034,-37+a*1.61,.91,.127,j%2?gelb:black,12)
  sign('08    /    SERVICE',-104.5,-.8,-37+a*1.405,2.33,.372,a>0?P:0,paper,blau,0,0,42)
 }
 sign('UNTERFÜHRUNG   →',23.68,.04,-19,3.54,.726,R,black,gelb,0,-R)
 sign('←   WERKHOF',67,-3.161,-19,2.74,.593,0,black,gelb,0,-R)
 for(const [x,z,w,d,c] of [[98,-58,27.98,9.94,gelb],[48,-80,14.96,7.97,petrol],[17,78,27.8,9.82,rost]]){
  flat(x,.022,z,w,d,0x525a60,7)
  flat(x,.039,z,w,.11,c,12)
  for(const a of [-1,1])flat(x+1.34*a,.04,z,.12,d,c,12)
 }
}
