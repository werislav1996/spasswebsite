// Aufnahmen in lokalen Modellkoordinaten. Alle Stege und Querschnitte
// werden mit der jeweiligen Schale gebacken. Bewegliche Baugruppen wie
// Pumpen, Trommeln und Klappen bleiben in ihren eigenen Koordinatensystemen.
import {coal,iron,steel,wood,leather,box,bevel,rod,barrel,screw,streak} from './arms-mesh.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],blau=0x354557,oliv=0x4e6045,nuss=0x824625

// Ein durchgehender Vorderschaft mit unterschiedlich ausgeprägtem Bauch.
// Die äusseren Spanten sind gleichzeitig die Anschlüsse am Lauf.
function bett(p,v,h,x,y,t,c=oliv){
 const l=h-v,z=v+l*.36
 form(p,c,[[v,y+3,x*.59,8],[v+l*.12,y-3,x*.81,12],[z,y-t*.46,x,t*.54],
  [h-l*.24,y-t*.44,x,t*.52],[h-l*.12,y-4,x*.94,14],[h,y+3,x*.74,10]])
 for(const s of seiten){
  const a=s*x
  if(c===wood||c===nuss){
   for(let j=-2;j<=2;j++)streak(p,j?leather:0xb57641,a,y-t*.44+j*3,z+l*.19,l*.33,.9,.026*j)
  }else for(let i=0;i<4;i++)box(p,coal,a,y-t*.47,z+l*(.05+.08*i),3,t*.52,l*.045,.32)
  screw(p,a,y-t*.46,z,3)
 }
 for(const dz of [.14,.86])bevel(p,iron,0,y-4,v+l*dz,x*(dz<.5?1.73:1.97),28,10,5)
}

// Seitliche gefaltete Wangen anstelle eines geschlossenen Querstegs.
// Damit bleiben Sehne, Handauflage und Magazinweg mittig offen.
function falten(p,v,h,x,y,t,n){
 const l=h-v,d=l/n,b=Math.min(13,x*.72)
 for(const s of seiten){
  const a=s*x
  bevel(p,iron,a,y,(v+h)*.5,b,15,l,3)
  for(let i=0;i<n;i++){
   const z=v+d*(i+.5),r=t*(i===0?.52:i===n-1?.71:1)
   box(p,i%2?blau:steel,a,y-r*.43,z,b+1,Math.abs(r)+8,d*.53,.23)
  }
  bevel(p,coal,a,y-t*.81,v+l*.53,b+3,11,l*.54,3)
 }
}

// Die beiden Holme sind nach innen ausgesteift. Das Vorzeichen der
// Ausladung legt fest, ob das Joch oberhalb oder unterhalb des Laufs sitzt.
function joch(p,v,h,x,y,t,n=3){
 const l=h-v,b=Math.min(9,Math.abs(t)*.22),e=l*.17
 for(const s of seiten){
  const a=s*x
  rod(p,blau,[a,y,v],[a,y+t,v+e],b)
  rod(p,blau,[a,y,h],[a,y+t,h-e],b)
  bevel(p,iron,a,y+t,(v+h)*.5,b*2,b*2.1,l-2*e+b*2,Math.min(b,4))
  for(let j=1;j<n;j++){
   const z=v+e+j*(l-2*e)/n
   rod(p,steel,[a,y+t,z],[a,y,z+(j%2?1:-1)*l*.08],b*.66)
  }
  for(const z of [v+e,h-e])screw(p,s*(x+b),y+t,z,b*.49)
 }
}

// Pendelnde Ladehebel und Pumpenschlitten bleiben unter dem Lauf.
// Zwei getrennte Rippenreihen lassen die Visierlinie frei.
function dach(p,v,h,x,y,t,n){
 const l=h-v,d=l/n
 for(const s of seiten){
  const a=s*x
  bevel(p,coal,a,y,(v+h)*.5,10,14,l,3)
  for(let j=0;j<n;j++){
   const z=v+(j+.5)*d,k=t*(1-.34*Math.abs(2*(j+.5)/n-1))
   bevel(p,j===0?steel:blau,a,y+k*.46,z,12,k+5,d*.63,3)
  }
 }
}
function spanten(p,v,h,x,y,t,n){
 const l=h-v
 for(const s of seiten){
  const a=s*x
  bevel(p,iron,a,y-3,(v+h)*.5,12,22,l,4)
  for(let j=0;j<n;j++){
   const z=v+(j+.5)*l/n
   rod(p,j%2?blau:iron,[a,y+6,z-l/(n*4)],[a,y-t,z+l/(n*4)],7)
   screw(p,a+6*s,y-t*.67,z+l/(n*7),3)
  }
  rod(p,steel,[a,y-t,v+l/n*.67],[a,y-t,h-l/n*.25],5)
 }
}

// Die Drehachse liegt hinter dem kurzen Laufmantel. Auch bei ganz
// ausgeschwenktem Schlüssel endet die vordere Wange vor dessen Kurbel.
function freilauf(p){
 for(const s of seiten){
  const x=29*s
  rod(p,steel,[x,29,-314],[x,-21,-291],7)
  rod(p,blau,[x,-21,-291],[x,-20,-241],7)
  rod(p,steel,[x,-20,-241],[x,25,-223],7)
  bevel(p,iron,x,28,-268,10,15,99,4)
  screw(p,s*36,-20,-286,4)
 }
}
function spannband(p){
 // Die Bänder am Rotor drehen frei. Der Doppelspant sitzt am Rohr.
 for(const z of [-372,-308]){
  barrel(p,iron,34,z,37,13)
  for(const s of seiten){
   bevel(p,blau,s*28,0,z,17,43,21,5)
   screw(p,s*36,-10,z,5)
  }
 }
 for(const s of seiten){
  bevel(p,coal,s*28,-18,-339,15,17,94,4)
  for(let i=0;i<4;i++)box(p,steel,s*35,-15,-357+i*13,5,15,6,.24)
 }
}
function akm(p){
 // Geschwungene untere Holzschale mit schmalem Abschlussring.
 form(p,nuss,[[-403,5,16,10],[-382,-6,22,18],[-324,-12,27,25],
  [-283,-11,27,25],[-249,-15,25,29],[-213,-11,26,26],[-193,1,24,16]])
 for(const s of seiten){
  for(let j=-2;j<=2;j++)streak(p,j?wood:leather,s*27,-12+4*j,-305,42,.95,.04*j)
  bevel(p,iron,s*24,-5,-213,7,39,19,3)
  screw(p,s*28,-6,-213,4)
 }
 barrel(p,iron,6,-387,21,13)
}
function trommelmantel(p){
 // Zwei Dreiecke tragen den offenen Unterzug vor dem Trommelschacht.
 for(const s of seiten){
  const x=21*s
  rod(p,blau,[x,2,-343],[x,-44,-319],7)
  rod(p,blau,[x,-44,-319],[x,-51,-254],7)
  rod(p,steel,[x,-51,-254],[x,-8,-212],7)
  rod(p,iron,[x,-44,-319],[x,1,-271],6)
  rod(p,iron,[x,1,-271],[x,-51,-254],6)
  bevel(p,coal,x,3,-278,12,19,135,4)
  screw(p,s*28,-49,-259,4)
 }
}
function drahtbuegel(p){
 // Die Wangen enden noch vor dem Gelenk des abnehmbaren Drahtschafts.
 for(const s of seiten){
  bevel(p,iron,26*s,-25,-114,13,34,98,5)
  bevel(p,blau,23*s,-41,-122,17,19,71,6)
  for(let j=0;j<5;j++)box(p,coal,32*s,-24,-146+14*j,4,31,7,-.3)
  screw(p,32*s,-40,-145,3)
 }
}
function kurzpaar(p){
 for(const s of seiten){
  const x=s*23
  rod(p,iron,[x,-14,-171],[x,-62,-128],7)
  rod(p,blau,[x,-62,-128],[x,-44,-76],7)
  rod(p,iron,[x,-44,-76],[x,-14,-62],6)
  screw(p,x+s*7,-61,-126,4)
 }
}

// Achtkantige Laufbetten, offene Chassis und kurze Spanten werden nach
// den Befestigungspunkten des jeweiligen Grundmodells dimensioniert.
// Einträge enthalten Bauform, Anfang und Ende, halbe Breite, Sitzhöhe
// sowie Ausladung. Die letzte Angabe ist Rippenzahl oder Werkstoff.
const modern={
 revolver:[falten,-119,-47,21,-26,25,4],
 rhino:[joch,-204,-119,15,-19,-29,2],
 uzi:[drahtbuegel],
 carbine:[bett,-364,-211,23,2,30,blau],
 sg550:[dach,-419,-246,16,15,25,8],
 akm:[akm],
 lever:[bett,-425,-235,21,-19,34,wood],
 lmg:[spanten,-423,-220,21,-5,34,6],
 scar:[bett,-411,-208,23,4,33,oliv],
 aug:[falten,-241,-108,20,-31,37,6],
 famas:[joch,-231,-72,23,-28,-37,3],
 g36c:[bett,-344,-219,22,5,29,blau],
 m60:[spanten,-566,-309,22,1,41,7],
 stgw57:[bett,-462,-284,21,5,32,iron],
 g11:[joch,-327,-124,26,-64,-43,4],
 pkm:[dach,-561,-312,16,24,28,9],
 rifle:[bett,-425,-224,24,3,33,wood],
 fern:[falten,-463,-303,20,-8,33,6],
 m82:[dach,-658,-313,17,16,30,9],
 vss:[bett,-379,-217,22,6,34,nuss],
 s18:[spanten,-899,-388,18,6,44,9],
 svd:[bett,-459,-223,23,4,33,oliv],
 m14ebr:[joch,-398,-232,18,10,-41,4],
 g28:[spanten,-458,-256,19,8,37,5],
 sg550sn:[bett,-541,-279,22,3,32,blau],
 sks:[dach,-474,-248,15,19,23,8],
 k31:[bett,-503,-269,22,4,31,nuss],
 fal:[falten,-308,-157,21,-18,32,7],
 an94:[spanten,-301,-167,19,-18,36,4],
 wa2000:[bett,-327,-124,28,-42,51,nuss],
 mosin:[bett,-365,-180,22,-19,36,wood],
 g3:[falten,-293,-142,22,-21,35,6],
 sg553:[joch,-274,-141,22,-24,-31,3],
 m1919:[falten,-381,-239,26,-14,38,6],
 mag58:[bett,-536,-306,25,-20,34,oliv],
 rpd:[spanten,-473,-261,18,-21,39,5],
 bow:[joch,-354,-167,18,-49,-45,3],
 // Vordere Pumpen liegen unter den seitlichen Laufrippen.
 pump:[dach,-389,-227,14,13,21,8],
 rocket:[joch,-434,-176,37,-5,-65,5],
 quad:[spanten,-465,-56,65,-12,60,9],
 xm25:[joch,-294,-127,28,-29,-49,4],
 ksg:[dach,-406,-240,20,12,30,6],
 nail:[falten,-118,-39,23,-30,46,5],
 harpoon:[falten,-432,-259,17,-12,28,7],
 benelli:[dach,-369,-201,14,16,32,7],
 w1897:[falten,-153,-62,24,-17,25,5],
 shockwave:[dach,-281,-148,12,20,19,5]
}
const frei={
 mp:[spanten,-191,-72,24,-41,52,3],
 uzi:[kurzpaar],
 akm:[trommelmantel],
 lmg:[joch,-417,-190,25,-54,-47,5],
 aug:[joch,53,202,26,-23,-53,3],
 g36c:[falten,-327,-210,22,-5,35,6],
 m60:[joch,-502,-257,27,-27,-49,4],
 m82:[spanten,-620,-343,26,-39,46,6],
 s18:[falten,-980,-423,22,6,39,12],
 m14ebr:[falten,-399,-224,30,-38,54,7],
 g28:[joch,-436,-230,27,-33,-44,4],
 an94:[joch,-482,-235,24,-22,-36,5],
 sg553:[spanten,-371,-204,23,-19,34,4],
 m1919:[falten,-681,-321,26,-11,41,9],
 lewis:[joch,-629,-280,25,-15,-46,6],
 chauchat:[spanten,-447,-204,20,-1,38,6],
 bren:[falten,-533,-290,21,-6,34,8],
 mag58:[joch,-531,-246,25,-25,-45,4],
 rpd:[dach,-490,-235,21,33,32,9],
 stgw57:[joch,-459,-249,24,-38,-43,4],
 rifle:[falten,-417,-212,25,-43,47,7],
 vss:[joch,-339,-183,23,-39,-43,4],
 sg550sn:[dach,-448,-216,17,17,28,7],
 sks:[spanten,-425,-201,23,-34,36,4],
 k31:[joch,-493,-228,24,-35,-43,5],
 wa2000:[dach,-412,-211,24,30,35,6],
 mosin:[falten,-464,-187,19,-35,39,9],
 m95:[joch,-412,-159,28,-31,-48,4],
 fern:[spanten,-508,-302,22,-28,40,5],
 fal:[joch,-345,-149,25,-19,-47,4],
 g3:[spanten,-334,-186,23,-22,46,4],
 spas:[dach,-452,-236,20,24,35,9]
}
const spezial={
 freilauf46:{striker:[freilauf]},
 panzer46:{striker:[spannband]},
 frei32:{w1887:[dach,-336,-202,14,10,25,5]},
 klassik112:{
  cop357:[falten,-95,-52,15,-14,17,3],
  neostead:[bett,56,186,25,-29,39,nuss],
  murmeltier:[bett,-243,-126,41,-19,34,wood]
 },
 modern112:{
  martini:[falten,-558,-306,16,-17,31,9],
  corner:[falten,-192,-114,24,-26,41,4],
  compound:[joch,-82,-26,10,-12,-21,2],
  tvrocket:[joch,-168,-66,27,-21,-32,3],
  sticky:[falten,-158,-61,34,-34,41,5],
  throwing:[falten,-66,-37,14,1,19,3],
  blade:[joch,-58,26,12,0,-27,2],
  saw:[dach,-158,-22,29,56,34,7],
  mortar:[spanten,-151,-57,21,-24,34,3]
 },
 kittaktik:{
  compact:[falten,-95,-57,14,-18,21,3],
  m82:[joch,-546,-281,29,-32,-52,5],
  scar:[spanten,-388,-229,24,-32,37,5]
 }
}

export function rahmen59(p,id,key){
 const form=key==='modern29'||key==='modern29b'||key==='modern29c'?modern:
  key==='frei29'||key==='frei29b'||key==='frei29c'?frei:spezial[key]
 const rezept=form?.[id]
 if(rezept){
  const [bau,...masse]=rezept
  bau(p,...masse)
 }
}
