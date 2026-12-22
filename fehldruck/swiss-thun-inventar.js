import {makeGun} from './weapons.js'
import {initialAmmo} from './munition.js'
import {thunerKoffer} from './swiss-thun-funde.js'

// Je ein geladenes Exemplar. Reserven kommen aus dem bisherigen Vorrat.
export function thunerWaffen(){
 return Object.fromEntries(Object.entries(thunerKoffer).map(([key,id])=>{
  const g=makeGun(id)
  g.reserve=0
  initialAmmo(g,'normal',true)
  return [key,g]
 }))
}
