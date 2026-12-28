// Das Werk liegt sechs Meter über dem See. Zusätzliche Rangierflächen
// gehören zum Standraster, aber nie zum Wegweiser- oder Geleitgraphen.
import {ringbild} from './swiss-thun-ring.js'
import {werkSperren} from './swiss-thun-sperren.js'
import {wegAchse} from './swiss-roehren.js'
import {black,charcoal,slate,steel,light,paper} from './world-ink.js'
import {baum} from './swiss-kulisse-orte.js'

const R=Math.PI/2,blau=0x234968,gelb=0xe7b54b,ziegel=0x92513e,kies=0x998c74,wiese=0x59694e
const schilder=[
 [138,24,17,'↑  WERKRING','WASCHPLATZ  ↗'],
 [320,-36,14,'↖  OSTRING','UNTERFÜHRUNG  ↑'],
 [973,119,16,'↑  GLASDACH','ANLIEFERUNG  ↑']
]
const felder=[
 // Westliche und östliche Einfahrt teilen sich den Schotterbogen.
 // Die Westwand der bestehenden Halle in ortskanten.industrie beginnt
 // bei x=135.5. Ihre Sektionaltore öffnen sich in Richtung +z.
 ['Messstrecke',86,135.5,-37,8],['Messstrecke',86,135,8,11.5],
 ['Messstrecke',135.5,196.5,2,8],
 ['Brückenkurve',861,913,-262,-254.5]
]
export function werkPlan(m,{solid}){
 werkSperren(m,solid)
 m.podeste??=[]
 m.thunerKies=felder
 for(const [name,l,r,t,v] of felder){
  const {phase,y}=m.nodes[name]
  m.podeste.push({name,x:(l+r)/2,z:(v+t)/2,w:r-l,d:v-t,y,phase,mat:'concrete',ortsbelag:true,farbe:kies,stil:17})
 }
 // Auf Werkhöhe müssen auch die Wiesen eine Trefferfläche haben.
 // Die Kanten folgen der Prüfhalle, dem Kiesbogen und dem Lager im Norden.
 const {phase,y}=m.nodes.Messstrecke
 for(const [name,l,r,t,v] of [
  ['Westwiese',50,72,-39.3,-3],['Westwiese',72,86,-39.3,11.5],
  ['Nordwiese',86,103.5,-39.3,-37],['Nordwiese',103.5,135.5,-51,-37],
  ['Südrain',76,135,36.5,49.5]
 ]){
  m.podeste.push({name,x:(l+r)/2,z:(v+t)/2,w:r-l,d:v-t,y,phase,mat:'wet',ortsbelag:true,farbe:wiese,stil:23})
 }
 m.wiesenrand=[[50,-3,50,-39.3,y],[50,-39.3,103.5,-39.3,y],
  [103.5,-39.3,103.5,-51,y],[103.5,-51,135.5,-51,y],
  [135.5,-51,135.5,2,y],[76,45,76,49.5,y],
  [76,49.5,135,49.5,y],[135,49.5,135,40,y]]
 const block=(name,x,z,w,d,h,farbe,stil=6,mat='metal',y=6)=>
  solid('sbau',x,y+h/2,z,w,h,d,mat,{bau:true,farbe,stil,name})
 for(const [x,z,a] of schilder)for(const s of [-1,1])
  block('Signalträger',x,z+s*a,.35,.35,8.36,slate)
 for(const x of [340.9,401.16])block('Rohrstütze Waschplatz',x,171,.62,.61,9.38,slate,6,'metal',5.45)
 block('Prüfinsel',112,-6,12,16,.64,0x797561,17,'concrete')
 block('Messwarte',112,-9,8,5,3.5,0x3e5057)
 // Der Knoten ist breiter als die beiden Röhren. Wände und Deckel der
 // Geraden baut roehrenBild. Der Querschlag erhält einen eigenen Sturz.
 block('Zwischendecke Unterführung',692,27,70,59,.41,0x41494f,17,'concrete',12.035)
 m.thunerDecke=m.solids.at(-1)
 // Hinter den drei bestehenden Stützen an z=42.9 beginnt die Wand.
 // Die gegenüberliegende Einfahrt ist schräg angeschnitten.
 for(const [x,z,w,d] of [[661,25.85,2,1.6],[662.8,34.75,5.6,16.3],[679.5,44,32,2.1],
  [696.5,2.8,54,3.8],[725.3,17,3.3,27.4],[709,53,8,2.8]]){
  block('Widerlager',x,z,w,d,6.36,0x807767,17,'concrete',5.77)
 }
}

function sohle(k,m){
 const {box:B}=k
 // Der Schacht bleibt bis zur originalen Hubplattform offen.
 const {x,z}=m.nodes.Fahrzeuglift
 function fuellung(l,r,t,v){
  B((l+r)/2,2.43,(t+v)/2,r-l,6.12,v-t,wiese,23)
 }
 fuellung(0,x-2.15,-434,310)
 fuellung(x+2.15,1410,-434,310)
 fuellung(x-2.15,x+2.15,-434,z-3.85)
 fuellung(x-2.15,x+2.15,z+3.85,310)
 for(const e of m.ways){
  if(e.werkspur||e.kind!=='road'&&e.kind!=='tunnel'||e.a.x<72)continue
  const q=wegAchse(e)
  if(!q)continue
  const {a,b,L,x,z,w}=q,theta=Math.atan2(x,z)
  // Auch die spitzen Zwickel am Übergang von Diagonale zu Hof tragen.
  if(e.a!==m.nodes.Fahrzeuglift)B((e.a.x+e.b.x)/2,5.68,(e.a.z+e.b.z)/2,w,.54,e.length,0x68655a,17,0,theta)
  for(const seite of [-1,1]){
   const v=seite*(w/2+1.02)
   B((a.x+b.x)/2+v*z/L,5.6,(a.z+b.z)/2-v*x/L,2.29,.18,L,kies,17,0,theta,-seite*.247)
  }
 }
 // Tragschicht bis zur Unterkante der geteilten Hofplatten.
 for(const q of m.podeste)if(q.ortsbelag)B(q.x,5.61,q.z,q.w,.32,q.d,0x796f5c,17)
}

function durchlass(k,m){
 const {box:B}=k
 for(const e of m.ways){
  if(e.kind!=='tunnel')continue
  const {a,b,w}=e,q=wegAchse(e),dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
  const theta=Math.atan2(dx,dz)
  const p=(t,u,y)=>[a.x+(dx*t+dz*u)/L,y,a.z+(dz*t-dx*u)/L]
  const von=Math.hypot(q.a.x-a.x,q.a.z-a.z),bis=von+q.L
  const an=a.name==='Unterführung'?0:von,ab=b.name==='Unterführung'?L:bis
  B(...p((an+ab)/2,0,14.62),w+10,4.61,ab-an+.12,0x647053,23,0,theta)
  for(const s of [-1,1]){
   B(...p((von+bis)/2,s*(w/2+2.51),9.04),4.75,6.7,q.L,0x807767,17,0,theta)
   B(...p((von+bis)/2,s*(w/2-.48),6.013),.44,.038,q.L,charcoal,7,0,theta)
   B(...p((an+ab)/2,s*.762,17.104),.145,.17,ab-an+.1,steel,6,0,theta)
  }
  for(let t=an+.64;t<ab;t+=1.66)B(...p(t,0,16.96),2.63,.15,.262,0x72513d,19,0,theta)
  const t=an?an:ab
  B(...p(t,0,12.62),w+5,1.15,1.2,slate,6,0,theta)
  for(const s of [-1,1])B(...p(t,s*(w*.5+1.25),9.15),2.32,6.3,1.24,gelb,11,0,theta)
 }
 B(692,14.55,27,70,4.58,59,0x657353,23)
 // Die abgesenkten Ränder sind unter der Decke Schotter, keine Wiese.
 B(692,5.62,27,70,.53,59,0x5b5d55,17)
 for(const x of [672,683,694,705,716]){
  const z=25+(x-692)*.51
  B(x,11.91,z,1.2,.28,17.33,charcoal,6,0,-.47)
  for(const s of [-1,1])B(x-s*2.63,11.735,z+s*5.15,.68,.09,3.15,0xffdd9b,12,0,-.47)
 }
 B(696.5,7.16,4.72,54,.2,.08,gelb,11)
 B(723.615,7.16,17,.08,.2,27.4,gelb,11)
 const theta=Math.atan2(10,9.3)
 B(700.15,9,47.55,1.15,6.46,14.63,0x807767,17,0,theta)
 B(682.8,11.87,42.78,22.53,.41,1.57,slate,6)
}

// Die Markierungen liegen nur Zentimeter über dem Belag, ohne
// Kollisionskörper. Bei den beiden Gabeln weist die Spitze in den Ast.
function pfeil(k,x,z,a){
 const teil=(l,v,w,d,b)=>k.box(x+l*Math.cos(a)-v*Math.sin(a),6.043,z+l*Math.sin(a)+v*Math.cos(a),w,.013,d,0xe4dcc3,4,0,-a-b)
 teil(-1.23,0,3.5,.49,0)
 teil(1.31,0,1.29,.49,0)
 for(const s of [-1,1])teil(1.32,s*.56,2.3,.43,-s*.56)
}
function weisung(k){
 const {box:B,sign:S}=k
 for(const [x,z,a,links,rechts] of schilder){
  B(x,14.26,z,.54,.42,2*a+.36,steel,6)
  for(const s of [-1,1]){
   const mitte=z+s*5.45
   B(x,13.18,mitte,.3,2.08,10.86,blau,6)
   S(s<0?links:rechts,x-.18,13.18,mitte,10.56,1.64,-R,paper,blau)
   B(x,5.7,z+s*a,1.01,.66,1.01,0x83786b,17)
   B(x,6.54,z+s*a,.53,1.08,.51,gelb,11)
  }
 }
 pfeil(k,153,20,-.23)
 pfeil(k,182,28,0)
 pfeil(k,342,-52,-.57)
 pfeil(k,344,-43,.02)
 pfeil(k,1009,122,-.42)
}

function messfeld(k){
 const {box:B,cyl:C,ell:E}=k
 for(let j=0;j<5;j++){
  const x=88+4.68*j
  for(const s of [-1,1]){
   B(x,6.017,24+1.44*s,3.78,.015,1.28,0x363f42,7)
   B(x-1.61,6.027,24+1.44*s,.16,.012,1.14,steel)
   B(x,6.02,24+4.2*s,.42,.015,1.77,gelb,4)
  }
 }
 // Kettenabstand wie beim PZ 17. Die Spuren schliessen vor der Gabel
 // wieder an, die erhöhte Prüfinsel bleibt zwischen den beiden Bögen.
 for(const s of [-1,1]){
  const r=16+s*1.425,h=21+s*1.425
  for(let i=0;i<32;i++){
   const a=(i+.5)*Math.PI/32
   B(112-r*Math.cos(a),6.021,-5-h*Math.sin(a),Math.hypot(r*Math.sin(a),h*Math.cos(a))*.097,
    .016,.76,i%5?0x6c6356:0x84745d,4,0,Math.atan2(h*Math.cos(a),r*Math.sin(a)))
  }
  for(const x of [112-r,112+r])B(x,6.018,5,.73,.014,20,0x706656,4)
 }
 // Messwarte mit umlaufender Fensterbrüstung und separatem Rollenprüfer.
 B(112,9.65,-9,9.2,.32,6.2,steel,6)
 for(const s of [-1,1]){
  B(112,8.37,-9+s*2.52,7.62,1.53,.052,0x88a8ac,12)
  B(112+s*4.02,8.37,-9,.052,1.53,4.73,0x688b97,12)
  for(let j=-2;j<=2;j++)B(112+j*1.79,8.41,-9+s*2.59,.12,1.78,.104,charcoal)
  B(112,9.23,-9+s*2.59,8.22,.16,.16,light)
  B(112,7.12,-2+s*1.31,5.12,.98,.35,gelb,6)
 }
 for(let j=-2;j<=2;j++)C(112+j,7.22,-2,.88,2.55,.88,slate,7,R)
 for(const [x,z,w,d] of [[91,66,45,22],[180,86,56,23],[298,56,26,10],[211,-64,56,26],
  [316,79,26,17],[305,104,24,17],[142,-67,51,21],[374,32,52,26],[445,99,84,18],[1009,179,46,22]]){
  E(x,5.45,z,w,1.03,d,0x72794d,23)
  for(let j=-3;j<=3;j++){
   const X=x+j*w*.104,Z=z+Math.sin(j*7.26)*d*.27
   E(X,5.91,Z,1.17,.61,.84,0x909048,23)
   B(X,6.22,Z,.149,.51,.061,0xaba665,0,0,0,j*.17)
  }
 }
}

function gleis(k){
 const {box:B,cyl:C,wire:W}=k
 // Das ebene Stumpfgleis läuft in Nord-Süd-Richtung. Der Bahndamm
 // folgt der separaten, abgewinkelten Strecke über der Unterführung.
 B(517,5.68,-84.5,5.2,.54,150,0x696452,17)
 for(const s of [-1,1]){
  B(517+s*.762,6.011,-84.5,.147,.049,150,steel,6)
  B(517+s*.613,6.008,-84.5,.145,.034,150,black)
  for(const z of [-158.7,-10.3]){
   B(517+s*.762,6.51,z,.21,1.17,.24,slate,6)
   W(517+s*.762,6.95,z,517+s*.762,5.95,z+(z<-100?-1:1),.21,slate,'beam')
  }
 }
 for(const z of [-158.7,-10.3])B(517,7.05,z,3.27,.38,.37,gelb,11)
 for(const x of [468,550]){
  B(x,9.71,-91,28,8.65,17,0x5b6568,6)
  B(x,14.07,-91,29,.54,17.92,slate,6)
  B(x,10.18,-82.42,24,2.36,.13,0x587887,12)
 }
 // Rohrbrücke zwischen zwei Versorgungsgebäuden. Die Fahrzeuge fahren
 // in der offenen Mitte, der Geleitzugang bleibt bei x 518.
 for(const x of [489,539])for(const z of [-92.5,-89.5])B(x,9.44,z,.64,8.06,.64,ziegel,6)
 for(const z of [-92.5,-89.5]){
  for(const y of [12.57,14.56])B(510,y,z,68,.37,.34,0xa45b38,6)
  for(let j=0;j<17;j++)W(476+4*j,j%2?12.57:14.56,z,480+4*j,j%2?14.56:12.57,z,.19,steel,'beam')
 }
 for(const s of [-1,1])C(510,13.56,-91+s*.61,1.07,68,1.07,s>0?steel:0xb77742,6,0,0,R)
 B(456,5.61,-20,52,.39,14,0x827f72,17)
 for(const x of [440,451,462])B(x,5.98,-20,.92,.39,5.8,0x744531,19)
 for(let j=0;j<6;j++)B(451,6.52,-22+j*.81,31,.74,.57,j%2?slate:steel,6)
}

function werkfront(k,x,z,w,d,h){
 const {box:B}=k,alt=x===295||x===982
 B(x,5.46+h/2,z,w,h,d,alt?ziegel:0x637375,alt?2:6)
 B(x,5.54+h,z,w+1.4,.47,d+1.2,slate,6)
 B(x,6.03,z,w+.24,1.13,d+.27,0x70675b,17)
 const s=[201,464,865,940,1324].includes(x)?-1:1,Z=z+s*(d/2+.085)
 if(alt){
  for(let i=-4;i<=4;i++){
   const X=x+i*w/9
   B(X,12,Z,w*.085,7,.17,Math.abs(i)===3?0xc9a16a:0x426475,12)
   B(X,12,Z+s*.116,.16,7.21,.12,charcoal)
   for(const y of [10.46,13.54])B(X,y,Z+s*.109,w*.087,.173,.157,charcoal)
   B(X,15.64,Z+s*.16,w*.092,.34,.61,0xba865c,2)
  }
 }else{
  B(x,5.53+h*.72,Z,w*.88,h*.137,.21,0x446173,12)
  if([727,845,865,940,618].includes(x)){
   for(const a of [-1,1]){
    const X=x+a*w*.225
    B(X,8.59,Z+s*.105,11,6.15,.28,slate,6)
    for(let j=-2;j<=2;j++)B(X+j*1.83,10.38,Z+s*.27,1.55,.71,.12,0x6c9399,12)
    B(X,11.79,Z+s*.4,11.7,.29,1.54,0xb67a37,6)
    B(X,5.78,Z+s*1.47,11.1,.62,3.2,0x837d73,17)
   }
  }
 }
}

const hallen=[
 [62,-66,82,53,15],[201,137,67,35,11],[295,-119,87,47,15],
 [290,-198,79,36,19],[464,22,77,39,12],[618,-155,74,37,11],
 [736,-108,102,65,15],[845,47,77,41,16],[727,96,44,27,9],
 [865,177,50,37,11],[901,-49,83,36,12],[940,190,79,36,16],
 [982,64,78,37,12],[1165,-207,153,49,13],[1294,-94,119,33,17],
 [1324,86,72,45,14]
]
function freilager(k){
 const {box:B,wire:W}=k
 // Die Stirnseiten am Containerweg zeigen nach Westen. Der Leerplatz
 // behält nur die vier Beschlagspuren innerhalb der gelben Ecken.
 B(680,5.55,-217,98,.44,23,0x736f62,17)
 for(const x of [645,677,711]){
  for(const s of [-1,1])for(const t of [-1,1]){
   B(x+s*6.45,5.793,-222+t*1.13,.17,.031,1.18,gelb)
   B(x+s*5.43,5.793,-222+t*1.72,2.18,.031,.172,gelb)
   B(x+s*5.91,5.792,-222+t*1.11,.45,.024,.31,charcoal)
  }
 }
 function kasten(x,y,z,c,offen=false){
  for(const side of [-1,1]){
   B(x,y+1.3,z+side*1.184,11.91,2.54,.096,c,6)
   B(x,y+1.3+side*1.219,z,12,.132,2.36,c,6)
   for(const a of [-1,1])for(const b of [-1,1])
    B(x+a*5.91,y+1.3+b*1.18,z+side*1.134,.23,.24,.24,slate,6)
  }
  B(x+5.93,y+1.3,z,.125,2.48,2.34,c,6)
  if(offen){
   for(const s of [-1,1])B(x-6.36,y+1.3,z+s*1.57,.109,2.49,1.174,c,6,0,-s*.88)
   B(x-7.68,y+.063,z,3.65,.14,2.46,steel,7)
   B(x-9.83,y,z,.84,.28,3.05,slate)
  }else{
   B(x-5.94,y+1.3,z,.12,2.51,2.38,c,6)
   for(const s of [-1,1])B(x-6.035,y+1.28,z+s*.45,.095,2.39,.09,light)
  }
  for(let i=-7;i<=7;i++)B(x+i*.737,y+1.29,z-1.251,.112,2.27,.05,c)
  B(x-4.44,y+1.87,z-1.298,1.63,.48,.025,paper)
 }
 kasten(645,5.77,-222,0x934732)
 kasten(645,8.37,-222,0x366473)
 kasten(645,5.77,-216,0x9e763e)
 kasten(677,5.77,-222,0xa4692f,true)
 for(const [x,z,w] of [[670,-281,54],[758,-271,63],[808,-206,45]]){
  k.ell(x,5.04,z,w,4.8,13,0x94846a,17)
 }
 // Offener Graben und gemauerter Auslass an der Aussenseite der Kurve.
 // Die Fahrbahn selbst bleibt eben. Der Auslass liegt vor der Geländekante.
 B(890,5.57,-177.4,7.2,.16,55.9,0x365967,20)
 for(const s of [-1,1]){
  B(890+3.76*s,5.89,-177.4,.69,1.12,56,0x968775,17)
  B(890+3.62*s,6.22,-205,1.29,1.64,2,0x777066,17)
  B(890+4.5*s,6.46,-205.72,.52,1.63,.54,gelb,11)
 }
 B(890,6.15,-205.1,6.24,1.1,.32,black)
 B(890,6.98,-205.06,9.7,.46,2.11,0xa39785,17)
 for(let j=-3;j<=3;j++)W(890+j*.81,5.66,-204.83,890+j*.81,6.76,-204.83,.093,steel)
 for(let i=-3;i<=3;i++)B(887+i*7,6.08,-262.42,.31,1.41,.29,slate,6)
 for(const y of [6.31,6.76])B(887,y,-262.42,42.45,.16,.21,steel,6)
}

function waschplatz(k){
 const {box:B,cyl:C,wire:W}=k
 B(368,8.18,231,21,5.49,10,0x546e74,6)
 B(368,11.03,231,22,.38,11.7,slate,6)
 B(368,9.14,225.91,18,1.71,.22,0x819a9c,12)
 for(let j=-3;j<=3;j++)B(368+j*2.32,9.15,225.77,.147,1.81,.12,charcoal)
 B(357.22,7.94,225.85,2.19,4.02,.38,0x2e4349,6)
 for(const x of [366,375]){
  C(x,7.44,223.14,.31,6.31,.31,steel,6,R)
  C(x,8.21,225.4,.52,.63,.52,gelb,6,R)
 }
 // Schlauch am vorhandenen Ölabscheider. Der Arm liegt über dessen
 // Arbeitsseite und ragt nicht in den freien Schwenkbereich des Panzers.
 C(356,8.61,207.4,.21,2.92,.21,steel,6)
 W(356,10,207.4,360,10.34,207.4,.17,gelb)
 W(360,10.34,207.4,359.47,8.46,207.4,.087,charcoal)
 W(359.47,8.46,207.4,358.77,7.88,206.66,.142,steel)
 for(const x of [363,378,388]){
  B(x,6.014,189,.65,.027,24,charcoal,7)
  for(let j=-10;j<=10;j++)B(x,6.037,189+j*1.13,.65,.024,.092,steel)
 }
 for(let i=0;i<9;i++)B(377+3.15*i,6.026,192-i*.39,2.7,.016,1.84-i*.126,0x496973,20,0,.13)
 for(const [x,z] of [[426,208],[434,210],[447,204],[498,146],[505,146],[568,185],[572,188],[583,183],[641,168]]){
  baum(k,x,5.46,z,.91+.26*Math.cos(x))
 }
 B(539,5.59,192,124,.26,4.1,0x405c59,20,0,.15)
 werkfront(k,586,117,80,29,10)
}

function hubplatz(k,m,bewegt){
 const {x,z,y}=m.nodes.Fahrzeuglift
 const {box:B,sign:S,cyl:C}=k
 // Die Schachtabdeckung öffnet seitlich, während die Originalplattform
 // steigt. Bei einem belegten Schacht steht auch die Abdeckung still.
 const deckel=[]
 for(const s of [-1,1]){
  B(x+s*2.32,y+.012,z,.32,.055,8.39,steel,7)
  B(x,y+.012,z+s*4.04,4.93,.055,.36,steel,7)
  const q=k.begin(x+s*1.075,y,z)
  B(x+s*1.075,y-.094,z,2.15,.184,7.7,0x49525a,7)
  for(let j=-3;j<=3;j++)B(x+s*1.68,y+.006,z+j,.46,.019,.34,gelb,11)
  k.end()
  deckel.push([q,s])
 }
 // Der Leitstand befindet sich beim vorhandenen Steuertisch. Es wird
 // nur der lokale Wagen ausgewertet, nie der gleichnamige aus Kapitel 10.
 B(770,8.96,231.94,.34,5.97,.34,slate)
 B(770,11.04,231.81,7.08,1.81,.25,blau)
 S('FAHRZEUGLIFT',770,11.04,231.658,6.77,1.36,Math.PI,paper,blau)
 const lampe=k.begin(770,12.33,231.78)
 C(770,12.33,231.78,.65,.69,.65,0xff9e23,12)
 B(770,10.99,231.47,6.69,.091,.1,gelb,12)
 k.end()
 bewegt.push(s=>{
  const v=s.sw.konvoi.find(q=>q.id==='swiss11/R3')
  const offen=v?.hub?(v.fahrt?1:Math.min(1,Math.max(0,(v.y-v.ursprung.y)/2.42))):0
  for(const [q,seite] of deckel){
   q.position.x=x+seite*(1.075+offen*2.15)
   q.visible=offen<1
  }
  lampe.visible=!!v?.hub&&!v.fahrt&&v.speed>0&&Math.sin(s.t*11)>0
 })
 for(const s of [-1,1]){
  B(782+s*16.72,9.35,158,.92,7.89,1.06,slate,6)
  B(782+s*16.72,7.14,158,.97,1.73,1.12,gelb,11)
  B(782+s*16.72,12.44,158,1.31,.37,1.58,0xffdd99,12)
 }
 B(782,13.17,158,34.39,.77,1.32,0x87614a,6)
 B(782,12.76,158,10.25,1.87,1.44,blau)
 for(const s of [-1,1])S('WESTTOR',782,12.79,158+.735*s,9.81,1.44,s>0?0:Math.PI,paper,blau)
 for(let i=0;i<6;i++)B(838+4.1*i,6.013,90,2.46,.019,.21,gelb,4)
 for(let j=0;j<3;j++)for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  B(841.9+.85*Math.cos(a),7.5+.85*Math.sin(a),158.45-.14*j,.153,.49,.148,0x373836,6,0,0,a)
 }
}

export function werkStrassen(k,m,c,bewegt){
 sohle(k,m)
 ringbild(k,m)
 durchlass(k,m)
 weisung(k)
 for(const halle of hallen)werkfront(k,...halle)
 messfeld(k)
 gleis(k)
 freilager(k)
 waschplatz(k)
 hubplatz(k,m,bewegt)
}
