// Die Wanne gehört zum austauschbaren Lauf, die Stütze und das Polster
// zum festen Gehäuse. Die Feder bleibt ein eigenes bewegliches Teil.
import {PI,K,coal,iron,steel,box,cyl,barrel,rod,bevel,screw,facette,wear} from './arms-mesh.js'
import {teil} from './arms-serie.js'
const gruen=0x475845,oliv=0x6d704e,rand=0x343f30,gurt=0x827553,seiten=[-1,1]

// Halbschalen ohne obere Fläche. Innenwand und beide umlaufenden
// Stirnkanten bleiben auch von oben durch die leere Wanne sichtbar.
function halbschale(p,y,von,bis,innen,aussen,c){
 const e=(t,z,r)=>[Math.cos(t*PI/16)*r,y-Math.sin(t*PI/16)*r,-z]
 for(let i=0;i<16;i++){
  facette(p,rand,e(i,von,innen),e(i,bis,innen),e(i+1,bis,innen),e(i+1,von,innen))
  facette(p,c,e(i,von,aussen),e(i+1,von,aussen),e(i+1,bis,aussen),e(i,bis,aussen))
  facette(p,iron,e(i,bis,innen),e(i,bis,aussen),e(i+1,bis,aussen),e(i+1,bis,innen))
  facette(p,iron,e(i,von,aussen),e(i,von,innen),e(i+1,von,innen),e(i+1,von,aussen))
 }
}
function vorderbett(a,y,front){
 const p=teil(a.lauf,'PIAT · Offenes Vorderbett')
 halbschale(p,y,417,front,42,47,gruen)
 for(const z of [428,front-22])halbschale(p,y,z,z+18,46,52,rand)
 for(const s of seiten){
  barrel(p,oliv,y,-(417+front)/2,5,front-417,46*s)
  bevel(p,gruen,46*s,y-5,-474,9,28,110,4)
  rod(p,gruen,[46*s,y+6,-523],[46*s,y,-577],4)
  for(const z of [-443,-511,-620,-694])screw(p,50*s,y-3,z,3.5)
  wear(p,47*s,y-7,-565,124,101+s)
 }
}
function einzelstuetze(a){
 const q=a.neu.einbein=teil(a.body,'PIAT · Einzelstütze',0,-38,-396)
 bevel(q,gruen,0,1,0,59,19,45,6)
 for(const s of seiten){
  bevel(q,rand,s*17,-11,0,10,32,25,4)
  screw(q,s*24,-19,0,6)
 }
 cyl(q,steel,0,-19,0,10,48,0,0,PI/2)
 cyl(q,oliv,0,-46,0,14,59)
 cyl(q,steel,0,-88,0,9,46)
 for(const y of [-32,-69,-76])cyl(q,rand,0,y,0,16,6)
 for(let i=0;i<3;i++)cyl(q,K,-8,-82-8*i,0,2.4,3,0,0,PI/2)
 bevel(q,oliv,0,-122,0,27,36,32,4)
 const fuss=teil(q,'PIAT · Bodenplatte',0,-142,0)
 bevel(fuss,gruen,0,0,0,114,15,89,6)
 for(const s of seiten){
  rod(fuss,rand,[s*9,26,0],[s*41,7,0],6)
  bevel(fuss,rand,0,-7,36*s,113,9,12,3)
  bevel(fuss,oliv,s*52,5,0,8,16,86,3)
  screw(fuss,s*15,20,0,5)
 }
}
function schulter(a){
 const p=a.neu.schulterpolster=teil(a.body,'PIAT · Schulterauflage',0,-5,157)
 bevel(p,rand,0,0,0,118,184,18,18)
 bevel(p,gurt,0,0,15,111,177,23,19)
 bevel(p,0x62533d,0,0,25,104,164,12,15)
 for(const s of seiten){
  rod(p,gruen,[s*28,19,-41],[s*38,56,-7],8)
  rod(p,gruen,[s*27,1,-38],[s*38,-54,-7],8)
  rod(p,iron,[s*22,-8,-96],[s*37,-38,-7],5)
  for(const y of [-52,52])screw(p,59*s,y,1,4)
  for(let i=-7;i<=7;i++)box(p,0xc9ae7c,55*s,9*i,16,2,5,2)
 }
 for(let i=-5;i<=5;i++)bevel(p,0x726246,0,i*13,31,91-Math.abs(i)*3,8,3,3)
}
export function piatBau(a,y,front){
 vorderbett(a,y,front)
 einzelstuetze(a)
 schulter(a)
}
export function piatSchale(q){
 // Nur der schmale Kontrollschlitz lässt die Federbewegung erkennen.
 // Der Spannschieber darunter hat weiterhin seinen vollen Weg.
 barrel(q,gruen,12,-320,45,210)
 barrel(q,gruen,12,-54,45,228)
 const e=(i,z)=>[45*Math.cos(i*PI/16),12-45*Math.sin(i*PI/16),z]
 for(let i=0;i<32;i++)if(i%16!==0&&i%16!==15)
  facette(q,gruen,e(i,-168),e(i+1,-168),e(i+1,-215),e(i,-215))
 barrel(q,rand,12,91,33,151)
 for(const z of [-404,-126,39,133,158])barrel(q,oliv,12,z,z>50?39:48,14)
 for(const s of seiten){
  for(const y of [1,23])bevel(q,rand,44*s,y,-192,7,6,75,2)
  for(const z of [-218,-165])bevel(q,rand,44*s,12,z,8,25,7,3)
  screw(q,45*s,12,-243,4)
  rod(q,rand,[s*26,-27,-350],[s*19,-46,-294],9)
 }
 bevel(q,rand,0,-46,-315,66,23,101,8)
 for(let j=-3;j<=3;j++)box(q,coal,0,-57,-315+j*13,60,5,6)
}
