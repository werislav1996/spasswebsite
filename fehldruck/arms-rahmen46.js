// Austauschteile in lokalen Modellkoordinaten. Gehäuse gehören zum Rumpf,
// die beiden Trommelvarianten dagegen zur drehenden Walze.
import {PI,K,coal,iron,steel,wood,box,bevel,rod,barrel,ring,screw,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {strikerSchale} from './arms-striker.js'
import {heckschacht} from './arms-rahmen.js'

const seiten=[-1,1],blau=0x384655,sand=0xb49b71
function schiene(q,y,von,bis){
 const l=bis-von,n=Math.floor(l/12)
 bevel(q,coal,0,y,-(von+bis)/2,34,11,l,3)
 for(let j=0;j<n;j++)box(q,iron,0,y+6,-von-(j+.5)*l/n,40,6,7)
}
function trommel(q,a,key){
 const offen=key==='freilauf46'
 strikerSchale(q,offen?'kurzrahmen':'langrahmen')
 const p=q.gelenkTeil=teil(a.neu.walze,offen?'Offener Trommelkäfig':'Spannbänder')
 if(offen){
  barrel(p,coal,0,0,19,101)
  for(const z of [-38,38])ring(p,steel,0,0,z,60,5)
  for(let j=0;j<12;j++){
   const u=j*PI/6,x=Math.sin(u),y=Math.cos(u),v=u+PI/12
   barrel(p,blau,47*y,0,12,97,47*x)
   for(const z of [-49,49])barrel(p,K,47*y,z,10,2,47*x)
   for(const z of [-38,38])rod(p,iron,[18*x,18*y,z],[42*x,42*y,z],4)
   box(p,iron,62*Math.sin(v),62*Math.cos(v),0,8,9,88,0,0,-v)
  }
 }else{
  for(const z of [-24,24]){
   barrel(p,blau,0,z,72,19)
   ring(p,steel,0,0,z,72,2)
  }
  for(let j=0;j<6;j++){
   const u=(j+.25)*PI/3,x=71*Math.sin(u),y=71*Math.cos(u)
   box(p,coal,x,y,0,21,7,62,0,0,-u)
   box(p,steel,x*1.05,y*1.05,0,8,3,27,0,0,-u)
  }
 }
 bake(p)
}
function gitter(q){
 bevel(q,sand,0,0,-5,89,96,386,12)
 bevel(q,coal,0,-33,-176,85,35,83,7)
 bevel(q,iron,0,-42,-244,64,17,168,6)
 for(const s of seiten){
  const x=37*s
  rod(q,blau,[x,26,-183],[x,26,-330],8)
  rod(q,blau,[x,-40,-299],[x,23,-330],8)
  for(const z of [-204,-246,-288]){
   rod(q,steel,[x,-39,z+17],[x,27,z-15],5)
   screw(q,x+6*s,26,z-15,4)
  }
  bevel(q,iron,s*44,8,-4,6,24,291,3)
  for(let j=0;j<5;j++)box(q,K,s*47,7,112-24*j,4,13,14,.21)
  for(const z of [132,-79,-125])screw(q,47*s,-18,z,5)
 }
}
function freisteg(q){
 const c=0x276265
 barrel(q,steel,10,-377,15,288)
 bevel(q,c,0,1,-260,71,73,63,12)
 bevel(q,coal,0,-35,-361,52,15,183,4)
 for(const z of [-280,-489,-516])barrel(q,iron,10,z,24,15)
 for(const s of seiten){
  const x=s*27
  rod(q,c,[x,18,-266],[x,-31,-324],8)
  rod(q,c,[x,-31,-324],[x,-31,-432],8)
  rod(q,c,[x,-31,-432],[s*18,12,-489],8)
  rod(q,iron,[x,-31,-421],[x,21,-448],5)
  rod(q,iron,[x,21,-448],[x,21,-276],5)
  for(const z of [-278,-324,-432])screw(q,34*s,z===-278?12:-31,z,4)
 }
 for(let j=0;j<8;j++)box(q,iron,0,-43,-304-17*j,42,6,9)
}
function leiter(q){
 bevel(q,blau,0,-3,-87,63,49,257,9)
 bevel(q,coal,0,-31,-152,56,36,132,5)
 bevel(q,iron,0,49,-103,43,20,274,6)
 schiene(q,62,-35,255)
 // Die Querstege tragen Griff und Zusatzbügel unter dem freien Lauf.
 for(const z of [-214,-294,-407,-501]){
  bevel(q,blau,0,-17,z,59,18,22,5)
  barrel(q,coal,16,z,28,16)
 }
 for(const s of seiten){
  const x=s*27
  for(const y of [-19,35])bevel(q,blau,x,y,-353,11,12,317,4)
  for(let j=0;j<=6;j++){
   const z=-208-49*j
   rod(q,iron,[x,34,z],[x,-18,z+8],5)
   screw(q,s*32,35,z,3.5)
   screw(q,s*32,-18,z+8,3.5)
  }
  bevel(q,steel,30*s,-26,-144,6,8,102,2)
 }
 ring(q,steel,0,16,-509,26,4)
}
function kurzblock(q){
 bevel(q,blau,0,2,-31,67,61,123,11)
 bevel(q,iron,0,1,31,49,54,24,6)
 bevel(q,coal,0,-23,-104,61,14,102,5)
 bevel(q,blau,0,48,-32,67,30,112,9)
 schiene(q,60,-23,89)
 for(const s of seiten){
  const x=s*35
  rod(q,steel,[x,47,-75],[x,4,-126],8)
  bevel(q,iron,x,7,-81,10,19,99,4)
  bevel(q,blau,x,32,-54,12,45,27,5)
  for(const z of [-53,-116])screw(q,s*41,7,z,5)
 }
}
function block(q){
 bevel(q,iron,0,4,-81,64,73,276,8)
 bevel(q,coal,0,-32,-121,59,29,98,5)
 schiene(q,43,-15,249)
 bevel(q,sand,0,3,-270,69,69,154,12)
 for(const s of seiten){
  bevel(q,blau,32*s,-12,-170,10,24,141,5)
  for(const z of [-222,-145,-113])screw(q,37*s,-11,z,5)
  for(let j=0;j<5;j++)bevel(q,K,34*s,13,-224-24*j,5,21,15,2)
 }
 barrel(q,coal,16,-349,24,21)
 ring(q,steel,0,16,-355,24,3)
}
function heck(q,id){
 const sv=id==='svd',c=sv?wood:blau,z=heckschacht[id]
 // Obere Führung, hinterer Magazinschacht und offener Griffbogen.
 bevel(q,coal,0,16,2,64,47,420,8)
 bevel(q,iron,0,-13,-89,65,44,181,9)
 bevel(q,iron,0,-17,z,62,55,105,7)
 bevel(q,c,0,-2,202,64,75,22,5)
 bevel(q,c,0,36,121,66,16,171,5)
 schiene(q,43,-21,207)
 for(const s of seiten){
  const x=27*s
  rod(q,c,[x,-21,-28],[x,-48,22],7)
  rod(q,c,[x,-48,22],[x,-48,90],7)
  rod(q,c,[x,-48,90],[x,-17,114],7)
  bevel(q,c,32*s,-19,z,9,22,98,4)
  for(const p of [z-33,z+32])screw(q,s*36,-19,p,4)
 }
 if(sv){
  barrel(q,steel,33,-377,10,355)
  bevel(q,wood,0,1,-359,56,65,333,12)
  for(const p of [-205,-504,-525,-552])barrel(q,coal,12,p,32,14)
  for(const s of seiten)for(let j=0;j<8;j++)bevel(q,K,28*s,13,-254-31*j,4,16,22,2)
 }else{
  bevel(q,blau,0,4,-317,66,69,271,9)
  for(const s of seiten){
   rod(q,steel,[s*34,-17,-174],[s*34,-17,-449],5)
   for(let j=0;j<9;j++)box(q,K,33*s,13,-211-27*j,5,19,14,-.18)
  }
  for(let j=0;j<12;j++)box(q,iron,0,-33,-240-14*j,49,8,9)
 }
}
export function bau46(q,a,key){
 switch(a.id){
 case 'striker':return trommel(q,a,key)
 case 'xm25':return gitter(q)
 case 'fern':return freisteg(q)
 case 'intervention':return leiter(q)
 case 'billard':return kurzblock(q)
 case 'g28':return block(q)
 case 'svd':case 'm14ebr':return heck(q,a.id)
 }
}
