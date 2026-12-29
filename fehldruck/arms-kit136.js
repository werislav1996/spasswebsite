import {PI,K,coal,iron,steel,brass,cyl,rod,bevel,box,ring,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {details142} from './werkstatt-142.js'
import {details138} from './werkstatt-138.js'
import {details136} from './werkstatt-136.js'
import {teilung200} from './bewegung44.js'

// Gehäusebreite am Aufnahmepunkt, Höhe, Tiefe und Teilung der Anzeige.
const lager={
 steinwaechter:[43,2,-78,8],gletscher:[42,7,-104,7],metalstorm:[48,7,-133,6],alpenblick:[142,7,-58,3],
 murmeltier:[150,0,-39,6],gotthard:[40,6,-97,8],
 chronos:[21,10,-59,5],gaemse:[34,11,-54,6],javelin:[114,66,-92,8],
 intervention:[32,6,-153,teilung200],tomahawk:[19,-8,-53,1],billard:[34,19,-95,5],
 hornisse:[128,-1,-39,5],m2:[56,8,-239,8]
}
export const anker136=Object.fromEntries(Object.entries(lager).map(([id,[x,y,z]])=>[id,[-x-9,y,z]]))
export function kit136(f,{riegel}){
 const {a,q,t}=f,{id}=a,[x,y,z,n]=lager[id],l=Math.max(48,n*8+10)
 const c=f.c=t?0x263842:0x816c47,ak=f.akzent=t?0x67f4df:0xffc055
 for(const s of [-1,1]){
  const rand=s>0?(id==='alpenblick'?41:id==='murmeltier'?48:id==='hornisse'?41:id==='javelin'?67:x):x
  bevel(q,c,s*rand,y-5,z,12,32,l+18,6)
  for(const d of [-1,1])screw(q,s*(rand+6),y,z+d*(l/2+3),3.1)
  for(let i=0;i<(t?6:3);i++)box(q,t?iron:steel,s*(rand+6),y-12,z+(i-(t?2.5:1))*7,3,9,4,.33)
 }
 // Der Schieber braucht auch am untersten Strich der Rundskala Luft.
 const rund=id==='javelin'||id==='intervention'
 if(rund)bevel(q,c,-x,y-18,z,12,21,55,4)
 riegel(f,x+7,y-(rund?26:13),z)
 if(!t)return
 f.detailBau=(_,neu)=>{
  const p=neu(q,(details136[id]??details138[id]??details142[id]).options[1].label,-x-8,y+1,z)
  if(rund){
   bevel(p,K,0,0,0,9,34,35,6)
   ring(p,iron,-5,0,0,14,2,0,PI/2)
  }else bevel(p,coal,0,0,0,9,15,l,3)
  const bewegen=mechanik[id](p,a)
  // Alle Striche teilen einen Puffer. Das erste Feld der GL06 ist
  // die Mittelmarke, die auch beim Direktschuss stehen bleibt.
  const feld=teil(p,'Skala · '+id,-5,0,0)
  for(let i=0;i<n;i++){
   const winkel=2*PI*i/n
   const j=id==='billard'?(i+2)%n:i
   box(feld,ak,0,rund?11*Math.cos(winkel):0,rund?11*Math.sin(winkel):(j-(n-1)/2)*8,
    3,rund?5:9,n===1?32:rund?4:5,rund?winkel:0)
   if(!i)feld.userData.indices=feld.userData.build.i.length
  }
  return (g,v,druck,blick)=>{
   const w=v.waffe
   let anzahl=n
   switch(id){
   case 'gletscher':case 'alpenblick':case 'steinwaechter':anzahl=n*g.mag/v.cap;break
   case 'metalstorm':anzahl=g.salven142||3;break
   case 'murmeltier':anzahl=n*v.akku138;break
   case 'gotthard':anzahl=n*v.ladung138;break
   case 'chronos':anzahl=w.marken136?.length||n*g.mag/v.cap;break
   case 'gaemse':if(w.seil136)anzahl=1+Math.floor((w.seil136.art==='gegner'?w.seil136.laufzeit||0:v.t-w.seil136.start)*9)%n;break
   case 'javelin':anzahl=w.sucher136?n*w.sucher136.fortschritt:g.mag?n:0;break
   case 'tomahawk':anzahl=g.beil136!==false?1:0;break
   case 'billard':if(w.direkt136)anzahl=1;break
   case 'hornisse':anzahl=v.drohne136?n*(1-v.drohne136.zeit/(v.drohne136.limit||18)):g.mag?n:0;break
   case 'm2':anzahl=n*g.mag/v.cap;break
   }
   const striche=Math.min(n,Math.max(0,Math.ceil(anzahl)))
   feld.children[0].geometry.setDrawRange(0,striche*feld.userData.indices)
   feld.visible=striche>0
   bewegen(g,v,druck,blick)
  }
 }
}

// Alle Wege sind im lokalen Bezug des Kit-Teils. Kein Integrator und
// keine zusätzliche Uhr, damit der Player jeden Takt direkt anfahren kann.
function achse(p,y,z,r,name){
 const rad=teil(p,name,-7,y,z)
 cyl(rad,iron,1,0,0,r,7,0,0,PI/2)
 screw(rad,-3,0,0,r*.46)
 return rad
}
function schieber(p,name,span){
 const q=teil(p,name,-9,-7,-span)
 box(q,brass,0,0,0,5,6,7)
 return (g,v,d,b)=>{q.position.z=span*(2*(g.id==='metalstorm'?(g.salven142||3)/6:g.mag/v.cap)-1)-4*b}
}
const mechanik={
 steinwaechter:p=>schieber(p,'Steinwächter · Gurtstand',28),
 gletscher:p=>schieber(p,'Gletscher · Druckstufe',24),
 metalstorm:p=>schieber(p,'Metal Storm · Salvenlänge',20),
 alpenblick:p=>schieber(p,'Alpenblick · Einsatzmarke',9),
 murmeltier(p){
  const q=achse(p,3,-30,8,'Murmeltier · Akkustand')
  rod(q,brass,[0,0,0],[0,0,10],2)
  return (g,v)=>{q.rotation.x=2.45*(1-v.akku138)}
 },
 gotthard(p){
  const q=teil(p,'Gotthard · Ladekontakt',-9,-7,-28)
  box(q,brass,0,0,0,5,5,7)
  return (g,v)=>{q.position.z=-28+56*v.ladung138}
 },
 chronos(p,a){
  // Die Klinke läuft in einer Nut über den fünf Fokusmarken.
  bevel(p,iron,0,9,0,9,6,44,2)
  const q=teil(p,'Chronos · Fokusklinke',-6,9,0)
  bevel(q,steel,0,0,0,7,8,10,2)
  box(q,brass,-3,-2,0,3,6,3)
  return (g,v,d,b)=>{q.position.z=Math.min(16,-16+8*(v.waffe.marken136?.length||0)+.66*a.slide.position.z+9*b)}
 },
 gaemse(p,a){
  const q=achse(p,2,29,10,'Gämse · Führungsrolle')
  ring(q,brass,-3,0,0,7,1,0,PI/2)
  for(let j=0;j<4;j++)box(q,steel,-4,0,0,3,17,2,j*PI/4)
  return (g,v,d,b)=>{q.rotation.x=-a.neu.spule.rotation.x*1.7-.42*b}
 },
 javelin(p,a){
  const q=teil(p,'Javelin · Sucherfassung',-8,0,0)
  ring(q,steel,0,0,0,17,2,0,PI/2)
  for(let j=0;j<3;j++){
   const t=j*2*PI/3
   box(q,j?iron:brass,0,18*Math.cos(t),18*Math.sin(t),7,5,9,t)
  }
  return (g,v,d,b)=>{q.rotation.x=PI*(v.waffe.sucher136?.fortschritt||0)+a.neu.traeger.position.x*.003+.5*b}
 },
 intervention(p,a){
  const q=achse(p,0,0,6,'M200 · Rastzeiger')
  rod(q,brass,[-4,2,0],[-4,8,0],1.6)
  for(let j=0;j<4;j++)box(q,steel,0,0,0,6,14,1.6,j*PI/4)
  return ()=>{q.rotation.x=a.neu.rad.rotation.x}
 },
 tomahawk(p){
  const q=achse(p,1,21,6,'Tomahawk · Fangbügel')
  rod(q,steel,[0,0,0],[0,9,-9],2.7)
  rod(q,steel,[0,9,-9],[0,9,-30],2.7)
  box(q,brass,0,9,-30,7,7,8)
  return (g,v,d,b)=>{q.rotation.x=(g.beil136===false?.89:0)+.28*b+.22*d}
 },
 billard(p,a){
  // Die zweite Wange zeigt die tatsächliche Öffnung des Kipplaufs.
  const q=achse(p,2,-21,6,'GL06 · Kippsegment')
  rod(q,brass,[0,0,0],[0,9,9],2.4)
  bevel(q,steel,0,9,18,6,5,23,2)
  return (g,v,d,b)=>{q.rotation.x=-a.neu.scharnier.rotation.x-.2*(a.neu.wahl.rotation.x+.12)+.14*b}
 },
 hornisse(p,a){
  const q=teil(p,'Hornisse · Dockschloss',-5,9,0)
  for(const s of [-1,1])bevel(q,steel,0,0,s*16,8,7,10,2)
  bevel(q,iron,0,2,0,8,6,29,2)
  return (g,v,d,b)=>{q.position.z=12*Math.min(1,Math.abs(a.neu.drohne.position.z+189)/90)+5*b-3*d}
 },
 m2(p,a){
  bevel(p,iron,0,10,0,9,7,72,2)
  const q=teil(p,'M2 · Vorschubklinke',-6,9,0)
  for(const s of [-1,1]){
   bevel(q,steel,0,0,s*16,8,8,15,2)
   box(q,brass,-3,0,s*16+5,3,9,3,-.24)
  }
  rod(q,steel,[0,1,-12],[0,1,12],3)
  return (g,v,d,b)=>{q.position.z=.17*a.slide.position.z+10*b-9*v.loading}
 }
}
