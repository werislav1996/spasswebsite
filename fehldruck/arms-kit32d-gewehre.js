// Die beweglichen Beschläge hängen an den vorhandenen Gelenken. Beim
// Spulen und beim Zurücksetzen der Werkbank gibt es keinen zweiten Takt.
import {PI,K,coal,iron,steel,nickel,brass,box,bevel,cyl,barrel,rod,ring,screw} from './arms-mesh.js'

export const modelleGewehre={akm,lever,aug,famas,g36c,stgw57,g11,fal,an94,g3,sg553,sks}

const seiten=[-1,1],R=PI/2,gold=0xffbc49,eis=0x97e0ed
const rampe=(u,a,b)=>{const t=Math.min(1,Math.max(0,(u-a)/(b-a)));return t*t*(3-2*t)}
const hub=(u,a,b,c,d)=>rampe(u,a,b)*(1-rampe(u,c,d))
const dran=(f,neu,halter,name,...ort)=>neu(f.beweglich(f,halter,name),name,...ort)

function akm(f,neu){
 const {a,q,c,akzent}=f
 const mantel=neu(q,'Lamellen')
 const nase=dran(f,neu,a.kammergriff,'Trägernase',23,-1,5)
 for(const s of seiten){
  for(const y of [-18,20])bevel(mantel,c,s*40,y,-267,11,10,130,3)
  for(let i=0;i<7;i++){
   const z=-317+17*i
   box(mantel,coal,42*s,0,z,10,42,11,-.31)
   box(mantel,i===6?akzent:iron,47*s,0,z,3,25,5,-.31)
  }
  for(const z of [-324,-210])screw(mantel,46*s,19,z,3)
 }
 // Der Ausschnitt reicht bis hinter den letzten Punkt des Verschlusswegs.
 for(const y of [-6,21])bevel(mantel,iron,36,y,-115,12,6,187,2)
 for(let j=0;j<6;j++)box(mantel,j%5?steel:gold,43,21,-106+j*10,3,6,3)
 barrel(nase,coal,0,0,11,27)
 for(let j=-2;j<=2;j++)barrel(nase,j?iron:akzent,0,j*5,12,3)
 bevel(nase,gold,12,3,0,5,19,6,2)
 return (g,v)=>nase.rotation.z=-.12*hub(v.age,0,.021,.037,.089)
}

function lever(f,neu){
 const p=dran(f,neu,f.a.loop,'Hebelschuh',0,-100,89)
 rod(p,iron,[0,79,-24],[0,62,-43],7)
 cyl(p,coal,0,78,-26,8,17,0,0,R)
 for(const s of seiten){
  screw(p,s*9,78,-26,4)
  bevel(p,f.c,s*13,0,0,8,23,57,3)
  rod(p,iron,[13*s,0,-24],[8*s,47,-42],5)
  rod(p,steel,[13*s,0,23],[7*s,27,34],4)
  for(const z of [-19,19])screw(p,s*17,0,z,4)
 }
 bevel(p,coal,0,-11,0,33,12,58,4)
 for(let j=-3;j<=3;j++)box(p,j?iron:brass,0,-17,8*j,32,5,4)
 // Der Griffdruck ist am Spannpunkt am stärksten.
 return (g,v)=>p.position.y+=2.8*v.pump
}

function aug({q,c,akzent},neu){
 const bruecke=neu(q,'Flankenbrücke')
 const wippe=neu(q,'Heckwippe',0,-43,189)
 for(const s of seiten){
  bevel(bruecke,c,21*s,68,-48,9,21,157,4)
  for(const z of [-112,16]){
   rod(bruecke,c,[21*s,68,z],[17*s,32,z+19],7)
   screw(bruecke,26*s,69,z,4)
  }
  for(let j=-3;j<=3;j++)box(bruecke,j?coal:akzent,s*26,68,-47+j*14,4,13,8,.4)
  bevel(bruecke,iron,32*s,-35,186,12,28,30,4)
  rod(wippe,c,[s*36,0,0],[s*36,-29,-14],6)
  screw(wippe,42*s,0,0,5)
 }
 cyl(wippe,steel,0,0,0,7,81,0,0,R)
 bevel(wippe,coal,0,-27,-14,77,14,21,4)
 for(let j=-4;j<=4;j++)box(wippe,j?iron:akzent,j*8,-34,-13,5,4,16)
 return (g,v)=>wippe.rotation.x=-.92*(v.reload?hub(v.rp,.107,.2,.619,.69):0)
}

// Die FAMAS stützt sich unter dem Griff ab, das Stgw 57 vor dem
// Handschutz. Beim Auflegen im Einsatz bleibt der Spielwinkel massgebend.
function stuetzen(f,neu,oben){
 const {a,c,akzent}=f,richtung=oben?1:-1
 for(const bein of a.bipod){
  const s=Math.sign(bein.position.x)
  const p=dran(f,neu,bein,'Gelenkschelle')
  cyl(p,iron,0,0,0,13,18,0,0,R)
  screw(p,10*s,0,0,5)
  for(let i=0;i<3;i++)barrel(p,i===1?akzent:c,0,richtung*(19+i*7),11,6)
  const z=oben?263:-219,x=oben?0:8*s
  bevel(p,coal,x,0,z,oben?20:29,oben?36:22,24,5)
  for(const j of [-1,0,1])box(p,j?iron:steel,x,j*(oben?10:6),z+richtung*13,oben?18:25,4,5)
 }
 return (g,v)=>{
  if(g.support!=='bipod'||!v.weight||v.view.install)return
  const offen=v.weight*(oben?hub(v.u,.18,.37,.53,.73):hub(v.u,.18,.35,.54,.73))
  for(const bein of a.bipod){
   const s=Math.sign(bein.position.x)
   bein.rotation.x+=(richtung*1.36-bein.rotation.x)*offen
   bein.rotation.y+=(richtung*s*.27-bein.rotation.y)*offen
  }
  if(offen){
   const bein=a.bipod[0]
   v.kitKontakt=0
   v.detailHand=(off,track)=>track(off.g,bein,-14,-16,richtung*68,.18,.3,.78,offen)
  }
 }
}

function famas(f,neu){
 const p=neu(f.q,'Lochbügel')
 for(const s of seiten){
  for(const y of [63,82])bevel(p,f.c,30*s,y,-91,10,8,294,3)
  for(let i=0;i<12;i++){
   const z=-223+24*i
   box(p,i%3?iron:f.c,32*s,72,z,7,22,7,i%2?.38:-.38)
  }
  rod(p,f.c,[s*30,71,-220],[s*35,31,-236],8)
  rod(p,f.c,[s*30,75,44],[s*27,31,49],8)
  screw(p,38*s,72,39,4)
  box(p,f.akzent,s*36,77,-216,3,4,20)
 }
 return stuetzen(f,neu,true)
}

function stgw57(f,neu){
 const p=neu(f.q,'Lochmantel')
 for(const s of seiten){
  bevel(p,f.c,s*43,2,-430,11,51,171,5)
  for(let j=-3;j<=3;j++)for(const y of [-9,11]){
   const z=-430+22*j
   cyl(p,steel,49*s,y,z,8,3,0,0,R)
   cyl(p,K,51*s,y,z,6,2,0,0,R)
  }
  for(const z of [-507,-353]){
   bevel(p,iron,s*46,2,z,11,58,11,5)
   screw(p,s*52,0,z,3)
  }
 }
 return stuetzen(f,neu,false)
}

// Die Stellung kommt in jedem Bild aus der Schaftwahl. Die Prüfung
// schwenkt ihn nur vorübergehend auf die jeweils andere Seite des Wegs.
function schwenken(f,neu,sig){
 const {a,akzent}=f,arm=a.schulter.fold
 const rahmen=arm.getObjectByName('Scharnier')
 const p=dran(f,neu,rahmen,sig?'Raststück':'Gelenkstrebe')
 if(sig){
  // Die Nase sitzt oberhalb der Strebe. Beim letzten Grad des
  // Schwenks liegt ihre Kante unter der zurückspringenden Klinke.
  bevel(p,iron,17,15,193,17,18,34,4)
  screw(p,26,15,187,5)
  box(p,akzent,17,24,203,15,3,6)
 }else{
  for(const s of seiten){
   rod(p,iron,[24*s,0,12],[24*s,-34,104],6)
   bevel(p,f.c,24*s,-3,47,10,23,98,4)
   for(const z of [8,88])screw(p,30*s,-3,z,4)
   box(p,akzent,s*30,-4,49,3,5,39)
  }
 }
 return (g,v)=>{
  if(g.schaft!=='fold'||v.view.install)return 0
  const u=v.weight*(sig?hub(v.u,.16,.327,.581,.73):hub(v.u,.19,.39,.61,.73))
  if(u){
   arm.rotation.y=a.side*PI*.985*(g.geklappt?1-u:u)
   v.kitKontakt=0
   v.detailHand=(off,track)=>track(off.g,rahmen,-17,-39,127,.16,.36,1.14,u)
  }
  return u
 }
}

function g36c(f,neu){
 const schiene=neu(f.q,'Flachschiene')
 const sperre=neu(f.q,'Klappraste',0,5,34)
 for(const s of seiten){
  bevel(schiene,f.c,s*27,58,-79,10,13,225,4)
  for(let i=0;i<13;i++)box(schiene,i%4?coal:steel,33*s,59,15-16*i,5,9,9)
  rod(schiene,iron,[s*25,55,27],[s*28,9,34],7)
  bevel(sperre,coal,31*s,3,-5,12,26,22,4)
  for(let j=-1;j<=1;j++)box(sperre,j?iron:f.akzent,s*38,4+6*j,-5,4,4,17)
 }
 cyl(sperre,steel,0,0,0,7,66,0,0,R)
 const schwenk=schwenken(f,neu,false)
 return (g,v)=>{
  const u=schwenk(g,v)
  sperre.rotation.x=-.58*Math.max(4*u*(1-u),v.weight*hub(v.u,.12,.19,.2,.26))
 }
}

function sg553(f,neu){
 const mantel=neu(f.q,'Kompaktschale')
 const haken=neu(f.q,'Fangklinke',44,23,-180)
 for(const s of seiten){
  bevel(mantel,f.c,s*41,-1,-246,11,49,134,5)
  for(let j=0;j<6;j++)box(mantel,j===5?f.akzent:coal,s*46,1,-300+19*j,5,31,10,-.22)
  for(const z of [-303,-189])screw(mantel,47*s,19,z,3.5)
 }
 cyl(haken,iron,0,0,0,10,27,0,0,R)
 screw(haken,14,0,0,5)
 rod(haken,steel,[7,0,0],[7,9,30],5)
 bevel(haken,coal,7,9,30,13,16,12,4)
 box(haken,f.akzent,14,9,30,3,12,5)
 const schwenk=schwenken(f,neu,true)
 return (g,v)=>{
  const u=schwenk(g,v)
  haken.rotation.x=-.55*Math.max(hub(u,.76,.93,.95,1),v.weight*hub(v.u,.54,.581,.61,.65))
 }
}

const T=globalThis.THREE
const scheibe=new T.CircleGeometry(28,32)
const glas=new T.MeshBasicMaterial({color:0x86d8f7,transparent:true,opacity:.25,depthWrite:false})
function g11(f,neu){
 // Fenster und Kammer fahren mit dem gleichen Schlitten wie das Magazin.
 // Das Glas liegt vor dem Rotor, damit die Stellung von aussen lesbar ist.
 const rahmen=dran(f,neu,f.a.slide,'Kammerfenster',-47,0,-146)
 const rad=dran(f,neu,f.a.slide,'Drehkammer',-56,0,-146)
 cyl(rahmen,K,0,0,0,36,10,0,0,R)
 ring(rahmen,f.c,-11,0,0,34,7,0,R)
 ring(rahmen,nickel,-17,0,0,29,1.4,0,R)
 for(const y of [-25,25])for(const z of [-25,25]){
  bevel(rahmen,f.c,-4,y,z,18,18,19,4)
  screw(rahmen,-13,y,z,4)
 }
 for(let j=0;j<12;j++){
  const t=j*PI/6
  box(rahmen,j%3?steel:gold,-19,34*Math.cos(t),34*Math.sin(t),3,6,j%3?2:5,t)
 }
 const fenster=new T.Mesh(scheibe,glas)
 fenster.position.x=-21
 fenster.rotation.y=-R
 fenster.renderOrder=2
 rahmen.add(fenster)
 cyl(rad,iron,0,0,0,26,10,0,0,R)
 bevel(rad,coal,-5,0,0,6,41,17,2)
 bevel(rad,brass,-8,0,0,3,33,10,1)
 box(rad,f.akzent,-9,18,0,3,6,13)
 for(const z of [-15,15])screw(rad,-5,0,z,4)
 return (g,v)=>rad.rotation.x=f.a.neu.knopf.rotation.x-R*hub(v.age,0,.012,.016,.023)
}

function fal({q,c,akzent},neu){
 const leiste=neu(q,'Rippenschiene')
 const fang=neu(q,'Fangwippe',-39,-29,-71)
 for(const s of seiten){
  bevel(leiste,coal,40*s,-8,-292,10,40,161,4)
  for(let j=0;j<10;j++){
   const z=-361+15*j
   box(leiste,c,46*s,-8,z,8,36,9,-.32)
   box(leiste,j%4?iron:steel,50*s,-7,z,3,14,4,-.32)
  }
 }
 cyl(fang,steel,0,0,0,9,24,0,0,R)
 screw(fang,-13,0,0,5)
 rod(fang,iron,[-5,0,0],[-7,-26,14],6)
 bevel(fang,coal,-10,-26,14,11,15,33,4)
 for(let j=-2;j<=2;j++)box(fang,j?nickel:akzent,-16,-26,14+6*j,4,10,3,.21)
 return (g,v)=>fang.rotation.x=-.87*(v.leer?1-rampe(v.rp,.78,.84):+!g.mag)
}

function an94(f,neu){
 const mantel=neu(f.q,'Rücklaufhaube',-43,0,-197)
 const marken=dran(f,neu,f.a.neu.rolle,'Rücklaufmarken',-48,0,-206)
 for(const y of [-17,17]){
  bevel(mantel,f.c,-2,y,0,16,13,101,5)
  for(let j=-4;j<=4;j++)box(mantel,j%2?steel:nickel,-11,y,10*j,3,j%2?5:10,2)
 }
 for(const z of [-47,47]){
  bevel(mantel,iron,-1,0,z,17,47,10,5)
  screw(mantel,-10,0,z,4)
 }
 bevel(marken,coal,4,0,0,14,18,57,4)
 for(const z of [-16,16]){
  bevel(marken,z<0?f.akzent:eis,-5,0,z,5,19,9,2)
  box(marken,nickel,-8,0,z,2,12,2)
 }
 return (g,v)=>marken.position.y-=2*hub(v.age,0,.013,.017,.031)
}

function g3(f,neu){
 const {a,akzent}=f
 for(const [art,arm] of Object.entries(a.schulter)){
  if(!arm||!['factory','skeleton','wood'].includes(art))continue
  const pad=dran(f,neu,arm,'Profilwange',0,21,151)
  bevel(pad,coal,0,0,0,67,17,123,7)
  for(let j=-4;j<=4;j++)bevel(pad,j===-3?akzent:iron,0,4,j*12,66,13,6,5)
  for(const s of seiten)for(const z of [-41,41])screw(pad,34*s,0,z,4)
 }
 const hebel=dran(f,neu,a.neu.zug,'Schlagkappe')
 barrel(hebel,coal,0,0,16,39)
 for(let j=-3;j<=3;j++)barrel(hebel,j===-2?akzent:iron,0,j*5,17,3)
 bevel(hebel,coal,-14,0,0,11,22,39,4)
 for(let j=-2;j<=2;j++)box(hebel,j?steel:akzent,-20,0,j*7,4,18,4,.23)
 return (g,v)=>hebel.rotation.z=v.leer?.49*hub(v.rp,.797,.832,.84,.878):0
}

function sks({q,c,akzent},neu){
 const steg=neu(q,'Ladebrücke')
 const backen=seiten.map(s=>{
  bevel(steg,c,31*s,1,-123,13,66,134,5)
  for(const z of [-179,-73])screw(steg,38*s,2,z,4)
  for(let j=-2;j<=2;j++)box(steg,coal,38*s,-6,-124+17*j,4,24,9,-.29)
  const p=neu(q,s<0?'Federbacke links':'Federbacke rechts',s*34,19,-118)
  for(const z of [-29,29]){
   rod(p,iron,[0,0,z],[-14*s,25,z],5)
   bevel(p,steel,-14*s,26,z,11,17,10,4)
   box(p,akzent,-8*s,28,z,3,7,8)
  }
  barrel(p,iron,0,0,7,74)
  return p
 })
 return (g,v)=>{
  const offen=v.reload?hub(v.rp,.11,.19,.81,.88):0
  for(let i=0;i<2;i++)backen[i].rotation.z=-seiten[i]*.42*offen
 }
}
