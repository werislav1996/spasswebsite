// In beiden Karten ist der Punkt auf der Prüfspur dieselbe Schwelle.
// Gegenüber dem Réduit liegt der lokale Ursprung in Adlerauge 374 m
// weiter östlich und 212 m weiter südlich. Der Höhenbezug bleibt erhalten.
import {black,charcoal,steel,slate,light,paper,ox,red} from './world-ink.js'
export const torrahmen=[-285.24,-283.94,-282.1,-275.38,-266.12]
export const wagen={x:-269.5,z:-133.65}
const R=Math.PI/2,honig=0xf5af39,gruen=0x24574c,chrom=0xa5b3b3

export function pruefspur(k,m){
 const dx=m.n===13?m.exit.x+287:0,dz=m.n===13?m.exit.z+140:0
 const B=(x,y,z,...args)=>k.box(x+dx,y,z+dz,...args)
 const C=(x,y,z,...args)=>k.cyl(x+dx,y,z+dz,...args)
 const W=(x,y,z,u,v,w,...args)=>k.wire(x+dx,y,z+dz,u+dx,v,w+dz,...args)
 const S=(text,x,y,z,...args)=>k.sign(text,x+dx,y,z+dz,...args)
 // Torsturz mit versenkten Bolzen, Schutzrahmen und gelbem Prüfstreifen.
 for(const x of torrahmen){
  for(const s of [-1,1]){
   const z=-141.8+s*5.01
   B(x,11.85,z,.44,3.72,.456,0x354542,6)
   B(x-.03,11.01,z,.49,.71,.51,0xcea13f,11)
   W(x,12.89,z,x,13.58,z-s*.86,.31,steel,'beam')
   for(let i=1;i<5;i++)C(x-.242,10+i*.79,z,.131,.091,.131,light,6,0,0,R)
  }
  B(x,13.59,-141.8,.49,.33,10.42,0x465454,6)
  B(x,13.391,-141.8,.21,.072,2.1,0xd0e0bc,12)
 }
 S('FZ    /    PRÜFSTAND',-284.08,12.61,-136.04,2.62,.462,-R,paper,0x234337)
 for(const s of [-1,1])for(let i=0;i<5;i++){
  B(-280+i*3.32,10.023,-145+s*.77,3.26,.024,.39,0x535451,4)
  B(-280+i*3.32,10.031,-145+s*1.49,2.31,.026,.077,honig)
 }
 B(-276,10.03,-145,6.28,.042,.96,charcoal,7)
 for(let u=0;u<20;u++)B(-278.95+u*.3,10.062,-145,.123,.024,.91,steel,6)
 for(let j=0;j<5;j++){
  if(!j)B(-280.17,11.2,-136.43,.51,.81,.039,0x252e31)
  C(-283.5,14.25+j*.21,-140,.17,15,.17,j%2?0x362829:0x354440,6,R)
 }
 const {x,z}=wagen
 k.shade(x+dx,10,z+dz,7.6,3.15)
 B(x,10.67,z,6.55,.49,2.32,charcoal)
 B(x+1.03,11.69,z,4.39,1.72,2.32,0x697476,6)
 B(x-2.2,11.36,z,2.04,1.22,2.35,ox,6)
 B(x-2.2,12.2,z,1.98,.79,2.29,0x355769,6)
 B(x-2.2,12.62,z,2.09,.15,2.37,red,6)
 B(x-3.24,11.28,z,.06,.46,1.37,black,6)
 for(const j of [-1,1]){
  B(x-3.24,11.38,z+.84*j,.09,.18,.29,paper)
  for(const dx of [-2.12,1.28,2.18]){
   C(x+dx,10.48,z+1.09*j,.96,.35,.96,black,0,R)
   C(x+dx,10.48,z+1.09*j,.48,.37,.48,chrom,6,R)
  }
  for(let u=-.93;u<=3.18;u+=.79)B(x+u,11.7,z+j*1.16,.06,1.79,.064,slate,6)
  B(x+1,12.12,z+j*1.2,3.87,.117,.016,paper)
 }
 B(-275.38,12.914,-140.35,.14,.743,5.64,gruen,6)
 S('↑  PRÜFSTAND    /    WERKSTATT  →',-275.46,12.914,-140.35,5.51,.64,-R,paper,gruen)
 // Der dritte Binder trägt als einziger die emaillierte Nummer. Die
 // Reparatur unterbricht die Schraffur rechts von der Radspur.
 B(-275.631,11.92,-136.79,.052,.68,.451,gruen,6)
 S('03',-275.664,11.92,-136.79,.41,.52,-R,paper,gruen)
 B(-278.4,10.013,-137.83,5.7,.017,1.21,0x594f3b,4)
 for(let i=0;i<12;i++)B(-281+i*.47,10.028,-137.83,.184,.012,1.13,i===6?0x8c8673:honig,0,0,.48)
 B(-278.01,10.039,-137.83,.216,.008,1.16,0xf5ca60,0,0,.41)
 // Zweiflügeliges Schiebetor in den Stahlzargen neben der Fahröffnung.
 for(const j of [-1,1]){
  const z=-140+j*3.65
  B(-263.186,12.13,z,.108,4.22,2.38,0x435e59,6)
  for(let i=0;i<9;i++)B(-263.255,10.25+i*.45,z,.046,.054,2.37,0x2a443f,6)
  B(-263.28,11.03,z,.048,.4,2.4,honig,11)
  B(-263.28,10.06,z,.081,.055,2.4,0xffd584,12)
  B(-263.28,13.21,z,.049,.82,1.64,0x23333b,8)
  S('B  /  02',-263.316,12.44,z,1.35,.39,-R,paper,gruen)
  for(let i=0;i<12;i++)B(-264.3-i*1.86,10.011,-140+j*.89,.81+.51*Math.cos(i),.007,.238,0x494a42,4,0,.04*j)
 }
}
