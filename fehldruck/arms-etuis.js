// Die Etuis lesen nur den vorhandenen Vorrat. Der Wechsel der Hülle
// legt weder zusätzliche Fächer noch einen zweiten Munitionsbestand an.
import {K,iron,steel,coal,brass,leather,box,bevel,cyl,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {reserveOf,halterVorrat} from './munition.js'

const stoff=0x526044,rot=0xad3426
const patronen={
 sks:10,k31:6,mosin:5,c96:5,saa:5,lever:5,rifle:4,martini:4,
 pump:4,spas:4,w1887:4,hs10:4,benelli:4,w1897:4,
 gl:2,gm94:2,rocket:1,taser:2,flare:3,bow:3
}
function gurttasche(p,id){
 const gewebe=id==='rpd'||id==='mag58',kasten=id==='pkm'
 const breite=id==='m60'?84:94
 const farbe=kasten?iron:gewebe?0x716548:stoff
 bevel(p,farbe,0,0,0,32,73,breite,kasten?3:7)
 for(const s of [-1,1]){
  bevel(p,coal,-15,0,s*(breite/2-8),6,72,7,2)
  box(p,steel,-19,14,s*(breite/2-8),3,12,10)
 }
 bevel(p,K,-16,0,0,6,35,breite-24,2)
 const lasche=teil(p,'Gurttasche · Deckel',-21,31,0)
 bevel(lasche,farbe,0,-9,0,7,27,breite-6,3)
 box(lasche,kasten?steel:leather,-4,-12,0,4,24,16)
 screw(lasche,-7,-19,0,3)
 const band=[]
 for(let i=0;i<7;i++){
  const glied=teil(p,'Gurttasche · Sichtstreifen',-20,0,(i-3)*(breite-33)/7)
  cyl(glied,brass,0,0,0,3,26)
  box(glied,iron,-2,0,0,5,9,8)
  band.push(glied)
 }
 return (g,v,blick)=>{
  lasche.rotation.z=-(kasten?1.26:.97)*Math.max(blick,v.loading)
  const n=Math.ceil(7*g.mag/v.cap)
  for(let i=0;i<7;i++)band[i].visible=i<n
 }
}
function magazinetui(p){
 // Die Schliesse liegt auf der Innenseite des Schilds.
 bevel(p,stoff,0,-6,0,59,82,40,6)
 const mag=teil(p,'Schild · Magazinkopf')
 bevel(mag,iron,0,44,0,39,25,24,4)
 bevel(mag,coal,0,56,0,44,7,30,3)
 const riemen=teil(p,'Schild · Haltelasche',0,31,20)
 box(riemen,K,0,-16,0,18,41,6)
 box(riemen,steel,0,-26,4,22,10,4)
 for(const s of [-1,1])bevel(p,leather,24*s,-6,20,9,80,4,2)
 return (g,v,blick)=>{
  mag.visible=reserveOf(g,g.selected??'normal')>0
  riemen.rotation.x=-1.1*Math.max(v.loading,blick)
 }
}
export function etui33(p,id,k){
 if(id==='shield')return magazinetui(p)
 if(k==='tasche')return gurttasche(p,id)
 const n=patronen[id],streifen=['sks','k31','mosin'].includes(id)
 const kurz=['c96','saa','taser'].includes(id),schrot=['pump','spas','w1887','hs10','benelli','w1897'].includes(id)
 const leder=streifen||kurz||['w1887','lever','martini','w1897'].includes(id)
 const stoffart=leder?leather:stoff
 bevel(p,stoffart,1,0,0,30,38,78,5)
 for(const s of [-1,1])box(p,K,-14,0,s*36,6,39,6)
 const clip=teil(p,streifen?'Etui · Ladestreifen':'Etui · Fächer',-14,0,0)
 if(streifen)bevel(clip,steel,-4,-15,0,9,6,68,2)
 const vorrat=[]
 const abstand=67/n,r=Math.min(11,.34*abstand)
 for(let j=0;j<n;j++){
  const z=abstand*(j-(n-1)/2)
  const q=teil(clip,'Etui · Reserve',-3,0,z)
  if(id==='taser'){
   bevel(q,coal,0,0,0,17,38,24,4)
   box(q,0xf2b431,0,15,0,19,8,26)
  }else if(id==='bow'){
   cyl(q,steel,0,-2,0,2,62)
   box(q,0xd2713b,0,20,0,3,19,12)
  }else{
   const b=kurz?27:schrot?36:40
   cyl(q,schrot?rot:brass,0,0,0,r,b)
   cyl(q,schrot?brass:iron,0,-b/2,0,r+1,5)
   if(!schrot)cyl(q,id==='flare'?rot:coal,0,b/2,0,r*.76,5)
  }
  vorrat.push(q)
  if(!streifen){
   bevel(p,stoffart,-17-r,0,z,6,16,abstand-1,3)
   for(const s of [-1,1])box(p,stoffart,-15-r/2,0,z+s*(abstand/2-2),r+6,16,3)
  }
 }
 if(streifen)bevel(p,stoffart,-21,-6,0,6,23,69,3)
 for(const s of [-1,1])box(p,stoffart,-20,-3,s*34,14,19,5)
 return (g,v,blick)=>{
  // Die Halter, aus denen die Hand nachlädt, haben Vorrang vor den
  // Zusatzschlaufen. Jede Patrone wird nur einmal gezeigt.
  const belegt=g.extra==='quiver'?3:g.extra==='holder'?(id==='lever'?halterVorrat(g):1):0
  const n=reserveOf(g,g.selected??'normal')-belegt
  clip.position.y=streifen&&n>0?9*blick:0
  for(let i=0;i<vorrat.length;i++)vorrat[i].visible=i<n
 }
}
