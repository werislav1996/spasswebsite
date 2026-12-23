// Gemeinsame Beschläge der Seiten- und Unterbauschienen in Millimetern.
// Der Abstand bezieht sich auf die Frontfläche des unveränderten Laufes.
const schienen={
 eagle:[0,-45,38],rotation:[-41,-12,128],nail:[-34,-11,78],
 pistol:[0,-45,31],compact:[0,-45,23],revolver:[0,-41,38],
 mp:[-35,-8,75],mp5:[-36,-7,88],uzi:[-33,-5,54],
 carbine:[-36,-10,129],sg550:[-38,-6,154],akm:[-38,-8,167],
 g18:[0,-45,33],b93:[0,-43,35],mp7:[-33,-12,72],p90:[-36,-8,69],vector:[-39,-9,84],bizon:[-36,-5,92],
 scar:[-41,-8,135],aug:[-37,-4,92],famas:[-42,-7,105],g36c:[-39,-8,121],vss:[-38,-9,182],spas:[-39,-16,104],aa12:[-41,-8,143],m60:[-48,-9,144],mg42:[-41,-5,174],harpoon:[-32,-6,128],
 pump:[-35,-20,90],lmg:[-40,-7,185],lever:[-33,-19,147]
};
// Mitte und lichte Weite des Schildfensters in Metern im Anschlag.
export function shieldWindow(g,aim=0){
 const gross=g.extra==='window';
 return {right:-.143-.139*aim,up:-.009+.068*aim,width:gross?.336:.308,height:gross?.110:.074};
}
// Pro Modell gibt es genau einen Aufsatz. Die Spalten nennen Länge und
// Aussenbreite. Bei abgeflachten Gehäusen folgen die freie Höhe über
// der Laufachse und die Tiefe darunter. Visierlinie und Laser bleiben frei.
const muendungen={
 pistol:[147,42],compact:[114,36],g18:[132,36],b93:[116,34],shield:[108,34],
 revolver:[204,52,16,36],eagle:[209,58,16.5,39],
 mp:[143,40],mp5:[161,42],uzi:[121,38],p90:[122,40],vector:[134,42,18,24],
 mp7:[145,36],bizon:[163,42],carbine:[163,42],sg550:[188,44],akm:[181,48,21,27],
 lever:[192,46,20,26],scar:[210,54,22,32],aug:[172,40],famas:[139,38],g36c:[155,40],
 lmg:[245,58,24,34],m60:[253,62,26,36],mg42:[238,58,25,33],
 rifle:[219,46],fern:[244,60,19,34],m82:[268,88,28,52],
 pump:[198,62,19.5,31.5],double:[182,78,19,27],rotation:[211,66,20.5,34.5],
 spas:[166,60,20,31],aa12:[194,64,21,34]
};
export const suppressorLength=id=>muendungen[id]?.[0]??0;
export function suppressorSize(id){
 const [,width,oben,unten]=muendungen[id];
 return oben==null?{width,height:width,offsetY:0,faceted:false}:
  {width,height:oben+unten,offsetY:(oben-unten)/2,faceted:true};
}
export function laserOffset(g,hand='R',variant){
 const [x,y,z]=schienen[g.id]||[0,-42,65];
 const end=g.silencer?suppressorLength(g.id):variant==='kurier'?126:variant==='sturm'?52:variant==='match'?37:variant==='kurz'?-49:0;
 return {right:x*(hand==='L'?-1:1)/1000,up:y/1000,back:(z+end)/1000};
}

// Zentren der drei Schienen liegen relativ zum Gewehrgriff. Alle beweglichen
// Teile folgen derselben lokalen Z-Achse. Ballistik und Modell teilen die Lippe.
export const schienenSitz={
 carbine:{y:-26,z:-211,front:524,axis:6},
 sg550:{y:-32,z:-232,front:623,axis:7},
 akm:{y:-35,z:-224,front:567,axis:7},
 scar:{y:-36,z:-238,front:574,axis:8},g36c:{y:-35,z:-218,front:502,axis:8}
};
export const modulForm={
 werfer:{axis:-46,length:251},
 repetier:{axis:-36,length:268},
 automatik:{axis:-39,length:239},
 flamme:{axis:-45,length:249}
};
export function unterlaufPunkt(g){
 const s=schienenSitz[g.id],m=modulForm[g.support];
 return s&&m?{down:(s.axis-s.y-m.axis)/1000,back:(s.front+s.z-m.length)/1000}:{down:0,back:0};
}
