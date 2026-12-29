// Das Bodengerät sitzt bis zum Absetzen auf der Bedienkonsole. Am
// Ladegewehr behalten Wandler, Sichtfenster und Zellenschacht ihre Achse
// unabhängig von der gewählten Aussenhaut.
import {PI,K,coal,iron,steel,nickel,wood,leather,brass,box,bevel,barrel,cyl,rod,ring,screw,streak,legend} from './arms-mesh.js'
import {teil} from './arms-serie.js'

const blech=0x344853,carbon=0x1b2b36,rost=0xb46938,sand=0xb99969,signal=0xf8aa31,led=0x72f3e9
const seiten=[-1,1]
const reihe=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function schiene(q,y,z,n){
 bevel(q,coal,0,y,z,32,9,13*n+6,3)
 for(let i=0;i<n;i++)box(q,iron,0,y+5,z+13*(i-(n-1)*.5),35,5,7)
}
export function schale138(p,a,k){
 const klassik=k==='klassik112',frei=k==='frei112',modern=k==='modern112'||k.startsWith('kit')
 const c=klassik?wood:modern?blech:frei?0xd3cbb8:carbon
 const farbe=klassik?brass:frei?signal:modern?steel:led
 if(a.id==='murmeltier'){
  // Getrennte Handballenauflagen, kleine Ladewanne mit Schieberiegeln.
  bevel(p,c,-51,1,-36,199,69,116,12)
  bevel(p,coal,-116,-41,-7,43,113,51,9)
  bevel(p,c,0,-3,-174,107,46,253,10)
  for(const s of seiten){
   bevel(p,c,48*s,19,-208,19,23,189,6)
   box(p,farbe,57*s,14,-193,5,7,150)
   for(let i=0;i<8;i++)box(p,iron,53*s,-3,-136-14*i,5,17,6,.22)
  }
  for(const x of [-118,0]){
   bevel(p,coal,x,1,20,57,51,11,5)
   for(let i=-1;i<2;i++)box(p,farbe,x+10*i,-15,26,6,3,2)
  }
  for(const s of seiten){
   rod(p,c,[38*s,12,-90],[38*s,155,-88],7)
   rod(p,steel,[38*s,154,-88],[0,159,-88],6)
  }
  schiene(p,154,-94,7)
  if(frei)for(const s of seiten)rod(p,signal,[s*52,3,-146],[s*52,-34,-69],6)
  if(klassik)for(let j=0;j<6;j++)streak(p,leather,-151,2+j*4,-41,59,2,.1*j)
  return
 }
 bevel(p,c,0,8,-102,77,88,304,11)
 bevel(p,c,0,-21,-297,72,42,141,7)
 bevel(p,coal,0,-28,-148,66,49,103,8)
 bevel(p,iron,0,53,-76,49,12,211,5)
 schiene(p,60,-72,15)
 bevel(p,c,0,22,-255,83,79,55,12)
 for(const s of seiten){
  bevel(p,coal,38*s,31,-107,8,19,163,4)
  for(const z of [-183,-40,24])screw(p,40*s,11,z,5)
  for(let i=0;i<7;i++)box(p,iron,38*s,-13,-31-i*12,7,17,5,.3)
  for(let i=0;i<6;i++)box(p,coal,35*s,-23,-271-i*15,7,27,7)
  box(p,farbe,40*s,-9,-210,4,8,39)
  if(klassik){
   for(let j=0;j<5;j++)streak(p,leather,39*s,4+j*4,-113,105,1.4,.05*j)
   rod(p,brass,[36*s,36,-255],[42*s,26,-345],5)
  }else if(frei){
   rod(p,signal,[38*s,18,-80],[64*s,-31,-218],8)
   rod(p,steel,[64*s,-31,-218],[33*s,-29,-306],5)
  }else if(modern){
   bevel(p,iron,s*40,6,-127,9,20,59,4)
   for(let j=0;j<4;j++)box(p,carbon,s*45,7,-112-j*10,4,13,4,.31)
  }
 }
}
export function zellensatz138(parent,n,witness){
 const p=teil(parent,'Magazinkörper'),z=teil(p,'Zubringerpatrone')
 const h=n===4?71:n===6?99:138
 bevel(p,blech,0,-h/2,0,46,h,79,6)
 bevel(p,coal,0,-h,0,52,11,85,4)
 box(p,signal,0,5-h,0,50,5,83)
 for(const s of seiten){
  for(const d of [-29,29])box(p,iron,23*s,-h*.49,d,5,h-6,7)
  box(p,carbon,0,-h*.54,40*s,37,h*.6,5)
 }
 for(const s of seiten){
  barrel(z,steel,0,0,8,65,10*s)
  barrel(z,rost,0,24,9,11,10*s)
  barrel(z,led,0,32,6,6,10*s)
 }
 witness(p,n,-24,-6,0,h-16,25).userData.felder=n
 return [-24,-h*.6,0]
}
function feldgewehr(a){
 const {body:b,neu:f,lauf:q}=a
 barrel(q,iron,17,-428,21,704)
 for(const z of [-776,-737,-694]){
  barrel(q,carbon,17,z+11,26,22)
  ring(q,steel,0,17,z,25,2)
 }
 barrel(q,K,17,-781,17,4)
 ring(q,rost,0,17,-782,16,2)
 for(const s of seiten){
  bevel(b,blech,32*s,15,-459,15,50,382,6)
  box(b,carbon,39*s,14,-458,4,22,348)
  rod(b,steel,[29*s,40,-272],[29*s,40,-625],6)
  rod(b,iron,[28*s,-7,-273],[26*s,-7,-643],6)
 }
 for(const z of [-284,-632]){
  bevel(b,coal,0,17,z,84,84,34,13)
  for(const s of seiten)screw(b,42*s,18,z,7)
 }
 const strom=f.spulen=teil(b,'Impulswandler',0,17,-295)
 for(let i=0;i<8;i++){
  const z=-20-i*41
  barrel(strom,carbon,0,z,33,31)
  for(let j=-1;j<2;j++)ring(strom,rost,0,0,z+j*7,33,3.5)
 }
 f.stufen=reihe(8,i=>{
  const p=teil(strom,'Induktion '+(i+1),0,0,-20-i*41)
  for(const s of seiten){
   box(p,led,41*s,0,0,4,9,26)
   box(p,led,39*s,4,0,4,2,23)
  }
  return p
 })
 f.kuehlrippen=seiten.map(s=>{
  const p=teil(b,'Luftklappe',22*s,49,-465)
  bevel(p,blech,-s*9,0,0,20,8,334,3)
  for(let j=0;j<7;j++)box(p,steel,-s*9,4,-127+42*j,15,4,10)
  return p
 })
 f.schloss=teil(a.slide,'Spulenschlitten',0,18,-207)
 for(const s of seiten){
  bevel(f.schloss,blech,s*40,0,0,14,36,41,6)
  screw(f.schloss,48*s,0,0,7)
 }
 bevel(f.schloss,iron,0,28,0,87,16,39,4)
 bevel(f.schloss,signal,0,36,0,41,7,19,3)
 // Das schmale rückwärtige Fenster bleibt im Hüftanschlag lesbar.
 const instrument=teil(b,'Kondensator',-40,39,-42)
 bevel(instrument,coal,-10,0,0,41,38,47,6)
 bevel(instrument,K,-10,0,24,31,28,4,3)
 f.pegel=teil(instrument,'Ladestand',-10,-11,27)
 box(f.pegel,led,0,11,0,24,22,3)
 f.heiss=teil(instrument,'Temperaturgrenze',-10,0,27)
 for(let i=-1;i<2;i++)box(f.heiss,signal,i*9,0,0,4,20,3,0,0,-.23)
}
function bodengeraet(a){
 const {body:b,neu:f}=a
 const screen=f.screen=teil(b,'Fahrmonitor',-63,33,-33)
 bevel(screen,coal,0,53,0,169,111,24,10)
 bevel(screen,0x18343b,0,55,12,148,91,4,3)
 for(const s of seiten){
  box(screen,led,s*59,53,15,2,66,2)
  box(screen,led,0,53+s*21,15,2,11,2)
  box(screen,led,s*20,53,15,15,2,2)
  barrel(screen,steel,15,12,5,8,s*78)
 }
 legend(screen,'MT   /   08',-32,90,15,48,8)
 f.akks=reihe(6,j=>{
  const p=teil(screen,'Akkustand '+(j+1),21+7*j,91,15)
  box(p,led,0,0,0,5,5,2)
  return p
 })
 for(const x of [-118,0]){
  barrel(b,steel,4,31,7,18,x)
  barrel(b,coal,4,43,14,11,x)
  ring(b,signal,x,4,49,9,2)
 }
 const d=f.fahrzeug=teil(b,'Murmeltier',0,59,-241)
 bevel(d,carbon,0,0,0,115,46,189,10)
 bevel(d,sand,0,20,0,116,34,196,9)
 for(const s of seiten){
  bevel(d,sand,66*s,25,0,43,10,191,5)
  box(d,coal,s*52,2,0,12,42,157)
  for(const z of [-74,74])screw(d,59*s,16,z,6)
  barrel(d,signal,16,99,7,6,41*s)
  barrel(d,led,20,-99,7,6,40*s)
  rod(d,iron,[s*33,31,75],[s*39,85,84],3)
 }
 for(let j=0;j<6;j++)box(d,iron,0,37,42+j*8,56,4,4)
 f.raeder=[]
 for(const s of seiten){
  const band=teil(d,s<0?'Raupe links':'Raupe rechts',71*s,-4,0)
  for(const y of [-22,22]){
   bevel(band,coal,0,y,0,31,8,152,3)
   for(let j=0;j<12;j++)box(band,K,0,y*1.18,-72+j*13,34,6,7)
  }
  for(let j=-2;j<=2;j++){
   const rad=teil(band,'Laufrolle',0,0,j*37)
   f.raeder.push(rad)
   cyl(rad,coal,0,0,0,20,31,0,0,PI/2)
   cyl(rad,blech,s*14,0,0,16,5,0,0,PI/2)
   cyl(rad,steel,s*17,0,0,7,5,0,0,PI/2)
   for(let i=0;i<3;i++)box(rad,sand,s*17,0,0,3,27,3,i*PI/3)
  }
 }
 const t=f.turm=teil(d,'Drehkranz',0,36,-19)
 cyl(t,iron,0,3,0,42,12)
 cyl(t,coal,0,11,0,31,13)
 bevel(t,sand,0,25,0,83,33,83,7)
 const kopf=f.kopf=teil(t,'Kameraschlitten',0,32,-27)
 bevel(kopf,carbon,-16,0,0,41,42,49,7)
 barrel(kopf,steel,0,-24,16,12,-16)
 ring(kopf,signal,-16,0,-31,13,3)
 barrel(kopf,0x347883,0,-31,11,4,-16)
 const mg=f.mg=teil(kopf,'Kompaktmodul',20,0,-8)
 barrel(mg,coal,0,-24,9,63)
 ring(mg,steel,0,0,-57,8,2)
 barrel(mg,K,0,-56,5,5)
 const stoer=f.emp=teil(kopf,'Störsender',20,0,-16)
 bevel(stoer,blech,0,0,0,26,32,28,6)
 for(let i=-1;i<2;i++)box(stoer,led,0,7*i,-15,20,3,2)
 const gl=f.gl=teil(kopf,'Werfermodul',20,0,-12)
 barrel(gl,coal,0,-15,16,53)
 ring(gl,signal,0,0,-37,14,3)
 barrel(gl,K,0,-40,12,4)
}
export function bau138(a){
 a.neu.serie138=true
 if(a.id==='murmeltier')bodengeraet(a)
 else feldgewehr(a)
}
export function zubehoer138(a,p,k){
 if(k==='akku'){
  bevel(p,blech,0,0,0,104,38,44,7)
  for(let i=0;i<6;i++)box(p,led,-31+i*12,0,23,8,7,3)
  a.neu.fahrzeug.add(p)
  p.pose33=()=>p.position.set(0,3,115)
 }else if(k==='panzer'){
  for(const s of seiten){
   bevel(p,sand,s*84,0,0,11,48,156,6)
   for(let j=-2;j<=2;j++)screw(p,s*90,0,j*29,5)
  }
  a.neu.fahrzeug.add(p)
  p.pose33=()=>p.position.set(0,1,0)
 }else if(k==='spule'){
  for(const s of seiten){
   barrel(p,coal,0,0,13,89,s*40)
   for(let j=-3;j<=3;j++)ring(p,rost,40*s,0,12*j,13,3)
  }
  p.pose33=()=>p.position.set(0,9,-189)
 }else if(k==='kuehler'){
  bevel(p,iron,0,0,0,78,18,148,5)
  for(let j=0;j<10;j++)box(p,steel,0,-11,-63+j*14,72,9,6)
  p.pose33=()=>p.position.set(0,-25,-490)
 }
}
