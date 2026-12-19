import {commands} from './dienst-einsatz.js'
import {dist,clamp} from './space.js'
import {tacticSolid} from './dienst-raum.js'

// Mit den Zeichenvorräten der Welt arbeiten. Kein eigener Timer, kein
// Geometrieaufbau beim Auslösen. Eine Pause friert Seile und Antrieb ein.
const black=0x191b23,grey=0x696b70,white=0xfff0d0,red=0xe43b28,yellow=0xf4ad3b,teal=0x44d8c4
export function machinery(s,put,bits,reeds,glows,line,bands){
 const c=s.command,a=commands[s.op||'story']
 if(!a||s.practice||s.armory!==5)return
 const [x,y,z]=a.panel,[X,Y,Z]=a.zone
 if(dist(s.p,{x,z})>39||Math.abs(s.p.y-y)>9)return
 const t=s.t,started=c&&!c.aborted&&!c.done,live=started&&c.live,age=started?t-c.at:0
 const light=started?red:c?teal:grey
 const box=(...args)=>put(bits,...args),bar=(...args)=>put(reeds,...args)
 const glow=(x,y,z,r,color)=>put(glows,x,y,z,r,r,r,color)
 // Doppelseitiger Pilztaster mit gelber Manschette und Kontaktlampe.
 box(x,y-.62,z,.121,1.16,.143,black);box(x,y-1.107,z,.432,.084,.416,grey)
 box(x,y,z,.445,.544,.267,black);box(x,y+.216,z,.457,.083,.284,yellow)
 for(const side of [-1,1]){
  bar(x,y-.017,z+side*.14,.371,.041,.371,yellow,Math.PI/2)
  bar(x,y-.017,z+side*.176,.267,.101,.267,red,Math.PI/2)
  box(x,y-.219,z+side*.14,.213,.028,.032,white)
 }
 bar(x,y+.34,z,.15,.148,.15,light)
 if(started){
  glow(x,y+.33,z,.7+.19*Math.sin(t*14),red)
  put(bands,x,y+.33,z,.68+.16*Math.sin(t*5),.68+.16*Math.sin(t*5),.94,yellow,0,-s.p.yaw)
 }
 if(a===commands.story){
  // Längsrippen geben schon vor dem ersten Hub die Laufrichtung an.
  box(X-2.8,.018,Z,12,.029,3.22,black)
  for(let j=0;j<19;j++)box(X-8.63+(j+(live?age*2.71%1:0))*.615,.041,Z,.083,.022,3.16,grey)
  for(const side of [-1,1]){
   box(X-2.8,.047,Z+side*1.57,12,.029,.105,yellow)
   box(X+side*1.94,.051,Z,.064,.022,3.13,started?red:yellow)
   box(X+side*2.22,3.27,Z,.17,1.43,.166,grey)
  }
  const phase=Math.max(0,age-2.65)%2.35
  const stroke=live?clamp(1-phase/.68)+clamp((phase-2)/.35):0
  const height=2.98-stroke*2.61
  box(X,3.95,Z,4.72,.412,3.33,black)
  bar(X,(3.95+height)/2,Z,.51,3.95-height,.51,grey)
  box(X,height,Z,3.97,.433,3.2,black)
  for(let j=-5;j<=5;j++)for(const side of [-1,1])box(X+j*.35,height,Z+side*1.605,.151,.43,.021,yellow,0,0,.38)
  for(const side of [-1,1]){
   // Sicht von den beiden Stirnseiten der Bahn. Gehäuse und Stempel
   // erhalten eigene Konturen, Walzen, Ölführungen und Rückholfedern.
   const sx=X+side*1.99
   box(sx,height,Z,.021,.35,3.13,0x343943)
   box(sx+side*.021,height-.143,Z,.041,.061,3.18,red)
   box(X+side*2.376,3.96,Z,.061,.349,3.17,grey)
   for(let j=-5;j<=5;j++){
    box(sx+side*.024,height+.033,Z+j*.263,.037,.251,.122,yellow,-.43)
    box(X+side*2.413,3.96,Z+j*.256,.026,.124,.096,black,-.46)
   }
   for(const edge of [-1,1]){
    bar(sx+side*.068,height+.124,Z+edge*1.472,.094,.041,.094,white,0,0,Math.PI/2)
    bar(X+side*1.65,(height+3.91)*.5,Z+edge*1.28,.139,3.91-height,.139,grey)
    bar(X+side*1.65,3.58,Z+edge*1.28,.243,.481,.243,0x84332d)
    box(X+side*1.61,3.08,Z+edge*1.38,.079,1.32,.07,black)
    box(X+side*1.61,2.47,Z+edge*1.38,.214,.31,.188,black)
    bar(X+side*1.61,2.34,Z+edge*1.38,.194,.114,.194,started?red:grey)
   }
  }
  for(let j=-3;j<=3;j++)box(X+j*.46,height-.228,Z,.299,.039,2.93,0x4d535b)
  if(started)glow(X,2.75,Z,.67,red)
 }else if(a===commands.tower){
  bar(x+.091,y+.85,z,.047,1.31,.047,grey)
  for(let i=0;i<3;i++)box(x+.091,y+1.08+i*.18,z,.62-.15*i,.043,.062,white)
  if(started)for(let i=0;i<3;i++){
   const r=.26+((age+i*.62)%1.86)*1.27
   put(bands,x+.091,y+1.55,z,r,r,1,i===0?white:yellow,Math.PI/2)
  }
 }else if(a===commands.depot){
  for(let j=0;j<3;j++){
   box(x+.38,y+.62+j*.24,z,.27,.24,.18,black)
   bar(x+.38,y+.62+j*.24,z+.106,.158,.061,.158,live&&j===0?teal:!live&&j===2?red:grey,Math.PI/2)
  }
  for(const dx of [-1.15,1.15])box(X+dx,Y+.038,Z-6,.071,.053,11.7,yellow)
 }else if(a===commands.port){
  const h=tacticSolid(s)?.y??7.5
  box(X,h,Z,5.32,2.7,2.52,0x304248)
  for(const side of [-1,1]){
   for(let j=-8;j<=8;j++)box(X+j*.296,h,Z+1.25*side,.083,2.46,.087,0x49666c)
   for(const top of [-1,1]){
    box(X,h+top*1.26,Z+side*1.26,5.39,.168,.092,black)
    line({x:X+2.43*side,y:h+1.32,z:Z+1.11*top},{x:X+side*.4,y:10.54,z:Z+top*.39},.05,black)
    box(X+side*2.67,h,Z+top*.56,.068,2.63,.109,yellow)
   }
   box(X+2.67*side,h,Z,.071,.68,1.39,white)
   for(let j=-2;j<=2;j++)box(X+side*2.72,h,Z+j*.212,.045,.4,.096,black,.36)
   if(started)box(X,.039,Z+1.39*side,5.39,.038,.061,red)
  }
  box(X,10.52,Z,1.54,.49,1.44,yellow);bar(X,11.82,Z,.113,2.42,.113,black)
 }else if(a===commands.tunnel){
  for(const dx of [-4,0,4]){
   bar(X+dx,.054,Z,.522,.09,.522,black);bar(X+dx,.113,Z,.324,.069,.324,grey)
   for(let j=-2;j<=2;j++)box(X+dx+j*.053,.152,Z,.026,.014,.246,black)
   if(started)glow(X+dx,.23,Z,.5,yellow)
  }
 }else if(a===commands.vault){
  const h=tacticSolid(s)?.y??5.1
  box(X,3.72,Z,10.95,.53,.49,black)
  if(h<4.99){
   for(let j=-19;j<=19;j++)box(X+j*.28,h,Z,.154,3.4,.253,grey)
   box(X,h-1.55,Z,10.8,.324,.285,black)
   for(let j=-11;j<=11;j++)box(X+j*.452,h-1.55,Z,.163,.31,.291,yellow,0,0,.46)
  }
  for(const x of [75,97]){
   box(x,.72,58,.16,1.44,.17,black)
   if(live)glow(x,1.31,58,.48,red)
  }
  if(live)box(86,1.31,58,22,.027,.027,0xff4139)
 }
}
