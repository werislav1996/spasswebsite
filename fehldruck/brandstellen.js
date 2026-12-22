// Der Tank sitzt an der rechten Flanke zwischen den Achsen.
// Dieselbe Öffnung speist die Warnflamme und die spätere Druckwelle.
export const branddauer=b=>b.brand==='tank'?1.45:.84
export function brandpunkt(b){
 const tank=b.brand==='tank'
 return {x:b.x+(tank?b.w/2:0),y:b.y+(tank?.98-b.h/2:b.h/2),z:b.z+(tank?1.32:0)}
}
