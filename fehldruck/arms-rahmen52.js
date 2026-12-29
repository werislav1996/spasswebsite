// Die Kontur sitzt in der Geometrie des gewählten Gehäuses. Ladewege,
// Schlitten und klappbare Läufe bleiben an ihren ursprünglichen Gelenken.
import {coal,iron,steel,nickel,wood,bevel,rod,box,screw,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],blau=0x37495c,oliv=0x515c49

// Durchgehende Übergänge mit modellbezogenen Querschnitten. Jedes Profil
// folgt den Achsen von vorne nach hinten (z, Höhe, halbe Breite und Höhe).
const profile={
 compact:[iron,[[-112,-18,13,6],[-100,-24,18,11],[-68,-23,17,10],[-60,-19,15,6]]],
 b93:[blau,[[-137,-17,12,8],[-111,-24,16,12],[-86,-24,17,13],[-53,-18,19,8]]],
 m1911:[steel,[[-134,-15,11,5],[-127,-20,17,10],[-75,-18,18,11],[-66,-14,19,6]]],
 m92:[iron,[[-118,-16,14,6],[-87,-21,19,11],[-74,-21,19,11],[-55,-14,17,7]]],
 vz61:[iron,[[-171,-14,14,8],[-142,-27,19,13],[-109,-24,20,14],[-87,-17,18,9]]],
 mp40:[coal,[[-286,-2,12,7],[-264,-14,22,14],[-218,-18,23,15],[-173,-16,25,19],[-155,-11,24,12]]],
 stg44:[iron,[[-391,-11,17,6],[-368,-23,23,12],[-312,-22,24,14],[-281,-26,26,19],[-227,-26,27,14],[-207,-12,28,11]]],
 p90:[coal,[[31,-55,27,12],[68,-83,28,22],[105,-88,31,25],[158,-86,27,20],[205,-57,28,16]]],
 g11:[oliv,[[-340,-42,23,12],[-309,-67,31,21],[-257,-76,34,17],[-176,-73,34,27],[-139,-61,31,18],[-119,-51,26,13]]],
 famas:[blau,[[-259,6,14,11],[-228,-15,26,24],[-192,-35,31,23],[-148,-42,31,19],[-121,-32,27,13],[-87,-20,25,10]]],
 thompson:[wood,[[-356,-12,18,9],[-321,-24,23,17],[-282,-36,24,16],[-257,-38,22,17],[-228,-17,19,12]]],
 gl:[blau,[[-146,-25,26,11],[-127,-39,31,15],[-81,-44,30,17],[-62,-27,23,12]]],
 shockwave:[iron,[[-192,-16,19,8],[-179,-29,23,14],[-131,-32,25,13],[-88,-24,26,11],[-79,-18,22,9]]],
 rivet:[iron,[[-374,9,18,16],[-352,0,26,22],[-309,-7,30,23],[-274,-18,29,24],[-224,-12,29,19]]],
 sechser:[oliv,[[-463,-13,24,11],[-421,-32,33,19],[-402,-38,34,18],[-346,-36,35,22],[-311,-22,28,13]]],
 ksg:[blau,[[-397,1,17,8],[-355,12,26,16],[-293,15,28,20],[-235,19,29,21],[-173,9,29,15]]],
 quad:[iron,[[-245,-7,71,11],[-191,-37,82,34],[-91,-37,79,33],[-36,-14,63,16],[39,-7,59,11]]]
}
function schale(p,id){
 const [c,stufen]=profile[id]
 form(p,c,stufen)
 const [z,y,b,h]=stufen[2]
 const lang=stufen.at(-1)[0]-stufen[0][0]
 for(const s of seiten){
  screw(p,s*b,y,z,Math.min(5,h*.32))
  if(lang>80){
   const [z1,y1,x1]=stufen[1]
   rod(p,c===iron?steel:iron,[s*x1,y1,z1],[s*b,y,z],3)
   screw(p,s*x1,y1,z1,3)
  }
 }
}

// Abgewinkelte Längsholme lassen den Zwischenraum frei. Der erste und
// letzte Abschnitt greifen in den Rumpf, die Querbolzen sitzen im Holm.
const holme={
 carbine:[22,6,[-392,6],[-366,-38],[-286,-37],[-253,-9]],
 sg550:[24,7,[-418,8],[-397,-33],[-347,-46],[-279,-41],[-244,-9]],
 lever:[17,6,[-447,-10],[-411,-50],[-358,-54],[-317,-29],[-258,-50],[-224,-14]],
 scar:[29,8,[-474,-25],[-442,-68],[-356,-62],[-286,-72],[-233,-31]],
 bow:[21,6,[-390,-46],[-371,-81],[-268,-91],[-204,-66]],
 rocket:[44,13,[-432,1],[-366,-65],[-265,-74],[-193,-12]],
 rotation:[23,7,[-421,-4],[-393,-52],[-352,-64],[-267,-55],[-235,8]],
 pump:[17,6,[-423,-24],[-400,-6],[-291,1],[-217,-17]],
 mg34:[18,7,[-619,12],[-556,-31],[-479,-31],[-388,-19],[-321,11]]
}
function holm(p,id){
 const [x,r,...weg]=holme[id]
 for(const s of seiten){
  for(let i=1;i<weg.length;i++){
   const [a,b]=weg[i-1],[z,y]=weg[i]
   rod(p,i%2?iron:blau,[x*s,b,a],[x*s,y,z],r)
   if(i<weg.length-1)screw(p,s*(x+r-1),y,z,r*.6)
  }
 }
 const [z,y]=weg[1]
 bevel(p,steel,0,y,z,x*2,r*1.5,11,3)
}

// Kurze Aussenrippen bleiben hinter dem Ausgang des Lichtmoduls.
function flare(p){
 for(const s of seiten){
  rod(p,iron,[s*17,-14,-56],[s*19,-56,-49],5)
  rod(p,steel,[s*19,-56,-49],[s*18,-73,1],5)
  screw(p,s*23,-55,-49,4)
 }
}
function derringer(p){
 // Die Stufenkante liegt unter dem hochklappenden Laufpaket.
 form(p,blau,[[-98,-16,12,6],[-77,-23,17,11],[-53,-24,19,11],[-29,-13,22,7]])
 for(const s of seiten)for(const z of [-54,-61,-68])box(p,iron,s*19,-23,z,5,14,4,.25)
}
function kanal(p,offen){
 // Der vordere Auswurf bleibt rechts frei. Die kurzen Wangen reichen
 // bewusst nur bis zur Schachtkante des hinter dem Griff sitzenden Magazins.
 if(offen){
  for(const s of seiten){
   const x=35*s
   rod(p,iron,[x,-25,127],[x,-96,154],10)
   rod(p,oliv,[x,-96,154],[x,-112,213],13)
   rod(p,iron,[x,-112,213],[x,-55,238],10)
   for(const [y,z] of [[-96,154],[-112,213]])screw(p,s*48,y,z,5)
  }
 }else{
  form(p,blau,[[-382,-23,23,12],[-349,-49,32,23],[-295,-52,36,25],
   [-234,-50,34,29],[-192,-47,31,18]])
  for(const s of seiten)for(let i=0;i<5;i++)box(p,iron,34*s,-54,-257-i*14,6,32,7,-.3)
 }
}
function neostead(p,offen){
 // Das Röhrenpaar kippt aufwärts. Der feste, untere Teil endet unter
 // seiner Achse und bleibt hinter dem Hubbereich des Pumpenschlittens.
 if(offen){
  for(const s of seiten){
   const x=32*s
   rod(p,iron,[x,-21,78],[x,-71,113],8)
   rod(p,blau,[x,-71,113],[x,-80,181],8)
   rod(p,iron,[x,-80,181],[x,-20,205],8)
   rod(p,steel,[x,-71,113],[x,-36,153],5)
   screw(p,40*s,-71,113,5)
  }
 }else{
  form(p,coal,[[-167,-11,23,7],[-141,-28,28,13],[-105,-31,34,19],[-70,-31,33,18],[-51,-21,27,10]])
  for(const s of seiten)for(let j=0;j<4;j++)box(p,blau,s*34,-28,-76-j*11,6,23,6,.25)
 }
}
function messer(p,a){
 // Am Träger bleibt nur die Gabel. Die Wicklung liegt auf den zwei
 // äusseren Zwingen und verlässt mit der Klinge die Hand.
 const q=p.gelenkTeil=teil(a.neu.ladung,'Heftwicklung')
 for(const s of seiten){
  bevel(p,blau,s*14,a.height-3,-53,7,33,25,3)
  rod(p,iron,[s*14,a.height-14,-60],[s*15,a.height-19,-32],4)
  for(const z of [20,76]){
   rod(q,wood,[s*9,-11,z-4],[s*9,11,z+4],3)
   box(q,wood,0,s*11,z+4*s,19,5,5)
  }
 }
 bake(q)
}
function bizon(p){
 // Geteilte Schienen lassen die Visierlinie zwischen den beiden Holmen frei.
 form(p,blau,[[-387,30,22,8],[-360,36,28,12],[-298,37,27,10],[-219,34,26,12],[-173,29,26,10]])
 for(const s of seiten){
  bevel(p,iron,s*18,52,-295,12,21,122,5)
  rod(p,iron,[s*18,54,-237],[s*18,36,-184],6)
  for(const z of [-349,-306,-241])screw(p,s*25,52,z,4)
 }
}
function saege(p){
 // Offener Griffsteg über der Motorglocke, hinter der Kettenführung.
 for(const s of seiten){
  rod(p,iron,[s*28,25,-158],[s*28,92,-115],8)
  rod(p,coal,[s*28,92,-115],[s*28,87,-36],10)
  rod(p,iron,[s*28,87,-36],[s*28,38,-14],8)
  screw(p,s*36,82,-120,5)
 }
 // Die Querverbindung liegt an den vorderen Füssen, unter der Sichtachse.
 bevel(p,steel,0,60,-136,57,13,14,3)
}
function konsole(p,q,offen){
 // Der Schlitten sitzt unter dem Fahrzeug. Die Scharnierplatten am
 // Fahrmonitor drehen sich mit ihm und verdecken die Bildfläche nicht.
 if(offen){
  for(const s of seiten){
   rod(p,iron,[s*41,-13,-285],[s*41,-64,-249],9)
   rod(p,blau,[s*41,-64,-249],[s*41,-58,-149],8)
   rod(p,iron,[s*41,-58,-149],[s*41,-13,-100],9)
   rod(p,steel,[s*41,-59,-180],[s*41,-23,-218],5)
   screw(p,s*49,-63,-241,5)
   bevel(q,steel,s*79,27,0,15,61,29,4)
  }
 }else{
  form(p,blau,[[-314,1,27,10],[-288,-15,43,22],[-232,-26,46,24],[-182,-22,47,25],[-118,-9,37,18]])
  for(const s of seiten){
   for(let j=0;j<6;j++)box(p,coal,46*s,-26,-187-j*15,6,22,7,.22)
   bevel(q,iron,s*84,13,0,11,35,26,5)
  }
 }
}
function gotthard(p,q,offen){
 // Luftklappen, Fenster und Kupferwicklungen liegen über der Tragstruktur.
 if(offen){
  for(const s of seiten){
   rod(p,steel,[s*27,-12,-486],[s*27,-58,-417],7)
   rod(p,blau,[s*27,-58,-417],[s*27,-61,-304],8)
   rod(p,iron,[s*27,-61,-304],[s*27,-19,-264],7)
   screw(p,s*34,-57,-413,5)
   for(let j=-1;j<2;j++)box(q,iron,s*47,0,9*j,7,29,5,.21)
  }
 }else{
  form(p,blau,[[-419,-11,25,10],[-378,-23,33,19],[-306,-36,34,24],[-258,-34,29,19]])
  for(let j=0;j<5;j++)box(p,coal,0,-57,-282-j*12,61,8,7)
  for(const s of seiten)bevel(q,nickel,s*46,0,0,8,17,28,4)
 }
}

const einzel={flare,cop357:derringer,throwing:messer,bizon,saw:saege}
const doppelt={f2000:kanal,neostead,murmeltier:konsole,gotthard}
export const formen52={
 frei29:['compact','b93','p90','bizon','m92','thompson','vz61'],
 frei29b:['carbine','sg550','lever','scar','famas','g11','bow'],
 frei29c:['pump','gl','rocket','flare','sechser','rotation','quad','ksg','rivet','shockwave'],
 frei32:['m1911','mp40','stg44','mg34'],
 modern112:['cop357',...Object.keys(doppelt)],
 frei112:['throwing','saw',...Object.keys(doppelt)]
}
export function rahmen52(p,a,key){
 const {id}=a
 if(!formen52[key]?.includes(id))return
 if(profile[id])schale(p,id)
 else if(holme[id])holm(p,id)
 else if(einzel[id])einzel[id](p,a)
 else if(a.neu.serie138){
  const [anker,name]=id==='gotthard'?[a.neu.schloss,'Schlittenbelag']:[a.neu.screen,'Monitorlager']
  const q=p.gelenkTeil=teil(anker,name)
  doppelt[id](p,q,key==='frei112')
  bake(q)
 }else doppelt[id](p,key==='frei112')
}
