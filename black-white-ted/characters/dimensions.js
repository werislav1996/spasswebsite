// Gemeinsame Bindemasse für die Gelenke der Senderwache und ihre Kollisionskörper.
export function proportions(id){
  if(id===15)return [1.277,1.061]
  if(id===11)return [1.14,.857]
  if(id===8)return [.996,.871]
  if(id===2||id===6||id===9)return [1.17,1.035]
  if(id===1||id===7||id===10||id===14)return [.73,.845]
  return [.89,.871]
}
export const shoulder=.373,clavicle=.549,arm=.336,forearm=.323,thigh=.372,shin=.372,hip=.135
