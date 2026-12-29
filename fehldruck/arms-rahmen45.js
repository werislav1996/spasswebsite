// Feste Konturen werden in die gewählte Schale gebacken. Jedes bewegliche
// Gegenstück hängt direkt am vorhandenen Gelenk und wird mit ihr gewechselt.
import {PI,K,coal,iron,steel,nickel,brass,wood,box,cyl,barrel,rod,bevel,screw,bake,group} from './arms-mesh.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],graphit=0x384655,bronze=0x956739
function mit(p,anker,name){
 const q=p.gelenkTeil=group(anker)
 q.name=name
 return q
}

// Ein durchgehender Untersteg und zwei flache Diagonalen nehmen den
// Leichtsteg hinter der vorderen Schelle auf. Der Strahl bleibt aussen.
function svd(p,a){
 for(const s of seiten){
  const x=23*s
  rod(p,graphit,[x,-30,-503],[x,-68,-465],7)
  rod(p,graphit,[x,-68,-465],[x,-68,-265],7)
  rod(p,graphit,[x,-68,-265],[x,-28,-225],7)
  for(const z of [-438,-328]){
   rod(p,steel,[x,-66,z],[x,-34,z-28],4)
   screw(p,30*s,-67,z,3)
  }
 }
 bevel(p,coal,0,-67,-381,48,16,111,5)
 for(let j=-2;j<=2;j++)box(p,iron,0,-75,-381+17*j,40,5,8)
 const q=mit(p,a.slide,'SVD · Griffrolle')
 for(const z of [-78,-70,-62])barrel(q,graphit,14,z,11,5,62)
}
function m95(p,a){
 // Zwei tiefe, gestufte Spanten bilden den Fuss des Glasdachs.
 form(p,graphit,[[-378,-27,27,10],[-351,-43,35,17],[-311,-43,38,18],
  [-217,-35,38,15],[-163,-41,37,22],[-121,-26,35,10]])
 for(const s of seiten){
  const x=s*42
  rod(p,iron,[x,-32,-162],[x,39,-114],7)
  rod(p,iron,[x,39,-114],[x,47,25],6)
  for(const z of [-331,-169])screw(p,s*37,-41,z,5)
  for(let j=0;j<5;j++)box(p,coal,39*s,-44,-219-j*16,5,19,7,-.3)
 }
 const q=mit(p,a.neu.raste,'M95 · Druckwippe')
 bevel(q,graphit,-6,-3,-9,8,13,34,3)
 for(let j=-1;j<=1;j++)box(q,steel,-10,-3,-9+j*8,3,10,3)
}
function xm25(p,a){
 // Die beiden Kufen bilden einen durchbrochenen Vorderschaft. Die
 // Lagerlaschen enden vor dem hinteren Schacht, auch bei Trommeln.
 for(const s of seiten){
  const x=30*s
  bevel(p,coal,x,-82,-219,16,17,155,5)
  rod(p,graphit,[x,-81,-290],[x,-15,-312],10)
  rod(p,graphit,[x,-81,-152],[x,-28,-122],10)
  rod(p,iron,[x,-82,-243],[x,-40,-231],5)
  for(const z of [-284,-156])screw(p,s*39,-81,z,5)
  bevel(p,graphit,s*45,36,31,12,34,147,4)
  for(let j=0;j<4;j++)box(p,steel,s*51,36,39+j*14,3,19,5,.33)
 }
 bevel(p,iron,0,-82,-210,58,12,57,4)
 const q=mit(p,a.neu.display,'XM25 · Gelenksattel')
 for(const s of seiten){
  rod(q,iron,[45*s,-17,6],[45*s,-23,-85],6)
  cyl(q,steel,47*s,-17,6,9,8,0,0,PI/2)
  screw(q,s*51,-17,6,4)
 }
}
function nail(p,a){
 // Das kurze Joch sitzt hinter der Schiene. Der Kopf der Nagelpistole
 // gleitet durch die vordere Führung, der Rollenwechsel bleibt frei.
 form(p,0xd59d32,[[-112,-21,31,11],[-97,-32,35,21],[-76,-40,31,18],[-42,-32,26,9]])
 for(const s of seiten){
  rod(p,iron,[s*34,-26,-48],[s*34,-62,-81],6)
  rod(p,iron,[s*34,-62,-81],[s*34,-53,-116],6)
  screw(p,40*s,-60,-81,4)
  bevel(p,coal,s*35,28,-83,10,16,113,5)
  for(let j=0;j<6;j++)box(p,steel,s*40,27,-36-j*18,3,11,5,-.3)
 }
 const q=mit(p,a.nose,'Nagler · Führungsbuchse')
 for(const z of [-337,-328])barrel(q,graphit,10,z,25,6)
 for(const s of seiten)rod(q,steel,[s*21,9,-329],[s*18,0,-307],4)
}
function harpoon(p,a){
 // Zweiteilige offene Führung unter dem Harpunenschaft.
 form(p,graphit,[[-507,-8,18,7],[-449,-10,20,13],[-382,-12,18,9],[-291,-14,18,10],[-218,-8,24,16],[-192,-5,22,11]])
 for(const s of seiten){
  for(const z of [-472,-408,-344]){
   bevel(p,iron,s*23,-2,z,12,34,21,4)
   screw(p,29*s,-6,z,4)
   rod(p,graphit,[s*23,-10,z],[s*19,-46,z+20],6)
   rod(p,steel,[s*19,-46,z+20],[s*20,-12,z+40],4)
  }
  rod(p,iron,[s*19,-46,-454],[s*19,-46,-323],6)
  for(const z of [-452,-388,-324])screw(p,25*s,-46,z,4)
 }
 const q=mit(p,a.ladehebel,'Harpune · Spannrolle')
 for(const x of [-22,-11,0,11,22])cyl(q,bronze,x,-46,-68,13,6,0,0,PI/2)
}
function w1897(p,a){
 // Das Laufband bleibt fest, die Riffelung darunter fährt mit der Pumpe.
 barrel(p,iron,16,-211,24,56)
 for(let j=0;j<7;j++)barrel(p,j===2?bronze:coal,16,-247-j*15,23,7)
 for(const s of seiten){
  rod(p,iron,[s*16,31,-306],[s*16,31,-197],4)
  bevel(p,graphit,21*s,10,-229,7,25,53,3)
 }
 const q=mit(p,a.neu.pumpe,'1897 · Pumpenrippen')
 for(const s of seiten){
  bevel(q,iron,28*s,-11,0,9,28,125,3)
  for(let j=-3;j<=3;j++)box(q,coal,32*s,-10,j*16,5,24,8,-.27)
 }
}
function revolver(p,a){
 // Ausgesparte Seiten des Mantels lassen das Mittelstück frei.
 for(const s of seiten){
  const x=20*s
  bevel(p,graphit,x,-15,-175,12,18,94,4)
  for(let j=0;j<3;j++)rod(p,iron,[x,-10,-152-27*j],[x,27,-167-27*j],5)
  bevel(p,iron,x,24,-173,12,15,92,4)
  screw(p,s*26,-14,-148)
 }
 const q=mit(p,a.rotor,'Model 29 · Trommelfasen')
 for(let j=0;j<6;j++){
  const u=(j+.5)*PI/3
  box(q,iron,32*Math.sin(u),32*Math.cos(u),0,10,3,51,0,0,-u)
 }
}
function eagle(p,a){
 // Der feste Vorderbau umgreift nur den unteren Teil des Polygonlaufs.
 for(const s of seiten){
  bevel(p,graphit,26*s,2,-153,9,33,55,4)
  for(let j=0;j<3;j++)box(p,K,31*s,3,-137-j*15,3,21,8,-.34)
  rod(p,steel,[27*s,-13,-139],[27*s,-23,-88],4)
 }
 const q=mit(p,a.slide,'Eagle · Schlittenflanken')
 for(const s of seiten){
  bevel(q,iron,s*28,12,17,9,33,43,3)
  for(let j=0;j<4;j++)box(q,nickel,33*s,12,4+j*9,3,26,3,.21)
 }
}
function mp7(p,a){
 // Ein langer, offener Mantel über dem vollständig faltbaren Vordergriff.
 barrel(p,iron,7,-238,23,16)
 for(const s of seiten){
  for(const y of [-8,23])bevel(p,graphit,s*19,y,-201,10,9,86,3)
  rod(p,graphit,[s*19,-9,-232],[s*19,-49,-219],6)
  bevel(p,iron,s*19,-49,-202,12,16,53,4)
  rod(p,graphit,[s*19,-49,-182],[s*19,-15,-174],6)
  screw(p,s*25,-49,-219,4)
  for(let i=0;i<3;i++)rod(p,steel,[s*19,-8,-181-i*22],[s*19,23,-193-i*22],3)
  screw(p,s*24,23,-170,3)
 }
 const q=mit(p,a.charger,'MP7 · Zugplatte')
 bevel(q,iron,-49,13,-70,24,15,30,4)
 for(let j=-1;j<=1;j++)box(q,coal,-59,14,-70+j*8,7,11,4)
}
function mac10(p,a){
 bevel(p,graphit,0,-37,-88,43,14,75,5)
 for(const s of seiten){
  rod(p,iron,[s*19,-38,-122],[s*23,-19,-144],6)
  bevel(p,iron,s*24,-18,-85,10,44,26,4)
  for(const z of [-121,-101,-71])box(p,steel,s*21,-42,z,5,9,6)
  screw(p,s*29,-14,-85)
 }
 const q=mit(p,a.slide,'MAC · Spannkranz')
 cyl(q,steel,0,43,-71,15,6)
 for(let i=0;i<8;i++)box(q,coal,14*Math.cos(i*PI/4),43,-71+14*Math.sin(i*PI/4),4,8,4)
}
function aa12(p,a){
 // Abgestufter Guss mit zwei nach vorn auslaufenden Längsholmen.
 form(p,graphit,[[-391,-34,18,6],[-351,-41,28,17],[-299,-42,29,18],[-246,-40,26,12],[-218,-31,25,10]])
 for(const s of seiten){
  rod(p,iron,[s*25,-52,-347],[s*28,22,-386],7)
  rod(p,steel,[s*25,22,-380],[s*27,22,-216],6)
  for(let j=0;j<4;j++)rod(p,graphit,[s*28,-38,-261-j*25],[s*28,22,-278-j*25],5)
 }
 const q=mit(p,a.charger,'AA-12 · Spannmulde')
 bevel(q,graphit,-55,13,-90,24,19,36,4)
 for(let j=-1;j<=1;j++)box(q,iron,-67,13,-90+j*10,5,16,4)
}
function benelli(p,a){
 // Die flache, geteilte Frontschale läuft über dem Magazinrohr aus.
 for(const s of seiten){
  bevel(p,graphit,21*s,23,-350,12,17,154,4)
  rod(p,iron,[s*21,23,-422],[s*21,-24,-396],7)
  rod(p,steel,[s*21,-24,-398],[s*21,-14,-313],5)
  for(let j=0;j<4;j++)box(p,coal,27*s,23,-395+j*24,4,10,14)
 }
 const q=mit(p,a.slide,'M4 · Rücklaufrolle')
 for(let j=-1;j<=1;j++)barrel(q,iron,15,-70+7*j,11,5,53)
}
function striker(p,a){
 // Die offene Brücke lässt den Spannschlüssel unter dem Lauf ausschwenken.
 for(const s of seiten){
  rod(p,graphit,[s*23,47,-295],[s*23,7,-327],8)
  rod(p,graphit,[s*23,7,-327],[s*23,-27,-288],8)
  bevel(p,iron,s*21,-21,-266,13,19,77,4)
  screw(p,s*28,-21,-261,5)
  for(let j=0;j<3;j++)box(p,coal,s*25,-18,-285+j*18,8,19,8,-.22)
 }
 barrel(p,iron,34,-324,28,12)
 const q=mit(p,a.neu.schluessel,'Striker · Kurbelarm')
 barrel(q,graphit,0,-8,17,11)
 rod(q,steel,[11,0,-12],[8,-31,-16],4)
 rod(q,steel,[-11,0,-12],[-8,-31,-16],4)
 barrel(q,iron,-31,-18,12,15)
 for(let i=0;i<8;i++)box(q,coal,12*Math.sin(i*PI/4),-31+12*Math.cos(i*PI/4),-18,4,4,12)
}


// Die acht klassischen Schalen haben verschiedene Querschnitte. Ein
// eigenes Lager je Modell koppelt den bewegten Einsatz an die Spielpose.
function corner(p,a){
 // Das feste Joch endet hinter dem Drehpunkt, der vordere Absatz
 // schwenkt mit der Kamera. Platz für die linke Monitorachse lassen.
 form(p,wood,[[-205,-18,23,6],[-188,-31,30,19],[-167,-31,32,22],[-141,-21,27,9]])
 for(const s of seiten){
  rod(p,bronze,[s*24,-28,-189],[s*22,-50,-130],6)
  rod(p,iron,[s*22,-50,-130],[s*22,-50,-85],5)
  bevel(p,wood,s*26,-23,-56,10,27,55,4)
 }
 const q=mit(p,a.neu.gelenk,'CornerShot · Schwenkwange')
 for(const s of seiten){
  bevel(q,wood,25*s,4,-84,9,48,81,4)
  for(const z of [-109,-60])screw(q,30*s,3,z,4)
 }
}
function compound(p,a){
 // Laminierte Wurfarme seitlich der Pfeilbahn.
 for(const s of seiten){
  const x=s>0?25:0
  rod(p,wood,[0,s*16,-59],[x,s*46,-81],13)
  rod(p,wood,[x,s*46,-81],[x,s*93,-115],13)
  rod(p,bronze,[x,s*89,-115],[0,s*133,-143],10)
  for(const x of seiten){
   rod(p,wood,[x*13,126*s,-143],[x*12,201*s,-112],9)
   screw(p,x*22,146*s,-134,4)
  }
 }
 const q=mit(p,a.neu.rollen[1],'Steinbock · Exzenterspeichen')
 for(const s of seiten){
  cyl(q,bronze,s*9,0,0,13,6,0,0,PI/2)
  for(let j=0;j<3;j++){
   const u=j*2*PI/3
   rod(q,brass,[s*11,0,0],[s*8,31*Math.cos(u),31*Math.sin(u)],3)
  }
 }
}
function tvrocket(p,a){
 form(p,wood,[[-196,-26,31,7],[-169,-40,38,21],[-75,-46,37,27],[-41,-32,31,14]])
 for(let j=0;j<4;j++)bevel(p,bronze,0,-58,-79-j*20,71,21,7,6)
 const q=mit(p,a.neu.luke,'Falke · Sattelfassung')
 for(const s of seiten){
  bevel(q,wood,-17,-28,66*s,10,44,49,4)
  screw(q,-23,-28,66*s,5)
 }
}
function sticky(p,a){
 for(const s of seiten){
  const x=32*s
  rod(p,iron,[x,-18,-59],[x,-69,-69],9)
  rod(p,iron,[x,-18,-172],[x,-69,-157],9)
  bevel(p,wood,x,-64,-113,16,19,99,5)
  for(const z of [-155,-71])screw(p,40*s,-64,z,4)
 }
 const q=mit(p,a.neu.backen[0],'Gecko · Rasthebel')
 bevel(q,bronze,-9,-9,3,8,23,57,3)
 for(let i=-1;i<2;i++)box(q,brass,-13,-9,i*12,4,17,3,-.34)
}
function throwing(p,a){
 // Das offene Nussbaumjoch lässt alle vier Reserveklingen frei.
 form(p,wood,[[-58,2,13,13],[-37,5,18,20],[13,4,17,19],[37,1,14,13],[41,0,11,10]])
 for(const s of seiten){
  rod(p,bronze,[s*11,-4,-54],[s*11,-28,-67],4)
  screw(p,17*s,14,-14,3)
 }
 const q=mit(p,a.neu.ladung,'Trio · Klingenschuh')
 bevel(q,bronze,0,0,2,21,55,7,3)
 for(const s of seiten)box(q,brass,0,24*s,0,22,6,12)
}
function blade(p,a){
 form(p,wood,[[-45,0,14,12],[-25,-1,20,19],[10,1,20,23],[28,1,15,17]])
 barrel(p,bronze,1,30,18,9)
 barrel(p,wood,1,41,22,14)
 barrel(p,bronze,1,51,15,7)
 const q=mit(p,a.neu.muffe,'Federklinge · Spannbund')
 barrel(q,bronze,0,0,24,9)
 for(let j=0;j<12;j++){
  const u=j*PI/6
  box(q,brass,24*Math.sin(u),24*Math.cos(u),0,5,3,10,0,0,-u)
 }
}
function saw(p,a){
 // Kühlrippen sitzen am Motor, der kleine Knebel am Anreissgriff.
 form(p,iron,[[-129,41,28,8],[-102,49,36,21],[-16,49,38,27],[18,41,31,9]])
 for(let i=0;i<6;i++)bevel(p,coal,0,61,-23-i*15,89,23,8,4)
 for(const s of seiten){
  bevel(p,wood,47*s,31,-8,14,44,51,5)
  for(const y of [20,43])screw(p,54*s,y,-7,4)
 }
 const q=mit(p,a.neu.starter,'Forst · Anreissknebel')
 bevel(q,wood,-32,0,0,13,23,52,6)
 for(const z of [-17,17])screw(q,-39,0,z,3)
}
function mortar(p,a){
 form(p,wood,[[-239,-16,20,8],[-208,-28,28,19],[-178,-24,30,18],[-153,-21,27,9]])
 for(const s of seiten){
  const x=s*23
  rod(p,iron,[x,-35,-191],[x,-64,-148],7)
  rod(p,wood,[x,-64,-148],[x,-64,-69],8)
  rod(p,iron,[x,-64,-69],[x,-21,-37],6)
  for(const z of [-145,-75])screw(p,30*s,-64,z)
 }
 const q=mit(p,a.neu.klappe,'Steinadler · Klappenbügel')
 for(const z of [24,76])bevel(q,bronze,0,9,z,44,11,15,3)
 rod(q,wood,[0,13,24],[0,13,76],6)
}

export const formen45={
 klassik112:{corner,compound,tvrocket,sticky,throwing,blade,saw,mortar},
 frei29:{revolver,eagle,mp7,mac10},
 modern29b:{m95},
 frei29b:{svd},
 frei29c:{xm25,nail,harpoon,w1897,aa12,benelli,striker}
}
export function rahmen45(p,a,key){
 const bauen=formen45[key]?.[a.id]
 if(!bauen)return
 bauen(p,a)
 if(p.gelenkTeil)bake(p.gelenkTeil)
}
