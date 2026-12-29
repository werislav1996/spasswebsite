import {seitlichKlappbar} from './werkstatt-teile.js'
// 3.2c · Maschinenpistolen. Verschlüsse, Magazine und Schaftgelenke
// geben den Weg vor. Die Beschläge bleiben an ihrem jeweiligen Träger.
import {PI,K,coal,iron,steel,nickel,brass,group,bevel,box,barrel,cyl,rod,ring,screw} from './arms-mesh.js'
import {capacity} from './ausruestung.js'

const seiten=[-1,1],R=PI/2,gold=0xfabb39,mint=0x74e5d1,blau=0x344858,ocker=0xbc8344
const rampe=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
const hub=(t,a,b,c,d)=>rampe(t,a,b)*(1-rampe(t,c,d))
const dran=(f,neu,halter,name,...ort)=>neu(f.beweglich(f,halter,name),name,...ort)
export const modelleMP={mp,mp5,uzi,p90,vector,mp7,bizon,fmg9,mp9,ppsh,thompson,mac10,vz61}

function mp({a,q,akzent},neu){
 const p=neu(q,'Prüfbügel',0,-36,-87)
 cyl(p,steel,0,0,0,6,73,0,0,R)
 for(const s of seiten){
  rod(p,iron,[s*35,0,0],[s*35,-4,26],5)
  screw(p,s*37,0,0,4)
 }
 bevel(p,K,0,-4,29,78,13,14,4)
 for(let j=-4;j<=4;j++)box(p,j%3?steel:akzent,8*j,-10,28,4,4,12)
 return (g,v)=>{
  const los=v.weight*hub(v.u,.22,.34,.47,.55)
  p.rotation.x=1.27*Math.max(los,v.reload?hub(v.rp,.055,.15,.55,.69):0)
  if(!g.akimbo&&los){
   v.kitKontakt=0
   v.detailHand=(off,track)=>track(off.g,p,-28,-19,29,.11,.16,.9,los)
  }
 }
}

function mp5(f,neu){
 const p=dran(f,neu,f.a.charger,'Schlagfläche',-42,27,-226)
 // Die breite Fläche kippt beim Abschlag kurz in die Gummiauflage.
 bevel(p,iron,-9,2,0,17,19,32,4)
 bevel(p,K,-10,11,0,24,7,38,3)
 for(let j=-2;j<=2;j++)box(p,j?steel:f.akzent,-10,15,j*7,21,4,4)
 screw(p,-18,1,0,4)
 return (g,v)=>p.rotation.z=v.leer?.49*hub(v.rp,.773,.815,.834,.878):0
}

function uzi(f,neu){
 const p=dran(f,neu,f.a.slide,'Griffflügel',0,43,-52)
 for(const s of seiten){
  bevel(p,steel,24*s,-1,0,19,9,18,3)
  bevel(p,coal,33*s,1,0,12,16,26,4)
  for(let j=-2;j<=2;j++)box(p,j?iron:f.akzent,39*s,2,j*5,4,11,3,.17)
  box(p,f.akzent,33*s,9,-5,10,3,5)
 }
 return (g,v)=>p.rotation.x=.23*hub(v.age,0,.016,.023,.045)
}

// Die abgenommene und die volle Kassette können gleichzeitig zu sehen
// sein. Der jeweilige Stand kommt aus der zugehörigen Magazinbuchung.
function speicher(f,neu,name,bauen){
 const {a}=f,teile=[]
 for(const fach of [a.feeder,a.spareFeeder])for(const [magazine,{mag}] of Object.entries(fach)){
  const n=capacity({id:a.id,magazine})
  const pose=bauen(dran(f,neu,mag,name),n)
  teile.push({mag,n,pose})
 }
 return ()=>{
  for(const {mag,n,pose} of teile)if(mag.visible&&mag.parent.visible)pose((mag.userData.rest??0)/n)
 }
}

function p90(f,neu){
 return speicher(f,neu,'Sichtstreifen',p=>{
  const band=group(p,0,8,111),marke=group(p)
  band.name='P90 · Restladung'
  marke.name='P90 · Zubringer'
  for(const s of seiten){
   bevel(p,K,25*s,8,0,6,12,232,2)
   box(band,brass,28*s,0,-111,4,7,222)
   bevel(marke,mint,30*s,8,0,5,15,8,2)
   for(let j=0;j<=10;j++)box(p,j%5?nickel:gold,30*s,13,111-22.2*j,4,j%5?4:9,2)
  }
  return stand=>{
   band.visible=stand>0
   band.scale.z=Math.max(.001,stand)
   marke.position.z=111-222*stand
  }
 })
}

function vector(f,neu){
 const skala=neu(f.q,'Wegskala')
 const zeiger=dran(f,neu,f.a.schlittengewicht,'Massenschieber',0,0,0)
 for(const s of seiten){
  bevel(skala,coal,42*s,-57,-184,8,78,19,3)
  for(let j=0;j<=8;j++)box(skala,j%4?nickel:f.akzent,46*s,-34-6.5*j,-184,4,3,j%4?8:15)
  bevel(zeiger,iron,44*s,0,-4,8,15,42,3)
  box(zeiger,gold,48*s,0,-22,5,6,22)
  for(let j=0;j<3;j++)box(zeiger,steel,48*s,0,-5+8*j,4,10,4,.35)
 }
 return (g,v)=>zeiger.rotation.x=.1*hub(v.age,.017,.024,.031,.052)
}

function mp7(f,neu){
 const rast=neu(f.q,'Schaftraste',0,0,33)
 const p=dran(f,neu,f.a.schubkappe,'Profilkappe',0,-35,141)
 bevel(p,coal,0,0,16,59,98,13,5)
 for(let j=-4;j<=4;j++)box(p,j===2?f.akzent:iron,0,j*10,23,55,5,5)
 for(const s of seiten){
  bevel(p,iron,29*s,0,5,8,69,18,3)
  for(const y of [-24,24])screw(p,33*s,y,4,3)
  bevel(rast,iron,27*s,0,0,13,21,20,3)
  for(let j=-1;j<=1;j++)box(rast,j?steel:f.akzent,34*s,j*6,0,5,4,17)
 }
 return (g,v)=>{
  const weg=(!g.akimbo&&!g.geklappt&&g.schaft==='telescopic')?v.weight:0
  rast.position.y-=12*weg*hub(v.u,.46,.507,.68,.72)
  if(weg&&v.u>.45)v.kitKontakt=0
 }
}

function bizon(f,neu){
 return speicher(f,neu,'Drehkranz',(p,n)=>{
  const z=(n===64?329:278)/2-39
  const rad=group(p,0,0,z)
  rad.name='Bizon · Schneckenstand'
  for(const s of seiten)barrel(p,iron,0,z+s*15,32,7)
  barrel(rad,K,0,0,32,26)
  for(let j=0;j<16;j++){
   const t=j*PI/8
   box(rad,j%8?steel:gold,32*Math.sin(t),32*Math.cos(t),0,j%8?5:10,6,22,0,0,-t)
  }
  for(const s of seiten)box(p,mint,32*s,0,z+16,5,5,10)
  return stand=>rad.rotation.z=R-PI*.95*(1-stand)
 })
}

function fmg9(f,neu){
 const {a,q,c,akzent}=f
 const arm=dran(f,neu,a.schulter.fold.getObjectByName('Scharnier'),'Gelenkstreben')
 const oben=neu(q,'Kofferführung'),mitte=neu(q,'Schliessplatten'),unten=neu(q,'Bodenplatten')
 for(const s of seiten){
  bevel(oben,iron,s*25,-25,50,15,54,20,4)
  rod(arm,steel,[s*27,0,9],[s*27,-42,0],7)
  cyl(arm,coal,s*27,-42,0,10,14,0,0,R)
  screw(arm,s*35,-42,0,5)
  bevel(mitte,c,s*46,-3,-70,9,44,272,4)
  bevel(mitte,iron,s*49,-3,-66,6,26,98,3)
  for(let j=0;j<5;j++)box(mitte,j===1?akzent:coal,s*53,-3,-93+13*j,4,18,7,-.38)
  bevel(unten,blau,s*39,-5,-70,8,45,270,3)
  bevel(unten,coal,s*20,-23,-70,43,8,270,3)
  for(const z of [-190,45]){
   bevel(oben,c,s*38,0,z,12,52,23,4)
   bevel(mitte,iron,s*51,-2,z,6,37,16,2)
   screw(mitte,s*54,-2,z,4)
   bevel(unten,iron,s*42,-5,z,6,41,17,2)
   screw(unten,s*46,-14,z,4)
  }
  box(unten,akzent,s*43,-16,-67,4,5,81)
 }
 return (g,v)=>{
  const zu=v.kofferKlappe
  mitte.position.y-=38*zu
  unten.position.y-=77*zu
  if(v.weight&&!v.reload&&!v.view.install){
   // Der Koffer faltet sich um die Querachse des Scharniers. Die
   // Serienbewegung zur Seite würde den Schaft aus der Schale drücken.
   if(seitlichKlappbar(g.schaft)&&!g.geklappt)a.schulter[g.schaft].rotation.y=0
   v.kitKontakt=0
  }
 }
}

function mp9({q,akzent},neu){
 const p=neu(q,'Grifflasche',-39,-29,-148)
 cyl(p,steel,0,0,0,7,15,0,0,R)
 bevel(p,iron,-4,-3,14,10,14,33,4)
 bevel(p,coal,-6,-4,26,13,18,20,4)
 for(let j=-1;j<=1;j++)box(p,j?steel:akzent,-13,-4,26+j*6,4,14,3,.25)
 screw(p,-10,0,0,4)
 return (g,v)=>{
  const auf=v.weight*hub(v.u,.22,.34,.46,.57)
  p.rotation.x=1.31*auf
  if(auf&&!g.akimbo){
   v.kitKontakt=0
   v.detailHand=(off,track)=>track(off.g,p,-19,-13,26,-.23,.26,.73,auf)
  }
 }
}

function ppsh({q,akzent},neu){
 const p=neu(q,'Magazindrücker',0,-26,-63)
 cyl(p,steel,0,0,0,6,59,0,0,R)
 for(const s of seiten){
  bevel(p,iron,26*s,-13,0,9,35,14,3)
  screw(p,31*s,0,0,4)
 }
 bevel(p,coal,0,-29,0,62,14,17,4)
 for(let j=-3;j<=3;j++)box(p,j?steel:akzent,8*j,-29,9,4,12,4)
 return (g,v)=>p.rotation.x=-.9*(v.reload?hub(v.rp,.06,.16,.59,.69):0)
}

function thompson(f,neu){
 const p=dran(f,neu,f.a.neu.zug,'Rändelknauf',0,5,0)
 cyl(p,iron,0,0,0,18,11)
 ring(p,brass,0,5,0,16,2,R)
 for(let j=0;j<18;j++){
  const t=j*PI/9
  cyl(p,j%6?steel:f.akzent,18*Math.sin(t),0,18*Math.cos(t),2.2,12)
 }
 cyl(p,coal,0,6,0,12,3)
 box(p,brass,0,8,0,4,2,16)
 return (g,v)=>p.rotation.y=.52*hub(v.age,0,.016,.023,.079)
}

function mac10({a,q,akzent},neu){
 const p=neu(q,'Gewebeschlaufe',0,-27,-133)
 cyl(p,steel,0,0,0,6,60,0,0,R)
 for(const s of seiten){
  bevel(p,iron,s*22,5,0,9,21,23,4)
  screw(p,s*30,0,0,4)
 }
 const glieder=[]
 let lager=p
 for(let j=0;j<4;j++){
  const g=group(lager,0,j?-22:0,0)
  g.name='MAC · Gurtglied '+(j+1)
  for(const s of seiten){
   box(g,j===0?coal:0x685035,11*s,-11,0,6,24,22)
   for(let k=0;k<4;k++)box(g,j===1&&k===2?akzent:ocker,14*s,-3-5*k,0,2,2,18,-.22)
  }
  if(j===3)bevel(g,coal,0,-22,0,28,9,22,4)
  glieder.push(g)
  lager=g
 }
 return (g,v)=>{
  for(const [i,b] of glieder.entries()){
   const t=v.age-i*.012
   const schwung=t>=0&&t<.52?Math.sin(38*t)*Math.exp(-8*t):0
   b.rotation.x=.025+(.55-i*.08)*schwung+.08*v.loading+.06*Math.sin(v.t*8-i*.21)*v.view.run
   b.rotation.z=-a.side*(.09*schwung+.07*v.weight)
  }
 }
}

function vz61({a,q,akzent},neu){
 const x=-a.side
 const p=neu(q,'Magazinwippe',25*x,-29,-71)
 cyl(p,iron,0,0,0,9,14,0,0,R)
 bevel(p,steel,4*x,-1,-9,10,16,28,4)
 bevel(p,coal,7*x,-1,-17,12,20,16,3)
 for(let j=-1;j<=1;j++)box(p,j?nickel:akzent,13*x,-1+6*j,-17,3,3,14)
 screw(p,9*x,0,0,4)
 return (g,v)=>p.rotation.x=v.reload?-.96*hub(v.rp,.067,.16,.56,.69):0
}
