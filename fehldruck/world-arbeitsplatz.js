import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {unterbau} from './arbeitsplatz.js'

const R=Math.PI/2,P=Math.PI,gold=0xf0b942,see=0x174a52,holz=0x865a40
// Auf dem vorhandenen Atlas. Kleine Arbeitszettel benötigen keine eigene Textur.
export function anschrift(k,text,x,y,z,w,h,a=0,fg=paper,bg=black,tilt=0){
 const uv=k.stamp(['Schild',text,fg,bg].join('/'),w/h,(c,W,H,farbe)=>{
  c.fillStyle=farbe(bg);c.fillRect(0,0,W,H)
  c.fillStyle=farbe(fg);c.font='900 '+Math.round(.79*H)+'px Block, Impact, Arial';c.textAlign='center';c.textBaseline='middle'
  c.fillText(text,W/2,H*.53,W*.91)
 },h>.36?64:37)
 k.poster(uv,x,y,z,w,h,a,0,tilt)
}
export function beleg(k,titel,zeilen,marke,farbe=red){
 return k.stamp('Beleg/'+titel,.785,(c,w,h,css)=>{
  c.fillStyle=css(paper);c.fillRect(0,0,w,h)
  c.fillStyle=css(farbe);c.fillRect(5,5,w-10,24)
  c.fillStyle=css(white);c.font='bold 17px Block, Arial';c.fillText(titel,10,24,w-20)
  c.fillStyle=css(black);c.font='bold 11px Arial'
  zeilen.forEach((t,i)=>{c.fillText(t,10,44+i*17,w-18);c.fillRect(9,47+i*17,w-18,1)})
  c.save();c.strokeStyle=c.fillStyle=css(red);c.lineWidth=2.4
  c.translate(11,h-16);c.rotate(-.09);c.font='italic bold 17px Georgia';c.fillText(marke,0,0,w-26)
  c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(41,2,w-29,6);c.stroke();c.restore()
  c.beginPath();c.ellipse(.5*w,57,.41*w,10,-.05,0,P*2);c.stroke()
 },148)
}
export function tischlicht(k,x,y,z,c=ox){
 const {box,wire,cyl,flat}=k
 cyl(x,y+.019,z,.34,.038,.34,black)
 wire(x,y+.035,z,x-.19,y+.46,z,.032,steel)
 wire(x-.19,y+.46,z,x+.22,y+.63,z,.035,charcoal)
 box(x+.22,y+.597,z,.41,.11,.21,c)
 box(x+.22,y+.539,z,.398,.02,.196,white,12)
 flat(x+.22,y+.007,z,.96,.71,0xffdfa3,13)
}
export function ordner(k,x,y,z,n,c=ox){
 for(let i=0;i<n;i++){
  const a=x+.104*i
  k.box(a,y+.18,z,.1,.36,.32,i===1?c:slate)
  k.box(a,y+.22,z+.162,.068,.149,.012,paper)
  k.cyl(a,y+.069,z+.162,.032,.018,.032,black,0,R)
 }
}
import {schirmbruch} from './world-damage.js'
export function schirm(k,b,moving){
 const {x,y,z,w,d,seite=1,anzeige}=b
 k.box(x,y,z,w,b.h,d,black)
 k.box(x,y,z-seite*.071,w*.88,.37,.025,slate,6)
 const aktiv=b.damageId&&moving?k.begin(x,y,z):null
 k.box(x,y,z+seite*.072,w*.918,b.h*.88,.022,see,12)
 const a=seite===1?0:P
 if(anzeige==='sendung'){
  anschrift(k,'NACHRUF',x,y+.095,z+seite*.088,.78,.18,a,paper,red)
  anschrift(k,'05.00',x,y-.09,z+seite*.088,.52,.14,a,white,black)
 }else if(anzeige==='kamera'){
  for(const u of [-.19,.19])for(const v of [-.105,.105]){
   k.box(x+u,y+v,z+seite*.085,.365,.189,.012,v>0?steel:see,6)
   k.box(x+u+.05,y+v+.01,z+seite*.093,.08,.104,.01,black)
   k.box(x+u-.109,y+v-.061,z+seite*.096,.069,.017,.005,petrol,12)
  }
 }else{
  for(let i=0;i<4;i++)k.box(x-.09+i%2*.027,y+.13-i*.08,z+seite*.087,.46-i*.035,.029,.012,i===1?gold:petrol,12)
 }
 if(aktiv){
  k.end();aktiv.name='intact-'+b.damageId
  moving.push(s=>aktiv.visible=!s.damage?.[b.damageId]?.level)
  schirmbruch(k,b,moving)
 }
 k.box(x,y-.349,z,.062,.22,.078,slate)
 k.box(x,y-.449,z,.45,.042,.29,black)
 k.wire(x,y-.18,z-.08,x+.23,y-.435,z-.17,.019,black)
 k.box(x,y-.44,z+.29*seite,.52,.033,.163,black,7)
}
export function tisch(k,b){
 const {x,y,z,w,d,h,platz}=b,top=y+h/2,lo=y-h/2
 const {box,flat,cyl,wire,poster,halo}=k
 const material=platz==='sitzung'||platz==='beratung'?holz:platz==='negative'?white:paper
 const teile=unterbau(b)
 if(teile){
  for(const q of teile)box(q.x,q.y,q.z,q.w,q.h,q.d,q.typ==='Platte'?material:charcoal,q.typ==='Platte'&&platz==='negative'?12:0)
 }else{
  box(x,y,z,w-.04,h,d-.03,platz==='empfang'?see:slate,17)
  box(x,top-.05,z,w,.1,d,material)
  if(platz==='empfang'){
   box(x,lo+.15,z,w,.07,d,gold)
   anschrift(k,'18     /     EMPFANG',x,lo+.52,z+d/2+.008,4.25,.436,0,white,see)
  }
 }
 function blatt(u,v,uv,a=.08){poster(uv,x+u,top+.012,z+v,.42,.541,a,0,-R)}
 function tasse(u,v,c=ox){
  cyl(x+u,top+.095,z+v,.147,.19,.147,c)
  cyl(x+u,top+.19,z+v,.132,.007,.132,black)
  halo(x+u+.071,top+.102,z+v,.117,.107,.076,c)
 }
 function telefon(u,v){
  box(x+u,top+.049,z+v,.382,.104,.34,black)
  box(x+u,top+.12,z+v-.073,.45,.064,.099,slate)
  for(let i=0;i<4;i++)box(x+u+(i-1.5)*.072,top+.107,z+v+.061,.054,.017,.109,light,6)
  wire(x+u+.193,top+.093,z+v-.064,x+u+.273,top+.024,z+v+.19,.019,black)
 }
 switch(platz){
  case 'theke':case 'stellpult':case 'werkbank':case 'ausgabe':case 'fracht':case 'zoll':
  case 'kasse':case 'personal':case 'kontobuch':case 'beratung':return
  case 'monitor':tischlicht(k,x-w*.31,top,z-.16);box(x,top+.052,z,.38,.097,.493,light,14);break
  case 'empfang':{
   telefon(1.36,.31);ordner(k,x-3.91,top,z-.25,5)
   const pass=beleg(k,'BESUCHER',['18     /     LOGE','19     /     ARCHIV','20     /     STUDIO','Rückgabe am Schalter'],'bis 05.00',see)
   blatt(-.2,.32,pass)
   for(let i=0;i<5;i++){
    box(x+2.15+i*.334,top+.025,z+.48,.269,.038,.365,i?see:red)
    box(x+2.15+i*.334,top+.047,z+.5,.236,.012,.187,white)
   }
   cyl(x-.9,top+.045,z+.6,.26,.09,.26,black);k.ell(x-.9,top+.1,z+.6,.24,.19,.24,gold)
   break
  }
  case 'loge':
   telefon(.39,.19)
   blatt(1.1,.19,beleg(k,'BESUCHER',['18     /     LOGE','19     /     ARCHIV','20     /     STUDIO','Rückgabe am Schalter'],'bis 05.00',see))
   for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const a=x+1.51+i*.271
    box(a,top+.144+j*.214,z-.306,.26,.209,.41,see)
    box(a,top+.142+j*.214,z-.097,.224,.153,.018,black)
    if((i+j)%3)box(a,top+.099+j*.214,z-.078,.2,.046,.122,paper,14)
   }
   tischlicht(k,x-2.13,top,z+.14)
   break
  case 'technik':
   for(let i=0;i<6;i++){
    box(x+.066+i*.362,top+.243,z,.337,.486,.554,slate,6)
    box(x+.066+i*.362,top+.335,z+.282,.24,.04,.021,i===1?red:petrol,12)
   }
   wire(x+.069,top+.062,z+.29,x-.379,top+.027,z+.13,.035,ox)
   tasse(-1.94,.06)
   break
  case 'negative':
   for(const j of [-1,0,1]){
    box(x+j*.56,top+.021,z,.454,.035,1.13,black)
    for(let i=0;i<4;i++){
     box(x+j*.56,top+.043,z-.403+i*.263,.342,.014,.228,i===2&&j===1?red:steel,6)
     for(const a of [-1,1])box(x+j*.56+.197*a,top+.042,z-.417+i*.263,.019,.009,.063,white,12)
    }
   }
   halo(x+.57,top+.118,z+.11,.296,.296,.311,black,0,R)
   cyl(x+.57,top+.084,z+.11,.236,.026,.236,see,8)
   wire(x+.681,top+.097,z+.171,x+.973,top+.081,z+.34,.048,black)
   tischlicht(k,x-1.88,top,z,red);ordner(k,x+1.43,top,z,4)
   break
  case 'rueckgabe':
   for(let i=0;i<5;i++){
    box(x-.61,top+.047+.091*i,z,.72,.09,.44,i%2?light:ox,14,0,.09*i)
   }
   ordner(k,x+.68,top,z,7,see)
   anschrift(k,'RÜCKGABE',x,top-.305,z-d/2-.026,2.61,.39,P,black,gold)
   break
  case 'sitzung':{
   const text=beleg(k,'PROTOKOLL',['A    Auflage','B    Rente 17','C    Gegendarstellung','D    Verschiedenes'],'vertagt')
   for(const [u,v] of [[-2.86,-.6],[-1.17,.56],[1.11,-.56],[2.21,.55]]){
    blatt(u,v,text,v>0?.09:P-.12);tasse(u+.45,v,v<0?white:ox)
   }
   box(x+.33,top+.074,z,.55,.143,.84,charcoal,6)
   wire(x+.33,top+.061,z,x+1.32,top+.034,z+.08,.022,black)
   wire(x+1.32,top+.034,z+.08,x+1.32,top+.034,z+1.01,.022,black)
   wire(x+1.32,top+.034,z+1.01,x+1.32,lo+.02,z+1.01,.022,black)
   break
  }
  case 'regie':
   for(let j=0;j<10;j++){
    const a=x+.381+j*.164
    box(a,top+.04,z,.149,.087,.88,black)
    box(a,top+.087,z,.02,.012,.65,steel)
    box(a,top+.113,z+.224*Math.sin(j*4),.107,.056,.078,j%4?paper:red)
    box(a,top+.089,z-.335,.077,.013,.062,petrol,12)
   }
   telefon(-2,.167)
   break
  case 'sekretariat':telefon(.6,.1);ordner(k,x+1.12,top,z,6);tasse(-.61,.2);break
  case 'galerie':ordner(k,x-.25,top,z,7);tischlicht(k,x-.94,top,z);break
  case 'seminar':
   for(let i=-1;i<2;i++)box(x+i*1.31,top+.034,z,.461,.07,.64,i===0?charcoal:light,14)
   break
  case 'kontrolle':telefon(.59,.08);ordner(k,x+.81,top,z-.16,4);break
  default:
   if(w>1.5){tischlicht(k,x-w*.31,top,z-.16);box(x+w*.21,top+.052,z,.38,.097,.493,light,14)}
 }
}
