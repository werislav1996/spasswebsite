// Bewegliche Teile sitzen auf ihrem jeweiligen Träger. Damit folgen die
// Auszieher dem Kipplauf und der Auswerfer auch dem ausgeschwenkten Kran.
import {teil} from './arms-serie.js'
import {steel,iron,brass,leather,nickel,barrel,bevel,rod} from './arms-mesh.js'

export function zufuhr39(a){
 const {id,neu:f,body:b}=a
 if(id==='nitro'){
  f.auszieher=f.kammern.map(k=>{
   const q=teil(f.rohre,'Auszieherklaue',k.position.x,2,-10)
   bevel(q,steel,0,0,0,12,5,5,1)
   barrel(q,iron,-2,-19,3,38)
   return q
  })
 }else if(f.zylinder){
  const q=f.stern=teil(f.zylinder,'Auswerferstern',0,0,f.tiefe+2)
  barrel(q,steel,0,-14,3,31)
  barrel(q,nickel,0,2,5,3)
  for(const k of f.kammern){
   const {x,y}=k.position
   rod(q,steel,[0,0,1],[x*.52,y*.52,1],1.7)
  }
 }else if(id==='axe'){
  const q=f.klappe39=teil(b,'Ladeklappe',0,-24,-100)
  rod(q,nickel,[-14,0,0],[14,0,0],3)
  bevel(q,steel,0,0,21,19,5,45,2)
  bevel(q,iron,0,0,40,13,6,9,2)
 }else if(id==='luchs'){
  const q=f.heber=teil(b,'Bolzenheber',0,-20,-195)
  for(const s of [-1,1]){
   bevel(b,iron,s*20,-2,-195,6,56,11,2)
   rod(q,steel,[s*5,-2,0],[s*20,-2,0],2.5)
   bevel(q,steel,s*5,0,0,5,7,38,2)
  }
  bevel(q,iron,0,-4,0,14,4,37,1)
 }else{
  // Nur der vordere Teil der Patrone ist im geöffneten Fenster sichtbar.
  // Die beiden Läufe zeigen bei Restmunition ihre jeweilige eigene Seite.
  const lang=id==='snake',kurz=id==='alien',d=lang?40:kurz?18:28
  f.fenster=(kurz?[-1]:[-1,1]).map(s=>{
   const q=teil(b,s<0?'Ladefenster links':'Ladefenster rechts',s*(lang?41:kurz?15:21),13,0)
   barrel(q,brass,0,0,5,d-4)
   barrel(q,nickel,0,d/2-1,5,2)
   barrel(q,leather,0,2-d/2,4,6)
   return q
  })
 }
}
