import {black,charcoal,slate} from './world-ink.js'
import {branddauer,brandpunkt} from './brandstellen.js'

// Nur stehende Fahrzeuge. Die beiden Fahrerhäuser zeigen in verschiedene
// Richtungen. Achsen, Aufbaurahmen und Ladekante überstehen den Brand.
function karosserie(k,b){
 const {x,y,z,w,h,d}=b,{box,cyl,wire}=k,lo=y-h/2
 const r=b.kind==='pritsche'?-1:1,kabine=d*.29
 const heck=z-r*kabine/2,front=z+r*(d-kabine)/2,l=d-kabine
 box(x,lo+.52,z,w-.06,.41,d,black)
 box(x,lo+(h+.72)/2,heck,w,h-.72,l,0x332d2b,17)
 box(x,lo+1.07,front,w,.87,kabine,0x56372b,6)
 box(x,lo+1.86,front,w-.12,.76,kabine-.16,black)
 box(x,lo+2.31,front,w,.13,kabine,0x47362f,6,.038*r,0,.035)
 for(const j of [-1,1]){
  const X=x+j*(w/2-.046)
  for(const a of [-1,1]){
   cyl(X,lo+.42,z+a*d*.33,.84,.26,.84,black,0,0,0,Math.PI/2)
   cyl(X+j*.134,lo+.42,z+a*d*.33,.41,.048,.41,slate,6,0,0,Math.PI/2)
   wire(X,lo+1.45,front+a*(kabine/2-.04),X,lo+2.28,front+a*(kabine/2-.18),.08,charcoal)
  }
  for(let n=0;n<=6;n++){
   const Z=heck+l*(n/6-.5)
   box(X+j*.049,lo+(h+.77)/2,Z,.046,h-.76,.059,n===2?slate:black)
   if(n<6)box(X+j*.05,lo+h-.13-(n%3)*.13,Z+l/12,.041,.24+.26*(n%3),l/6,black)
  }
  box(X,lo+.75,z,.094,.13,d,slate,6)
 }
 for(let n=0;n<5;n++)box(x,lo+.83+n*.115,z+r*d*.5,w*.58,.058,.068,black,6)
}

export function brandbild(k,b,intakt,moving){
 const {x,y,z,w,h,d,damageId:id}=b,tank=b.brand==='tank',p=brandpunkt(b)
 const {box,ell,begin,end}=k
 intakt.name='intakt-'+id
 if(tank){
  box(p.x,p.y,p.z,.12,.42,.84,charcoal,6)
  for(const j of [-1,1])box(p.x+.064,p.y,p.z+j*.26,.016,.43,.065,slate)
 }
 const rest=begin(x,y,z)
 rest.name='ausgebrannt-'+id
 if(tank)karosserie(k,b)
 else{
  box(x,y,z,w,h,d,0x342923,14)
  for(const j of [-1,1])box(x+j*w*.31,y,z,.056,h+.024,d+.022,black)
  for(let i=0;i<5;i++)box(x+w*(i-2)*.19,y+h/2,z,w*.17,.035,d*.86,i%2?charcoal:slate,14,0,.078*(2-i))
 }
 end()
 // Die Warnung benötigt weder Partikelbudget noch einen Lichtblitz.
 const flamme=begin(p.x,p.y,p.z)
 flamme.name='warnung-'+id
 for(let i=-2;i<=2;i++){
  const X=p.x+(tank?.13:i*.16),Z=p.z+(tank?i*.135:(i%2)*.12)
  const a=i%2?.39:.66
  ell(X,p.y+a*.5,Z,.26,a,.29,0xe74416,12,.13*i,0,-.17*i)
  ell(X+.055,p.y+a*.24,Z,.21,a*.61,.24,0xffb52a,12)
 }
 end()
 const rauch=begin(p.x,p.y,p.z)
 rauch.name='rauch-'+id
 for(let i=0;i<6;i++){
  const r=.53+i*.14
  ell(p.x+.18+.15*Math.sin(i*3),p.y+.42+i*.37,p.z+.18*Math.cos(i*2),r,r*.91,r,black,15)
 }
 end()
 moving.push((s,_,u,optionen={})=>{
  const hit=s.damage?.[id],ende=hit?.level===2,zeit=hit?s.t-hit.at:0
  intakt.visible=!ende
  rest.visible=ende
  flamme.visible=hit?.level===1
  rauch.visible=!!hit&&(!ende||zeit<3.8)
  if(!rauch.visible)return
  const fortschritt=ende?1:Math.min(1,zeit/branddauer(b))
  const wind=optionen.motion||optionen.flash?0:Math.sin(zeit*11)
  flamme.scale.y=(tank?1.75:1)*(.55+fortschritt+.12*wind)
  rauch.position.y=p.y+fortschritt*.47+(ende?zeit*.29:0)
  rauch.scale.setScalar((tank?1:.61)*(.58+fortschritt*.45)*(ende?1-zeit/3.8:1))
 })
}
