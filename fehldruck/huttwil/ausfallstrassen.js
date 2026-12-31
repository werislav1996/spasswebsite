import * as langstadt from './langstadt.js'
import * as langnord from './langnord.js'
import * as erisstadt from './erisstadt.js'
import * as erissued from './erissued.js'

// Vom Zentrum nach aussen. Die vier Abschnitte nutzen dieselben Wände,
// Höhen und Kollisionsflächen wie der übrige Ortsrundgang.
const teile=[langstadt,langnord,erisstadt,erissued]
export const ziele=teile.flatMap(t=>t.places)
export const ansichten=teile.flatMap(t=>t.views)
export const absenkungen=teile.flatMap(t=>t.kerbs)
export const vorplaetze=()=>teile.flatMap(t=>t.areas())
export function farbe(id){
 for(const t of teile){
   const ton=t.hue(id)
   if(ton!==undefined)return ton
 }
}
export const haus=(model,id,faces,roofs,dressQuarter)=>teile.some(t=>t.house(model,id,faces,roofs,dressQuarter))
export const umgebung=(model,helpers)=>teile.forEach(t=>t.life(model,helpers))
export const stufen=add=>teile.forEach(t=>t.steps(add))
export const profil=(edits,height)=>teile.forEach(t=>t.grade?.(edits,height))
export const markierungen=tools=>teile.forEach(t=>t.paint?.(tools))
