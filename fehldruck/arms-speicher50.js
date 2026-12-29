// Alle Ladungen liegen auf dem austauschbaren Teil. Die Füllstände nutzen
// dieselbe Zeichenreihenfolge für das alte und das neue Magazin.
import {PI,K,iron,steel,coal,nickel,brass,box,cyl,barrel,bevel,ring,rod,screw} from './arms-mesh.js'
import {teil,klarsicht,klarsichtRohr} from './arms-serie.js'

const seiten=[-1,1],gruen=0x566652,blau=0x334c5b,ocker=0xf1b13e,eis=0x78f5ef
function stand(p,n,bauen){
 const q=teil(p,'Sichtpatronen')
 q.userData.felder=n
 for(let i=0;i<n;i++){
  bauen(q,i)
  if(!i)q.userData.indices=q.userData.build.i.length
 }
 return q
}
export function gurttrommel50(p,top){
 const g=teil(p,'Gurttrommel · Steinwächter',-12,-96,0)
 g.rotation.y=-PI/2
 barrel(g,gruen,0,0,82,121)
 for(const s of seiten){
  barrel(g,iron,0,62*s,84,9)
  barrel(g,gruen,0,67*s,77,4)
  ring(g,steel,0,0,69*s,72,3)
  barrel(g,coal,0,69*s,26,7)
  barrel(g,steel,0,74*s,14,5)
 }
 for(let j=0;j<12;j++){
  const u=j*PI/6,x=Math.sin(u),y=Math.cos(u)
  box(g,coal,82*x,82*y,0,10,7,121,0,0,-u)
  barrel(g,K,54*y,70,8,4,54*x)
 }
 stand(g,12,(q,i)=>{
  const u=i*PI/6,x=Math.sin(u),y=Math.cos(u)
  barrel(q,brass,54*y,73,6.5,3,54*x)
  barrel(q,nickel,54*y,75,3,2,54*x)
 })
 bevel(p,coal,0,-11,0,84,43,92,8)
 bevel(p,iron,-59,-9,0,49,38,76,5)
 barrel(top,brass,8,0,6,68,-72)
 barrel(top,nickel,8,33,7,3,-72)
 for(const z of [-27,27])rod(p,steel,[-61,0,z],[-32,-36,z],5)
 return [-85,-95,14]
}
export function tank50(p,top,k){
 const paar=k!=='clear',glas=k!=='pack',h=paar?172:145,r=paar?36:48
 const achsen=paar?[-38,38]:[0],fach=16
 const flaschen=teil(p,paar?'Doppeltank':'Klarsichttank')
 for(const x of achsen){
  if(glas){
   const wand=teil(flaschen,'Tankwand',x,-h*.5,0)
   wand.rotation.x=-PI/2
   klarsichtRohr(wand,0,0,0,r,h-20)
  }else cyl(flaschen,blau,x,-h/2,0,r,h-21)
  for(const y of [-10,-h+11]){
   cyl(flaschen,iron,x,y,0,r+2,19)
   cyl(flaschen,ocker,x,y,0,r+3,4)
  }
  for(const s of seiten)box(flaschen,steel,x,-h*.5,s*(r-1),10,h-15,7)
  if(!glas)box(flaschen,K,x-Math.sign(-x)*r,-h*.5,0,6,h-33,20)
 }
 if(paar){
  for(const y of [-13,-h+15])bevel(p,blau,0,y,0,103,23,67,7)
  for(const s of seiten)rod(p,steel,[0,0,0],[s*37,-11,0],9)
 }
 const schritt=(h-36)/fach
 const fuellung=stand(flaschen,fach,(q,i)=>{
  for(const x of achsen){
   const y=-h+18+(i+.5)*schritt
   if(glas)cyl(q,eis,x,y,0,r-3,schritt+.08)
   else box(q,eis,x+Math.sign(x)*(r+3),y,0,4,.82*schritt,15)
  }
 })
 if(glas)fuellung.userData.boden=-h+18
 cyl(top,brass,0,4,0,18,15)
 cyl(top,steel,0,16,0,11,13)
 return [paar?-66:-38,-h*.57,20]
}
export function kassette50(p,top,n,k){
 const glas=k==='clear',h=glas?106:183
 const q=teil(p,glas?'Klarsichtkassette':'Tiefkassette')
 if(glas)klarsicht(q,0,-h*.5,0,82,h,99)
 for(const s of seiten){
  for(const t of seiten){
   const x=s*22,z=t*25
   cyl(top,steel,x,2,z,15,19)
   cyl(top,brass,x,12,z,12,2)
   if(!glas)cyl(q,blau,x,-h*.5,z,21,h-8)
   bevel(q,iron,39*s,-h*.5,45*t,7,h-9,9,2)
  }
  box(q,coal,0,-h*.5,s*49,12,h-4,7)
 }
 bevel(q,blau,0,-7,0,86,16,103,5)
 bevel(q,iron,0,-h,0,87,17,107,6)
 if(glas){
  // Vier Säulen gehen in Schussreihenfolge zurück. Nach dem ersten
  // Schuss am linken oberen Rohr fehlt genau dessen vorderste Ladung.
  const schritt=(h-18)/(n/4)
  stand(q,n,(teil,i)=>{
   const j=n-i-1,x=j%2?22:-22,z=j%4<2?-25:25
   const y=-h+9+(Math.floor(i/4)+.5)*schritt
   cyl(teil,brass,x,y,z,17,schritt-1)
   cyl(teil,nickel,x,y+schritt*.38,z,18,2)
  })
 }else{
  for(const y of [-24,-96,-h+21])bevel(q,iron,0,y,0,88,11,104,4)
  for(const s of seiten)box(q,coal,42*s,-h*.5,0,6,h-28,19)
  stand(q,n/4,(teil,i)=>{
   for(const s of seiten)box(teil,brass,s*46,-h+24+i*12,0,4,8,11)
  })
 }
 return [-42,-h*.55,4]
}
export function kartensatz50(p,top,n){
 const h=n===5?68:29
 const q=teil(p,n===5?'Kartenmagazin':'Kurzmodul')
 bevel(q,coal,0,-h/2,0,54,h,74,5)
 for(let j=-1;j<=1;j++)box(top,brass,j*13,3,0,8,7,52)
 for(const s of seiten){
  for(const z of [-29,29])box(q,steel,s*27,-h*.5,z,4,h,7)
  if(n===5)screw(q,27*s,-h+7,0,4)
 }
 bevel(q,blau,0,-h,0,60,9,78,3)
 if(n===5)bevel(q,iron,0,-h-5,0,49,9,34,4)
 stand(q,n,(teil,i)=>{
  const y=-7-i*(h-9)/n
  box(teil,ocker,0,y,0,59,5,36)
  box(teil,brass,-29,y,-9,4,6,11)
 })
 return [-26,-h*.62,9]
}
