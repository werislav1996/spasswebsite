// 3.2c · Bewegliche Beschläge folgen direkt dem Schlitten, der Trommel
// oder dem Hahn. So stimmen auch Einzelschritte und die zweite Hand.
import {PI,K,coal,iron,steel,nickel,brass,wood,group,bevel,box,cyl,barrel,rod,ring,screw,streak} from './arms-mesh.js'
import {detailsKurz} from './werkstatt-32c-kurz.js'

export const modelleKurz={pistol,compact,eagle,g18,b93,c96,p08,vp9,m92,p210,revolver,sw500,saa,rhino}
const seiten=[-1,1],R=PI/2,mint=0x73f0ce,gelb=0xffc449
const rampe=(t,a,b)=>{const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n)}
const bezeichnung=f=>detailsKurz[f.a.id].options[1].label
const mit=(f,neu,el,name=bezeichnung(f))=>neu(f.beweglich(f,el,name),name)
const mitgefuehrt=()=>{}

function pistol(f,neu){
 const lauf=mit(f,neu,f.a.slide)
 const index=neu(f.q,'Brückenindex')
 for(const s of seiten){
  bevel(lauf,iron,s*24,13,-64,6,16,64,2)
  for(let j=0;j<7;j++){
   const lang=j===1||j===5
   box(lauf,lang?gelb:nickel,s*27,13,-35-j*9,2,lang?15:8,lang?5:3)
  }
  // Das feststehende Dreieck bleibt vor der Skala, auch ohne Rotpunkt.
  rod(index,iron,[s*23,-9,-38],[s*32,10,-39],4)
  box(index,coal,s*31,9,-39,6,16,11)
  for(const v of seiten)box(index,gelb,s*34,8+v*3,-39,2,9,3,-.62*v)
 }
 return mitgefuehrt
}

function compact(f,neu){
 const {a}=f,p=neu(f.q,bezeichnung(f),0,-101,17),x=-a.side
 // Der Schacht bleibt unten offen für beide Magazinlängen.
 for(const s of seiten){
  bevel(p,iron,21*s,0,0,8,14,53,3)
  box(p,coal,0,0,s*24,38,13,6)
  box(p,steel,23*s,-4,0,8,5,54)
  screw(p,s*25,1,16,3)
 }
 const rast=group(p,x*24,2,-15)
 rast.name='Magazinraste'
 cyl(rast,coal,0,0,0,7,8,0,0,R)
 bevel(rast,steel,x*4,-2,8,5,10,22,2)
 box(rast,mint,x*7,-2,14,2,8,5)
 return (g,v)=>{
  const [,,z]=a.magHome
  const abstand=teil=>teil.visible?Math.hypot(teil.position.y-a.magHome[1],teil.position.z-z):Infinity
  const frei=rampe(Math.min(abstand(a.mag),abstand(a.spare)),0,26)
  rast.rotation.x=.54*Math.max(frei,v.pruefen*.5)
 }
}

function eagle(f,neu){
 const schale=mit(f,neu,f.a.slide)
 for(const s of seiten){
  bevel(schale,coal,31*s,16,-2,7,31,62,3)
  for(let j=0;j<5;j++){
   const z=19-11*j
   box(schale,j===4?brass:steel,35*s,16,z,5,27,6,.23)
   box(schale,iron,38*s,16,z,2,19,3,.23)
  }
  screw(schale,s*35,7,25,3)
 }
 // Die Rippen laufen nach hinten. Der vordere Laufmantel steht dabei still.
 return mitgefuehrt
}

function g18(f,neu){
 const schalter=f.q.getObjectByName('Feuerwahlschalter'),s=-f.a.side
 const griff=neu(schalter,bezeichnung(f)),punkte=neu(f.q,'Feuerwahlpunkte')
 bevel(griff,coal,s*10,0,-13,7,11,35,3)
 cyl(griff,steel,s*12,0,0,7,6,0,0,R)
 screw(griff,s*16,0,0,3)
 for(let j=0;j<4;j++)box(griff,j===3?mint:steel,s*14,0,-11-5*j,3,9,3)
 bevel(punkte,iron,s*27,-10,-26,7,34,24,3)
 for(const z of [-33,-26,-19])cyl(punkte,mint,s*31,2,z,2.5,3,0,0,R)
 cyl(punkte,nickel,s*31,-22,-33,3,3,0,0,R)
 return (g,v)=>{
  const phase=v.umschalten??1,feuer=g.fireMode==='single'?1-phase:phase
  schalter.rotation.x=-.35+.7*feuer
 }
}

function b93(f,neu){
 const {a}=f,griff=a.hands.fold
 const pad=mit(f,neu,griff,'Griffschalen')
 const halter=neu(f.q,'Seitenlasche',-29*a.side,-9,-154)
 bevel(halter,iron,0,0,0,32,18,33,3)
 for(const z of [-10,10])screw(halter,-16*a.side,0,z,3)
 const anzeige=neu(f.q,bezeichnung(f)),felder=[]
 for(const s of seiten){
  bevel(pad,coal,s*18,-41,0,6,62,26,3)
  for(let j=0;j<7;j++)box(pad,j===5?brass:iron,s*21,-17-8*j,0,3,5,26,.13)
  bevel(anzeige,coal,s*25,-12,-99,7,17,52,3)
 }
 for(let j=0;j<3;j++){
  const p=group(anzeige,0,-12,-83-j*16)
  p.name='Salvenfeld '+(j+1)
  for(const s of seiten){
   box(anzeige,steel,s*29,-12,p.position.z,3,12,10)
   box(p,mint,s*31,0,0,3,10,8)
  }
  felder.push(p)
 }
 const hand=a.side<0?'L':'R'
 return (g,v)=>{
  halter.visible=g.support==='fold'&&a.laser.visible
  // Die drei Felder gehören zur laufenden Salve der eigenen Hand.
  let n=0,zeit=null
  if(v.age<.19)for(let j=v.impulse.length-1;j>=0;j--){
   const e=v.impulse[j]
   if(e.hand!==hand||e.under)continue
   if(zeit!==null&&zeit-e.time>.1)break
   zeit=e.time
   if(++n===3)break
  }
  felder.forEach((p,i)=>p.visible=i<n)
  const t=v.zeit32c
  if(t!=null&&g.support==='fold'&&!g.akimbo)
   griff.rotation.x=1.36*(1-rampe(t,.09,.36)+rampe(t,1.06,1.36))
 }
}

function c96(f,neu){
 const wangen=neu(f.q,bezeichnung(f))
 const hebel=mit(f,neu,f.a.slide,'Verschlussring')
 for(const s of seiten){
  bevel(wangen,wood,28*s,-35,-88,8,50,66,4)
  for(let j=0;j<6;j++)streak(wangen,j%2?0x693320:0xc6814e,32.4*s,-16-j*7,-86-j,48-j*2,2,.1)
  for(const z of [-111,-65])screw(wangen,s*32,-34,z,4)
  bevel(wangen,brass,s*26,-8,-88,11,5,67,2)
  bevel(hebel,steel,15*s,17,13,7,18,26,3)
  for(let j=0;j<4;j++)box(hebel,coal,19*s,17,3+6*j,2,13,3,.14)
 }
 ring(hebel,brass,0,17,26,15,2.5)
 return g=>{
  if(g.optic==='iron')return
  // Die hintere Aufnahme lässt vor dem Glas Platz für den Ladestreifen.
  // mount() setzt beide Positionen vor jeder Pose wieder auf den Grundwert.
  f.a.optik.position.z+=35
  f.a.points.optic.position.z+=35
  f.a.points.zoom.position.z+=35
 }
}

function p08(f,neu){
 const {knie,gelenk}=f.a.neu
 const hinten=mit(f,neu,knie),vorn=mit(f,neu,gelenk,'Vorderband')
 for(const p of [hinten,vorn])for(const s of seiten){
  // Die Bänder enden jeweils am eigenen Lager. Der Mittelsteg bleibt frei.
  bevel(p,iron,s*16,2,-17,6,14,30,3)
  box(p,p===hinten?nickel:brass,19*s,3,-17,3,5,24)
  ring(p,brass,s*25,0,0,9,2,0,R)
  screw(p,s*19,0,-25,3)
 }
 return mitgefuehrt
}

function vp9(f,neu){
 const p=mit(f,neu,f.a.slide)
 ring(p,steel,0,14,55,21,3)
 for(let j=0;j<20;j++){
  const u=j*PI/10
  box(p,j?iron:mint,-22*Math.sin(u),14+22*Math.cos(u),53,5,5,11,0,0,u)
 }
 barrel(p,iron,14,60,14,4)
 barrel(p,K,14,62,8,3)
 box(p,mint,0,27,63,5,16,3)
 return mitgefuehrt
}

function m92(f,neu){
 const hahn=mit(f,neu,f.a.neu.hahn)
 for(const s of seiten){
  rod(hahn,iron,[s*5,0,0],[s*9,12,12],3)
  ring(hahn,brass,s*8,15,15,9,2.5,0,R)
  cyl(hahn,steel,s*8,1,1,5,6,0,0,R)
  screw(hahn,s*12,1,1,2.5)
 }
 // Der lange Ring klappt beim Rücklauf unter die hintere Schlittenkante.
 // Auch bei offen gehaltenem Verschluss bleibt die Auflage unten.
 return ()=>{
  f.a.neu.hahn.rotation.x=1.42*rampe(f.a.slide.position.z,0,24)
 }
}

function p210(f,neu){
 const p=neu(f.q,bezeichnung(f)),lauf=mit(f,neu,f.a.slide,'Sportmarken')
 for(const s of seiten){
  bevel(p,iron,24*s,26,-8,9,9,53,3)
  for(const z of [-38,16]){
   rod(p,coal,[s*20,-10,z],[s*25,26,-8+(z+8)*.71],4)
   screw(p,25*s,-8,z,3)
  }
  // Frei bleibender Durchblick bei allen Visiervarianten.
  bevel(p,steel,17*s,30,15,19,8,9,3)
  box(p,mint,10*s,33,19,4,4,4)
  box(p,mint,29*s,26,-17,3,7,4)
  for(let j=0;j<3;j++)box(lauf,j===1?mint:steel,21*s,13,-31+10*j,3,13,5,.21)
 }
 cyl(p,iron,-31,22,11,5,14,0,0,R)
 const rad=group(p,-38,22,11)
 rad.name='Höhenverstellung'
 cyl(rad,steel,0,0,0,8,6,0,0,R)
 cyl(rad,coal,-4,0,0,5,3,0,0,R)
 for(let j=0;j<8;j++){
  const u=j*PI/4
  box(rad,j?iron:mint,-1,8*Math.cos(u),8*Math.sin(u),7,3,3,u)
 }
 return (g,v,druck,blick,pruefung)=>rad.rotation.x=.78*pruefung
}

function revolver(f,neu){
 const stern=mit(f,neu,f.a.ejector)
 barrel(stern,iron,0,44,9,5)
 ring(stern,brass,0,0,46,7,2)
 for(let j=0;j<6;j++){
  const u=(j+.5)*PI/3
  box(stern,brass,15*Math.sin(u),15*Math.cos(u),44,4,21,4,0,0,-u)
  barrel(stern,nickel,24*Math.cos(u),44,3,5,24*Math.sin(u))
 }
 return mitgefuehrt
}

function sw500(f,neu){
 const kragen=mit(f,neu,f.a.neu.trommel)
 const aus=mit(f,neu,f.a.neu.stift,'Druckstück')
 barrel(aus,coal,0,-102,9,16)
 for(let j=0;j<3;j++)barrel(aus,brass,0,-98-j*5,10,2)
 for(let j=0;j<5;j++){
  const u=j*2*PI/5,x=Math.sin(u),y=Math.cos(u)
  ring(kragen,nickel,20*x,20*y,42,10,1.8)
  box(kragen,brass,33*x,33*y,38,8,8,9,0,0,-u)
 }
 return mitgefuehrt
}

function saa(f,neu){
 const {klappe,hahn,walze}=f.a.neu
 const p=mit(f,neu,klappe),h=mit(f,neu,hahn,'Hahnauflage'),ringband=mit(f,neu,walze,'Rastkranz')
 bevel(p,wood,-4,4,3,13,29,7,2)
 for(let j=0;j<5;j++)box(p,j===4?brass:steel,-5,-7+j*5,7,13,3,3)
 bevel(h,iron,0,20,19,21,10,10,3)
 for(let j=0;j<4;j++)box(h,j===3?brass:nickel,0,25,15+3*j,20,3,1.5)
 ring(ringband,brass,0,0,22,27,1.5)
 for(let j=0;j<6;j++){
  const u=j*PI/3
  box(ringband,j?steel:brass,28*Math.sin(u),28*Math.cos(u),20,10,5,12,0,0,-u)
 }
 return mitgefuehrt
}

function rhino(f,neu){
 const p=mit(f,neu,f.a.neu.walze)
 const felder=f.a.neu.kammern.map((k,j)=>{
  const u=j*PI/3
  const feld=group(p,28*Math.sin(u),28*Math.cos(u),27)
  feld.name='Kammerfenster '+(j+1)
  feld.rotation.z=-u
  bevel(feld,K,0,0,0,15,10,14,2)
  box(feld,steel,0,0,7,12,7,2)
  const marke=group(feld)
  box(marke,mint,0,0,8,9,5,3)
  box(marke,mint,0,5,1,9,2,13)
  return marke
 })
 return g=>{
  const geladen=f.a.side<0?g.left:g.mag
  felder.forEach((feld,j)=>feld.visible=j<geladen&&f.a.neu.kammern[j].visible)
 }
}
