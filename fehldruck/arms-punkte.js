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
// Gewindefläche bis zur Austrittsöffnung. Die dicksten Ringe bleiben
// unter den offenen Visieren und innerhalb der seitlichen Laserschienen.
const daempfer={pistol:[147,18],compact:[147,17],eagle:[166,24],revolver:[122,21],pump:[173,28],
 g18:[135,17],b93:[119,16],p90:[118,19],vector:[127,20],mp7:[148,16],bizon:[162,20],
 scar:[173,23],aug:[178,18],famas:[128,18],g36c:[149,19],spas:[128,28],aa12:[168,30],lmg:[193,25],
 rotation:[184,30],rifle:[192,21],m82:[213,38],fern:[209,26]};
const formen={
 kurz:{l:.71,r:.88},lang:{l:1.29,r:1},kantig:{l:1.06,r:1.04},schwer:{l:1.13,r:1.12},schwerlang:{l:1.33,r:1.15}
};
export function suppressorLength(id,g){
 const stil=g?.daempfer;
 if(stil==='schwerlang'&&id==='revolver')return 198;
 return Math.round((daempfer[id]?.[0]??158)*(formen[stil]?.l??1));
}
export const suppressorRadius=(id,g)=>Math.round((daempfer[id]?.[1]??20)*(formen[g?.daempfer]?.r??1));
export function laserOffset(g,hand='R',variant){
 const [x,y,z]=schienen[g.id]||[0,-42,65];
 const end=g.silencer?suppressorLength(g.id,g):variant==='kurier'?126:variant==='sturm'?52:variant==='match'?37:variant==='kurz'?-49:0;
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
// Breite, bisherige Höhe um die Laufachse und rein unterer Zuwachs.
// Bei den Pistolen bleibt auch der Strahl unter dem Gehäuse frei.
const kanten={eagle:[48,33,20],revolver:[42,32,8],m82:[76,56,14],rotation:[60,41,12],pump:[56,39,8],fern:[52,38,7]};
export function suppressorSize(id,g){
 const r=suppressorRadius(id,g),stil=g?.daempfer;
 const eckig=!!kanten[id]||['kantig','schwer','schwerlang'].includes(stil)||id==='aa12'||id==='spas';
 const [b,oben,unten=0]=kanten[id]||[2*r,2*r];
 const breit=stil==='schwerlang'||stil==='schwer';
 const width=breit&&kanten[id]?b+8:stil==='kurz'?2*r:b;
 // Mehr Volumen ausschliesslich unter der Achse. Die Setzer-Laserlinie liegt bei −41.
 const axisHeight=stil==='kurz'?Math.min(oben,2*r):oben;
 const extra=unten+(breit?(id==='revolver'?11:8):stil==='kantig'?5:0);
 return {width,height:axisHeight+extra,offsetY:-extra/2,faceted:eckig};
}
