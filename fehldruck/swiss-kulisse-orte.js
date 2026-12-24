import {villaBild} from './swiss-villa.js'
// Markante Aussenansichten. Die Flugzeugkabine und die Rettungsgasse
// benutzen genau die freien Mittelachsen der Fahr- und Fusswege.
import {felsen} from './swiss-kulisse-fels.js'
export {felsen}
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gelb=0xfcc344,blau=0x235883,gruen=0x315b42
import {nadelbaum as baum} from './swiss-varianten.js'
export {baum}
function dach(k,x,y,z,w,d,c=0x603931){
 for(const i of [-1,1])k.box(x+i*w*.249,y+w*.132,z,w*.585,.24,d+.56,c,6,0,0,-i*.48)
 for(let j=0;j<9;j++)k.box(x,y+.1+w*.02851*(j+.5),z,w*(1-(j+.5)/9),w*.03,d-.04,0x765c44,17)
}
export function huette(k,x,y,z,snow=false){
 const variante=Math.abs(Math.round(x*1.7+z*5.3))%5
 const {box:B}=k,w=[9.73,8.41,10,9.04,8.87][variante],h=[6.2,5.5,6.9,6.3,5.91][variante]
 const holz=[0x875837,0x71513e,0x93663e,0x74462c,0x644534][variante]
 B(x,y+h/2,z,w,h,8,holz,19)
 B(x,y+.42,z,w+.13,.84,8.14,0x847565,17)
 for(const s of [-1,1]){
  const balkon=variante===2||s>0&&variante!==1
  B(x,y+2.8,z+s*(balkon?4.55:4.14),w+.61,.23,balkon?1.23:.47,0x51331e,19)
  for(const i of [-1,0,1]){
   const X=x+i*w*.32,Y=y+h*.711
   B(X,Y,z+s*4.047,1.76,1.61,.108,(variante+i+s)%3?0xffd391:0x2b4350,12)
   B(X,Y,z+s*4.109,.118,1.692,.103,charcoal)
   B(X,Y+.321,z+s*4.112,1.76,.076,.104,charcoal)
   B(X,y+1.31,z+s*4.027,1.63,2.54,.123,i?0x263337:0x462f22)
   if(i){
    B(X,y+.82,z+s*4.136,1.78,1.64,.177,holz,19)
    B(X,y+2.11,z+s*4.148,.09,.991,.182,0xc0946c)
   }
  }
  if(balkon){
   B(x,y+3.621,z+s*5.1,w,.121,.125,holz,19)
   for(let j=-9;j<=9;j++)B(x+j*w/19,y+3.284,z+s*5.1,.229,.718,.113,holz,19)
   if(snow)B(x,y+3.722,z+s*5.1,w,.097,.17,paper,21)
  }
 }
 if(variante===1||variante===4){
  // Der angebaute Stall hat ein flach geneigtes Pultdach.
  B(x,y+h+.261,z,w+.9,1.17,8.12,holz,19)
  B(x,y+h+.929,z,w+1.33,.27,9.62,snow?paper:0x613a2b,snow?21:6,-.091)
 }else dach(k,x,y+h,z,w+1.55,9.1,snow?paper:0x653431)
 if(variante!==4){
  B(x-w*.29,y+h+1.49,z+1.35,.664,3.01,.68,0x776650,2)
  B(x-w*.29,y+h+3.069,z+1.35,.876,.211,.962,slate)
 }
}
function flughafen(k,m,c,bewegt){
 const {box:B,cyl:C,wire:W,ell:E,sign:S}=k
 // Leitstand mit auskragender Kanzel und Radar. Beide Hallen überblicken das Vorfeld.
 B(22,13.6,-73,8,28,8,0xaaa69c,5)
 for(const [y,d,h,f] of [[26,12,2,slate],[28,17,2,charcoal],[31,16,4,blau],[33.4,18,.92,slate],[34.21,13,.74,light]])B(22,y,-73,d,h,d,f)
 for(const j of [-1,1])for(let i=0;i<7;i++)B(15+i*2.3,30.86,-73+j*8.04,.069,3.72,.171,light)
 C(22,37,-73,.51,5.77,.51,black)
 const radar=k.begin(22,39,-73)
 B(22,39,-73,6.1,1.2,.36,0xc94635,6);B(22,39.55,-73,5,.15,.4,white)
 k.end();bewegt.push(s=>radar.rotation.y=s.t*.57)
 for(let i=0;i<45;i++)for(const j of [-1,1]){
  const x=-239+i*14,z=-139+j*14
  C(x,.19,z,.24,.38,.24,0x347abb,12)
 }
 B(75,-.267,-139,704,.415,28,0x565859,5)
 for(let i=0;i<14;i++)B(-154+i*42,-.042,-139,8,.036,.29,paper)
 const p=m.flugzeug
 if(p){
  // Schräger Austritt am Bug. Das offene untere Segment lässt die Reihe
  // vollständig durchqueren. Der Parallelweg liegt unter derselben Tragfläche.
  const {x,y,z}=p
  const L=32.5
  for(const j of [-1,1]){
   B(x,y+1.77,z+j*2.57,L,3.67,.181,0xc1c7c6)
   B(x,y+1.35,z+j*2.681,L,.42,.087,ox)
   B(x,y+2.39,z+j*2.702,L,.15,.091,blau)
   for(let i=0;i<17;i++){
    const u=x-14.08+i*1.76
    B(u,y+1.946,z+2.684*j,.662,.539,.104,0x2c4856)
    B(u,y+2.174,z+2.734*j,.694,.043,.021,white)
    B(u,y+1.986,z+2.468*j,.708,.623,.053,0x627787)
    B(u,y+1.98,z+2.433*j,.574,.493,.074,0x183b56,12)
    B(u,y+2.172,z+2.395*j,.53,.057,.023,0xc1d9e3)
    B(u,y+2.745,z+2.341*j,1.76,.13,.221,steel,6)
    B(u,y+2.736,z+2.221*j,1.24,.058,.036,white,12)
   }
   B(x+1.1,y+3.89,z+12.17*j,6.77,.437,23.1,0xadb5ba)
   B(x+1.23,y+4.45,z+23.55*j,2.34,1.1,.21,ox)
   C(x-.756,y+2.14,z+10.25*j,2.91,5.62,2.91,0xbdb9af,6,0,0,R)
   C(x-3.613,y+2.14,z+10.25*j,2.37,.198,2.37,black,0,0,0,R)
   C(x-3.727,y+2.14,z+10.25*j,.622,.51,.622,steel,0,0,0,R)
  }
  C(x,y+3.938,z,1.78,L,5.48,0xcdceca,0,0,0,R)
  B(x+13.52,y+6.86,z,5.51,5.71,.34,ox,0,0,0,-.345)
  for(let i=0;i<5;i++)B(x-13+i*6.5,y+2.99,z,.942,.112,1.23,white,12)
  S('SORTIE   /   EXIT',x-15.44,y+2.55,z,2.57,.37,R,paper,0x147248)
  S('AUSGANG   /   EXIT',x+15.44,y+2.55,z,2.57,.37,-R,paper,0x147248)
 }
 // Lesbare Abflugtafel. Das rote R17 entspricht dem Zeichen des Lieferwagens.
 const a=m.nodes.Abflughalle
 for(const i of [-1,1]){
  const tafel=m.solids.find(b=>b.id==='Abflugtafel'&&Math.sign(b.z-a.z)===i)
  const {x:X,y:Y,z:Z,w,h,d}=tafel
  B(X,Y,Z,w,h,d,charcoal)
  const daten=i<0?['ABFLUG    /    DEPARTURES','23.20    GENÈVE       B 14','23.35    BASEL           C 05','R 17   /   FRACHT  NORD']:
   ['ANKUNFT    /    ARRIVALS','22.55     ROMA         BAND 2','23.05     WIEN           BAND 4','TRANSFER    /    B 14 – 20']
  for(const j of [-1,1])for(const [u,text] of daten.entries()){
   S(text,X,Y+1.02-u*.68,Z+j*.116,11.34,.61,j>0?0:P,u===3?white:gelb,u===3?(i<0?ox:0x156052):black)
  }
  for(const j of [-1,1])W(X+j*4.6,Y+h/2,Z,X+j*4.6,a.y+10,Z,.054,black)
 }
}
function autobahn(k,m,c,bewegt){
 const {box:B,cyl:C}=k
 m.mittelland.bild(k,m,bewegt,{baum,felsen})
 const halle=m.nodes.Servicehalle
 // Die letzten beiden Reihen leuchten bis über den Abzweig der Vorhut.
 for(const i of [-1,1])for(let j=0;j<9;j++){
  const x=4658+8.15*j,z=60+i*8.8
  B(x,4.23,z,.193,.464,.193,slate,6)
  B(x,4.491,z,.201,.153,.201,j===8?petrol:0xffcf86,12)
 }
 for(const x of [halle.x-11,halle.x+11])for(const i of [-1,1]){
  B(x+1.77*i,1.81,halle.z+8,.38,3.62,.48,0x35627b,6)
  B(x+1.77*i,2.51,halle.z+8,.43,.37,.496,gelb,11)
  B(x+1.56*i,2.99,halle.z+8,.052,.512,.271,0xffe6aa,12)
  k.flat(x+1.16*i,.047,halle.z+8,1.84,4.17,0xffcf87,13)
  for(let j=0;j<3;j++)k.flat(x+.82*i,.036,halle.z+3.36+j*2.88,.18,1.5+.53*j,0x515150,7)
 }
 // Am Grubenrost liegt Öl in den vertieften Fugen. Der Waschplatz
 // daneben hat einen durchgehenden, bündig befahrbaren Ablauf.
 const grube=m.nodes.Werkgrube
 for(let j=0;j<13;j++){
  const r=.089+.14*(1+Math.cos(j*2.61))
  C(grube.x+(j%2?1.91:-1.92)+.17*Math.sin(j),.031,grube.z-6.44+.42*j,r,.008,r*1.69,0x343b3b,6)
 }
 const z=m.nodes.Waschplatz
 k.sign('PFÖRTNER',2993.7,.861,-9.588,2.86,.39,0,white,blau)
 k.sign('NORDTOR   /   MEGGEN   →',2993.7,.42,-9.586,3.33,.28,0,white,gruen)
 B(2993.7,1.677,-9.645,.064,1.146,.096,steel,6)
 B(2993.7,1.847,-9.645,3.56,.071,.096,steel,6)
 k.flat(z.x,.035,z.z-3.62,10.3,.43,0x273539,7)
 for(let j=-16;j<=16;j++)k.flat(z.x+j*.31,.048,z.z-3.62,.093,.408,0x899695,6)
 for(const i of [-1,1])k.flat(z.x,.043,z.z-3.62+.22*i,10.3,.044,steel,6)
 for(let i=-2;i<=2;i++){
  const X=z.x+i*2
  B(X,3.65,z.z,.27,.41,9.62,0x59819f)
  for(const j of [-1,1])B(X,1.812,z.z+4.6*j,.283,3.621,.417,j>0?steel:blau)
 }
 const buerste=k.begin(z.x,0,z.z)
 for(let i=-1;i<=1;i++)for(let j=0;j<23;j++)C(z.x+i*2.43,1.88,z.z+(j-11)*.273,1.86,.231,1.86,j%3?blau:white,0,R)
 k.end();bewegt.push(s=>{buerste.position.y=.9+Math.sin(s.t*1.31)*.66;buerste.rotation.z=Math.sin(s.t*1.09)*.138})
}
export function vorland(k,m,c,bewegt){
 if(m.n===2)flughafen(k,m,c,bewegt)
 if(m.n===3)autobahn(k,m,c,bewegt)
 if(m.n===4)villaBild(k,m,bewegt)
}
