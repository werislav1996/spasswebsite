// Die Geometrie wird einmal in die bestehenden Instanzgruppen des Orts
// geschrieben. Ein Simulationsstand treibt beide Wagen und alle Signale an.
import {vorOrt} from './swiss-fahrzeugrahmen.js'
import {wagen,signale,gleis,techniker} from './swiss-adlerauge-zug.js'
import {treppen,kurse} from './swiss-adlerauge-talplan.js'
import {felsen} from './swiss-kulisse-fels.js'
const T=Math.PI*2,R=Math.PI/2,schwarz=0x161d25,stahl=0x485563,beton=0xb5aea3,
 mint=0x52ffc3,rot=0xff4025,gelb=0xffc144,hell=0xf7eac8,glas=0x79acb2
function kulisse(k){
 const {box:b,cyl:c,wire:w}=k
 b(0,-1.15,-132,610,1.9,230,0x465c53,23)
 b(0,-.21,-57,414,.36,74,0x365e68,20)
 for(let i=0;i<51;i++){
  const u=i*2.39
  b(5.4*Math.sin(u),.018,-24-i*.83,.41+.91*Math.sin(u)**2,.028,.12,0x76a6a4,20,0,u*.046)
 }
 // Der Bach verläuft zwischen gestaffelten Felsabbrüchen. Die zwei
 // Galerien schneiden in die gleiche Flanke wie die Passstrasse ein.
 for(let i=0;i<21;i++){
  const u=i*2.397,x=-240+i*24,h=45+Math.sin(u)*13+Math.cos(u*.25)*17
  felsen(k,x,3,-168-Math.cos(i)*8,67,h,57)
  felsen(k,x-9,0,-245-18*Math.sin(i),120,h*1.42+17,101,true)
 }
 for(const a of [-1,1])for(let i=0;i<8;i++)
  felsen(k,a*(183+8*Math.sin(i)),1,-177+i*24,68,55+i*3,74,i>2)
 for(let i=0;i<86;i++){
  const u=i*1.774,x=-143+i*3.35,h=5.9+1.8*Math.cos(u),z=-138+Math.sin(u)*5
  c(x,12,z,.43,5.2,.43,0x503d30)
  for(let j=0;j<3;j++)k.shaft(x,13+j*1.98,z,h*.71-j*.89,h*.82,h*.71-j*.89,j===0?0x233b39:j===1?0x31483e:0x3a5148,0)
 }
 b(0,4.96,-146,308,10.13,43,0x625a51,17)
 for(const a of [-1,1])for(let i=0;i<23;i++){
  const u=i*2.397,x=a*(29+5.3*i),h=4.8+Math.sin(u)*1.56
  felsen(k,x,-.54,-63+Math.sin(u)*2.6,13.2,h*1.23,16)
  felsen(k,x*.88,-.42,-55+5*Math.cos(u),4.7,2+Math.sin(u),5.1)
  if(i%3===0){
   const y=1.36+1.23*Math.sin(u)
   c(x,3,-62,.25,4.48,.25,0x56432a)
   for(let j=0;j<3;j++)k.shaft(x,5+j*1.22,-62,3.3-j*.72,4.15+y,3.3-j*.72,0x324a3f)
  }
 }
 for(const a of [-1,1])for(let j=0;j<7;j++){
  const x=a*(109+4.2*j),y=12+1.7*j
  felsen(k,x,0,-84+Math.sin(j*2)*7,37,y*1.59,44)
 }
 // Der Bahndamm läuft in den Berg hinein. Das Dach des Schutzportals und
 // der Streckenrand bleiben bis zum tatsächlichen Einfahrquerschnitt frei.
 felsen(k,88,.2,-73,31,25,23)
 felsen(k,94,.8,-76,40,31,19)
 felsen(k,80,-1,-61,18,15,17)
 for(let i=0;i<9;i++)felsen(k,6+Math.sin(i)*32,-2,-52+i*1.43,10+Math.cos(i)*2,3+Math.sin(i),8)
 for(let i=0;i<6;i++)felsen(k,-79-i*2,0,-68+i*2,17,10+i,17)
 // Die breite Stützmauer trägt nur die beiden Ufer und lässt die Bögen frei.
 for(const [x,z,y,breite,tiefe] of [[-52,-82,7.75,66,27],[55,-79,7.72,72,20],[4.5,-104,9.74,162,18],[-84.5,-102.6,7.62,16,22.8]]){
  b(x,y/2,z,breite,y,tiefe,0x817969,17)
  for(let i=-breite/2;i<=breite/2;i+=5.6)b(x+i,y*.41,z+tiefe/2,.38,y*.82,.56,0x998f7d,17)
 }
 // Steinbogenviadukt mit radial gesetzten Keilsteinen und Eisbrechern.
 for(let j=-1;j<=1;j++){
  const x=12.6*j
  for(let i=0;i<=16;i++){
   const a=i*Math.PI/16,X=x+5.8*Math.cos(a),Y=1.25+5.23*Math.sin(a)
   b(X,Y,-76,1.16,1.17,5, i%3?0x968976:0xb1a28b,17,0,0,a)
   if(Y<6.63)b(X,(Y+7.75)/2,-76,1.21,7.76-Y,4.54,0x796f61,2)
  }
  b(x,7.26,-76,12.6,.94,4.6,0x948575,2)
 }
 for(let i=-1.5;i<=1.5;i++){
  b(i*12.6,2.46,-76,2.25,4.9,5.66,0x887968,17)
  b(i*12.6,.73,-76,3.32,1.54,6.78,0x544c45,17)
 }
 b(-11,7.79,-72.25,20.1,.3,2,stahl,7)
 b(-11,7.32,-71.25,20.1,.31,.29,stahl,6)
 for(const x of [-18.5,-14,-9,-4]){
  b(x,7.12,-72.25,.23,.87,2,stahl)
  b(x,8.32,-71.25,.088,.73,.099,stahl)
 }
 w(-20.9,8.68,-71.25,-1.2,8.68,-71.25,.077,gelb)
 for(const [x,z,y,w] of [[-50,-68.3,7.71,51],[43,-68.5,7.58,45],[68,-63.8,7.82,19],[1.25,-94.78,9.75,155.5]]){
  b(x,y-.17,z,w,.36,.38,0x575651,6)
  b(x,y-1.22,z,w,.29,.45,0x393e3c,6)
  for(let i=-w*.48;i<w*.5;i+=5.2){
   b(x+i,y-2.07,z,.46,3.54,.49,0x89847d,6)
   b(x+i,y-1.15,z+.12,.187,3.13,.41,stahl,7)
  }
 }
 b(67,3.78,-68.12,21,7.55,8.81,0x777164,17)
 b(-5,5.14,-70.41,2.25,5.17,1.88,0x887f73,17)
 b(-12,4.52,-75,2.49,.21,10.39,stahl,7)
 for(const x of [36,44,52,57]){
  b(x,8.35,-73.26,.12,.77,.12,stahl)
  b(x,8.68,-73.26,.21,.15,.22,gelb)
 }
 for(const x of [-81,-42,-28,25,35]){
  b(x,8.62,-69,.17,1.56,.16,stahl)
  b(x,9.31,-69,.31,.19,.27,gelb,12)
 }
 for(let i=-20;i<=-2;i+=3.2)w(i,4.6,-73.83,i,7.64,-70.87,.22,stahl)
 for(let x=-86;x<84;x+=1.15)b(x,8.025,gleis,.21,.08,2.4,0x4f443d)
 for(const a of [-1,1]){
  b(-1,8.085,gleis+a*.77,170,.16,.107,0xa1a49d,7)
  b(-1,8.166,gleis+a*.77,170,.025,.12,0xe6d4af)
 }
 // Das Hallenvorfeld erhält eine durchgehende Asphaltdecke, damit zwischen
 // den Podesten keine offenen Kanten oder flimmernden Polygone entstehen.
 b(-59,8.017,-87.3,40,.07,14.7,0x676860,5)
 b(-16.5,10.028,-99.42,120,.067,17.78,0x737771,5)
 for(const x of [-95,-51,-33,29,64,87]){
  b(x,11.55,-125.4,.125,3.1,.133,stahl)
  b(x,13.04,-125.15,.22,.16,.63,hell,12)
  c(x,10.23,-125.4,.412,.52,.412,gelb)
 }
 for(const [id,route] of Object.entries(kurse)){
  if(id==='R2'||id==='heliAngriff')continue
  for(let i=1;i<route.length;i++){
   const [x,z,y]=route[i-1],[X,Z,Y]=route[i],d=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z)
   const u=(x+X)/2,v=(z+Z)/2,h=(y+Y)/2
   b(u,h+.026,v,6.58,.25,d+.22,0x494d50,5,-Math.atan2(Y-y,d),a)
   c(X,Y+.02,Z,6.51,.25,6.51,0x494d50,5)
   for(const p of [-1,1])w(x+2.96*p*Math.cos(a),y+.193,z-2.96*p*Math.sin(a),X+2.96*p*Math.cos(a),Y+.193,Z-2.96*p*Math.sin(a),.097,hell,'box')
  }
 }
 b(0,10.018,-119,196,.062,10.4,0x4c5254,5)
 for(let x=-95;x<=95;x+=6)b(x,10.064,-119,2.86,.04,.154,hell)
 for(const a of [-1,1]){
  for(const z of [-125.2,-112.89])b(a*100.47,13,z,.56,6.1,.53,gelb)
  for(let i=0;i<4;i++)b(a*(103+i*6.2),15.77,-119,1.64,.14,.73,hell,12)
 }
}
// Wartungskanten auf der Bergseite bleiben auch in der senkrechten
// Flugansicht geschlossen. Kein Aufbau ragt in den Weg der Dachposten.
function dachseiten(k){
 const {box:b,wire:w,sign}=k
 for(const [x,y,z,breite,tiefe] of [[-62,20.39,-99.9,18.8,8.1],[63,18.96,-100,7.6,8.5],
   [69,11.705,-67.84,10.7,6.4],[75,14.63,-76,32,7.1]]){
  for(const s of [-1,1])b(x,y+.071,z+s*(tiefe/2-.095),breite,.142,.19,stahl,6)
  for(let i=1;i<breite/2.3;i++)b(x-breite/2+i*2.3,y+.035,z,.069,.07,tiefe-.38,0x8b9690,6)
  b(x,y+.092,z,2.54,.184,1.42,stahl,6)
  b(x,y+.21,z,2.05,.055,1.07,glas,8)
 }
 for(const x of [-6.6,-1.2,4.2,9.6,15,19.7]){
  b(x,15.51,-115.08,.28,10.76,.31,stahl,6)
  b(x,20.96,-115.11,.46,.37,.44,0x8f8c7b,6)
 }
 b(6.5,20.73,-115.18,29.29,.21,.39,stahl,6)
 for(const x of [-6.6,19.7])w(x,20.69,-115.44,x,10.03,-115.44,.186,stahl)
 // Rampenköpfe und Flügelwände führen die Werksstrasse in die Galerien.
 for(const s of [-1,1]){
  const x=100.49*s
  for(const z of [-112,-126]){
   b(x,12.9,z,1.16,5.85,1.69,0x797566,17)
   for(let i=0;i<6;i++)b(x-.59*s,10.53+i*.894,z,.04,.425,1.61,i%2?gelb:schwarz,11)
  }
  b(x,17.49,-119,1.19,3.22,15.85,0x858378,17)
  sign(s<0?'WERK   WEST':'WERK   OST',x-.61*s,17.34,-119,7.93,1.17,-s*R,hell,stahl)
  for(let j=0;j<6;j++)b(x+s*(2.2+j*6.2),19.16,-119,.22,.12,14.8,0x827e70,6)
 }
 // Wasserlinie und steinerne Auslässe an den Widerlagern.
 for(const x of [-52,-31,30,44]){
  const z=x<0?-68.5:-69
  b(x,2.03,z,3.18,4.06,.86,0x948879,17)
  b(x,1.47,z+.45,2.31,2.94,.09,schwarz,7)
  for(let i=-3;i<=3;i++)b(x+i*.31,1.47,z+.53,.069,2.94,.081,stahl,6)
  for(let j=0;j<4;j++)b(x+Math.sin(j)*.32,.026,z+1.21+j*.74,1.23+.21*j,.04,.127,0x82a5a3,20,0,j*.19)
 }
}
function bauten(k){
 const {box:b,cyl:c,wire:w,sign}=k
 for(const [[x,z,y],[X,Z,Y],weite] of treppen){
  const n=Math.ceil(Math.abs(Y-y)/.17),dx=(X-x)/n,dz=(Z-z)/n,dy=(Y-y)/n
  for(let i=0;i<n;i++){
   b(x+dx*(i+.5),y+dy*(i+.5)-.098,z+dz*(i+.5),dx?Math.abs(dx)+.014:weite,.196,dz?Math.abs(dz)+.014:weite,beton,7)
  }
  for(const a of [-1,1]){
   const u=dz?a*weite*.5:0,v=dx?a*weite*.5:0
   for(const h of [-.23,1.07])w(x+u,y+h,z+v,X+u,Y+h,Z+v,h<0?.29:.089,h<0?stahl:gelb,'box')
   for(let i=0;i<=n;i+=7)b(x+u+i*dx,y+dy*i+.47,z+v+i*dz,.074,1.12,.074,stahl)
  }
 }
 for(let i=0;i<21;i++)b(-65+i*1.4,12.52,-81.78,.09,.21,6.22,0x94692f,6)
 b(-51,12.35,-78.69,29.4,.59,.25,gelb,6)
 sign('SONNRAIN',-53,11.82,-78.5,6.87,1.16,0,hell,schwarz)
 for(let i=0;i<4;i++)b(-61.7+i*5.95,12.026,-80.61,2.84,.16,.33,hell,12)
 for(let x=-73;x<=-30;x+=1.66)b(x,8.46,-74.32,1.5,.04,.147,gelb)
 b(-52,8.198,-72.18,44,.414,4.55,0xb9ab91,5)
 b(-76,8.198,-72.18,4,.412,4.55,0xa19682,5)
 for(const x of [-69,-46]){
  b(x,9.58,-68.96,.1,3.1,.1,stahl)
  b(x,10.72,-68.96,1.94,1.11,.14,schwarz)
  for(let i=-2;i<=2;i++)b(x,10.72+i*.16,-68.873,1.52,.04,.042,i===2?gelb:hell,12)
 }
 c(-39,11.43,-78.61,1.52,.22,1.52,stahl,6,R)
 c(-39,11.43,-78.47,1.34,.07,1.34,hell,12,R)
 w(-39,11.43,-78.417,-38.48,11.43,-78.417,.052,schwarz)
 w(-39,11.43,-78.417,-39.39,11.24,-78.417,.084,schwarz)
 sign('WERK · 03',-58.8,14.42,-96.13,5.26,1.01,0,hell,stahl)
 // Funktionsglas der Schiebefenster und gebürstete Falze.
 for(let i=0;i<7;i++)b(-53.47-i*2.69,12.91,-96.19,.22,5.62,.24,stahl,6)
 for(let i=0;i<6;i++){
  const x=-4.74+4.48*i
  b(x,15.51,-97.932,3.89,5.23,.11,stahl,6)
  for(let j=0;j<3;j++)for(let z=0;z<2;z++)b(x+.914*(2*z-1),14+j*1.49,-97.834,1.69,1.34,.12,j===1&&i===1?0xe1c580:0x5d858c,j===1&&i===1?12:8)
 }
 for(let i=0;i<8;i++)b(16,21.25+i*.232,-109.97,4.56,.161,.193,schwarz,6,-.34)
 for(let i=0;i<3;i++)c(6.96+i*1.96,24.31,-109,1.38,.69,1.38,stahl,6)
 sign('MASCHINENBAU',6.4,19.43,-97.9,13.51,1.56,0,hell,0x8b3e2d)
 // Getrennte Wartungstreppe und beleuchtete Plattform für H1.
 b(55,17.93,-101,11.86,.18,3.44,stahl,7,0,0,.445)
 for(const x of [50,55,59])b(x,12.86+(x-50)*.21,-102.48,.17,5.82+(x-50)*.42,.17,stahl)
 c(48,10.12,-114,15.8,.12,15.8,0x565d5a,4)
 for(let i=0;i<32;i++){
  const a=T*i/32
  b(48+6.64*Math.sin(a),10.192,-114+6.64*Math.cos(a),1.17,.042,.26,hell,0,0,a)
  if(i%4===0)c(48+7.5*Math.sin(a),10.34,-114+7.5*Math.cos(a),.29,.48,.29,mint,12)
 }
 for(const a of [-1,1])b(48+a*1.62,10.2,-114,.58,.05,5.68,gelb)
 b(48,10.204,-114,3.29,.05,.61,gelb)
 for(let j=0;j<6;j++)b(59.05+j*1.39,11.02,-72.32,.55,5.64,.32,0xaea389,17)
 for(const z of [-79.53,-72.56]){
  for(let i=0;i<10;i++)b(58.82,8.28+i*.57,z,1.65,.556,.96,i%2?hell:0xc33627,6,0,0,.22)
 }
 for(let i=0;i<7;i++)b(59.08+i*1.59,14.53,-72.11,.847,1.05,.14,i%2?hell:rot,6,0,0,-.3)
 sign('OST · 8',61.89,12.17,-72.088,4.9,.99,0,hell,schwarz)
 sign('B',69,10.08,-64.84,.73,.87,0,hell,stahl)
 for(const x of [66.45,71.37])b(x,10.08,-64.862,2.59,1.45,.072,0x528285,8)
 for(const {x,z} of signale){
  b(x,8.29,z,1.31,.33,.72,0x2b393f,7)
  b(x,9.02,z+.33,.95,.57,.108,gelb,6)
  for(const h of [-.36,.36])c(x,11.26+h,z+.293,.57,.072,.57,0x39423c,0,R)
 }
}

export function talBild(k,m,c,bewegt){
 for(const b of m.solids)if(b.tal&&!b.fenster)k.box(b.x,b.y,b.z,b.w,b.h,b.d,b.farbe,b.stil)
 kulisse(k);bauten(k);dachseiten(k)
 rollmaterial(k,bewegt)
 // Die schadhaft zurückkehrenden Motoren hinterlassen einen kurzen,
 // leichten Abgasfaden. Derselbe Satz Partikel dient auch den Wracks.
 for(const id of Object.keys(kurse)){
  const wolken=[]
  for(let i=0;i<3;i++){
   const rauch=k.begin()
   k.quad(0,0,0,2.4,2.4,1,schwarz,13)
   k.quad(0,0,0,2.4,2.4,1,schwarz,13,-1.12)
   k.end();wolken.push(rauch)
  }
  bewegt.push((s,optionen)=>{
   const v=s.sw.konvoi.find(v=>v.id==='swiss13/'+id)
   for(let i=0;i<wolken.length;i++){
    const r=wolken[i]
    r.visible=vorOrt(v)&&(v.defekt||v.treffer>0)&&i<(optionen?.low?1:3)
    if(!r.visible)continue
    const t=(s.t*.63+i/3)%1
    const f=1+v.speed*.14
    r.position.set(v.x-t*f*Math.sin(v.yaw),v.y+2.21+t*2.9,v.z+t*f*Math.cos(v.yaw))
    r.scale.setScalar((.55+t)*Math.sin(t*Math.PI))
   }
  })
 }
}
function rollmaterial(k,bewegt){
 const {box:b,cyl:c,wire:w,end,begin}=k
 // Signale und Tore folgen der gleichen Öffnung wie die Kollisionskörper.
 const tor=begin(59,10.45,-76)
 b(59,10.45,-76,.32,4.9,4.82,stahl,6)
 for(let i=-2;i<=2;i++)b(58.81,10.45,-76+.93*i,.14,4.85,.135,schwarz,7)
 b(58.75,8.23,-76,.12,.42,4.86,gelb,7);end()
 const galerie=begin(-68,17.6,-96.25)
 b(-68,17.6,-96.25,2.34,3.2,.18,stahl,6)
 b(-68,18.14,-96.145,1.95,.9,.032,glas,8);end()
 const pforte=begin(64,9.6,-68)
 b(64,9.6,-68,.18,3.2,2.14,stahl,6)
 b(63.907,9.63,-68,.034,.156,1.7,gelb);end()
 const lampen=signale.map(({x,z})=>[-1,1].map(a=>{
  const gruppe=begin(x,11.26+a*.36,z+.365)
  c(x,11.26+a*.36,z+.365,.52,.106,.52,a>0?rot:mint,12,R)
  k.quad(x,11.26+a*.36,z+.43,2.05,2.05,1,a>0?rot:mint,13);end()
  return gruppe
 }))
 bewegt.push(s=>{
  const q=s.sw.adlerauge.zug
  tor.position.y=10.45+q.tor*4.9
  galerie.position.x=-68-2.34*q.galerie;pforte.position.z=-68+2.14*q.pforte
  for(let i=0;i<3;i++){
   const gruen=i<q.phase||i===q.phase&&!q.alarm&&(i===0?q.tuer===0:i===1||q.tor===1)
   lampen[i][0].visible=gruen
   lampen[i][1].visible=!gruen
  }
 })
 for(let i=0;i<2;i++){
  const root=begin()
  root.name='Werksbahn · '+(i+1)
  b(0,.532,0,10.59,.38,2.58,schwarz,7)
  b(0,2.983,0,10.52,.276,2.65,0xdcc6a1,6)
  b(0,3.178,0,5.4,.159,1.52,stahl,7)
  for(let j=0;j<6;j++)b(-2.2+j*.893,3.27,0,.07,.058,1.46,schwarz)
  for(const a of [-1,1]){
   b(a*5.18,1.75,0,.22,2.26,2.53,0xb63c26,6)
   b(a*5.207,2.12,0,.21,1.02,2.06,0x203738,7)
   for(const z of [-.82,.82]){
    c(a*5.383,1.23,z,.297,.122,.297,i&&a<0?rot:hell,12,0,0,R)
    if(i&&a<0)k.quad(-5.43,1.23,z,1.54,1.54,1,rot,13,0,-R)
   }
   for(const p of [-1,1]){
    b(a*3.025,1.136,p*1.236,4.451,1.012,.166,0xc93f26,6)
    b(a*3.025,1.503,p*1.319,4.45,.185,.026,hell)
    b(a*3.025,2.7,p*1.236,4.451,.392,.166,0xa63023)
    b(a*3.025,2.039,p*1.236,4.45,1.07,.081,glas,8)
    for(let j=0;j<4;j++)b(a*(.842+j*1.418),2.053,p*1.26,.125,1.07,.151,schwarz)
   }
   b(a*3.025,2.79,-.1,3.421,.07,.696,0xffe0a1,12)
  }
  b(0,1.41,-1.206,1.76,1.75,.183,0xd7c8a7,6)
  for(const x of [-3.15,-1.83,1.83,3.15]){
   b(x,.93,.37,.78,.41,.62,schwarz)
   b(x,1.32,.041,.78,.94,.15,stahl,6)
  }
  if(i){
   b(5.71,.552,0,.92,.251,.22,schwarz)
   b(5.71,1.66,-.34,.89,1.96,1.42,0x343b3b,6)
   // Zweites Schlusslichtpaar an den beiden hinteren Ecksäulen.
   // Auch schräg über die Brüstung bleibt es vor der Wagenhaut.
   for(const z of [1.36,-1.36]){
    c(-4.96,1.23,z,.386,.135,.386,0xff2118,12,R)
    k.quad(-4.96,1.23,z*1.065,1.54,1.54,1,rot,13,0,z<0?Math.PI:0)
   }
  }
  end()
  const tueren=[-1,1].map(a=>{
   const fluegel=begin();root.add(fluegel)
   b(0,1.69,1.27,.865,2.36,.153,gelb,6)
   b(0,2.076,1.354,.67,.865,.032,0x264449)
   b(-a*.33,1.384,1.359,.07,.41,.038,schwarz);end()
   return fluegel
  })
  const schaden=[-1,1].map(seite=>{
   const stelle=begin();root.add(stelle)
   const x=seite*3.61
   k.ell(x,3.134,.64,1.47,.053,.79,0x403b35,7)
   for(const a of [-1,1])b(x+a*.26,2.735,1.325,.43,.26,.033,0x352c26,7,0,0,a*.23)
   end();return stelle
  })
  const achsen=[]
  for(const x of [-4.27,-3.11,3.11,4.27]){
   const achse=begin();root.add(achse)
   achse.position.set(x,.426,0)
   c(0,0,0,.19,1.97,.19,schwarz,7,R)
   for(const z of [-.77,.77]){
    c(0,0,z,.555,.235,.555,schwarz,7,R)
    b(0,0,z*1.17,.394,.061,.046,beton)
   }
   end();achsen.push(achse)
  }
  bewegt.push(s=>{
   const q=s.sw.adlerauge.zug,lage=wagen(q,i)
   root.position.set(lage.x,8,gleis);root.visible=!q.gesichert
   for(const [j,d] of tueren.entries())d.position.x=(j?1:-1)*(.43+.78*q.tuer)
   for(const a of achsen)a.rotation.z=-q.fahrt/.277
   for(let j=0;j<schaden.length;j++)schaden[j].visible=q.schutz[i]<=j
  })
 }
 for(let i=0;i<8;i++){
  const person=begin(),farbe=[0xe7ab2d,0x227ba1,0xe96627,0x35628e][i%4]
  person.name='Techniker '+(i+1)
  end()
  const rumpf=begin();person.add(rumpf);rumpf.position.y=.79
  b(0,.30,0,.436,.68,.287,farbe,6)
  for(const z of [-.152,.152])b(0,.42,z,.431,.084,.032,hell)
  k.ell(0,.78,0,.287,.331,.289,0xc38868)
  c(0,.927,0,.372,.128,.357,i%3?gelb:hell)
  b(0,.89,-.111,.389,.05,.242,0xd7ac55)
  end()
  const glieder=[-1,1].map(a=>{
   const bein=begin();person.add(bein);bein.position.set(a*.12,.79,0)
   b(0,-.185,0,.17,.39,.16,stahl);end()
   const knie=begin();bein.add(knie);knie.position.y=-.37
   b(0,-.166,0,.162,.376,.153,stahl)
   b(0,-.336,-.047,.189,.145,.253,schwarz);end()
   const arm=begin();rumpf.add(arm);arm.position.set(a*.276,.586,0)
   b(0,-.273,0,.132,.574,.159,farbe)
   b(0,-.61,0,.115,.142,.15,0xb47d53);end()
   return {arm,bein,knie}
  })
  bewegt.push(s=>{
   const q=s.sw.adlerauge.zug,p=techniker(q,i),sitzt=p.sitz||0
   const fahrgast=q.personen[i]
   person.visible=fahrgast.status!=='tot'&&fahrgast.status!=='gerettet'
   if(!person.visible)return
   const ducken=Math.min(1,fahrgast.deckung*4,(1.85-fahrgast.deckung)*4.5)
   rumpf.rotation.x=-.42*ducken
   person.position.set(p.x,p.y-.24*sitzt-.29*ducken,p.z);person.rotation.y=-p.winkel
   for(const [j,{arm,bein,knie}] of glieder.entries()){
    const winkel=Math.sin(q.zeit*6.91+i)*(j?1:-1)*(q.passagiere[i]>0&&!ducken?1-sitzt:0)
    bein.rotation.x=.53*winkel+1.41*sitzt+.94*ducken
    knie.rotation.x=-1.28*sitzt-1.66*ducken
    arm.rotation.x=-.38*winkel+.49*sitzt+1.64*ducken
   }
  })
 }
}
