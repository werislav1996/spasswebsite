// Der Hahn sitzt auf dem Griffstück. Seine Bewegung folgt der des
// Schlittens, einschliesslich des offenen Verschlusses im leeren Zustand.
import {PI,K,coal,iron,steel,group,box,rod,cyl,screw} from './arms-mesh.js'
import {form} from './arms-form31.js'

export function sigRahmen(a,farbe){
 const g=a.body,kurz=a.id==='compact'
 const z=kurz?31:38
 form(g,farbe,kurz?
  [[-124,-10,16,9],[-114,-13,19,14],[-75,-13,19,14],[-57,-12,20,13],
   [-31,-15,20,16],[-19,-19,20,20],[23,-18,20,19],[36,-13,17,10],[42,-8,11,5]]:
  [[-157,-10,17,10],[-149,-12,20,13],[-67,-12,20,13],[-42,-14,21,15],
   [-21,-20,21,21],[20,-19,21,20],[38,-12,19,11],[48,-8,13,5]])
 for(const s of [-1,1]){
  cyl(g,iron,21*s,-14,-53,7,5,0,0,PI/2)
  screw(g,23*s,-14,-53,3)
 }
 // Abgesetzter Fanghebel und gerundete Daumenauflage.
 rod(g,iron,[-21,-12,15],[-24,-11,-9],3)
 box(g,steel,-23,-10,12,6,6,14,-.16)
 rod(g,coal,[-21,-19,-30],[-24,-24,-14],4)
 for(let j=0;j<3;j++)box(g,steel,-25,-24,-11-4*j,3,6,2,-.2)
 const h=a.sigHahn=group(g,0,-4,z)
 h.name='SIG · Hahn'
 cyl(h,iron,0,0,0,8,17,0,0,PI/2)
 rod(h,coal,[0,0,1],[0,18,6],7)
 rod(h,iron,[0,15,6],[0,20,kurz?13:18],5)
 for(let j=0;j<3;j++)box(h,steel,0,21+j,8+3*j,12,2,1.6,-.28)
 h.rotation.x=.28
}
