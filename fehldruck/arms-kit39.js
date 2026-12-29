// Kit II · Die beweglichen Einlagen beziehen ihren Hub von den echten
// Gelenken. Auch beim Rückwärtsspulen kommt keine zweite Uhr ins Spiel.
import {PI,K,coal,iron,steel,nickel,brass,leather,box,cyl,rod,ring,bevel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {kammern128,seiten128} from './mechanik128.js'

const seiten=[-1,1]
const reihe=(n,bau)=>Array.from({length:n},(_,i)=>bau(i))
const klemme=x=>Math.min(1,Math.max(0,x))
function zapfen(p,y,z,r){
 cyl(p,coal,-3,y,z,r,9,0,0,PI/2)
 screw(p,-8,y,z,r*.53)
}

function luchs(p,a){
 // Die obere Klinke bewegt sich mit dem Spannhebel, die untere
 // Andruckrolle schiebt sich mit abnehmendem Vorrat nach oben.
 for(const y of [-5,9])bevel(p,steel,0,y,0,8,5,71,2)
 for(const z of [-32,32])bevel(p,iron,0,2,z,10,18,8,2)
 const greifer=teil(p,'Luchs · Sperrklinke',-6,9,24)
 rod(greifer,iron,[0,0,0],[0,8,-15],4)
 rod(greifer,steel,[0,8,-15],[0,6,-37],4)
 box(greifer,coal,0,3,-35,7,10,5)
 zapfen(greifer,0,0,5)
 const rolle=teil(p,'Luchs · Andruckrolle',-5,2,0)
 cyl(rolle,brass,0,0,0,6,8,0,0,PI/2)
 box(rolle,K,-4,0,0,2,2,10)
 for(let i=-3;i<=3;i++)box(p,coal,-5,-5,i*8,3,4,2)
 return (g,v,d,blick)=>{
  const anteil=g.mag/v.cap
  greifer.rotation.x=-.53*a.neu.spanner.rotation.x-.12*blick
  rolle.position.z=23-46*anteil
  rolle.rotation.x=4*PI*anteil+2*a.neu.spanner.rotation.x
 }
}
function nitro(p,a){
 // Die Schieber stehen am geschlossenen Laufpaar bündig. Beim Abkippen
 // wird der Weg der beiden Auszieher an der Seitenplatte sichtbar.
 bevel(p,iron,0,4,0,11,25,64,6)
 const zuege=seiten.map((s,i)=>{
  const y=5+6*s
  bevel(p,K,-5,y,0,4,10,48,3)
  const q=teil(p,'Nitro · Auszieher '+(i+1),-8,y,0)
  bevel(q,steel,0,0,0,6,8,32,2)
  box(q,coal,-1,0,14,8,10,5)
  const stift=teil(q,'Kammerstift',-3,0,-9)
  cyl(stift,brass,0,0,0,3,4,0,0,PI/2)
  return {q,stift}
 })
 for(const z of [-27,27])screw(p,-5,5,z,3)
 return (g,v,d,blick)=>{
  const seite=seiten128(g)
  for(const [i,{q,stift}] of zuege.entries()){
   const boden=a.neu.kammern[i]
   q.position.z=-5-16*a.neu.gelenk.rotation.x+klemme((boden.position.z+10)/16)*6
   stift.visible=seite[i].n>0
  }
 }
}
function rsh12(p,a){
 bevel(p,iron,0,0,0,9,22,59,4)
 const wippe=teil(p,'RSh-12 · Hahnwippe',-7,1,-20)
 rod(wippe,steel,[0,0,0],[0,6,29],4)
 bevel(wippe,coal,0,6,33,8,13,20,3)
 for(let i=0;i<4;i++)box(wippe,nickel,-4,6,26+i*4,2,10,2,.23)
 zapfen(wippe,0,0,6)
 const stifte=reihe(5,i=>{
  const q=teil(p,'Raststift '+(i+1),-5,-6,9*i-17)
  cyl(q,brass,0,0,0,3,5,0,0,PI/2)
  return q
 })
 return (g,v,d,blick)=>{
  wippe.rotation.x=-.53*a.neu.hammer.rotation.x+.12*blick
  const n=a.side<0?g.left:g.mag
  for(const [i,k] of stifte.entries())k.visible=i<n
 }
}
function judge(p,a){
 const rad=teil(p,'Judge · Fünferkranz',-5,2,0)
 cyl(rad,coal,0,0,0,16,7,0,0,PI/2)
 ring(rad,steel,-4,0,0,14,2,0,PI/2)
 zapfen(rad,0,0,4)
 const stifte=reihe(5,i=>{
  const u=i*2*PI/5,y=Math.cos(u)*9,z=-Math.sin(u)*9
  cyl(rad,K,-4,y,z,4,2,0,0,PI/2)
  const q=teil(rad,'Kammerstift '+(i+1),-5,y,z)
  cyl(q,brass,0,0,0,3,3,0,0,PI/2)
  return q
 })
 const raste=teil(p,'Judge · Rastfeder',-6,12,24)
 rod(raste,steel,[0,0,0],[0,1,-17],2)
 zapfen(raste,0,0,4)
 return g=>{
  const f=a.neu,belegt=kammern128(g,a.side<0)
  rad.rotation.x=f.zylinder.rotation.z+f.ausschwenken.rotation.z
  raste.rotation.x=.38*f.hammer.rotation.x
  for(const [i,q] of stifte.entries())q.visible=!!belegt[i]
 }
}
function alien(p,a){
 // Das obere Profil bleibt fest, die untere Zunge folgt dem Schlitten.
 bevel(p,iron,0,3,0,10,10,65,3)
 for(const z of [-26,26])screw(p,-5,3,z)
 const zunge=teil(p,'Alien · Brückengleiter',-4,-5,-12)
 bevel(zunge,steel,0,0,0,7,10,37,3)
 for(let j=0;j<5;j++)box(zunge,coal,-4,0,5*j-10,2,8,2,-.31)
 return ()=>{zunge.position.z=a.slide.position.z-12}
}
function axe(p,a){
 const nocke=teil(p,'Axe · Bügelnocken',-4,0,-10)
 cyl(nocke,iron,-1,0,0,12,8,0,0,PI/2)
 rod(nocke,steel,[-4,0,0],[-4,4,25],5)
 bevel(nocke,leather,-4,4,26,9,13,15,4)
 zapfen(nocke,0,0,6)
 for(const y of [-1,4,9])box(nocke,coal,-9,y,26,2,2,11)
 return ()=>{nocke.rotation.x=a.neu.unterhebel.rotation.x}
}
function af2011(p,a){
 const federn=seiten.map((s,i)=>{
  const y=5+6*s
  bevel(p,K,0,y,0,10,9,53,3)
  const feder=teil(p,'AF2011 · Federpaket '+(i+1),-5,y,0)
  const fuehrung=teil(feder,'Federwindungen',0,0,19)
  for(let j=0;j<9;j++)ring(fuehrung,steel,0,0,-4*j,3,1.15)
  const anschlag=teil(feder,'Federanschlag')
  bevel(anschlag,iron,0,0,0,9,10,8,2)
  box(anschlag,brass,-5,0,0,2,6,3)
  return {fuehrung,anschlag}
 })
 return g=>{
  const paar=seiten128(g,a.side<0)
  const hub=klemme(a.slide.position.z/42)
  for(const [i,{fuehrung,anschlag}] of federn.entries()){
   fuehrung.scale.z=1-.55*hub
   anschlag.position.z=19-32*fuehrung.scale.z
   anschlag.position.x=paar[i].n?0:3
  }
 }
}
function snake(p,a){
 const hebel=seiten.map((s,i)=>{
  const z=s*14
  bevel(p,iron,0,1,z,10,26,18,4)
  const q=teil(p,'Snake · Magazinwippe '+(i+1),-5,-7,z)
  rod(q,steel,[0,0,0],[0,14,0],4)
  zapfen(q,0,0,5)
  const stift=teil(q,'Zubringerstift',-5,0,0)
  bevel(stift,brass,0,0,0,4,5,9,1)
  return {q,stift}
 })
 return (g,v,d,blick)=>{
  const seite=seiten128(g)
  for(const [i,{q,stift}] of hebel.entries()){
   const frei=a.neu.aktiv===i&&v.reload?.seiten128?a.neu.greifen:0
   q.rotation.z=.58*frei+.27*blick+.22*klemme(a.neu.verschluesse[i].position.z/38)
   stift.position.y=14*seite[i].n/(v.cap*.5)
  }
 }
}

export const mechanik39={luchs,nitro,rsh12,judge,alien,axe,af2011,snake}
