// Beide Geraden und beide Umlenkungen bilden eine einzige Bahn. Alle
// Zähne teilen weiterhin einen Farbpass und eine Tuschekante. Der Ruhewinkel
// und die Wegstrecke werden aus der Spielzeit rekonstruiert, auch rückwärts.
import {box,bake,coal,steel} from './arms-mesh.js'

const radius=40,hinten=-206,vorn=-591,gerade=hinten-vorn,bogen=Math.PI*radius
const umfang=2*(gerade+bogen),zahl=72,teilung=umfang/zahl
export function saegekette(teil,y){
 for(let i=0;i<zahl;i++)box(teil,i%4?coal:steel,0,0,0,16,i%4?10:13,10,.32)
 bake(teil)
 const {position,normal,hull}=teil.children[0].geometry.attributes
 const proZahn=position.count/zahl
 const p=position.array.slice(),n=normal.array.slice(),h=hull.array.slice()
 let zuletzt
 function umlauf(weg){
  if(weg===zuletzt)return
  zuletzt=weg
  for(let i=0;i<zahl;i++){
   const s=(i*teilung+weg)%umfang
   let z,cy,cos=1,sin=0
   if(s<gerade){
    cy=y+radius;z=hinten-s
   }else if(s<gerade+bogen){
    const a=(s-gerade)/radius
    sin=-Math.sin(a);cos=Math.cos(a)
    cy=y+radius*cos;z=vorn+radius*sin
   }else if(s<2*gerade+bogen){
    cy=y-radius;z=vorn+s-gerade-bogen;cos=-1
   }else{
    const a=(s-2*gerade-bogen)/radius
    sin=Math.sin(a);cos=-Math.cos(a)
    cy=y+radius*cos;z=hinten+radius*sin
   }
   const ende=(i+1)*proZahn*3
   for(let k=i*proZahn*3+1;k<ende;k+=3){
    position.array[k]=cy+p[k]*cos-p[k+1]*sin
    position.array[k+1]=z+p[k]*sin+p[k+1]*cos
    normal.array[k]=n[k]*cos-n[k+1]*sin
    normal.array[k+1]=n[k]*sin+n[k+1]*cos
    hull.array[k]=h[k]*cos-h[k+1]*sin
    hull.array[k+1]=h[k]*sin+h[k+1]*cos
   }
  }
  position.needsUpdate=normal.needsUpdate=hull.needsUpdate=true
 }
 umlauf(0)
 return zeit=>{
  const hochlauf=Math.min(.29,zeit)
  // Linear beschleunigen, danach gleichmässig weiterlaufen, unabhängig
  // von der Taktung einzelner Treffer und der Bildrate.
  umlauf(zeit>0?(hochlauf*hochlauf/.58+zeit-hochlauf)*792:0)
 }
}
