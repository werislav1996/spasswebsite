import {stiftschiene} from './arms-zufuhr66.js'
// Die beiden Werkzeugkästen legen echte Stifte an die Schiene. Die
// Vierfachkassette führt die Ladungen getrennt bis zu den Kontaktköpfen.
import {PI,coal,iron,steel,nickel,brass,barrel,box,bevel,cyl} from './arms-mesh.js'
import {teil,klarsicht,klarsichtRohr} from './arms-serie.js'

function fuellung(p,n,bau){
 const q=teil(p,'Sichtpatronen')
 for(let i=0;i<n;i++){
  bau(q,i)
  if(i===0)q.userData.indices=q.userData.build.i.length
 }
 return q
}
function stift(p,y,niet){
 barrel(p,steel,y,0,niet?6:2,niet?69:67)
 barrel(p,nickel,y,33,niet?10:3,4)
 barrel(p,niet?brass:iron,y,-34,niet?5:1.4,6)
}
export function werkzeugkasten61(p,n,niet){
 const h=niet?104:128,d=niet?82:88,oben=niet?0:64
 klarsicht(p,0,oben-h/2,0,37,h,d)
 for(const s of [-1,1]){
  for(const t of [-1,1])box(p,iron,s*17,oben-h/2,t*(d/2-3),5,h,7)
  bevel(p,coal,0,oben-h/2+s*(h/2-4),0,42,11,d+5,3)
 }
 bevel(p,steel,0,oben-h-4,0,45,9,d+7,3)
 const reihe=fuellung(p,n,(q,j)=>stift(q,oben-9-(j+.5)*(h-18)/n,niet))
 stiftschiene(p,oben-9,h-18,n,niet)
 if(!niet)return reihe
 stift(teil(p,'Zubringerpatrone'),4,true)
 p.userData.plakette=[-23,oben-h+3,0,-PI/2]
 return [-23,-62,1]
}
export function roehren61(p,top,n){
 const q=teil(p,'Röhrenkassette')
 const h=142,abstand=(h-19)/(n/4)
 for(const x of [-22,22])for(const z of [-25,25]){
  const rohr=teil(q,'Ladesäule',x,-h/2,z)
  rohr.rotation.x=PI/2
  klarsichtRohr(rohr,0,0,0,21,h-10)
  cyl(top,steel,x,3,z,16,16)
  cyl(top,brass,x,13,z,13,5)
  for(const y of [-11,-h+13])cyl(q,coal,x,y,z,22,8)
 }
 for(const y of [-3,-h])bevel(q,iron,0,y,0,89,13,101,5)
 for(const s of [-1,1])box(q,steel,s*39,-h/2,0,10,h-7,13)
 // Erst der obere linke Kanal, dann im Takt der vier Einzelrohre.
 const stand=fuellung(q,n,(laden,i)=>{
  const kanal=(n-i-1)%4,x=kanal%2?22:-22,z=kanal<2?-25:25
  const y=-h+10+(Math.floor(i/4)+.5)*abstand
  cyl(laden,brass,x,y,z,17,abstand-2)
  cyl(laden,nickel,x,y+abstand*.32,z,18,3)
 })
 stand.userData.boden=-h+10
 stand.userData.abstand=abstand
 return [-44,-h*.58,3]
}
