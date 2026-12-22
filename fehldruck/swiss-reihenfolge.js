// Interne IDs bleiben auch in alten Kontrollpunkten stabil. Nur Ränge sind geordnet.
export const folge=Object.freeze([1,2,3,4,5,6,7,13,8,9,10,11,12])
export const rangVon=n=>folge.indexOf(n)+1||null
export const internAn=r=>Number.isInteger(r)?folge[r-1]??null:null
export const nachfolger=n=>rangVon(n)?internAn(rangVon(n)+1):null
export const istFinale=n=>n===folge.at(-1)
export const kennung=n=>rangVon(n)?'swiss'+String(n).padStart(2,'0'):null
export const kapitel=m=>String(rangVon(m.n)).padStart(2,'0')+' '+m.name
