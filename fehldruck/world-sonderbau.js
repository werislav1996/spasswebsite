import {beratungstisch} from './world-einsatzorte.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {anschrift,ordner,schirm,tischlicht} from './world-arbeitsplatz.js'
import {unterbau} from './arbeitsplatz.js'
const P=Math.PI,R=P/2,gold=0xf1b644,holz=0x885736,gruen=0x17483e,blau=0x23577b

export function sonderbauteil(k,b,id){
 const {x,y,z,w,h,d,kind,titel,art}=b,lo=y-h/2,hi=y+h/2,quer=w>d
 const {box,cyl,wire,flat,halo,shade}=k
 const bank=id==='vault',turm=id==='tower',post=id==='tunnel'
 const farbe=bank?gruen:turm?ox:post?gold:blau
 const wand=bank?0xcac4a6:turm?light:post?0x6d7978:0xb8ada2
 switch(kind){
 case 'dachglas':box(x,y,z,w,h,d,0x86c5ce,8);break
 case 'glasrippe':box(x,y,z,w,h,d,slate);break
 case 'bauWand':
  box(x,y,z,w,h,d,wand,bank?3:turm?17:2)
  box(x,lo+.137,z,w+.018,.274,d+.018,charcoal)
  box(x,lo+1.078,z,w+.026,.059,d+.026,farbe)
  if(bank||post)box(x,lo+.567,z,w+.011,1.049,d+.011,bank?gruen:0x344b54,17)
  break
 case 'bauSturz':{
  const breite=quer?w:d
  box(x,y,z,w,h,d,wand,turm?17:bank?3:2)
  box(x,lo+.184,z,w+.042,.369,d+.042,farbe)
  for(const j of [-1,1]){
   const u=j*(breite/2+.041)
   box(x+(quer?u:0),lo-1.215,z+(quer?0:u),quer?.082:.303,2.43,quer?.303:.082,farbe)
   if(titel)anschrift(k,titel,x+(quer?0:j*.162),lo+.184,z+(quer?j*.162:0),Math.min(3.33,breite-.048),.288,
    quer?j<0?P:0:j*R,post?black:white,farbe)
  }
  flat(x,lo-2.412,z,w,d,bank?gold:slate,post?11:0)
  break
 }
 case 'sitzreihe':
  shade(x,lo,z,w+.32,d+.28)
  for(const i of [-1,1])box(x+i*(w/2-.155),lo+.234,z,.091,.461,d-.12,charcoal)
  box(x,lo+.397,z,w,.196,d,holz,14)
  box(x,hi-.314,z+d/2-.099,w,.627,.193,farbe,17)
  for(let i=0;i<3;i++)box(x+(i-1)*w/3,lo+.538,z-.073,w/3-.022,.12,d-.194,farbe,17)
  break
 case 'dienstplatz':{
  shade(x,lo,z,w+.45,d+.24)
  for(const t of unterbau(b))box(t.x,t.y,t.z,t.w,t.h,t.d,t.typ==='Platte'?holz:charcoal,t.typ==='Platte'?14:0)
  if(['kontrolle','schnitt','direktion'].includes(art)){
   schirm(k,{x:x-.414,y:hi+.454,z:z-.19,w:.927,h:.47,d:.124,anzeige:art==='kontrolle'?'kamera':art==='schnitt'?'sendung':'daten'})
   ordner(k,x+.49,hi,z-.21,4)
  }else if(art==='ton'){
   box(x,hi+.071,z,1.871,.137,.733,slate,7)
   for(let j=0;j<11;j++){
    const a=x-.735+j*.145
    box(a,hi+.145,z,.031,.021,.39,black)
    box(a,hi+.167,z+Math.sin(j)*.141,.095,.047,.061,j%3?paper:red)
    cyl(a,hi+.178,z-.289,.068,.09,.068,gold)
   }
   wire(x+.984,hi,z,x+.984,hi+.74,z-.212,.04,black)
   cyl(x+.984,hi+.74,z-.148,.149,.244,.149,steel,6,R)
  }else if(art==='pause'){
   for(const a of [-.643,.48]){
    cyl(x+a,hi+.073,z,.134,.137,.134,paper)
    cyl(x+a,hi+.143,z,.112,.006,.112,holz)
    halo(x+a+.073,hi+.082,z,.097,.113,.092,paper)
   }
   flat(x,hi+.014,z,.47,.32,light,14,.27)
  }else if(art==='werkstatt'){
   cyl(x,hi+.134,z,.789,.264,.789,slate)
   cyl(x,hi+.28,z,.436,.13,.436,steel)
   for(let i=0;i<6;i++)cyl(x+Math.cos(i*P/3)*.158,hi+.356,z+Math.sin(i*P/3)*.158,.065,.062,.065,black)
   box(x-.684,hi+.056,z,.291,.118,.606,red,6)
  }else if(art==='beratung'){
   beratungstisch(k,x,hi,z)
  }else if(art==='zaehlen'){
   for(let i=0;i<6;i++){
    const a=x-.534+.37*(i%3),v=z-.193+.393*(i>=3?1:0)
    box(a,hi+.09,v,.32,.178,.186,paper,14)
    box(a,hi+.09,v,.081,.184,.192,gruen)
   }
   box(x+.754,hi+.17,z,.625,.341,.555,steel,6)
   box(x+.754,hi+.346,z,.425,.02,.154,black)
  }else{
   tischlicht(k,x+.767,hi,z-.17,farbe)
   if(art==='negative'){
    box(x-.21,hi+.034,z,.966,.068,.63,white,12)
    for(let j=0;j<4;j++)box(x-.547+j*.227,hi+.076,z,.166,.019,.459,charcoal,6)
   }else{
    for(let j=0;j<4;j++)box(x-.259,hi+.012+j*.014,z,.47,.014,.338,paper,14,0,j*.047)
    box(x-.259,hi+.068,z-.041,.423,.012,.037,farbe)
    ordner(k,x-.998,hi,z-.177,3,farbe)
   }
  }
  break
 }
 case 'lichtleiste':
  box(x,y,z,w,h,d,charcoal);box(x,lo,z,w-.137,.04,d-.061,bank?0xffedbb:white,12)
  for(const j of [-1,1])wire(x+j*w*.361,y,z,x+j*w*.361,Math.floor(lo/5)*5+4.82,z,.027,charcoal)
  flat(x,lo-3.66,z,w*1.76,3.11,paper,13)
  break
 case 'pruefgleis':
  box(x,y,z,w,h,d,slate,6);box(x,hi,z,w+.052,.052,d,steel)
  for(let i=0;i<9;i++)box(x,lo,z-d/2+.48+i*1.25,.37,.158,.172,gold)
  break
 case 'rolltor':
  box(x,y,z,w,h,d,charcoal,6)
  for(let i=0;i<18;i++)box(x,lo+.12+i*.24,z-.13,w-.23,.219,.046,i===11||i===12?0xa5ddea:steel,i===11||i===12?12:6)
  box(x,lo+.158,z-.19,w,.277,.106,gold,11)
  anschrift(k,'ANLIEFERUNG   '+(1+(x-9)/11),x,lo+3.656,z-.164,3.31,.352,P,black,gold)
  break
 case 'stollenpumpe':
  box(x,lo+.109,z,w,.218,d,steel)
  cyl(x,y-.11,z,1.09,1.281,1.09,slate,6,R)
  cyl(x,hi-.318,z,.413,.615,.413,blau)
  halo(x+.576,y+.18,z,.537,.537,.537,red,0,0,R)
  wire(x,y,z,x+.558,y+.18,z,.086,black)
  break
 case 'panzerwange':
  box(x,y,z,w,h,d,slate,6)
  for(const a of [-1,1])box(x+a*.5*w,lo+1.119,z,.046,.174,d,gold,11)
  break
 default:return false
 }
 return true
}

export function sonderfluegel(k,id){
 const {box,cyl,wire,flat}=k
 if(id==='tower'){
  for(const y of [0,5,10])for(const x of [14,44])flat(x,y+.021,53.4,7.4,7.63,ox,16)
 }
 if(id==='depot'){
  box(103,-.18,44,18,.36,88,steel,5)
  box(103,11.18,44,18,.36,88,slate,6)
  for(const x of [102,105]){
   flat(x,5.019,67.5,.28,11,gold,11)
   box(x,3.97,67.5,.28,1.57,11,slate,6)
   box(x,3.242,67.5,.33,.162,11,gold,11)
   for(let z=62;z<73;z+=1.1)box(x,4.61,z,.31,.213,.48,paper,12)
  }
  for(const z of [63,66.3,69.6,72]){
   box(103.5,4.431,z,3,.243,.181,charcoal)
   cyl(103.5,4.627,z,.304,2.82,.304,steel,6,0,0,R)
  }
  for(const z of [65,69])flat(103,.026,z,14.16,.164,gold,11)
  anschrift(k,'GRUBE   II',101.81,4.05,67,4.69,.568,-R,black,gold)
 }
 if(id==='tunnel'){
  box(56,11.15,86,112,.3,12,charcoal,2)
  for(const x of [48,52.96]){
   wire(x,7.82,40,x,7.82,91.78,.39,slate)
   for(let z=42;z<92;z+=4)wire(x,7.82,z,x,7.82,z+.163,.493,gold)
  }
  for(const z of [68,73,79,89])wire(48.29,1.5,z,48,7.82,z,.232,blau)
  for(const x of [9,20,31])for(const j of [-1,1])flat(x+2.4*j,.019,85.9,.139,10.34,gold,11)
  anschrift(k,'R 17   ↓',103,5.018,30.41,3.33,.911,R,black,gold,-R)
 }
 if(id==='vault'){
  box(110.5,12.12,43,13,.27,86,0xb0ad95,3)
  box(58.5,12.12,90.5,117,.27,9,0xb0ad95,3)
  box(109,4.902,59.5,15.75,.163,70.5,light,3)
  box(56,4.902,90.5,112,.163,9,light,3)
  for(const z of [32,44,55,66,77]){
   flat(106,.019,z,6.44,6.15,gruen,17)
   box(116.79,2.4,z,.06,2.71,6.39,0xb5dbdd,12)
   for(let i=-3;i<=3;i++)box(116.68,2.4,z+i,.127,2.79,.064,gruen)
  }
  for(let i=0;i<21;i++)flat(14+5*i,.021,92.23,2.79,.091,gold)
 }
}
