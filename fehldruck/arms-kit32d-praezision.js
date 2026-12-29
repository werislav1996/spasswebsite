// Drei DMRs und neun Präzisionswaffen. Bewegliche Aufnahmen folgen dem
// jeweiligen Bauteil auch beim Nachladen, beim Zurückspulen und im Spiel.
import {PI,K,coal,iron,steel,nickel,brass,leather,wood,box,bevel,cyl,barrel,ring,rod,screw} from './arms-mesh.js'
import {detailsPraezision} from './werkstatt-32d-praezision.js'

export const modellePraezision={svd,m14ebr,sg550sn,rifle,fern,m82,vss,s18,k31,wa2000,mosin,m95}

const seiten=[-1,1],R=PI/2,mint=0x7de9cd,gelb=0xfac34c,blau=0x314458
const rampe=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const hub=(t,a,b,c,d)=>rampe(t,a,b)*(1-rampe(t,c,d))
const name=f=>detailsPraezision[f.a.id].options[1].label
const mit=(f,neu,teil,bezeichnung,...ort)=>neu(f.beweglich(f,teil,bezeichnung),bezeichnung,...ort)
const pruefen=(v,a,b,c,d)=>v.weight*hub(v.u,a,b,c,d)
function greifen(v,ziel,x,y,z,druck){
 if(druck>0)v.detailHand=(off,track)=>track(off.g,ziel,x,y,z,.12,.29,.88,druck)
}

// Die Hubbacke greift beidseitig um den Schaft. Nach Abnahme der
// Schulterstütze bleibt nur der kurze Anschluss am Gehäuse sichtbar.
function svd(f,neu){
 const {q,akzent}=f
 const basis=neu(q,name(f),0,4,48)
 const sattel=neu(basis,'SVD · Führungen',0,0,100)
 const polster=neu(sattel,'SVD · Polster',0,29,0)
 for(const s of seiten){
  bevel(basis,iron,31*s,0,0,10,30,24,4)
  screw(basis,36*s,0,0,5)
  // Die kurzen Schienen überbrücken die Lücke zum Anschluss auch beim
  // Leichtschaft und verschwinden zusammen mit der abgenommenen Stütze.
  bevel(sattel,iron,s*30,0,-72,10,13,48,3)
  bevel(sattel,0x3a4532,s*28,1,0,12,19,110,5)
  for(const z of [-42,42]){
   cyl(sattel,coal,s*29,9,z,8,34)
   cyl(polster,steel,s*29,-17,z,5,34)
   screw(sattel,s*37,5,z)
  }
  for(let j=0;j<5;j++)box(sattel,j?nickel:akzent,s*37,6+5*j,-42,2,2,j%2?7:12)
  bevel(polster,leather,s*31,0,0,10,17,124,4)
  for(let j=-5;j<=5;j++)box(polster,0xaf774a,s*36,1,10*j,2,2,6)
  box(polster,akzent,s*36,-14,-35,3,3,13)
 }
 bevel(polster,coal,0,4,0,65,16,135,7)
 for(let j=-4;j<=4;j++)box(polster,K,0,12,13*j,53,2,7)
 return (g,v)=>{
  sattel.visible=g.schaft!=='none'
  sattel.position.z=g.schaft==='light'?85:100
  const bewegen=pruefen(v,.29,.41,.51,.66)
  polster.position.y+=bewegen*17
  if(sattel.visible)greifen(v,polster,-48,-23,-50,pruefen(v,.19,.3,.53,.64))
 }
}

function m14ebr(f,neu){
 const p=neu(f.q,name(f),0,-9,46)
 const taste=neu(p,'EBR · Rasttaste',0,0,42)
 for(const s of seiten){
  bevel(p,blau,31*s,0,0,15,39,33,5)
  bevel(p,iron,36*s,0,57,9,26,136,4)
  bevel(p,K,41*s,-3,55,4,11,115,2)
  for(let j=0;j<9;j++)box(p,j%4?steel:mint,42*s,9,7+12*j,3,j%4?4:8,3)
  for(const z of [-5,117])screw(p,42*s,0,z,4)
  // Beide Rastnasen fahren unter der Wangenauflage auf demselben Schlitten.
  bevel(taste,coal,s*45,-4,0,10,20,27,4)
  for(let j=-2;j<=2;j++)box(taste,j?steel:mint,s*50,-3,5*j,3,j?12:23,3)
  rod(taste,steel,[s*43,-7,10],[s*37,-12,34],4)
 }
 return (g,v)=>{
  const weg=pruefen(v,.22,.33,.5,.62)
  const kurz=g.schaft==='none'||g.schaft==='stumpf'||g.geklappt
  p.scale.z=kurz?.41:1
  taste.position.z+=weg*48
  greifen(v,taste,-61,-23,6,pruefen(v,.16,.25,.54,.64))
 }
}

function sg550sn(f,neu){
 const p=neu(f.q,name(f),0,-24,38)
 const lager=neu(p,'SG 550-1 · Gelenk',0,-63,192)
 const bein=neu(lager,'SG 550-1 · Heckstütze')
 const fuss=neu(bein,'SG 550-1 · Teleskopfuss',0,0,-67)
 for(const s of seiten){
  bevel(p,iron,s*28,0,0,9,20,29,4)
  screw(p,s*33,-2,0)
  bevel(lager,0x3e524c,s*24,7,0,11,29,35,5)
  rod(lager,steel,[s*22,13,0],[s*23,45,15],5)
  screw(lager,s*30,0,0,6)
  bevel(bein,coal,s*14,0,-31,9,15,68,4)
  for(let j=1;j<5;j++)box(bein,j===1?f.akzent:steel,s*19,0,-12*j,2,9,4)
 }
 cyl(lager,iron,0,0,0,8,52,0,0,R)
 barrel(bein,iron,0,-60,12,13)
 barrel(fuss,nickel,0,17,7,37)
 bevel(fuss,K,0,0,0,45,22,13,4)
 for(let j=-2;j<=2;j++)box(fuss,iron,j*8,0,-7,4,18,3)
 return (g,v)=>{
  lager.visible=g.schaft!=='none'
  // Die kurze Kappe trägt das Gelenk direkt unter dem Schaftrücken.
  const kurz=g.schaft==='stumpf'
  lager.position.set(0,kurz?-51:-63,kurz?72:192)
  lager.scale.setScalar(kurz?.78:1)
  const winkel=pruefen(v,.21,.35,.54,.65)
  bein.rotation.x=-1.49*winkel
  fuss.position.z-=pruefen(v,.35,.41,.49,.55)*22
  if(lager.visible)greifen(v,fuss,-36,-19,0,pruefen(v,.14,.25,.51,.63))
 }
}

function rifle(f,neu){
 const rahmen=neu(f.q,name(f),0,-25,-40)
 const nocke=mit(f,neu,f.a.slide,'M700 · Mitnehmer',34,7,-64)
 for(const s of seiten){
  bevel(rahmen,blau,s*29,0,0,13,20,181,5)
  for(let j=-2;j<=2;j++){
   const z=31*j
   bevel(rahmen,K,s*36,-1,z,3,9,21,1)
   box(rahmen,steel,s*38,-4,z,2,2,16)
  }
  for(const z of [-83,83])screw(rahmen,s*36,0,z,4)
 }
 bevel(rahmen,iron,34,12,25,8,8,118,3)
 for(let j=0;j<=10;j++)box(rahmen,j%5?steel:f.akzent,39,11,-24+j*10,2,j%5?5:9,3)
 bevel(nocke,steel,0,0,0,17,20,20,4)
 box(nocke,coal,9,-5,0,5,22,14)
 box(nocke,f.akzent,12,-7,0,4,20,5)
 // Die Schiene steht fest. Den vollständigen Hub bestimmt die Kammer.
 return ()=>{}
}

function fern(f,neu){
 const p=neu(f.q,name(f),-30,0,59)
 const schiene=neu(p,'AWM · Schiene',0,0,86)
 const polster=neu(schiene,'AWM · Wange',0,28,0)
 const rad=neu(schiene,'AWM · Verstellrad',-14,9,-22)
 bevel(p,blau,0,0,0,12,31,32,5)
 screw(p,-7,0,0,5)
 bevel(schiene,iron,-2,-1,0,13,19,147,4)
 for(const z of [-44,44]){
  cyl(schiene,coal,-5,4,z,8,36)
  cyl(polster,steel,-5,-15,z,5,30)
  screw(schiene,-13,1,z)
 }
 bevel(polster,0x284c4d,-4,1,0,15,21,131,7)
 bevel(polster,coal,9,10,0,36,11,137,5)
 for(let j=-5;j<=5;j++)box(polster,j?iron:mint,-12,1,j*10,2,13,5,.27)
 cyl(rad,coal,0,0,0,17,15,0,0,R)
 for(let j=0;j<12;j++){
  const a=j*PI/6
  box(rad,j?steel:mint,-3,15*Math.cos(a),15*Math.sin(a),12,4,4,a)
 }
 screw(rad,-8,0,0,5)
 return (g,v)=>{
  schiene.visible=g.schaft!=='none'&&g.schaft!=='stumpf'
  const weg=f.a.slide.position.z/123
  const hoehe=g.schaft==='precision'||g.schaft==='pad'||g.schaft==='brace'?8:0
  polster.position.y+=hoehe-16*weg
  rad.rotation.x=-1.78*weg
  // Die serienmässige Kit-Backe fährt im selben Sattel mit.
  f.q.anzeige.backe.position.y-=16*weg
 }
}

function m82(f,neu){
 const b=neu(f.q,name(f),0,6,-576)
 const ringe=mit(f,neu,f.a.returning,'M82 · Laufbund',0,6,-660)
 ring(b,iron,0,0,0,32,5)
 for(const s of seiten){
  // Der gelbe Bund hat aussen Radius 31. Im Bügel bleibt ringsum Luft.
  for(const j of seiten)rod(b,blau,[s*30,20*j,4],[s*30,20*j,-106],4)
  for(let j=0;j<=6;j++){
   const z=-36-j*8
   box(b,j%3?steel:gelb,s*34,20,z,3,j%3?6:12,3)
  }
  screw(b,s*33,0,-3,5)
 }
 ring(b,coal,0,0,-105,30,4)
 barrel(ringe,K,0,0,27,23)
 for(const z of [-9,0,9])ring(ringe,z?steel:gelb,0,0,z,27,z?2:4)
 return ()=>{}
}

function vss(f,neu){
 // Die drei Ringe des Integraldämpfers und die Schlitze der neuen
 // Schale bleiben von vorn einsehbar. Der Scharnierstift bleibt stehen.
 const basis=neu(f.q,name(f),0,8,-402)
 const klappe=neu(basis,'VSS · Hitzeschild',-11,-30,0)
 const lasche=neu(klappe,'VSS · Lasche',-4,59,42)
 for(const s of seiten){
  ring(basis,iron,0,0,s*69,28,4)
  bevel(basis,coal,-10,-26,s*68,17,12,12,3)
 }
 barrel(basis,steel,-30,0,4,155,-11)
 for(const s of seiten)barrel(klappe,coal,0,s*51,6,25)
 for(let j=0;j<5;j++){
  const a=(j-2)*.52,x=-34*Math.cos(a),y=30+34*Math.sin(a)
  for(const z of [-54,-18,18,54]){
   const breite=Math.abs(z)===54?22:9
   box(klappe,f.c,x,y,z,5,19,breite,0,0,-a)
  }
  box(klappe,j===2?blau:f.c,x,y,0,5,8,127,0,0,-a)
 }
 bevel(lasche,iron,0,2,0,24,8,15,3)
 for(let j=-2;j<=2;j++)box(lasche,j?coal:mint,j*4,6,0,2,2,12)
 return (g,v)=>{
  lasche.rotation.z=-.8*pruefen(v,.22,.31,.62,.68)
  klappe.rotation.z=1.09*pruefen(v,.31,.43,.55,.66)
  greifen(v,lasche,-27,2,23,pruefen(v,.16,.3,.53,.65))
 }
}

function s18(f,neu){
 const p=neu(f.q,name(f),-55,50,-125)
 const hebel=neu(p,'S18 · Doppelhebel',-5,2,0)
 const bruecke=neu(hebel,'S18 · Drucksteg',-19,0,0)
 barrel(p,steel,2,0,6,157,-5)
 for(const s of seiten){
  bevel(p,iron,3,-2,71*s,23,19,12,4)
  barrel(hebel,coal,0,53*s,9,21)
  bevel(hebel,f.c,-12,0,s*54,24,12,12,4)
  bevel(hebel,steel,-18,-6,s*54,13,20,12,4)
  screw(hebel,-25,-7,s*54,4)
 }
 bevel(bruecke,K,0,3,0,18,10,109,4)
 for(let j=-5;j<=5;j++)box(bruecke,j===0?f.akzent:steel,0,9,j*9,13,3,4)
 return (g,v)=>{
  const offen=v.reload?hub(v.rp,.13,.2,.619,.69):0
  hebel.rotation.z=-1.14*offen
  bruecke.rotation.z=.44*offen
 }
}

function k31(f,neu){
 f.detailBezug=f.a.slide
 const griff=mit(f,neu,f.a.slide,name(f),47,16,-16)
 barrel(griff,iron,0,0,13,10)
 ring(griff,nickel,0,0,0,13,2)
 for(const s of seiten){
  barrel(griff,0x764128,0,s*17,13,21)
  barrel(griff,leather,0,s*27,12,4)
  barrel(griff,brass,0,s*29,7,2)
  for(let j=0;j<12;j++){
   const a=j*PI/6
   box(griff,j===0?f.akzent:wood,13*Math.sin(a),13*Math.cos(a),s*17,4,3,17,0,0,-a)
  }
 }
 // Die Griffrolle sitzt am geradlinig bewegten Schlitten. Sie übernimmt
 // dessen Weg auch beim Laden mit der Schweizer Ladehilfe.
 return ()=>{}
}

function wa2000(f,neu){
 const flanke=neu(f.q,name(f),-34,-21,10)
 const ablage=neu(flanke,'WA 2000 · Daumenauflage',-13,8,0)
 bevel(flanke,leather,0,-4,0,16,41,83,6)
 bevel(flanke,wood,-7,-4,0,9,38,74,3)
 for(let j=-2;j<=2;j++){
  rod(flanke,j%2?0xb77847:0x6e3921,[-12,j*5-5,-33],[-12,j*6-1,31],1.1)
 }
 for(const s of seiten){
  barrel(flanke,iron,8,s*29,6,16,-13)
  screw(flanke,-12,-10,s*29,3)
 }
 barrel(ablage,steel,0,0,4,71)
 bevel(ablage,coal,0,-13,0,9,28,40,4)
 bevel(ablage,0x754027,-5,-14,0,6,24,39,2)
 for(let j=-2;j<=2;j++)box(ablage,j?leather:brass,-8,-14,7*j,2,19,3)
 return (g,v)=>{
  ablage.rotation.z=-1.43*pruefen(v,.23,.365,.51,.637)
  greifen(v,ablage,-34,-14,12,pruefen(v,.15,.27,.51,.64))
 }
}

function mosin(f,neu){
 const bett=neu(f.q,name(f),0,-20,-35)
 const zeiger=mit(f,neu,f.a.neu.zug,'M91/30 · Spannzeiger')
 for(const s of seiten){
  bevel(bett,blau,28*s,1,0,13,23,164,5)
  for(let j=-2;j<=2;j++){
   const z=26*j
   box(bett,K,s*35,4,z,2,9,17,.07)
   box(bett,iron,s*36,0,z,2,3,13)
  }
  for(const z of [-73,74])screw(bett,s*35,3,z,4)
 }
 // Die Kerbe liegt in geschlossener Stellung unter dem roten Index.
 bevel(bett,iron,32,15,19,10,15,31,4)
 box(bett,f.akzent,38,16,19,3,11,4)
 barrel(zeiger,K,0,0,13,26)
 for(const z of [-12,12])ring(zeiger,nickel,0,0,z,13,2)
 bevel(zeiger,f.akzent,0,-13,0,12,17,7,3)
 box(zeiger,coal,6,-12,0,3,4,4)
 return ()=>{}
}

function m95(f,neu){
 const p=neu(f.q,name(f),0,-44,120)
 const klinke=neu(p,'M95 · Heckklinke',39,-3,53)
 // Die mittlere Öffnung bleibt für die breiteste Bodenplatte frei.
 for(const s of seiten){
  bevel(p,iron,37*s,-5,0,10,21,148,4)
  box(p,f.c,s*43,-13,0,8,13,153,0,0,s*.32)
  bevel(p,coal,0,-6,s*71,74,16,10,4)
  for(let j=-3;j<=3;j++)box(p,j?K:f.akzent,s*47,-10,14*j,3,13,5,.28)
  screw(p,s*43,-5,-61,4)
 }
 cyl(p,steel,43,-3,53,8,17,0,0,R)
 bevel(klinke,coal,13,0,-21,11,15,56,4)
 bevel(klinke,iron,12,-7,-43,14,16,15,4)
 for(const j of [-1,0,1])box(klinke,j?steel:f.akzent,19,0,-32+6*j,3,11,4)
 screw(klinke,19,0,0,5)
 return (g,v)=>{
  klinke.rotation.x=v.reload?-.62*hub(v.rp,.12,.2,.619,.69):0
 }
}
