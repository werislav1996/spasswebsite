// Gemeinsame Beschläge der Seiten- und Unterbauschienen in Millimetern.
// Der Abstand bezieht sich auf die Frontfläche des unveränderten Laufes.
const schienen={
 eagle:[0,-45,38],rotation:[-41,-12,128],nail:[-34,-11,78],
 pistol:[0,-45,31],compact:[0,-45,23],revolver:[0,-41,38],
 mp:[-35,-8,75],mp5:[-36,-7,88],uzi:[-33,-5,54],
 carbine:[-36,-10,129],sg550:[-38,-6,154],akm:[-38,-8,167],
 pump:[-35,-20,90],lmg:[-40,-7,185],lever:[-33,-19,147]
};
// Mitte und lichte Weite des Schildfensters in Metern im Anschlag.
export function shieldWindow(g,aim=0){
 const gross=g.extra==='window';
 return {right:-.143-.139*aim,up:-.009+.068*aim,width:gross?.336:.308,height:gross?.110:.074};
}
export const suppressorLength=id=>id==='pistol'||id==='compact'?147:158;
export function laserOffset(g,hand='R',variant){
 const [x,y,z]=schienen[g.id]||[0,-42,65];
 const end=g.silencer?suppressorLength(g.id):variant==='kurier'?126:variant==='sturm'?52:variant==='match'?37:variant==='kurz'?-49:0;
 return {right:x*(hand==='L'?-1:1)/1000,up:y/1000,back:(z+end)/1000};
}
