// Markante Aussenansichten. Die Flugzeugkabine und die Rettungsgasse
// benutzen genau die freien Mittelachsen der Fahr- und Fusswege.
import {felsen} from './swiss-kulisse-fels.js'
export {felsen}
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gelb=0xfcc344,blau=0x235883,gruen=0x315b42
export function baum(k,x,y,z,size=1,snow=false){
 k.cyl(x,y+2.3*size,z,.48*size,4.63*size,.48*size,0x664533)
 for(let j=0;j<3;j++){
  const w=(3.83-.76*j)*size
  k.shaft(x,y+(3.17+j*1.41)*size,z,w,4.13*size,w,[0x254a37,0x30573b,0x396444][j])
  if(snow)k.shaft(x,y+(3.72+j*1.41)*size,z,w*.77,3.21*size,w*.77,0xf8faf9)
 }
}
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
    B(u,y+2.418,z+1.976*j,1.68,.48,.931,0xadb7bd)
    B(u,y+2.394,z+1.491*j,1.67,.32,.081,0xe4e1d5)
    B(u,y+2.361,z+1.438*j,.356,.047,.024,slate)
   }
   B(x+1.1,y+3.89,z+12.17*j,6.77,.437,23.1,0xadb5ba)
   B(x+1.23,y+4.45,z+23.55*j,2.34,1.1,.21,ox)
   C(x-.756,y+2.14,z+10.25*j,2.91,5.62,2.91,0xbdb9af,6,0,0,R)
   C(x-3.613,y+2.14,z+10.25*j,2.37,.198,2.37,black,0,0,0,R)
   C(x-3.727,y+2.14,z+10.25*j,.622,.51,.622,steel,0,0,0,R)
  }
  C(x,y+3.938,z,1.78,L,5.48,0xcdceca,0,0,0,R)
  B(x+13.52,y+6.86,z,5.51,5.71,.34,ox,0,0,0,-.345)
  for(const j of [-1,1])S('R17',x+14.1,y+7.7,z+j*.181,3.3,1.21,j===1?0:P,paper,ox)
  for(let i=0;i<12;i++)for(const j of [-1,1]){
   const X=x-13+i*2.32,Z=z+1.96*j
   B(X,y+.28,Z,.69,.45,.736,slate)
   B(X,y+.567,Z,.706,.15,.813,0x33516a,14)
   B(X+.361,y+.971,Z,.154,1.31,.828,0x34536c,14,0,0,-.126)
   B(X+.416,y+1.464,Z,.191,.244,.784,light,14)
  }
  for(let i=0;i<5;i++)B(x-13+i*6.5,y+2.99,z,.942,.112,1.23,white,12)
  for(const j of [-1,1])B(x,y+.021,z+j*1.155,32.5,.021,.094,0xf9ba47,12)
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
 const {box:B,sign:S,cyl:C}=k
 // Lange Kurven werden in kurzen Lichtabschnitten bedient, ohne den Asphalt zu unterbrechen.
 for(const e of m.ways){
  if(!['road','tunnel'].includes(e.kind))continue
  const {a,b,w}=e,dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,L=Math.hypot(dx,dz)
  if(L<.5)continue
  const Y=Math.atan2(dx,dz),A=-Math.atan2(dy,L),D=Math.hypot(dy,L)
  const pos=(s,f,up=0)=>[a.x+dx*f+s*dz/L,a.y+dy*f+up,a.z+dz*f-s*dx/L]
  const ortschaft=/Dorfplatz|Milchhof/.test(a.name+b.name)
  const anschluss=/Zubringer|Uferstrasse|Ausfahrt Süd|Feldkurve/
  // Gehweg und Randstein liegen auf dem vorhandenen, befahrbaren Belag.
  // Die beiden Abzweige brauchen auf der Innenseite eine offene Trompete.
  if(ortschaft)for(const seite of [-1,1]){
   B(...pos(seite*(w*.5-1.12),.5,.065),2.13,.129,D-.19,0x9c9382,5,A,Y)
   B(...pos(seite*(w*.5-2.12),.5,.106),.184,.123,D-.19,0xb8b4a1,5,A,Y)
   for(let j=1.3;j<L-1.4;j+=6.45)B(...pos(seite*(w*.5-1.12),j/L,.135),2.05,.012,.061,slate,6,A,Y)
  }
  if(a.name==='Dorfplatz'||a.name==='Feldkurve'||/Mosterei|Obstgarten|Obstreihe/.test(a.name)){
   for(const i of [-1,1]){
    const verschiebung=/Mosterei|Obstgarten|Obstreihe/.test(a.name)?0:-4.16
    for(let j=0;j<L;j+=22.8){
     const l=Math.min(22.8,L-j)
     B(...pos(-verschiebung+i*.741,(j+l/2)/L,.038),.148,.012,l,0x343532,4,A,Y)
    }
   }
  }
  if(e.kind==='tunnel'){
   for(let j=1;j<L;j+=21)for(const i of [-1,1])B(...pos(i*(w/2-.46),j/L,.83),.076,.073,1.64,petrol,12,A,Y)
   continue
  }
  const bruecke=/Viadukt/.test(a.name+b.name)
  for(const i of [-1,1]){
   if(!bruecke)B(...pos(i*(w*.5-1),.5,-7.72),2.1,15.31,D,slate,17,A,Y)
   if(L<66)continue
   const nothalt=a.name==='Parkrampe'&&i===-1
   // Die Rückhaltesysteme enden vor Einmündungen und dem Tankstellenplatz.
   const von=a.name==='Halten'?15:anschluss.test(a.name)?36:0,bis=L-(b.name==='Halten'?17:anschluss.test(b.name)?36:0)
   const stuecke=ortschaft?[]:nothalt?[[von,49],[99,bis]]:[[von,bis]]
   for(const [l,r] of stuecke){
    B(...pos(i*(w*.5-.07),(l+r)/(2*L),.58),.186,.27,(r-l)*D/L,steel,6,A,Y)
    for(let j=l+.35;j<r;j+=15)B(...pos(i*w/2,j/L,.346),.156,.732,.14,slate)
   }
   for(let j=27;j<L-24;j+=58){
    const u=j/L
    if(bruecke&&i===1)B(...pos(0,u,-7.35),6.5,14.6,2.52,0x87837b,17,0,Y)
    if(i===1){
     const [x,y,z]=pos(w*.5+.31,u)
     C(x,y+4.03,z,.172,8.15,.172,charcoal)
     B(...pos(w*.5-1.7,u,8.025),4.64,.184,.23,slate,0,0,Y)
     B(...pos(w*.5-3.54,u,7.903),1.16,.177,.463,0xffd792,12,0,Y)
    }
    if(bruecke||e.kind==='tunnel')continue
    const [x,y,z]=pos(i*(w*.5+9+12*k.random()),u)
    if(x>2670&&x<3055)continue
    if(i===-1&&/Dorfplatz|Landstrasse|Milchhof/.test(a.name+b.name)){
      // In der Gabel zwischen A4 und Obstgarten reicht der Abstand erst ab dem zweiten Mast.
      if(a.name!=='Ausfahrt Süd'||j>64)huette(k,x,y-1.5,z)
     }
    else{
     for(let j=0;j<3;j++)baum(k,x+(j-1)*4.7,y-1.68,z+(j-1)*1.97,1.23+k.random()*.68)
     const [X,H,Z]=pos(i*(w*.5+39),u)
     felsen(k,X,-4,Z,44,10+k.random()*15,54)
    }
   }
  }
 }
 const halle=m.nodes.Servicehalle
 for(const i of [-1,1])for(let j=-4;j<=4;j++){
  const x=3820+j*7.65,z=84-Math.abs(j)*(j<0?2:1.23)+i*10
  baum(k,x,5.67,z,.71)
  B(x,6.24,z-i*3.28,.112,.92,.14,slate,6)
  B(x,6.643,z-i*3.28,.138,.181,.163,0xffcd75,12)
 }
 // Die letzten beiden Reihen leuchten bis über den Abzweig der Vorhut.
 for(const i of [-1,1])for(let j=0;j<9;j++){
  const x=4658+8.15*j,z=60+i*8.8
  B(x,4.23,z,.193,.464,.193,slate,6)
  B(x,4.491,z,.201,.153,.201,j===8?petrol:0xffcf86,12)
 }
 for(const x of [halle.x-11,halle.x+11])for(const i of [-1,1]){
  B(x+1.77*i,1.81,halle.z+8,.38,3.62,.48,0x35627b,6)
  B(x+1.77*i,2.51,halle.z+8,.43,.37,.496,gelb,11)
 }
 const z=m.nodes.Waschplatz
 for(let i=-2;i<=2;i++){
  const X=z.x+i*2
  B(X,3.65,z.z,.27,.41,9.62,0x59819f)
  for(const j of [-1,1])B(X,1.812,z.z+4.6*j,.283,3.621,.417,j>0?steel:blau)
 }
 const buerste=k.begin(z.x,0,z.z)
 for(let i=-1;i<=1;i++)for(let j=0;j<23;j++)C(z.x+i*2.43,1.88,z.z+(j-11)*.273,1.86,.231,1.86,j%3?blau:white,0,R)
 k.end();bewegt.push(s=>{buerste.position.y=.9+Math.sin(s.t*1.31)*.66;buerste.rotation.z=Math.sin(s.t*1.09)*.138})
 // Beschriftung an der Portalbrücke vor dem Viadukt und am Waldrand.
 for(const [name,label] of [['Vorsortierung','LUZERN   /   A 14'],['Viadukt','OBEN    ↑    TUNNEL'],['Uferkehre','UFERSTRASSE'],['Leuchttafel','RASTSTÄTTE    150 m'],['Ausfahrt Süd','MEGGEN   →'],['Waldrand','PRIVATWEG   /   17']]){
  const a=m.nodes[name]
  B(a.x,a.y+6.48,a.z,.158,1.91,9.3,0x184934)
  for(const j of [-1,1])B(a.x,a.y+3.12,a.z+j*6.89,.17,6.3,.17,steel)
  B(a.x,a.y+5.66,a.z,.235,.216,14,steel)
  S(label,a.x-.146,a.y+6.61,a.z,8.66,1.31,-R,white,0x156345)
 }
}
function meggen(k,m,c){
 const {box:B,cyl:C,wire:W}=k
 B(0,-.397,167,372,.35,192,0x244655,20)
 B(0,-.452,216,492,.35,248,0x244655,20)
 // Westliche Gartenmauer mit Pförtnerlicht und Gefälle zur Doppelgarage.
 // Auf der Ostseite fällt die Zufahrt zur Garage ab. Die obere Terrasse endet vor der Rampe.
 B(-18.5,1.68,-46.5,99,4.36,25.81,0x47603b,23)
 B(-40.77,1.64,-14.19,32,4.39,40.29,0x52623f,23)
 B(-44.1,1.62,22,26.56,4.28,31.46,0x415338,23)
 B(-23.48,1.582,40.01,52.77,4.428,12.81,0x43553e,23)
 for(const side of [-1,1]){
  const dx=35,dz=9,L=Math.hypot(dx,dz),angle=Math.atan2(dx,dz)
  const point=(dist,off=3.29)=>[-56+dist*dx/L+side*off*dz/L,-41+dist*dz/L-side*off*dx/L]
  const [x,z]=point(19.25,3.39)
  B(x,4.133,z,.52,.637,25.6,0x997e66,2,0,angle)
  B(x,4.478,z,.576,.108,25.85,0xb5ac93,5,0,angle)
  for(let j=0;j<5;j++){
   const [X,Z]=point(7.4+j*5.96,3.44)
   B(X,4.33,Z,.752,1.18,.752,0x94785d,2,0,angle)
   B(X,4.973,Z,.87,.113,.87,0xaca791,5,0,angle)
   C(X,5.368,Z,.179,.73,.179,charcoal)
   C(X,5.836,Z,.512,.664,.512,0xffdda8,12)
   C(X,6.184,Z,.651,.133,.651,charcoal)
   k.flat(X,4.017,Z,4.8,4.8,0xf0ad63,13)
   for(let a=0;a<3;a++)k.ell(X-1.13+a*.81,4.76,Z-side*(1.1+.21*a),2.08,1.81,2.1,a%2?0x325735:0x395531)
  }
 }
 for(let j=0;j<15;j++){
  const Z=-30+j*2.47,Y=4-(Z+32)*4/42.5
  B(-24.19,Y-.96,Z,.33,2.81,2.55,0x876c57,2,.094)
  B(-24.19,Y+.478,Z,.49,.136,2.55,0x9d8e7e,5,.094)
  B(-17.71,Y-.63,Z,.62,2.17,2.57,0x79644e,2,.094)
  if(j%4===1)B(-17.98,Y+.29,Z,.22,.131,.471,0xffc265,12)
 }
 for(let i=0;i<7;i++){
  baum(k,-12+i*5.55,3.64,-48-.6*Math.sin(i),.99+.66*k.random())
  if(i<5)baum(k,-13+i*6.4,-.56,-20,.84+k.random()*.57)
 }
 for(let j=0;j<12;j++)B(-17.3+j*3.16,4.54,-57.62,3.32,1.7,1.34,0x30492d,17)
 for(const x of [-13,-2])for(const z of [-26.5,-35.5])B(x,4.276,z,.491,8.8,.491,0x60472c,19)
 B(-7.5,8.59,-31,12.29,.321,9.92,0x49392e)
 dach(k,-7.5,8.71,-31,12.77,10.36)
 B(-7.5,4.032,-31,12.29,.249,9.92,0x986a4f,19)
 B(-7.5,8.31,-31,1.31,.39,1.31,0xffc574,12)
 const p=m.nodes.Poolrand
 B(p.x,p.y-1,p.z-10,12.77,1.8,7.94,0x3c7d88,20)
 for(const i of [-1,1]){
  B(p.x+6.388*i,p.y-1,p.z-10,.16,2,8.03,light)
  B(p.x,p.y-1,p.z-10+i*3.966,12.91,2,.17,light)
 }
 for(let i=0;i<53;i++){
  const X=-115+i*4.19
  baum(k,X,2.83,-69-3.4*Math.sin(i),1.1+k.random()*.8)
  if(i<38)baum(k,78+k.random()*11,-1,-58+i*3.85,1.26+k.random())
  if(i<31)baum(k,-69+k.random()*6,2.94,-53+i*3.264,1+k.random()*1.4)
 }
 for(let i=0;i<11;i++)huette(k,-80+i*19,-.4,181+9*Math.cos(i))
 // Doppelte Antritte liegen in getrennten, an der Fassade verglasten Kernen.
 for(const [x,h,w] of [[3,11.84,5.14],[21.5,15.81,4.83]]){
  for(const s of [-1,1])B(x+s*w/2,h*.5,-5.36,.12,h,10.72,0x637e93,8)
  B(x,h*.5,-10.78,w,h,.12,0x7396ad,8);B(x,h,-5.41,w+.46,.155,11.21,0x74584a)
  for(const i of [-1,1])for(const j of [0,-3,-6,-9,-10.82])B(x+i*w/2,h*.5,j,.124,h,.11,0x453b37)
  for(let j=0;j<h;j+=2.06)B(x,j,-10.85,w,.097,.139,0x6e5643)
 }
 dach(k,12,16,8,25.71,16.37)
 B(15.62,17.8,6.45,1.14,4.63,1.1,0x84513e,2)
 for(const i of [-1,1]){
  B(-11+i*5,-.34,86,.24,1.95,22,0x825638,19)
  for(let j=0;j<6;j++)C(-11+i*4.86,.13,76.5+j*3.7,.21,2.12,.21,0x624934)
 }
 for(let i=0;i<17;i++)B(-13+i*2.4,4.255,-64,2.51,1.76,1.36,0x254f37,17)
 for(let i=0;i<10;i++)C(-56+i*1.77,5.71,38,.143,3.42,.143,0x634d32)
 for(let i=-4;i<5;i++)B(-48,7.46,40+i*1.57,17.22,.186,.312,0x8b5934)
 for(let i=0;i<13;i++)W(-56+i*1.36,7.37,33,-56+i*1.36,7.37,47,.144,0x58432d)
}
export function vorland(k,m,c,bewegt){
 if(m.n===2)flughafen(k,m,c,bewegt)
 if(m.n===3)autobahn(k,m,c,bewegt)
 if(m.n===4)meggen(k,m,c)
}
