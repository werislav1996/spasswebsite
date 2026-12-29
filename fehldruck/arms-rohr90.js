import {K,coal,iron,steel,brass,red,bake,bevel,barrel} from './arms-mesh.js'
import {kontakt} from './arms-front.js'
import {laufDelta} from './arms-punkte.js'
import {teil} from './arms-serie.js'
import {magazine90,rohrsitz90} from './werkstatt-90.js'

// Die Öffnungen liegen in zwei seitlichen Schienen. Das Magazin sitzt
// unter dem Lauf und bleibt beim Rücklauf des Pumpgriffs am Gehäuse.
function rohr(a,[key,n,titel]){
 const [y,z,l]=rohrsitz90[a.id],teilung=(l-12)/n
 const p=teil(a.body,titel,0,y,z)
 // Die beiden festen Vorderschäfte umfassen einen Teil des Rohres.
 // Ihre breiten, flachen Fenster schliessen an der Aussenseite ab.
 // Die Lampe unter der Benelli bleibt unter der unteren Schiene frei.
 if(a.id==='benelli'||a.id==='w1887')p.scale.set(1.57,.75,1)
 const steg=key==='steg90',rippen=key==='rippe90'
 const c=steg?brass:rippen?iron:steel
 barrel(p,coal,0,0,17,l)
 if(a.pump)barrel(p,iron,0,l/2+16,15,44)
 for(const s of [-1,1]){
  barrel(p,c,0,s*(l/2-3),21,6)
  for(const h of [-9,9])bevel(p,c,17*s,h,0,8,5,l-7,2)
  bevel(p,K,17*s,0,0,6,16,l-7,2)
  for(let i=1;i<n;i++)if(rippen||steg&&i%2===0)
   bevel(p,c,20*s,0,l/2-6-i*teilung,5,22,2,1)
 }
 // Ein gemeinsamer Geometriepuffer für beide Seiten aller Patronen.
 // Die sichtbare Spanne reicht bis zur zuletzt eingelegten Patrone.
 const patronen=teil(p,'Sichtpatronen')
 for(let i=0;i<n;i++){
  const t=l/2-6-(i+.5)*teilung
  for(const s of [-1,1]){
   const x=17*s
   barrel(patronen,red,0,t,6.2,teilung-1,x)
   barrel(patronen,brass,0,t+teilung*.3,6.5,teilung*.25,x)
  }
  if(!i)patronen.userData.indices=patronen.userData.build.i.length
 }
 const zubringer=teil(p,'Röhrenzubringer')
 for(const s of [-1,1])barrel(zubringer,steel,0,-3,6.5,6,s*17)
 return {p:bake(p),patronen,zubringer,teilung}
}

export function rohrwahl90(a,g){
 const profil=magazine90[a.id]
 if(!profil)return
 const aktiv=g.magazine===profil[0]
 if(a.tubeRounds)a.tubeRounds.parent.visible=!aktiv
 if(!aktiv){
  if(a.rohr90)a.rohr90.p.visible=false
  return
 }
 const {p,patronen,zubringer,teilung}=a.rohr90??=rohr(a,profil)
 const [,mitte,l]=rohrsitz90[a.id]
 // Das Fenster der Repetierflinten folgt der gleichen Längenänderung
 // wie der Pumpgriff, aber nicht dessen Rücklauf beim Repetieren.
 const z=kontakt(a,mitte)
 // Am kurzen Lauf wird nur das Fenster kürzer. Sein hinterer Rand
 // bleibt immer am Ende des Handschutzes, auch beim Laufwechsel.
 const hinten=z+l/2,vorne=Math.max(z-l/2,-a.front-laufDelta(g)+14)
 p.position.z=(vorne+hinten)/2
 p.scale.z=Math.min(1,(hinten-vorne)/l)
 p.visible=true
 const anzahl=Math.max(0,Math.min(profil[1],a.side<0?g.left:g.mag))
 zubringer.position.z=l/2-6-anzahl*teilung
 zubringer.visible=anzahl<profil[1]
 patronen.visible=anzahl>0
 patronen.children[0].geometry.setDrawRange(0,anzahl*patronen.userData.indices)
}
